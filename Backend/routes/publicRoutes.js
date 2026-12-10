import express from 'express';
import crypto from 'crypto';
import Razorpay from 'razorpay';
import Donation from '../models/Donation.js';
import Volunteer from '../models/Volunteer.js';
import Inquiry from '../models/Inquiry.js';
import GalleryItem from '../models/GalleryItem.js';
import Initiative from '../models/Initiative.js';
import HomePageConfig from '../models/HomePageConfig.js';
import AboutPageConfig from '../models/AboutPageConfig.js';
import ImpactPageConfig from '../models/ImpactPageConfig.js';
import GetInvolvedConfig, { ensureGetInvolvedConfig } from '../models/GetInvolvedConfig.js';
import ContactPageConfig from '../models/ContactPageConfig.js';
import InitiativePageConfig from '../models/InitiativePageConfig.js';
import GalleryPageConfig from '../models/GalleryPageConfig.js';
import { sendDonationReceiptEmail } from '../utils/emailReceipt.js';

const router = express.Router();

/**
 * Helper to generate unique reference ID in format ZNF-YYYYMMDD-XXXX
 */
const generateReferenceId = () => {
  const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const randomDigits = Math.floor(1000 + Math.random() * 9000);
  return `ZNF-${dateStr}-${randomDigits}`;
};

// ============================================================================
// PUBLIC DONATIONS
// ============================================================================

const generateUniqueDonationReference = async () => {
  let referenceId = generateReferenceId();
  let collisionCheck = await Donation.findOne({ referenceId });
  while (collisionCheck) {
    referenceId = generateReferenceId();
    collisionCheck = await Donation.findOne({ referenceId });
  }
  return referenceId;
};

/**
 * POST /api/donations/create-order
 * Creates Razorpay order + saves pending Donation record in MongoDB
 */
router.post('/donations/create-order', async (req, res) => {
  try {
    const {
      donorName,
      fullName,
      email,
      phone,
      city,
      cityState,
      cause,
      cadence,
      frequency,
      amount,
      sendReceipt,
    } = req.body;

    const resolvedName = String(donorName || fullName || '').trim();
    const resolvedEmail = String(email || '').trim().toLowerCase();
    const resolvedPhone = String(phone || '').trim();
    const resolvedCadence = (cadence || frequency) === 'monthly' ? 'monthly' : 'one-time';
    const numAmount = Number(amount);

    if (!resolvedName || !resolvedEmail || !resolvedPhone || isNaN(numAmount) || numAmount < 1) {
      return res.status(400).json({
        success: false,
        message: 'Donor name, email, phone, and a valid amount (minimum ₹1) are required.',
      });
    }

    const keyId = process.env.RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    if (!keyId || !keySecret) {
      return res.status(500).json({
        success: false,
        message: 'Razorpay payment gateway credentials are not configured on the server.',
      });
    }

    const razorpay = new Razorpay({
      key_id: keyId,
      key_secret: keySecret,
    });

    const order = await razorpay.orders.create({
      amount: Math.round(numAmount * 100),
      currency: 'INR',
      receipt: `zinmatt_${Date.now()}`,
      notes: {
        cause: cause || 'General Fund',
        cadence: resolvedCadence,
        donorName: resolvedName,
      },
    });

    const referenceId = await generateUniqueDonationReference();

    const donation = await Donation.create({
      donorName: resolvedName,
      fullName: resolvedName,
      email: resolvedEmail,
      phone: resolvedPhone,
      city: String(city || cityState || '').trim(),
      cause: cause || 'General Fund',
      cadence: resolvedCadence,
      frequency: resolvedCadence,
      amount: numAmount,
      currency: order.currency || 'INR',
      sendReceipt: sendReceipt !== false,
      razorpayOrderId: order.id,
      referenceId,
      status: 'pending',
    });

    return res.status(201).json({
      success: true,
      keyId,
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      donationId: donation._id,
    });
  } catch (error) {
    console.error('[Razorpay Create Order Error]', error);
    return res.status(500).json({
      success: false,
      message: error?.error?.description || error.message || 'Failed to initiate payment order.',
    });
  }
});

/**
 * POST /api/donations/verify-payment & POST /api/donations/verify
 * Verifies Razorpay HMAC SHA256 signature, marks Donation as paid, and sends receipt email non-blockingly
 */
