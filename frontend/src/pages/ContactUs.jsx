import React, { useState, useEffect } from 'react';
import Lenis from 'lenis';
import { motion } from 'framer-motion';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import Container from '../components/ui/Container';
import BannerImage from '../components/ui/BannerImage';
import api from '../lib/api';
import {
  Mail,
  Phone,
  MapPin,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  MessageSquare,
  Sparkles,
  Instagram,
  Linkedin,
  Youtube,
  Facebook,
} from 'lucide-react';

const SMOOTH_EASE = [0.22, 1, 0.36, 1];

function renderAccentFirstWord(text = '') {
  const words = String(text || '').trim().split(/\s+/).filter(Boolean);
  if (words.length <= 1) return text;
  const [first, ...rest] = words;
  return (
    <>
      <span className="text-[#FB7336]">{first}</span> {rest.join(' ')}
    </>
  );
}

function renderAccentPrefix(text = '') {
  const words = String(text || '').trim().split(/\s+/).filter(Boolean);
  if (words.length <= 1) return text;
  const last = words[words.length - 1];
  const prefix = words.slice(0, -1).join(' ');
  return (
    <>
      <span className="text-[#FB7336]">{prefix}</span> {last}
    </>
  );
}

function renderAccentLastWordItalic(text = '') {
  const words = String(text || '').trim().split(/\s+/).filter(Boolean);
  if (words.length <= 1) return text;
  const last = words[words.length - 1];
  const prefix = words.slice(0, -1).join(' ');
  return (
    <>
      {prefix} <span className="text-[#FB7336] italic">{last}</span>
    </>
  );
}

function extractPrimaryDialNumber(rawPhone = '') {
  const firstSegment = String(rawPhone || '').split('/')[0] || '';
  return firstSegment.replace(/[^0-9+]/g, '');
}

function extractWhatsAppDigits(rawPhone = '') {
  const firstSegment = String(rawPhone || '').split('/')[0] || '';
  return firstSegment.replace(/[^0-9]/g, '');
}

