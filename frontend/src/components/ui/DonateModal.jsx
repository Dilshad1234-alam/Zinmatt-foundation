import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useDonateModal } from '../../context/DonateModalContext';
import BrandLogo from './BrandLogo';
import Button from './Button';
import api from '../../lib/api';
import {
  X,
  Heart,
  CheckCircle2,
  ShieldCheck,
  ArrowRight,
} from 'lucide-react';

function loadRazorpayScript() {
  return new Promise((resolve) => {
    if (typeof window !== 'undefined' && window.Razorpay) {
      resolve(true);
      return;
    }
    const existing = document.querySelector('script[src="https://checkout.razorpay.com/v1/checkout.js"]');
    if (existing) {
      existing.addEventListener('load', () => resolve(Boolean(window.Razorpay)), { once: true });
      existing.addEventListener('error', () => resolve(false), { once: true });
      setTimeout(() => resolve(Boolean(window.Razorpay)), 3000);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(Boolean(window.Razorpay));
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

// Error boundary specifically for the DonateModal to prevent any modal glitch from affecting public pages
class DonateModalErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(err) {
    console.warn('[DonateModalBoundary caught an error]:', err);
  }

  render() {
    if (this.state.hasError) {
      return null;
    }
    return this.props.children;
  }
}

function DonateModalContent() {
  const { isOpen, closeDonateModal, modalOptions } = useDonateModal();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const [causes, setCauses] = useState([
    { id: 'General Fund', label: 'General Fund', desc: 'Where most needed across all missions' },
  ]);

  // Load live causes from MongoDB
  useEffect(() => {
    let isMounted = true;
    api
      .get('/api/initiatives')
      .then((res) => {
        const items = res?.initiatives || res?.items;
        if (isMounted && Array.isArray(items)) {
          const dynamicCauses = [
            { id: 'General Fund', label: 'General Fund', desc: 'Where most needed across all missions' },
            ...items
              .filter((it) => it && it.visible !== false)
              .map((it) => {
                const label = typeof it === 'string' ? it : (it.title || it.name || it.categoryTitle || '');
                if (!label) return null;
                const desc = typeof it === 'object' ? (it.subtitle || it.description || 'Targeted grassroots initiative') : 'Targeted grassroots initiative';
                return { id: label, label, desc };
              })
              .filter(Boolean),
          ];
          setCauses(dynamicCauses);
        }
      })
      .catch(() => null);

    return () => {
      isMounted = false;
    };
  }, []);

  const presetAmounts = [500, 1200, 2500, 5000];

  const [cause, setCause] = useState('General Fund');
  const [frequency, setFrequency] = useState('one-time');
  const [amount, setAmount] = useState(1200);
  const [customAmountInput, setCustomAmountInput] = useState('');
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    cityState: '',
    panNumber: '',
    wantsTaxReceipt: true,
  });
  const [errors, setErrors] = useState({});
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [receipt, setReceipt] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Sync initial modal options whenever modal opens
  useEffect(() => {
    if (isOpen) {
      if (modalOptions?.cause) setCause(modalOptions.cause);
      if (modalOptions?.frequency) setFrequency(modalOptions.frequency);
      if (modalOptions?.amount) {
        const numAmount = Number(modalOptions.amount) || 1200;
        setAmount(numAmount);
        setCustomAmountInput(presetAmounts.includes(numAmount) ? '' : String(numAmount));
      }
      setIsSubmitted(false);
      setReceipt(null);
      setErrors({});
    }
  }, [isOpen, modalOptions]);

  if (!isOpen || !mounted || typeof document === 'undefined' || !document.body) {
    return null;
  }

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handlePresetSelect = (val) => {
    setAmount(val);
    setCustomAmountInput('');
    if (errors.amount) setErrors((prev) => ({ ...prev, amount: '' }));
  };

  const handleCustomAmountChange = (e) => {
    const val = e.target.value.replace(/[^0-9]/g, '');
    setCustomAmountInput(val);
    const num = parseInt(val, 10);
    setAmount(num > 0 ? num : 0);
    if (errors.amount) setErrors((prev) => ({ ...prev, amount: '' }));
  };

  const validate = () => {
    const newErrors = {};
    if (!amount || Number(amount) < 1) {
      newErrors.amount = 'Minimum donation amount is ₹1';
    }
    if (!formData.fullName.trim()) {
      newErrors.fullName = 'Full Name is required';
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formData.email.trim() || !emailRegex.test(formData.email.trim())) {
      newErrors.email = 'Please provide a valid email address for receipt delivery';
    }
    const cleanPhone = formData.phone.replace(/[^0-9]/g, '');
    if (!cleanPhone || cleanPhone.length < 10) {
      newErrors.phone = 'Please enter a valid 10-digit phone/WhatsApp number';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setErrors((prev) => ({ ...prev, submit: '' }));
    setIsSubmitting(true);

    try {
      const sdkLoaded = await loadRazorpayScript();
      if (!sdkLoaded || !window.Razorpay) {
        throw new Error('Unable to load Razorpay Checkout. Please check your connection and retry.');
      }

      const donorName = formData.fullName.trim();
      const donorEmail = formData.email.trim();
      const donorPhone = formData.phone.trim();
      const donorCity = (formData.cityState || '').trim();

      const data = await api.post('/api/donations/create-order', {
        cadence: frequency,
        cause,
        amount: Number(amount),
        donorName,
        email: donorEmail,
        phone: donorPhone,
        city: donorCity,
        sendReceipt: Boolean(formData.wantsTaxReceipt),
      });

      if (!data?.success || !data?.orderId || !data?.keyId) {
        throw new Error(data?.message || 'Unable to create Razorpay order.');
      }

      const options = {
        key: data.keyId,
        amount: data.amount,
        currency: data.currency || 'INR',
        name: 'ZINMATT Foundation',
        description: `Donation — ${cause} (${frequency})`,
        order_id: data.orderId,
        prefill: {
          name: donorName,
          email: donorEmail,
          contact: donorPhone,
        },
        notes: {
          cause,
          cadence: frequency,
          city: donorCity,
        },
        theme: {
          color: '#FB7336',
        },
        handler: async (response) => {
          try {
            const verifyRes = await api.post('/api/donations/verify-payment', {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              donationId: data.donationId,
            });

            if (!verifyRes?.success) {
              throw new Error(verifyRes?.message || 'Payment verification failed');
            }

            const paidDonation = verifyRes.donation || {};
            setReceipt({
              refId: paidDonation.referenceId || data.orderId,
              paymentId: paidDonation.razorpayPaymentId || response.razorpay_payment_id,
              orderId: paidDonation.razorpayOrderId || response.razorpay_order_id,
              date: new Date(paidDonation.createdAt || Date.now()).toLocaleDateString('en-IN', {
                day: 'numeric',
                month: 'short',
                year: 'numeric',
              }),
              donorName: paidDonation.donorName || paidDonation.fullName || donorName,
              email: paidDonation.email || donorEmail,
              phone: paidDonation.phone || donorPhone,
              cause: paidDonation.cause || cause,
              amount: paidDonation.amount || amount,
              frequency: paidDonation.cadence || paidDonation.frequency || frequency,
            });
            setIsSubmitted(true);
          } catch (verifyErr) {
            setErrors((prev) => ({
              ...prev,
              submit:
                verifyErr.data?.message ||
                verifyErr.message ||
                'Payment verification failed. Please contact support with your payment ID.',
            }));
          } finally {
            setIsSubmitting(false);
          }
        },
        modal: {
          ondismiss: () => {
            setIsSubmitting(false);
          },
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', (resp) => {
        setIsSubmitting(false);
        setErrors((prev) => ({
          ...prev,
          submit:
            resp?.error?.description ||
            resp?.error?.reason ||
            'Payment failed or was declined. Please retry.',
        }));
      });

      rzp.open();
    } catch (err) {
      setIsSubmitting(false);
      setErrors((prev) => ({
        ...prev,
        submit:
          err.data?.message ||
          err.message ||
          'Unable to initiate donation payment right now. Please try again.',
      }));
    }
  };

  const getAmountImpactText = (amt) => {
    if (amt >= 5000) return 'Sponsors an entire semester with tablets, assistive readers, and tuition kits for multiple students.';
    if (amt >= 2500) return 'Funds customized Braille kits, tactile materials, and assistive audio devices for 2 learners.';
    if (amt >= 1200) return 'Provides a child with a full study kit, uniform, school bag, and stationery for a school term.';
    return 'Delivers essential nutritional food packets and direct field medical kits to underserved families.';
  };

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-4 md:p-6 overflow-hidden select-text text-left"
    >
      {/* Full-viewport dim and backdrop blur */}
      <div
        className="fixed inset-0 z-[9998] bg-[#242424]/45 backdrop-blur-md transition-all duration-200"
        onClick={closeDonateModal}
        aria-hidden="true"
      />

      {/* Modal Card Box */}
      <div
        className="relative z-[9999] w-full max-w-2xl rounded-2xl bg-[#FFFFFF] border border-[#EEEEEE] shadow-2xl flex flex-col max-h-[90vh] overflow-hidden select-text text-left"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Top Header Strip */}
        <div className="bg-gradient-to-r from-[#FFF9F5] via-[#FFF0E8] to-[#FFF9F5] border-b border-[#EEEEEE] px-6 py-4 md:px-8 md:py-5 flex items-center justify-between relative shrink-0">
          <div>
            <h2 className="font-['Arial',_Helvetica,_sans-serif] text-xl sm:text-2xl font-bold text-[#242424] leading-tight">
              Support ZINMATT Foundation
            </h2>
          </div>

          {/* Close X Button */}
          <button
            type="button"
            onClick={closeDonateModal}
            className="p-1.5 rounded-xl text-gray-400 hover:text-[#242424] hover:bg-white/80 transition-colors focus:outline-none cursor-pointer shrink-0 ml-3"
            aria-label="Close donation modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body / Scroll Container */}
        <div className="flex-1 overflow-y-auto p-6 md:p-8 space-y-5 no-scrollbar">
          {!isSubmitted ? (
            /* =========================================================================
               FORM SCREEN: FREQUENCY, CAUSE, AMOUNT & DONOR DETAILS
               ========================================================================= */
            <form onSubmit={handleSubmit} className="space-y-5" noValidate>
              {/* 1. Frequency Toggle */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#242424] mb-2 select-none">
                  Donation Cadence
                </label>
                <div className="grid grid-cols-2 p-1 rounded-xl bg-[#FFF9F5] border border-[#EEEEEE]">
                  <button
                    type="button"
                    onClick={() => setFrequency('one-time')}
                    className={`py-2 px-3 rounded-lg text-xs sm:text-sm font-bold transition-all duration-200 cursor-pointer ${
                      frequency === 'one-time'
                        ? 'bg-white text-[#242424] shadow-xs border border-[#EEEEEE]/80'
                        : 'text-[#666666] hover:text-[#242424]'
                    }`}
                  >
                    One-Time Contribution
                  </button>
                  <button
                    type="button"
                    onClick={() => setFrequency('monthly')}
                    className={`py-2 px-3 rounded-lg text-xs sm:text-sm font-bold transition-all duration-200 flex items-center justify-center gap-1.5 cursor-pointer ${
                      frequency === 'monthly'
                        ? 'bg-white text-[#242424] shadow-xs border border-[#EEEEEE]/80'
                        : 'text-[#666666] hover:text-[#242424]'
                    }`}
                  >
                    <span>Monthly Support</span>
                    <span className="text-[10px] bg-[#FFF0E8] text-[#FB7336] px-1.5 py-0.5 rounded-md font-extrabold uppercase">
                      Hero
                    </span>
                  </button>
                </div>
              </div>

              {/* 2. Choose Cause Selector */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#242424] select-none">
                    Choose a Cause
                  </label>
                  <span className="text-[11px] font-medium text-[#FB7336]">
                    {Array.isArray(causes) ? (causes.find((c) => c && c.id === cause)?.label || cause || 'General Fund') : 'General Fund'}
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {Array.isArray(causes) &&
                    causes.map((c) => {
                      if (!c || !c.id) return null;
                      const isSelected = cause === c.id;
                      return (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => setCause(c.id)}
                          className={`px-3 py-1.5 rounded-xl text-xs sm:text-sm font-bold transition-all duration-200 cursor-pointer select-none border ${
                            isSelected
                              ? 'bg-gradient-to-r from-[#FB7336] to-[#FCC241] text-[#242424] border-transparent shadow-xs scale-[1.02]'
                              : 'bg-[#FFFFFF] text-[#666666] border-[#EEEEEE] hover:border-[#FB7336]/40 hover:text-[#242424]'
                          }`}
                        >
                          {c.label || c.id}
                        </button>
                      );
                    })}
                </div>
              </div>

              {/* 3. INR Amount Selector + Custom Input */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#242424] select-none">
                    Donation Amount (INR)
                  </label>
                  <span className="text-xs font-bold text-[#FB7336]">
                    ₹{Number(amount || 0).toLocaleString('en-IN')}
                  </span>
                </div>

                {/* Preset Pills */}
                <div className="grid grid-cols-4 gap-2 mb-2.5">
                  {presetAmounts.map((val) => {
                    const isSelected = amount === val && !customAmountInput;
                    return (
                      <button
                        key={val}
                        type="button"
                        onClick={() => handlePresetSelect(val)}
                        className={`py-2 px-1 rounded-xl text-xs sm:text-sm font-bold transition-all duration-200 cursor-pointer border ${
                          isSelected
                            ? 'bg-gradient-to-r from-[#FB7336] to-[#FCC241] text-[#242424] border-transparent shadow-xs'
                            : 'bg-white text-[#242424] border-[#EEEEEE] hover:border-[#FB7336]/40 hover:bg-[#FFF9F5]'
                        }`}
                      >
                        ₹{Number(val || 0).toLocaleString('en-IN')}
                      </button>
                    );
                  })}
                </div>

                {/* Custom Amount Field */}
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 font-bold text-base text-[#FB7336] select-none">
                    ₹
                  </span>
                  <input
                    type="text"
                    inputMode="numeric"
                    placeholder="Enter custom amount in INR"
                    value={customAmountInput}
                    onChange={handleCustomAmountChange}
                    className="w-full pl-8 pr-4 py-2.5 rounded-xl border border-[#EEEEEE] focus:border-[#FB7336] focus:ring-2 focus:ring-[#FB7336]/20 text-sm font-semibold text-[#242424] placeholder-gray-400 transition-colors"
                  />
                </div>

                {errors.amount && (
                  <p className="text-[11px] text-red-500 font-semibold mt-1">{errors.amount}</p>
                )}

                {/* Dynamic Impact Indicator */}
                <div className="mt-2 p-2.5 rounded-xl bg-[#FFF9F5] border border-[#EEEEEE] flex items-start gap-2 text-xs text-[#666666]">
                  <Heart className="w-3.5 h-3.5 text-[#FB7336] flex-shrink-0 mt-0.5 fill-[#FB7336]/30" />
                  <span className="leading-snug">{getAmountImpactText(Number(amount || 0))}</span>
                </div>
              </div>

              {/* 4. Donor Particulars */}
              <div className="space-y-3.5 pt-1 border-t border-[#EEEEEE]">
                <label className="block text-xs font-bold uppercase tracking-wider text-[#242424] select-none pt-1">
                  Donor Particulars
                </label>

                {/* Full Name & Email Address */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <input
                      type="text"
                      name="fullName"
                      placeholder="Full Legal Name *"
                      value={formData.fullName || ''}
                      onChange={handleInputChange}
                      className={`w-full px-3.5 py-2.5 rounded-xl border text-sm text-[#242424] placeholder-gray-400 focus:outline-none transition-colors ${
                        errors.fullName
                          ? 'border-red-400 focus:ring-2 focus:ring-red-400/20'
                          : 'border-[#EEEEEE] focus:border-[#FB7336] focus:ring-2 focus:ring-[#FB7336]/20'
                      }`}
                    />
                    {errors.fullName && (
                      <p className="text-[11px] text-red-500 font-semibold mt-1">{errors.fullName}</p>
                    )}
                  </div>

                  <div>
                    <input
                      type="email"
                      name="email"
                      placeholder="Email Address *"
                      value={formData.email || ''}
                      onChange={handleInputChange}
                      className={`w-full px-3.5 py-2.5 rounded-xl border text-sm text-[#242424] placeholder-gray-400 focus:outline-none transition-colors ${
                        errors.email
                          ? 'border-red-400 focus:ring-2 focus:ring-red-400/20'
                          : 'border-[#EEEEEE] focus:border-[#FB7336] focus:ring-2 focus:ring-[#FB7336]/20'
                      }`}
                    />
                    {errors.email && (
                      <p className="text-[11px] text-red-500 font-semibold mt-1">{errors.email}</p>
                    )}
                  </div>
                </div>

                {/* Phone / WhatsApp & City */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <input
                      type="tel"
                      name="phone"
                      placeholder="Phone / WhatsApp Number *"
                      value={formData.phone || ''}
                      onChange={handleInputChange}
                      className={`w-full px-3.5 py-2.5 rounded-xl border text-sm text-[#242424] placeholder-gray-400 focus:outline-none transition-colors ${
                        errors.phone
                          ? 'border-red-400 focus:ring-2 focus:ring-red-400/20'
                          : 'border-[#EEEEEE] focus:border-[#FB7336] focus:ring-2 focus:ring-[#FB7336]/20'
                      }`}
                    />
                    {errors.phone && (
                      <p className="text-[11px] text-red-500 font-semibold mt-1">{errors.phone}</p>
                    )}
                  </div>

                  <div>
                    <input
                      type="text"
                      name="cityState"
                      placeholder="City / State (Optional)"
                      value={formData.cityState || ''}
                      onChange={handleInputChange}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#EEEEEE] text-sm text-[#242424] placeholder-gray-400 focus:border-[#FB7336] focus:ring-2 focus:ring-[#FB7336]/20 focus:outline-none transition-colors"
                    />
                  </div>
                </div>

                {/* Checkbox */}
                <label className="flex items-start gap-2.5 cursor-pointer pt-1 text-xs text-[#666666] select-none">
                  <input
                    type="checkbox"
                    name="wantsTaxReceipt"
                    checked={!!formData.wantsTaxReceipt}
                    onChange={handleInputChange}
                    className="mt-0.5 rounded text-[#FB7336] focus:ring-[#FB7336] border-[#EEEEEE]"
                  />
                  <span>
                    Send official 80G tax donation receipt and field impact updates directly to my email and WhatsApp.
                  </span>
                </label>
              </div>

              {errors.submit && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-600 text-xs font-semibold">
                  {errors.submit}
                </div>
              )}

              {/* Submit Button */}
              <div className="pt-2">
                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  disabled={isSubmitting}
                  className="w-full justify-center shadow-lg hover:shadow-xl font-bold rounded-xl py-3.5 text-base tracking-wide disabled:opacity-70 disabled:cursor-not-allowed"
                >
                  {isSubmitting ? (
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 border-2 border-[#242424] border-t-transparent rounded-full animate-spin" />
                      <span>Processing...</span>
                    </div>
                  ) : (
                    <>
                      <span>Proceed to Donate ₹{Number(amount || 0).toLocaleString('en-IN')}</span>
                      <ArrowRight className="w-4 h-4 ml-1" />
                    </>
                  )}
                </Button>

                {/* Security Footnote */}
                <div className="flex items-center justify-center gap-1.5 text-[11px] text-[#666666] mt-2.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                  <span>256-Bit SSL Encrypted • Statutory 80G Compliant • Zero Commission</span>
                </div>
              </div>
            </form>
          ) : (
            /* =========================================================================
               CONFIRMATION SCREEN: VERIFIED RAZORPAY PAYMENT RECEIPT
               ========================================================================= */
            <div className="space-y-4 animate-in fade-in duration-300">
              {/* Top Success Banner */}
              <div className="text-center p-5 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-2">
                <div className="w-12 h-12 rounded-full bg-emerald-500 text-white flex items-center justify-center mx-auto shadow-sm">
                  <CheckCircle2 className="w-6 h-6 stroke-[2.2]" />
                </div>
                <h3 className="font-['Arial',_Helvetica,_sans-serif] font-bold text-xl text-emerald-950">
                  Thank You for Your Donation!
                </h3>
                <p className="text-xs sm:text-sm text-emerald-800 max-w-md mx-auto leading-relaxed">
                  Thank you, <span className="font-bold text-emerald-950">{receipt?.donorName || formData.fullName || 'Generous Supporter'}</span>. Your contribution has been verified via Razorpay and recorded with ZINMATT Foundation.
                </p>
              </div>

              {/* Receipt Summary Card */}
              <div className="rounded-2xl border border-[#EEEEEE] bg-[#FFF9F5] p-4 sm:p-5 space-y-3">
                <div className="flex items-center justify-between border-b border-[#EEEEEE] pb-2.5 text-xs">
                  <span className="text-[#666666]">Razorpay Payment ID:</span>
                  <span className="font-mono font-bold text-[#FB7336]">{receipt?.paymentId || receipt?.refId}</span>
                </div>

                {receipt?.refId && receipt?.paymentId && (
                  <div className="flex items-center justify-between border-b border-[#EEEEEE] pb-2 text-xs">
                    <span className="text-[#666666]">Donation Reference:</span>
                    <span className="font-mono font-semibold text-[#242424]">{receipt.refId}</span>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <span className="text-[#666666] block">Selected Cause:</span>
                    <span className="font-bold text-[#242424]">{receipt?.cause || cause}</span>
                  </div>
                  <div>
                    <span className="text-[#666666] block">Amount Paid:</span>
                    <span className="font-bold text-[#FB7336] text-sm">
                      ₹{Number(receipt?.amount || amount || 0).toLocaleString('en-IN')}{' '}
                      <span className="text-[10px] font-normal text-[#666666]">
                        ({(receipt?.frequency || frequency) === 'monthly' ? 'Monthly' : 'One-Time'})
                      </span>
                    </span>
                  </div>
                  <div>
                    <span className="text-[#666666] block">Receipt Delivery:</span>
                    <span className="font-medium text-[#242424] truncate block">{receipt?.email}</span>
                  </div>
                  <div>
                    <span className="text-[#666666] block">Payment Status:</span>
                    <span className="text-emerald-700 font-semibold">Paid &amp; Verified</span>
                  </div>
                </div>
              </div>

              {/* Action Buttons: Done */}
              <div className="pt-1">
                <Button
                  type="button"
                  variant="primary"
                  size="md"
                  onClick={closeDonateModal}
                  className="w-full justify-center rounded-xl font-bold py-3 text-base shadow-md cursor-pointer"
                >
                  Done
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}

export default function DonateModal() {
  return (
    <DonateModalErrorBoundary>
      <DonateModalContent />
    </DonateModalErrorBoundary>
  );
}