const verifyDonationPaymentHandler = async (req, res) => {
  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      donationId,
    } = req.body;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({
        success: false,
        message: 'Payment verification failed: missing Razorpay payment parameters.',
      });
    }

    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    if (!keySecret) {
      return res.status(500).json({
        success: false,
        message: 'Razorpay key secret is not configured on the server.',
      });
    }

    const expectedSignature = crypto
      .createHmac('sha256', keySecret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    const isValid =
      expectedSignature.length === razorpay_signature.length &&
      crypto.timingSafeEqual(
        Buffer.from(expectedSignature, 'utf8'),
        Buffer.from(razorpay_signature, 'utf8')
      );

    const lookupQuery = donationId
      ? { _id: donationId }
      : { razorpayOrderId: razorpay_order_id };

    if (!isValid) {
      await Donation.findOneAndUpdate(lookupQuery, {
        status: 'failed',
        razorpayOrderId: razorpay_order_id,
        razorpayPaymentId: razorpay_payment_id,
      });
      return res.status(400).json({
        success: false,
        message: 'Payment verification failed',
      });
    }

    const donation = await Donation.findOneAndUpdate(
      lookupQuery,
      {
        status: 'paid',
        razorpayOrderId: razorpay_order_id,
        razorpayPaymentId: razorpay_payment_id,
        razorpaySignature: razorpay_signature,
      },
      { new: true }
    );

    if (!donation) {
      return res.status(404).json({
        success: false,
        message: 'Donation record not found for verification.',
      });
    }

    // Non-blocking donation receipt email wrapped in try/catch
    try {
      void sendDonationReceiptEmail(donation);
    } catch (emailErr) {
      console.warn('[Donation Receipt Dispatch Warning]', emailErr?.message || emailErr);
    }

    return res.status(200).json({
      success: true,
      donation,
    });
  } catch (error) {
    console.error('[Razorpay Verify Payment Error]', error);
    return res.status(500).json({
      success: false,
      message: error.message || 'Payment verification failed',
    });
  }
};

router.post('/donations/verify-payment', verifyDonationPaymentHandler);
router.post('/donations/verify', verifyDonationPaymentHandler);

/**
 * POST /api/donations
 * Legacy pledge registration endpoint preserved
 */
router.post('/donations', async (req, res) => {
  try {
    const { fullName, email, phone, city, cityState, panNumber, cause, frequency, amount } = req.body;

    if (!fullName || !email || !phone || !amount) {
      return res.status(400).json({
        success: false,
        message: 'Full name, email, phone number, and donation amount are required.',
      });
    }

    const numAmount = Number(amount);
    if (isNaN(numAmount) || numAmount < 1) {
      return res.status(400).json({
        success: false,
        message: 'Donation amount must be at least ₹1.',
      });
    }

    // Generate unique reference ID
    let referenceId = generateReferenceId();
    let collisionCheck = await Donation.findOne({ referenceId });
    while (collisionCheck) {
      referenceId = generateReferenceId();
      collisionCheck = await Donation.findOne({ referenceId });
    }

    const donation = await Donation.create({
      fullName: fullName.trim(),
      email: email.trim().toLowerCase(),
      phone: phone.trim(),
      city: (city || cityState || '').trim(),
      panNumber: (panNumber || '').trim().toUpperCase(),
      cause: cause || 'General Fund',
      frequency: frequency === 'monthly' ? 'monthly' : 'one-time',
      amount: numAmount,
      referenceId,
      status: 'pending',
    });

    return res.status(201).json({
      success: true,
      message: 'Donation registered successfully.',
      receipt: {
        id: donation._id,
        referenceId: donation.referenceId,
        fullName: donation.fullName,
        email: donation.email,
        phone: donation.phone,
        cause: donation.cause,
        frequency: donation.frequency,
        amount: donation.amount,
        panNumber: donation.panNumber,
        status: donation.status,
        createdAt: donation.createdAt,
      },
    });
  } catch (error) {
    console.error('[Public Donation Error]', error);
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to record donation.',
    });
  }
});

// ============================================================================
// PUBLIC VOLUNTEER REGISTRATION
// ============================================================================

/**
 * POST /api/volunteers
 */
router.post('/volunteers', async (req, res) => {
  try {
    const {
      fullName,
      email,
      phone,
      mobile,
      city,
      pinCode,
      preferredInitiative,
      preferredCause,
      initiative,
      availability,
      message,
      note,
      consent,
    } = req.body;

    const resolvedMobile = String(mobile || phone || '').trim();
    const chosenCause = String(preferredCause || preferredInitiative || initiative || '').trim();
    const resolvedNote = String(note || message || '').trim();

    if (!fullName || !email || !resolvedMobile || !chosenCause) {
      return res.status(400).json({
        success: false,
        message: 'Full name, email, mobile number, and preferred cause are required.',
      });
    }

    const volunteer = await Volunteer.create({
      fullName: String(fullName).trim(),
      email: String(email).trim().toLowerCase(),
      phone: resolvedMobile,
      mobile: resolvedMobile,
      city: String(city || '').trim(),
      pinCode: String(pinCode || '').trim(),
      preferredInitiative: chosenCause,
      preferredCause: chosenCause,
      availability: String(availability || 'Flexible / Weekends').trim(),
      message: resolvedNote,
      note: resolvedNote,
      consent: consent !== false,
      status: 'pending',
    });

    return res.status(201).json({
      success: true,
      message: 'Volunteer application submitted successfully. Our team will review your application shortly.',
      volunteer,
    });
  } catch (error) {
    console.error('[Public Volunteer Error]', error);
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to submit volunteer application.',
    });
  }
});