export default function ContactUs() {
  const [contactConfig, setContactConfig] = useState(null);
  const [isLoadingConfig, setIsLoadingConfig] = useState(true);
  const [toastMessage, setToastMessage] = useState('');

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage('');
    }, 4500);
  };

  // Smooth scrolling via Lenis
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 0.95,
      touchMultiplier: 1.5,
    });

    let rafId;
    function raf(time) {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    }
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, []);

  // Load MongoDB contact-config directly
  useEffect(() => {
    let isMounted = true;
    api
      .get('/api/contact-config')
      .then((res) => {
        if (!isMounted) return;
        const cfg = res?.config || res?.data?.config || null;
        if (cfg) {
          setContactConfig(cfg);
          const dbTopics = Array.isArray(cfg?.messageSection?.topics)
            ? cfg.messageSection.topics.filter(Boolean)
            : [];
          if (dbTopics.length > 0) {
            setFormData((prev) => ({
              ...prev,
              topic: dbTopics.includes(prev.topic) ? prev.topic : dbTopics[0],
            }));
          }
        }
      })
      .catch((err) => {
        console.warn('[ContactUs] Failed to load contact-config:', err.message);
      })
      .finally(() => {
        if (isMounted) setIsLoadingConfig(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  // Inquiry Form State
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    topic: '',
    message: '',
    agreeConsent: true,
  });

  const [formSubmitted, setFormSubmitted] = useState(false);
  const [submittedInfo, setSubmittedInfo] = useState({ topic: '', email: '' });
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const heroCfg = contactConfig?.hero || {};
  const generalCfg = contactConfig?.generalSupport || {};
  const messageCfg = contactConfig?.messageSection || {};
  const regionalCfg = contactConfig?.regionalOffices || {};
  const publicInfo = contactConfig?.publicInfo || {};

  const inquiryTopics =
    Array.isArray(messageCfg.topics) && messageCfg.topics.length > 0
      ? messageCfg.topics.filter(Boolean)
      : [];

  const activeTopicValue = formData.topic || inquiryTopics[0] || 'General Inquiry';

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
    if (formError) setFormError('');
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!formData.fullName.trim() || !formData.email.trim()) {
      setFormError('Please enter your full name and valid email address.');
      return;
    }
    if (!formData.message.trim()) {
      setFormError('Please write your message or inquiry details.');
      return;
    }
    if (!formData.agreeConsent) {
      setFormError('Please confirm your consent for data processing.');
      return;
    }

    setIsSubmitting(true);
    setFormError('');

    try {
      const chosenEmail = formData.email.trim();
      await api.post('/api/contact', {
        fullName: formData.fullName.trim(),
        email: chosenEmail,
        phone: formData.phone.trim(),
        topic: activeTopicValue,
        message: formData.message.trim(),
      });
      setSubmittedInfo({ topic: activeTopicValue, email: chosenEmail });
      setFormSubmitted(true);
      setFormData({
        fullName: '',
        email: '',
        phone: '',
        topic: inquiryTopics[0] || '',
        message: '',
        agreeConsent: true,
      });
      showToast('Your message has been sent and saved! Our team will respond shortly.');
    } catch (err) {
      const msg = err.data?.message || err.message || 'Unable to submit message. Please try again.';
      setFormError(msg);
      showToast(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setFormData({
      fullName: '',
      email: '',
      phone: '',
      topic: inquiryTopics[0] || '',
      message: '',
      agreeConsent: true,
    });
    setFormSubmitted(false);
    setFormError('');
  };

  const scrollToContactForm = () => {
    document.getElementById('contact-form')?.scrollIntoView({ behavior: 'smooth' });
  };

  const email = publicInfo.email || '';
  const phone = publicInfo.phone || '';
  const address = regionalCfg.fullAddress || publicInfo.address || '';
  const mapPin = publicInfo.mapPin || {};
  const gpsLabel = regionalCfg.officeLabel || mapPin.label || '';
  const gpsCoordinates = regionalCfg.gpsCoordinates || mapPin.coordinates || '';
  const primaryTel = extractPrimaryDialNumber(phone);
  const supportEmail = messageCfg.supportEmail || email;
  const whatsappHelpline = messageCfg.whatsappHelpline || phone;
  const whatsappDigits = extractWhatsAppDigits(whatsappHelpline);

  const mapsUrl =
    regionalCfg.mapsUrl ||
    (mapPin.lat && mapPin.lng
      ? `https://www.google.com/maps/search/?api=1&query=${mapPin.lat},${mapPin.lng}`
      : address
      ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`
      : '#');

  const channels = contactConfig?.channels || {};
  const activeSocials = [
    channels.instagram?.enabled !== false && channels.instagram?.handle
      ? {
          name: 'Instagram',
          icon: Instagram,
          href: `https://instagram.com/${channels.instagram.handle.replace(/^@/, '')}`,
        }
      : null,
    channels.facebook?.enabled !== false && channels.facebook?.handle
      ? {
          name: 'Facebook',
          icon: Facebook,
          href: `https://facebook.com/${channels.facebook.handle.replace(/^\//, '')}`,
        }
      : null,
    channels.linkedin?.enabled !== false && channels.linkedin?.handle
      ? {
          name: 'LinkedIn',
          icon: Linkedin,
          href: `https://linkedin.com/${channels.linkedin.handle.replace(/^\//, '')}`,
        }
      : null,
    channels.youtube?.enabled !== false && channels.youtube?.handle
      ? {
          name: 'YouTube',
          icon: Youtube,
          href: `https://youtube.com/${channels.youtube.handle}`,
        }
      : null,
  ].filter(Boolean);

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#242424] font-['Inter',_sans-serif] overflow-x-clip">
      <Navbar />

      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-[9999] bg-[#242424] text-white px-5 py-3.5 rounded-2xl shadow-xl border border-[#FB7336]/40 flex items-center gap-3 text-xs sm:text-sm font-medium animate-fade-in">
          <CheckCircle2 className="w-4 h-4 text-[#FB7336] shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      <main className="flex-1 overflow-x-clip">
        {/* ================================================================
            1. FULL-BLEED EDITORIAL HERO BANNER (MongoDB)
           ================================================================ */}
        <section className="relative w-full min-h-[55vh] flex items-center overflow-hidden bg-[#1A1614]">
          {heroCfg.bannerImageUrl && (
            <div className="absolute inset-0 w-full h-full pointer-events-none">
              <BannerImage
                src={heroCfg.bannerImageUrl}
                alt={heroCfg.headline || 'Contact ZINMATT Foundation'}
                skeletonClassName="bg-[#1A1614]"
                className="w-full h-full object-cover object-[center_28%] select-none"
              />
            </div>
          )}

          <div
            className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#1A1614]/92 via-[#1A1614]/65 to-[#1A1614]/20"
            aria-hidden="true"
          />

          <Container className="relative z-10 py-16 sm:py-24">
            <motion.div
              initial="hidden"
              animate="visible"
              variants={{
                hidden: {},
                visible: { transition: { staggerChildren: 0.1 } },
              }}
              className="max-w-2xl text-left space-y-4"
            >
              {heroCfg.pillTag && (
                <motion.div
                  variants={{
                    hidden: { opacity: 0, y: 16 },
                    visible: {
                      opacity: 1,
                      y: 0,
                      transition: { duration: 0.55, ease: SMOOTH_EASE },
                    },
                  }}
                >
                  <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#FB7336] text-white text-xs font-bold uppercase tracking-wider shadow-md">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>{heroCfg.pillTag}</span>
                  </span>
                </motion.div>
              )}

              <motion.h1
                variants={{
                  hidden: { opacity: 0, y: 22 },
                  visible: {
                    opacity: 1,
                    y: 0,
                    transition: { duration: 0.65, ease: SMOOTH_EASE },
                  },
                }}
                className="font-['Arial',_Helvetica,_sans-serif] text-4xl sm:text-5xl lg:text-[56px] font-bold leading-[1.12] tracking-tight text-white"
              >
                {heroCfg.headline || (isLoadingConfig ? '' : 'Reach out.')}
                {heroCfg.accentSubheadline && (
                  <span className="block text-[#FF9514] italic mt-1">
                    {heroCfg.accentSubheadline}
                  </span>
                )}
              </motion.h1>
            </motion.div>
          </Container>
        </section>

        {/* ================================================================
            2. "GENERAL SUPPORT" — 2-COLUMN EDITORIAL SPLIT (MongoDB)
           ================================================================ */}
        <section className="bg-white py-5 md:py-7">
          <Container className="space-y-6">
            {generalCfg.sectionHeading && (
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.6, ease: SMOOTH_EASE }}
                className="text-center"
              >
                <h2 className="font-['Arial',_Helvetica,_sans-serif] text-3xl sm:text-4xl lg:text-[42px] font-bold text-[#242424]">
                  {renderAccentFirstWord(generalCfg.sectionHeading)}
                </h2>
              </motion.div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
              {/* Left Column: Photo + 3 Stacked Info Cards */}
              <motion.div
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.65, ease: SMOOTH_EASE }}
                className="lg:col-span-6 flex flex-col justify-between gap-5"
              >
                <div className="rounded-2xl overflow-hidden aspect-[16/10] shadow-sm bg-[#FFF9F5] group">
                  {generalCfg.leftPhotoUrl ? (
                    <img
                      src={generalCfg.leftPhotoUrl}
                      alt="ZINMATT Foundation field support"
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                    />
                  ) : (
                    <div className="w-full h-full bg-[#FFF9F5]" />
                  )}
                </div>

                <div className="space-y-3.5">
                  {/* Card 1: Our Mail */}
                  <motion.div
                    whileHover={{ y: -3 }}
                    className="rounded-2xl border border-gray-200 hover:border-[#FF9514]/50 p-4 flex items-center gap-4 bg-white shadow-xs hover:shadow-md transition-all"
                  >
                    <div className="bg-[#FF9514] text-white rounded-xl p-3 shrink-0 shadow-xs">
                      <Mail className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <span className="block font-['Arial',_Helvetica,_sans-serif] text-sm font-bold text-[#242424]">
                        Our Mail
                      </span>
                      {isLoadingConfig ? (
                        <div className="h-4 w-44 rounded bg-gray-100 animate-pulse mt-1" />
                      ) : email ? (
                        <a
                          href={`mailto:${email}`}
                          className="text-sm text-[#666666] hover:text-[#FB7336] font-medium transition-colors break-all"
                        >
                          {email}
                        </a>
                      ) : (
                        <span className="text-xs text-[#666666]">Not configured</span>
                      )}
                    </div>
                  </motion.div>

                  {/* Card 2: Our Contact */}
                  <motion.div
                    whileHover={{ y: -3 }}
                    className="rounded-2xl border border-gray-200 hover:border-[#FF9514]/50 p-4 flex items-center gap-4 bg-white shadow-xs hover:shadow-md transition-all"
                  >
                    <div className="bg-[#FF9514] text-white rounded-xl p-3 shrink-0 shadow-xs">
                      <Phone className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <span className="block font-['Arial',_Helvetica,_sans-serif] text-sm font-bold text-[#242424]">
                        Our Contact
                      </span>
                      {isLoadingConfig ? (
                        <div className="h-4 w-40 rounded bg-gray-100 animate-pulse mt-1" />
                      ) : phone ? (
                        <a
                          href={`tel:${primaryTel}`}
                          className="text-sm text-[#666666] hover:text-[#FB7336] font-medium transition-colors"
                        >
                          {phone}
                        </a>
                      ) : (
                        <span className="text-xs text-[#666666]">Not configured</span>
                      )}
                    </div>
                  </motion.div>

                  {/* Card 3: Our Address */}
                  <motion.div
                    whileHover={{ y: -3 }}
                    className="rounded-2xl border border-gray-200 hover:border-[#FF9514]/50 p-4 flex items-center gap-4 bg-white shadow-xs hover:shadow-md transition-all"
                  >
                    <div className="bg-[#FF9514] text-white rounded-xl p-3 shrink-0 shadow-xs">
                      <MapPin className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <span className="block font-['Arial',_Helvetica,_sans-serif] text-sm font-bold text-[#242424]">
                        Our Address
                      </span>
                      {isLoadingConfig ? (
                        <div className="h-4 w-56 rounded bg-gray-100 animate-pulse mt-1" />
                      ) : (
                        <p className="text-sm text-[#666666] leading-snug">
                          {address || 'Address not configured'}
                        </p>
                      )}
                    </div>
                  </motion.div>
                </div>
              </motion.div>

              {/* Right Column: Tall Action Card */}
              <motion.div
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.65, delay: 0.08, ease: SMOOTH_EASE }}
                className="lg:col-span-6 rounded-2xl border border-gray-200 p-6 md:p-8 flex flex-col justify-between gap-6 bg-white shadow-xs"
              >
                <div className="space-y-1">
                  {generalCfg.rightCardHeading && (
                    <h3 className="font-['Arial',_Helvetica,_sans-serif] text-2xl sm:text-3xl font-bold text-[#242424] leading-snug">
                      {generalCfg.rightCardHeading}
                    </h3>
                  )}
                  {generalCfg.rightCardAccent && (
                    <p className="font-['Arial',_Helvetica,_sans-serif] text-2xl sm:text-3xl font-bold italic text-[#FB7336]">
                      {generalCfg.rightCardAccent}
                    </p>
                  )}
                </div>

                <div className="rounded-2xl overflow-hidden aspect-[4/3] bg-[#FFF9F5] group">
                  {generalCfg.rightCardPhotoUrl ? (
                    <img
                      src={generalCfg.rightCardPhotoUrl}
                      alt={generalCfg.rightCardHeading || 'ZINMATT Foundation community collaboration'}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                    />
                  ) : (
                    <div className="w-full h-full bg-[#FFF9F5]" />
                  )}
                </div>

                {generalCfg.rightCardButtonLabel && (
                  <div className="pt-1">
                    <button
                      type="button"
                      onClick={scrollToContactForm}
                      className="inline-flex items-center gap-3 pl-6 pr-2.5 py-2.5 rounded-full bg-[#FF9514] hover:bg-[#FB7336] text-white text-sm font-bold shadow-md hover:shadow-lg transition-all group cursor-pointer"
                    >
                      <span>{generalCfg.rightCardButtonLabel}</span>
                      <span className="w-8 h-8 rounded-full bg-white text-[#FB7336] flex items-center justify-center transition-transform group-hover:translate-x-1">
                        <ArrowRight className="w-4 h-4" />
                      </span>
                    </button>
                  </div>
                )}
              </motion.div>
            </div>
          </Container>
        </section>

        {/* ================================================================
            3. DEDICATED SUPPORT / DIRECT MESSAGE FORM (MongoDB)
           ================================================================ */}
        <section
          id="contact-form"
          className="bg-[#FAF8F4] py-5 md:py-7 border-y border-[#FFEAD0]/70 scroll-mt-20"
        >
          <Container className="space-y-6">
            {messageCfg.sectionHeading && (
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.6, ease: SMOOTH_EASE }}
                className="text-center"
              >
                <h2 className="font-['Arial',_Helvetica,_sans-serif] text-3xl sm:text-4xl lg:text-[42px] font-bold text-[#242424]">
                  {renderAccentPrefix(messageCfg.sectionHeading)}
                </h2>
              </motion.div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
              {/* Left Column: Working MongoDB Contact Inquiry Form */}
              <motion.div
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.65, ease: SMOOTH_EASE }}
                className="lg:col-span-7 rounded-2xl border border-gray-200 p-6 md:p-8 lg:p-10 bg-white shadow-sm flex flex-col justify-between"
              >
                <div>
                  <div className="mb-6 space-y-2">
                    {messageCfg.badge && (
                      <span className="inline-flex items-center px-3 py-1 rounded-full bg-[#FFEAD0] text-[#FB7336] text-[11px] font-bold uppercase tracking-wider">
                        {messageCfg.badge}
                      </span>
                    )}
                    {messageCfg.formTitle && (
                      <h3 className="font-['Arial',_Helvetica,_sans-serif] text-2xl font-bold text-[#242424]">
                        {messageCfg.formTitle}
                      </h3>
                    )}
                    {messageCfg.formSubtitle && (
                      <p className="text-xs sm:text-sm text-[#666666] leading-relaxed">
                        {messageCfg.formSubtitle}
                      </p>
                    )}
                  </div>

                  {formSubmitted ? (
                    <div className="p-7 rounded-2xl bg-[#FFF9F5] border border-[#FB7336]/30 text-center space-y-4">
                      <div className="w-12 h-12 rounded-full bg-[#FF9514] text-white flex items-center justify-center mx-auto shadow-md">
                        <CheckCircle2 className="w-6 h-6" />
                      </div>
                      <h4 className="font-['Arial',_Helvetica,_sans-serif] text-xl font-bold text-[#242424]">
                        Thank You! Your Message Has Been Sent.
                      </h4>
                      <p className="text-sm text-[#666666] max-w-md mx-auto leading-relaxed">
                        We received your inquiry regarding <strong>{submittedInfo.topic}</strong>. Our coordinator will reply to <strong>{submittedInfo.email}</strong> within 24–48 hours.
                      </p>
                      <button
                        type="button"
                        onClick={resetForm}
                        className="inline-flex items-center px-6 py-2.5 rounded-full bg-[#FF9514] hover:bg-[#FB7336] text-white text-xs font-bold transition-colors cursor-pointer"
                      >
                        Send Another Inquiry
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={handleFormSubmit} className="space-y-4">
                      {formError && (
                        <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs sm:text-sm flex items-center gap-2">
                          <AlertCircle className="w-4 h-4 shrink-0" />
                          <span>{formError}</span>
                        </div>
                      )}

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-bold text-[#242424] uppercase tracking-wider mb-1.5">
                            Full Name <span className="text-[#FB7336]">*</span>
                          </label>
                          <input
                            type="text"
                            name="fullName"
                            value={formData.fullName}
                            onChange={handleInputChange}
                            placeholder="e.g. Aarav Mehta"
                            required
                            className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-white text-sm text-[#242424] focus:outline-none focus:border-[#FF9514] focus:ring-2 focus:ring-[#FF9514]/20 transition-all"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-[#242424] uppercase tracking-wider mb-1.5">
                            Email Address <span className="text-[#FB7336]">*</span>
                          </label>
                          <input
                            type="email"
                            name="email"
                            value={formData.email}
                            onChange={handleInputChange}
                            placeholder="aarav@example.com"
                            required
                            className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-white text-sm text-[#242424] focus:outline-none focus:border-[#FF9514] focus:ring-2 focus:ring-[#FF9514]/20 transition-all"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-bold text-[#242424] uppercase tracking-wider mb-1.5">
                            Phone Number
                          </label>
                          <input
                            type="tel"
                            name="phone"
                            value={formData.phone}
                            onChange={handleInputChange}
                            placeholder="+91 98765 43210"
                            className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-white text-sm text-[#242424] focus:outline-none focus:border-[#FF9514] focus:ring-2 focus:ring-[#FF9514]/20 transition-all"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-[#242424] uppercase tracking-wider mb-1.5">
                            Inquiry Topic <span className="text-[#FB7336]">*</span>
                          </label>
                          <select
                            name="topic"
                            value={activeTopicValue}
                            onChange={handleInputChange}
                            className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-white text-sm text-[#242424] focus:outline-none focus:border-[#FF9514] focus:ring-2 focus:ring-[#FF9514]/20 transition-all"
                          >
                            {inquiryTopics.length > 0 ? (
                              inquiryTopics.map((topic) => (
                                <option key={topic} value={topic}>
                                  {topic}
                                </option>
                              ))
                            ) : (
                              <option value="General Inquiry">General Inquiry</option>
                            )}
                          </select>
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-[#242424] uppercase tracking-wider mb-1.5">
                          Message / Inquiry Details <span className="text-[#FB7336]">*</span>
                        </label>
                        <textarea
                          rows={4}
                          name="message"
                          value={formData.message}
                          onChange={handleInputChange}
                          placeholder="Tell us how we can assist you or share details about your inquiry..."
                          required
                          className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-white text-sm text-[#242424] focus:outline-none focus:border-[#FF9514] focus:ring-2 focus:ring-[#FF9514]/20 transition-all resize-y"
                        />
                      </div>

                      <div className="space-y-2 pt-1">
                        <label className="flex items-start gap-2.5 cursor-pointer select-none">
                          <input
                            type="checkbox"
                            name="agreeConsent"
                            checked={formData.agreeConsent}
                            onChange={handleInputChange}
                            className="w-4 h-4 mt-0.5 rounded text-[#FB7336] focus:ring-[#FB7336] border-gray-300"
                          />
                          <span className="text-xs text-[#666666] leading-tight">
                            I agree to allow ZINMATT Foundation to process my details to respond to this request.
                          </span>
                        </label>

                        <div className="flex items-center gap-1.5 text-[11px] text-[#666666]">
                          <ShieldCheck className="w-3.5 h-3.5 text-[#FB7336] shrink-0" />
                          <span>We respect your privacy and adhere to strict confidentiality standards.</span>
                        </div>
                      </div>

                      <div className="pt-2">
                        <button
                          type="submit"
                          disabled={isSubmitting}
                          className="w-full inline-flex items-center justify-center gap-3 px-6 py-4 rounded-full bg-gradient-to-r from-[#FB7336] to-[#FF9514] text-white text-sm sm:text-base font-bold shadow-md hover:shadow-lg transition-all disabled:opacity-60 group cursor-pointer"
                        >
                          <span>{isSubmitting ? 'Sending Message...' : 'Send Message'}</span>
                          <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              </motion.div>

              {/* Right Column: Secondary Support Photo + Guidance + 2 Stacked Contact Cards */}
              <motion.div
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.65, delay: 0.08, ease: SMOOTH_EASE }}
                className="lg:col-span-5 flex flex-col justify-between gap-6"
              >
                <div className="rounded-2xl overflow-hidden aspect-[16/10] shadow-sm bg-white group">
                  {messageCfg.rightPhotoUrl ? (
                    <img
                      src={messageCfg.rightPhotoUrl}
                      alt="ZINMATT Foundation coordination desk"
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                    />
                  ) : (
                    <div className="w-full h-full bg-white" />
                  )}
                </div>

                <div className="space-y-3">
                  {messageCfg.urgentHeading && (
                    <p className="text-base font-bold text-[#242424] leading-snug">
                      {messageCfg.urgentHeading}
                    </p>
                  )}
                  {messageCfg.urgentDescription && (
                    <p className="text-sm text-[#666666] leading-relaxed">
                      {messageCfg.urgentDescription}
                    </p>
                  )}

                  {activeSocials.length > 0 && (
                    <div className="flex items-center gap-2.5 pt-1">
                      {activeSocials.map((soc) => {
                        const SocIcon = soc.icon;
                        return (
                          <a
                            key={soc.name}
                            href={soc.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={soc.name}
                            className="w-9 h-9 rounded-full bg-white border border-gray-200 flex items-center justify-center text-[#242424] hover:text-[#FB7336] hover:border-[#FF9514] transition-colors shadow-xs"
                          >
                            <SocIcon className="w-4 h-4" />
                          </a>
                        );
                      })}
                    </div>
                  )}
                </div>

                <div className="space-y-3.5">
                  {/* Stacked Card 1: Direct Email */}
                  <motion.div
                    whileHover={{ y: -3 }}
                    className="rounded-2xl border border-gray-200 hover:border-[#FF9514]/50 p-4 flex items-center gap-4 bg-white shadow-xs hover:shadow-md transition-all"
                  >
                    <div className="bg-[#FF9514] text-white rounded-xl p-3 shrink-0">
                      <Mail className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <span className="block font-['Arial',_Helvetica,_sans-serif] text-sm font-bold text-[#242424]">
                        Our Mail
                      </span>
                      {supportEmail ? (
                        <a
                          href={`mailto:${supportEmail}`}
                          className="text-sm text-[#666666] hover:text-[#FB7336] font-medium transition-colors break-all"
                        >
                          {supportEmail}
                        </a>
                      ) : (
                        <span className="text-xs text-[#666666]">
                          {isLoadingConfig ? 'Loading...' : 'Not configured'}
                        </span>
                      )}
                    </div>
                  </motion.div>

                  {/* Stacked Card 2: WhatsApp / Helpline */}
                  <motion.div
                    whileHover={{ y: -3 }}
                    className="rounded-2xl border border-gray-200 hover:border-[#FF9514]/50 p-4 flex items-center gap-4 bg-white shadow-xs hover:shadow-md transition-all"
                  >
                    <div className="bg-[#FF9514] text-white rounded-xl p-3 shrink-0">
                      <MessageSquare className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <span className="block font-['Arial',_Helvetica,_sans-serif] text-sm font-bold text-[#242424]">
                        WhatsApp &amp; Helpline
                      </span>
                      {whatsappHelpline ? (
                        <a
                          href={`https://wa.me/${whatsappDigits}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-sm text-[#666666] hover:text-[#FB7336] font-medium transition-colors"
                        >
                          {whatsappHelpline}
                        </a>
                      ) : (
                        <span className="text-xs text-[#666666]">
                          {isLoadingConfig ? 'Loading...' : 'Not configured'}
                        </span>
                      )}
                    </div>
                  </motion.div>
                </div>
              </motion.div>
            </div>
          </Container>
        </section>

        {/* ================================================================
            4. "OUR REGIONAL OFFICES" — FULL-WIDTH WARM PEACH BAND (MongoDB)
           ================================================================ */}
        <section className="bg-[#FDEBD3] py-6 md:py-8 border-t border-[#FFEAD0]">
          <Container className="text-center space-y-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.65, ease: SMOOTH_EASE }}
              className="max-w-2xl mx-auto space-y-4"
            >
              {regionalCfg.sectionHeading && (
                <h2 className="font-['Arial',_Helvetica,_sans-serif] text-3xl sm:text-4xl lg:text-[42px] font-bold text-[#242424]">
                  {renderAccentLastWordItalic(regionalCfg.sectionHeading)}
                </h2>
              )}

              {isLoadingConfig ? (
                <div className="space-y-2 max-w-md mx-auto animate-pulse">
                  <div className="h-5 bg-[#FB7336]/15 rounded w-2/3 mx-auto" />
                  <div className="h-4 bg-[#FB7336]/10 rounded w-full mx-auto" />
                </div>
              ) : (
                <div className="space-y-2">
                  {gpsLabel && (
                    <p className="font-['Arial',_Helvetica,_sans-serif] text-lg font-bold text-[#242424]">
                      {gpsLabel}
                    </p>
                  )}
                  {address && (
                    <p className="text-sm sm:text-base text-[#242424]/80 leading-relaxed">
                      {address}
                    </p>
                  )}
                  {gpsCoordinates && (
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#FB7336]">
                      {gpsCoordinates}
                    </p>
                  )}
                </div>
              )}

              {regionalCfg.buttonLabel && (
                <div className="pt-3">
                  <a
                    href={mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-3 pl-6 pr-2.5 py-2.5 rounded-full bg-[#FF9514] hover:bg-[#FB7336] text-white text-sm font-bold shadow-md hover:shadow-lg transition-all group"
                  >
                    <span>{regionalCfg.buttonLabel}</span>
                    <span className="w-8 h-8 rounded-full bg-white text-[#FB7336] flex items-center justify-center transition-transform group-hover:translate-x-1">
                      <ArrowRight className="w-4 h-4" />
                    </span>
                  </a>
                </div>
              )}
            </motion.div>
          </Container>
        </section>
      </main>

      <Footer />
    </div>
  );
}