// ============================================================================
// PUBLIC INQUIRIES & CONTACT MESSAGES
// ============================================================================

/**
 * POST /api/contact & POST /api/inquiries
 */
const createInquiryHandler = async (req, res) => {
  try {
    const { fullName, email, phone, topic, message } = req.body;

    if (!fullName || !email || !message) {
      return res.status(400).json({
        success: false,
        message: 'Full name, email, and inquiry message are required.',
      });
    }

    const inquiry = await Inquiry.create({
      fullName: String(fullName).trim(),
      email: String(email).trim().toLowerCase(),
      phone: String(phone || '').trim(),
      topic: String(topic || 'General Inquiry').trim(),
      message: String(message).trim(),
      status: 'unread',
    });

    return res.status(201).json({
      success: true,
      message: 'Your message has been received. Our team will contact you shortly.',
      inquiry,
      contactMessage: inquiry,
    });
  } catch (error) {
    console.error('[Public Contact/Inquiry Error]', error);
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to submit message.',
    });
  }
};

router.post('/contact', createInquiryHandler);
router.post('/inquiries', createInquiryHandler);

// ============================================================================
// PUBLIC GALLERY ITEMS
// ============================================================================

/**
 * GET /api/gallery
 */
router.get('/gallery', async (req, res) => {
  try {
    const items = await GalleryItem.find().sort({ createdAt: -1 });
    return res.status(200).json({ success: true, count: items.length, items });
  } catch (error) {
    console.error('[Public Gallery Error]', error);
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch gallery items.',
    });
  }
});

// ============================================================================
// PUBLIC INITIATIVES
// ============================================================================

/**
 * GET /api/initiatives
 */
router.get('/initiatives', async (req, res) => {
  try {
    const initiatives = await Initiative.find().sort({ createdAt: 1 });
    return res.status(200).json({ success: true, count: initiatives.length, initiatives });
  } catch (error) {
    console.error('[Public Initiatives Error]', error);
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch initiatives.',
    });
  }
});

// ============================================================================
// PUBLIC PAGE CONFIGURATION ENDPOINTS (Persisted in MongoDB)
// ============================================================================

/**
 * GET /api/home-config
 */
router.get('/home-config', async (req, res) => {
  try {
    const config = await HomePageConfig.ensureHomeConfig();
    return res.status(200).json({ success: true, config });
  } catch (error) {
    console.error('[Public Home Config Error]', error);
    return res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * GET /api/about-config
 */
router.get('/about-config', async (req, res) => {
  try {
    const config = await AboutPageConfig.ensureAboutConfig();
    return res.status(200).json({ success: true, config });
  } catch (error) {
    console.error('[Public About Config Error]', error);
    return res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * GET /api/impact-config
 */
router.get('/impact-config', async (req, res) => {
  try {
    let config = await ImpactPageConfig.findOne();
    if (!config) {
      config = await ImpactPageConfig.create({});
    }
    return res.status(200).json({ success: true, config });
  } catch (error) {
    console.error('[Public Impact Config Error]', error);
    return res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * GET /api/get-involved-config
 */
router.get('/get-involved-config', async (req, res) => {
  try {
    const config = await ensureGetInvolvedConfig();
    return res.status(200).json({ success: true, config });
  } catch (error) {
    console.error('[Public Get Involved Config Error]', error);
    return res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * GET /api/contact-config
 */
router.get('/contact-config', async (req, res) => {
  try {
    let config = await ContactPageConfig.findOne();
    if (!config) {
      config = await ContactPageConfig.create({});
    }
    return res.status(200).json({ success: true, config });
  } catch (error) {
    console.error('[Public Contact Config Error]', error);
    return res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * GET /api/initiative-config & GET /api/initiatives-config
 */
const getInitiativesConfigHandler = async (req, res) => {
  try {
    const config = await InitiativePageConfig.ensureInitiativesConfig();
    return res.status(200).json({ success: true, config });
  } catch (error) {
    console.error('[Public Initiative Config Error]', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

router.get('/initiative-config', getInitiativesConfigHandler);
router.get('/initiatives-config', getInitiativesConfigHandler);

/**
 * GET /api/gallery-config
 */
router.get('/gallery-config', async (req, res) => {
  try {
    let config = await GalleryPageConfig.findOne();
    if (!config) {
      config = await GalleryPageConfig.create({});
    }
    return res.status(200).json({ success: true, config });
  } catch (error) {
    console.error('[Public Gallery Config Error]', error);
    return res.status(500).json({ success: false, message: error.message });
  }
});

export default router;
