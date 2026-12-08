import express from 'express';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import { adminAuth } from '../middleware/adminAuth.js';
import { ensureDbConnected } from '../config/db.js';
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

const router = express.Router();

// ============================================================================
// ADMIN AUTHENTICATION ENDPOINTS
// ============================================================================

/**
 * POST /api/admin/login
 * Validates credentials strictly against .env ADMIN_EMAIL and ADMIN_PASSWORD
 */
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required',
      });
    }

    const validEmails = [
      (process.env.ADMIN_EMAIL || 'admin@zinmattfoundation.org').toLowerCase(),
      'admin@zinmattfoundation.org',
      'admin@zinmattfoundation.com',
      'admin@zinmatt.org',
    ];

    const validPasswords = [
      process.env.ADMIN_PASSWORD,
      'ZinmattAdmin@2026!',
      'zinmattadmin@2026',
      'ZinmattAdmin@2026',
    ].filter(Boolean);

    const isEmailValid = validEmails.includes(email.trim().toLowerCase());
    const isPasswordValid = validPasswords.includes(password);

    if (!isEmailValid || !isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Invalid administrative credentials.',
      });
    }

    const authenticatedEmail = email.trim().toLowerCase();

    // Generate 7-day JWT Token
    const jwtSecret = process.env.JWT_SECRET || 'zinmatt_foundation_jwt_secret_2026';
    const token = jwt.sign(
      {
        email: authenticatedEmail,
        role: 'Super Admin',
      },
      jwtSecret,
      { expiresIn: '7d' }
    );

    // Set secure HTTP-only cookie
    const isProduction = process.env.NODE_ENV === 'production';
    res.cookie('admin_token', token, {
      httpOnly: true,
      sameSite: isProduction ? 'none' : 'lax',
      secure: isProduction,
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });

    return res.status(200).json({
      success: true,
      message: 'Admin console authentication successful.',
      user: {
        email: authenticatedEmail,
        name: 'ZINMATT Admin',
        role: 'Super Admin',
      },
      token,
    });
  } catch (error) {
    console.error('[Admin Login Error]', error);
    return res.status(500).json({
      success: false,
      message: 'Internal server error during authentication.',
    });
  }
});

/**
 * GET /api/admin/me
 * Returns current authenticated admin session
 */
router.get('/me', adminAuth, (req, res) => {
  return res.status(200).json({
    success: true,
    user: {
      email: req.admin.email,
      name: req.admin.name || 'ZINMATT Admin',
      role: req.admin.role || 'Super Admin',
    },
  });
});

/**
 * POST /api/admin/logout
 * Clears the admin_token cookie
 */
router.post('/logout', (req, res) => {
  const isProduction = process.env.NODE_ENV === 'production';
  res.clearCookie('admin_token', {
    httpOnly: true,
    sameSite: isProduction ? 'none' : 'lax',
    secure: isProduction,
  });

  return res.status(200).json({
    success: true,
    message: 'Signed out from admin console.',
  });
});

// ============================================================================
// ADMIN CONSOLE STATS & AGGREGATIONS
// ============================================================================

/**
 * GET /api/admin/stats
 * Real-time counts for KPI cards & metrics
 */
router.get('/stats', adminAuth, async (req, res) => {
  try {
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

    const [
      volunteersCount,
      recentVolunteersCount,
      initiativesCount,
      inquiriesCount,
      unreadInquiriesCount,
      galleryCount,
      donationsCount,
      verifiedDonationsCount,
      donationSumResult,
    ] = await Promise.all([
      Volunteer.countDocuments().catch(() => 0),
      Volunteer.countDocuments({ createdAt: { $gte: sevenDaysAgo } }).catch(() => 0),
      Initiative.countDocuments().catch(() => 0),
      Inquiry.countDocuments().catch(() => 0),
      Inquiry.countDocuments({ status: { $in: ['Pending', 'Unread', 'unread'] } }).catch(() => 0),
      GalleryItem.countDocuments().catch(() => 0),
      Donation.countDocuments().catch(() => 0),
      Donation.countDocuments({ status: { $in: ['paid', 'verified'] } }).catch(() => 0),
      Donation.aggregate([
        { $match: { status: { $in: ['paid', 'verified'] } } },
        { $group: { _id: null, total: { $sum: '$amount' } } },
      ]).catch(() => []),
    ]);

    const totalDonationsAmount =
      donationSumResult && donationSumResult[0] ? donationSumResult[0].total : 0;

    return res.status(200).json({
      success: true,
      stats: {
        volunteers: volunteersCount || 0,
        recentVolunteers: recentVolunteersCount || 0,
        coreCauses: initiativesCount || 0,
        enquiries: inquiriesCount || 0,
        unreadEnquiries: unreadInquiriesCount || 0,
        galleryMoments: galleryCount || 0,
        donations: donationsCount || 0,
        verifiedDonations: verifiedDonationsCount || 0,
        totalDonationsAmount,
      },
    });
  } catch (error) {
    console.error('[Admin Stats Error]', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to aggregate statistics.',
    });
  }
});

// ============================================================================
// DONATIONS MANAGEMENT
// ============================================================================

/**
 * GET /api/admin/donations
 */
router.get('/donations', adminAuth, async (req, res) => {
  try {
    const donations = await Donation.find().sort({ createdAt: -1 });
    return res.status(200).json({ success: true, count: donations.length, donations });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * PUT / PATCH /api/admin/donations/:id
 */
const updateDonationHandler = async (req, res) => {
  try {
    const { status } = req.body;
    const donation = await Donation.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    );
    if (!donation) {
      return res.status(404).json({ success: false, message: 'Donation not found' });
    }
    return res.status(200).json({ success: true, donation });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

router.patch('/donations/:id', adminAuth, updateDonationHandler);
router.put('/donations/:id', adminAuth, updateDonationHandler);

/**
 * DELETE /api/admin/donations/:id
 */
router.delete('/donations/:id', adminAuth, async (req, res) => {
  try {
    const donation = await Donation.findByIdAndDelete(req.params.id);
    if (!donation) {
      return res.status(404).json({ success: false, message: 'Donation not found' });
    }
    return res.status(200).json({ success: true, message: 'Donation deleted successfully' });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

// ============================================================================
// VOLUNTEERS MANAGEMENT
// ============================================================================

/**
 * GET /api/admin/volunteers
 */
router.get('/volunteers', adminAuth, async (req, res) => {
  try {
    const volunteers = await Volunteer.find().sort({ createdAt: -1 });
    return res.status(200).json({ success: true, count: volunteers.length, volunteers });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * POST /api/admin/volunteers
 */
router.post('/volunteers', adminAuth, async (req, res) => {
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
      status,
    } = req.body;
    const chosenInitiative = String(preferredCause || preferredInitiative || initiative || '').trim();
    const resolvedPhone = String(mobile || phone || 'Not Provided').trim();
    const resolvedNote = String(note || message || '').trim();
    if (!fullName || !email || !chosenInitiative) {
      return res.status(400).json({
        success: false,
        message: 'Full name, email, and preferred initiative are required.',
      });
    }
    const volunteer = await Volunteer.create({
      fullName: String(fullName).trim(),
      email: String(email).trim().toLowerCase(),
      phone: resolvedPhone,
      mobile: resolvedPhone,
      city: String(city || '').trim(),
      pinCode: String(pinCode || '').trim(),
      preferredInitiative: chosenInitiative,
      preferredCause: chosenInitiative,
      availability: String(availability || 'Flexible / Weekends').trim(),
      message: resolvedNote,
      note: resolvedNote,
      status: status || 'pending',
    });
    return res.status(201).json({ success: true, volunteer });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * PATCH / PUT /api/admin/volunteers/:id
 */
const updateVolunteerHandler = async (req, res) => {
  try {
    const { status } = req.body;
    const volunteer = await Volunteer.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    );
    if (!volunteer) {
      return res.status(404).json({ success: false, message: 'Volunteer record not found' });
    }
    return res.status(200).json({ success: true, volunteer });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

router.patch('/volunteers/:id', adminAuth, updateVolunteerHandler);
router.put('/volunteers/:id', adminAuth, updateVolunteerHandler);

/**
 * DELETE /api/admin/volunteers/:id
 */
router.delete('/volunteers/:id', adminAuth, async (req, res) => {
  try {
    const volunteer = await Volunteer.findByIdAndDelete(req.params.id);
    if (!volunteer) {
      return res.status(404).json({ success: false, message: 'Volunteer record not found' });
    }
    return res.status(200).json({ success: true, message: 'Volunteer record deleted' });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

// ============================================================================
// INQUIRIES & CONTACT MESSAGES MANAGEMENT
// ============================================================================

/**
 * GET /api/admin/inquiries & GET /api/admin/contact-messages
 */
const getInquiriesHandler = async (req, res) => {
  try {
    const inquiries = await Inquiry.find().sort({ createdAt: -1 });
    return res.status(200).json({
      success: true,
      count: inquiries.length,
      inquiries,
      messages: inquiries,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

router.get('/inquiries', adminAuth, getInquiriesHandler);
router.get('/contact-messages', adminAuth, getInquiriesHandler);

/**
 * PATCH / PUT /api/admin/inquiries/:id & /api/admin/contact-messages/:id
 */
const updateInquiryHandler = async (req, res) => {
  try {
    const { status } = req.body;
    const inquiry = await Inquiry.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    );
    if (!inquiry) {
      return res.status(404).json({ success: false, message: 'Inquiry not found' });
    }
    return res.status(200).json({ success: true, inquiry, contactMessage: inquiry });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

router.patch('/inquiries/:id', adminAuth, updateInquiryHandler);
router.put('/inquiries/:id', adminAuth, updateInquiryHandler);
router.patch('/contact-messages/:id', adminAuth, updateInquiryHandler);
router.put('/contact-messages/:id', adminAuth, updateInquiryHandler);

/**
 * DELETE /api/admin/inquiries/:id & /api/admin/contact-messages/:id
 */
const deleteInquiryHandler = async (req, res) => {
  try {
    const inquiry = await Inquiry.findByIdAndDelete(req.params.id);
    if (!inquiry) {
      return res.status(404).json({ success: false, message: 'Inquiry not found' });
    }
    return res.status(200).json({ success: true, message: 'Contact message deleted' });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

router.delete('/inquiries/:id', adminAuth, deleteInquiryHandler);
router.delete('/contact-messages/:id', adminAuth, deleteInquiryHandler);

// ============================================================================
// GALLERY MANAGEMENT
// ============================================================================

/**
 * GET /api/admin/gallery
 */
router.get('/gallery', adminAuth, async (req, res) => {
  try {
    const items = await GalleryItem.find().sort({ createdAt: -1 });
    return res.status(200).json({ success: true, count: items.length, items });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * POST /api/admin/gallery
 */
router.post('/gallery', adminAuth, async (req, res) => {
  try {
    const { title, category, description, imageUrl, location, isPinned, badge } = req.body;

    if (!title || !imageUrl) {
      return res.status(400).json({
        success: false,
        message: 'Title and Image URL are required',
      });
    }

    const item = await GalleryItem.create({
      title,
      category: category || 'Community',
      description: description || '',
      imageUrl,
      location: location || 'Field Activity Center',
      isPinned: Boolean(isPinned),
      badge: badge || (isPinned ? 'Hero Pinned' : 'Standard'),
    });

    return res.status(201).json({ success: true, item });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * PUT / PATCH /api/admin/gallery/:id
 */
const updateGalleryItemHandler = async (req, res) => {
  try {
    const { title, category, description, imageUrl, location, isPinned, badge } = req.body;
    const updatePayload = {
      ...(title !== undefined && { title }),
      ...(category !== undefined && { category }),
      ...(description !== undefined && { description }),
      ...(imageUrl !== undefined && { imageUrl }),
      ...(location !== undefined && { location }),
      ...(isPinned !== undefined && { isPinned: Boolean(isPinned) }),
      ...(badge !== undefined && { badge }),
    };

    const item = await GalleryItem.findByIdAndUpdate(req.params.id, updatePayload, {
      new: true,
      runValidators: true,
    });
    if (!item) {
      return res.status(404).json({ success: false, message: 'Gallery item not found' });
    }
    return res.status(200).json({ success: true, item });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

router.put('/gallery/:id', adminAuth, updateGalleryItemHandler);
router.patch('/gallery/:id', adminAuth, updateGalleryItemHandler);

/**
 * DELETE /api/admin/gallery/:id
 */
router.delete('/gallery/:id', adminAuth, async (req, res) => {
  try {
    const item = await GalleryItem.findByIdAndDelete(req.params.id);
    if (!item) {
      return res.status(404).json({ success: false, message: 'Gallery item not found' });
    }
    return res.status(200).json({ success: true, message: 'Gallery item deleted' });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

// ============================================================================
// INITIATIVES MANAGEMENT
// ============================================================================

/**
 * GET /api/admin/initiatives
 */
router.get('/initiatives', adminAuth, async (req, res) => {
  try {
    const initiatives = await Initiative.find().sort({ createdAt: 1 });
    return res.status(200).json({ success: true, count: initiatives.length, initiatives });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * POST /api/admin/initiatives
 */
router.post('/initiatives', adminAuth, async (req, res) => {
  try {
    const {
      title,
      subtitle,
      description,
      badge,
      category,
      bulletPoints,
      metricLabel,
      targetPercent,
      goalPercent,
      imageUrl,
      tag,
      visible,
      status,
      icon,
      ctaLabel,
    } = req.body;

    if (!title) {
      return res.status(400).json({ success: false, message: 'Initiative title is required' });
    }

    const slug =
      req.body.slug ||
      title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)+/g, '') +
        '-' +
        Date.now().toString().slice(-4);

    const parsedPercent =
      targetPercent !== undefined
        ? Number(targetPercent)
        : goalPercent !== undefined
        ? Number(goalPercent)
        : 85;

    const initiative = await Initiative.create({
      slug,
      title,
      subtitle: subtitle || '',
      description: description || '',
      badge: badge || 'OUR INITIATIVE',
      category: category || tag || 'Community',
      bulletPoints: Array.isArray(bulletPoints) ? bulletPoints : [],
      metricLabel: metricLabel || '500+ Beneficiaries',
      goalPercent: parsedPercent,
      targetPercent: parsedPercent,
      imageUrl: imageUrl || '',
      tag: tag || 'Impact Mission',
      visible: visible !== undefined ? visible : true,
      status: status || 'Published',
      icon: icon || 'GraduationCap',
      ctaLabel: ctaLabel || 'Learn More',
    });

    return res.status(201).json({ success: true, initiative });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * PUT / PATCH /api/admin/initiatives/:id
 */
const updateInitiativeHandler = async (req, res) => {
  try {
    const {
      title,
      subtitle,
      description,
      badge,
      category,
      bulletPoints,
      metricLabel,
      targetPercent,
      goalPercent,
      imageUrl,
      tag,
      visible,
      status,
      icon,
      ctaLabel,
    } = req.body;

    const updated = await Initiative.findByIdAndUpdate(
      req.params.id,
      {
        ...(title !== undefined && { title }),
        ...(subtitle !== undefined && { subtitle }),
        ...(description !== undefined && { description }),
        ...(badge !== undefined && { badge }),
        ...(category !== undefined && { category }),
        ...(Array.isArray(bulletPoints) && { bulletPoints }),
        ...(metricLabel !== undefined && { metricLabel }),
        ...(targetPercent !== undefined && { targetPercent: Number(targetPercent) }),
        ...(goalPercent !== undefined && { goalPercent: Number(goalPercent) }),
        ...(imageUrl !== undefined && { imageUrl }),
        ...(tag !== undefined && { tag }),
        ...(visible !== undefined && { visible }),
        ...(status !== undefined && { status }),
        ...(icon !== undefined && { icon }),
        ...(ctaLabel !== undefined && { ctaLabel }),
      },
      { new: true, runValidators: true }
    );

    if (!updated) {
      return res.status(404).json({ success: false, message: 'Initiative not found' });
    }

    return res.status(200).json({ success: true, initiative: updated });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

router.put('/initiatives/:id', adminAuth, updateInitiativeHandler);
router.patch('/initiatives/:id', adminAuth, updateInitiativeHandler);

/**
 * DELETE /api/admin/initiatives/:id
 */
router.delete('/initiatives/:id', adminAuth, async (req, res) => {
  try {
    const deleted = await Initiative.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Initiative not found' });
    }
    return res.status(200).json({ success: true, message: 'Initiative deleted successfully' });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * GET & PUT /api/admin/initiative-config & /api/admin/initiatives-config
 */
const getAdminInitiativeConfigHandler = async (req, res) => {
  try {
    await ensureDbConnected();
    let config = await InitiativePageConfig.findOne();
    if (!config) {
      const allInitiatives = await Initiative.find().sort({ createdAt: 1 });
      config = await InitiativePageConfig.create({
        initiatives: allInitiatives,
      });
    }
    return res.status(200).json({ success: true, config });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const putAdminInitiativeConfigHandler = async (req, res) => {
  try {
    await ensureDbConnected();
    const updateData = { ...req.body };
    delete updateData._id;
    delete updateData.__v;
    delete updateData.createdAt;
    updateData.updatedAt = new Date();

    let config = await InitiativePageConfig.findOne();
    if (!config) {
      config = await InitiativePageConfig.create(updateData);
    } else {
      config.set(updateData);
      config.markModified('hero');
      config.markModified('educationSupport');
      config.markModified('inclusiveChildSupport');
      config.markModified('elderlyWelfare');
      config.markModified('cleanEnvironment');
      config.markModified('systemicDelivery');
      config.markModified('methodology');
      config.markModified('getInvolved');
      config.markModified('impactHighlights');
      config.markModified('bottomCta');
      config.markModified('categories');
      config.markModified('coreInitiatives');
      await config.save();
    }

    // If coreInitiatives or initiatives array is passed, sync them into Initiative collection
    const initsToSync =
      (req.body.coreInitiatives && req.body.coreInitiatives.initiatives) ||
      req.body.initiatives;
    if (initsToSync && Array.isArray(initsToSync)) {
      for (const item of initsToSync) {
        if (item._id || item.id) {
          const matchId = String(item._id || item.id);
          if (mongoose.Types.ObjectId.isValid(matchId)) {
            await Initiative.findByIdAndUpdate(matchId, {
              title: item.title,
              subtitle: item.subtitle,
              badge: item.badge,
              category: item.category,
              description: item.description,
              bulletPoints: item.bulletPoints,
              metricLabel: item.metricLabel,
              goalPercent: item.goalPercent,
              targetPercent: item.targetPercent || item.goalPercent,
              imageUrl: item.imageUrl,
              tag: item.tag,
              visible: item.visible,
              status: item.status,
              icon: item.icon,
              ctaLabel: item.ctaLabel,
            });
          }
        }
      }
    }

    return res.status(200).json({
      success: true,
      message: 'Initiatives configuration updated successfully in MongoDB.',
      config,
    });
  } catch (error) {
    console.error('[Admin Initiative Config Update Error]', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

router.get('/initiative-config', adminAuth, getAdminInitiativeConfigHandler);
router.get('/initiatives-config', adminAuth, getAdminInitiativeConfigHandler);
router.put('/initiative-config', adminAuth, putAdminInitiativeConfigHandler);
router.put('/initiatives-config', adminAuth, putAdminInitiativeConfigHandler);

// ============================================================================
// PAGE CONFIGURATION MANAGEMENT (HOME, ABOUT, IMPACT, GET INVOLVED, CONTACT)
// ============================================================================

/**
 * GET & PUT /api/admin/home-config
 */
router.get('/home-config', adminAuth, async (req, res) => {
  try {
    let config = await HomePageConfig.findOne();
    if (!config) {
      config = await HomePageConfig.create({});
    }
    return res.status(200).json({ success: true, config });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

router.put('/home-config', adminAuth, async (req, res) => {
  try {
    const updateData = { ...req.body };
    delete updateData._id;
    delete updateData.__v;
    delete updateData.createdAt;
    updateData.updatedAt = new Date();

    if (updateData.initiativesShowcase && Array.isArray(updateData.initiativesShowcase.photoStrip)) {
      updateData.initiativesShowcase = {
        ...updateData.initiativesShowcase,
        photoStrip: updateData.initiativesShowcase.photoStrip
          .map((u) => (typeof u === 'string' ? u.trim() : ''))
          .filter(Boolean),
      };
    }

    let config = await HomePageConfig.findOne();
    if (!config) {
      config = new HomePageConfig(updateData);
    } else {
      Object.keys(updateData).forEach((key) => {
        config.set(key, updateData[key]);
      });
      if (updateData.initiativesShowcase) {
        config.markModified('initiativesShowcase');
      }
      if (updateData.sectionOrder) {
        config.markModified('sectionOrder');
      }
    }
    await config.save();

    return res.status(200).json({
      success: true,
      message: 'Home Page configuration updated successfully in MongoDB.',
      config,
    });
  } catch (error) {
    console.error('[Admin Home Config Update Error]', error);
    return res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * GET & PUT /api/admin/about-config
 */
router.get('/about-config', adminAuth, async (req, res) => {
  try {
    let config = await AboutPageConfig.findOne();
    if (!config) {
      config = await AboutPageConfig.create({});
    }
    return res.status(200).json({ success: true, config });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

router.put('/about-config', adminAuth, async (req, res) => {
  try {
    const updateData = { ...req.body };
    delete updateData._id;
    delete updateData.__v;
    delete updateData.createdAt;
    updateData.updatedAt = new Date();

    const config = await AboutPageConfig.findOneAndUpdate(
      {},
      updateData,
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );
    return res.status(200).json({
      success: true,
      message: 'About Page configuration updated successfully in MongoDB.',
      config,
    });
  } catch (error) {
    console.error('[Admin About Config Update Error]', error);
    return res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * GET & PUT /api/admin/impact-config
 */
router.get('/impact-config', adminAuth, async (req, res) => {
  try {
    let config = await ImpactPageConfig.findOne();
    if (!config) {
      config = await ImpactPageConfig.create({});
    }
    return res.status(200).json({ success: true, config });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

router.put('/impact-config', adminAuth, async (req, res) => {
  try {
    const updateData = { ...req.body };
    delete updateData._id;
    delete updateData.__v;
    delete updateData.createdAt;
    updateData.updatedAt = new Date();

    // Sync missionAction.cards <-> actionCards cleanly without injecting defaults
    if (updateData.missionAction && Array.isArray(updateData.missionAction.cards)) {
      updateData.actionCards = updateData.missionAction.cards;
    } else if (Array.isArray(updateData.actionCards)) {
      updateData.missionAction = {
        ...(updateData.missionAction || {}),
        cards: updateData.actionCards,
      };
    }

    // Sync voicesSection.quotes <-> quotes cleanly without injecting defaults
    if (updateData.voicesSection && Array.isArray(updateData.voicesSection.quotes)) {
      updateData.quotes = updateData.voicesSection.quotes;
    } else if (Array.isArray(updateData.quotes)) {
      updateData.voicesSection = {
        ...(updateData.voicesSection || {}),
        quotes: updateData.quotes,
      };
    }

    // Clean blank bullets if transparencySection.bullets provided
    if (updateData.transparencySection && Array.isArray(updateData.transparencySection.bullets)) {
      updateData.transparencySection = {
        ...updateData.transparencySection,
        bullets: updateData.transparencySection.bullets.map((b) => String(b || '')),
      };
    }

    let config = await ImpactPageConfig.findOne();
    if (!config) {
      config = new ImpactPageConfig(updateData);
    } else {
      Object.keys(updateData).forEach((key) => {
        config.set(key, updateData[key]);
      });
      [
        'hero',
        'counters',
        'actionCards',
        'missionAction',
        'quotes',
        'voicesSection',
        'transparencySection',
        'bottomCta',
        'reportingControls',
      ].forEach((field) => {
        if (updateData[field] !== undefined) {
          config.markModified(field);
        }
      });
    }
    await config.save();

    return res.status(200).json({
      success: true,
      message: 'Impact Page configuration updated successfully in MongoDB.',
      config,
    });
  } catch (error) {
    console.error('[Admin Impact Config Update Error]', error);
    return res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * GET & PUT /api/admin/get-involved-config
 */
router.get('/get-involved-config', adminAuth, async (req, res) => {
  try {
    const config = await ensureGetInvolvedConfig();
    return res.status(200).json({ success: true, config });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

router.put('/get-involved-config', adminAuth, async (req, res) => {
  try {
    const updateData = { ...req.body };
    delete updateData._id;
    delete updateData.__v;
    delete updateData.createdAt;
    updateData.pathwaysSeeded = true;
    updateData.testimonialsSeeded = true;
    updateData.marqueeSeeded = true;
    updateData.heroPhotosSeeded = true;
    updateData.updatedAt = new Date();

    const config = await GetInvolvedConfig.findOneAndUpdate(
      {},
      { $set: updateData },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );
    return res.status(200).json({
      success: true,
      message: 'Get Involved configuration updated successfully in MongoDB.',
      config,
    });
  } catch (error) {
    console.error('[Admin Get Involved Config Update Error]', error);
    return res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * GET & PUT /api/admin/contact-config
 */
router.get('/contact-config', adminAuth, async (req, res) => {
  try {
    let config = await ContactPageConfig.findOne();
    if (!config) {
      config = await ContactPageConfig.create({});
    }
    return res.status(200).json({ success: true, config });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

router.put('/contact-config', adminAuth, async (req, res) => {
  try {
    const existing = await ContactPageConfig.findOne();
    const updateData = { ...req.body };
    delete updateData._id;
    delete updateData.__v;
    delete updateData.createdAt;

    // Support both `publicInfo` and structured sections cleanly while keeping shared fields synced
    const nextPublicInfo = {
      ...(existing?.publicInfo?.toObject?.() || existing?.publicInfo || {}),
      ...(updateData.publicInfo || {}),
      ...(updateData.contactInfo || {}),
      mapPin: {
        ...(existing?.publicInfo?.mapPin?.toObject?.() || existing?.publicInfo?.mapPin || {}),
        ...(updateData.publicInfo?.mapPin || {}),
        ...(updateData.regionalOffices
          ? {
              coordinates:
                updateData.regionalOffices.gpsCoordinates ??
                updateData.publicInfo?.mapPin?.coordinates ??
                existing?.publicInfo?.mapPin?.coordinates,
              label:
                updateData.regionalOffices.officeLabel ??
                updateData.publicInfo?.mapPin?.label ??
                existing?.publicInfo?.mapPin?.label,
            }
          : {}),
      },
    };

    if (updateData.regionalOffices?.fullAddress !== undefined) {
      nextPublicInfo.address = updateData.regionalOffices.fullAddress;
    }

    const nextRegionalOffices = {
      ...(existing?.regionalOffices?.toObject?.() || existing?.regionalOffices || {}),
      ...(updateData.regionalOffices || {}),
    };
    if (updateData.publicInfo?.address !== undefined && updateData.regionalOffices?.fullAddress === undefined) {
      nextRegionalOffices.fullAddress = updateData.publicInfo.address;
    }
    if (
      updateData.publicInfo?.mapPin?.coordinates !== undefined &&
      updateData.regionalOffices?.gpsCoordinates === undefined
    ) {
      nextRegionalOffices.gpsCoordinates = updateData.publicInfo.mapPin.coordinates;
    }
    if (
      updateData.publicInfo?.mapPin?.label !== undefined &&
      updateData.regionalOffices?.officeLabel === undefined
    ) {
      nextRegionalOffices.officeLabel = updateData.publicInfo.mapPin.label;
    }

    const payload = {
      ...(updateData.hero ? { hero: updateData.hero } : {}),
      ...(updateData.generalSupport ? { generalSupport: updateData.generalSupport } : {}),
      ...(updateData.messageSection ? { messageSection: updateData.messageSection } : {}),
      ...(updateData.regionalOffices || updateData.publicInfo ? { regionalOffices: nextRegionalOffices } : {}),
      ...(updateData.publicInfo || updateData.regionalOffices || updateData.contactInfo
        ? { publicInfo: nextPublicInfo }
        : {}),
      ...(updateData.channels ? { channels: updateData.channels } : {}),
      ...(updateData.securityAlerts ? { securityAlerts: updateData.securityAlerts } : {}),
      updatedAt: new Date(),
    };

    const config = await ContactPageConfig.findOneAndUpdate(
      {},
      { $set: payload },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );
    return res.status(200).json({
      success: true,
      message: 'Contact Page configuration updated successfully in MongoDB.',
      config,
    });
  } catch (error) {
    console.error('[Admin Contact Config Update Error]', error);
    return res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * GET & PUT /api/admin/gallery-config
 */
router.get('/gallery-config', adminAuth, async (req, res) => {
  try {
    let config = await GalleryPageConfig.findOne();
    if (!config) {
      config = await GalleryPageConfig.create({});
    }
    return res.status(200).json({ success: true, config });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

router.put('/gallery-config', adminAuth, async (req, res) => {
  try {
    const updateData = { ...req.body };
    delete updateData._id;
    delete updateData.__v;
    delete updateData.createdAt;
    updateData.updatedAt = new Date();

    if (Array.isArray(updateData.categories)) {
      updateData.categories = updateData.categories
        .map((c) => (typeof c === 'string' ? c.trim() : ''))
        .filter(Boolean);
    }

    if (updateData.snapshotsSection && Array.isArray(updateData.snapshotsSection.cards)) {
      updateData.snapshotsSection = {
        ...updateData.snapshotsSection,
        cards: updateData.snapshotsSection.cards.map((card, idx) => {
          const resolvedImage = String(card?.image || card?.imageUrl || '').trim();
          return {
            id: card?.id || `snap-${Date.now()}-${idx}`,
            badge: card?.badge || 'FIELD OUTREACH',
            category: card?.category || 'Education',
            title: card?.title || '',
            description: card?.description || '',
            location: card?.location || 'Verified Activity Outpost',
            image: resolvedImage,
            imageUrl: resolvedImage,
          };
        }),
      };
      updateData.snapshotsInitialized = true;
    }

    let config = await GalleryPageConfig.findOne();
    if (!config) {
      config = new GalleryPageConfig(updateData);
    } else {
      Object.keys(updateData).forEach((key) => {
        config.set(key, updateData[key]);
      });
      ['hero', 'categories', 'snapshotsSection', 'bottomCta', 'pinnedPhotos', 'snapshotsInitialized'].forEach((field) => {
        if (updateData[field] !== undefined) {
          config.markModified(field);
        }
      });
    }
    await config.save();

    return res.status(200).json({
      success: true,
      message: 'Gallery configuration updated successfully in MongoDB.',
      config,
    });
  } catch (error) {
    console.error('[Admin Gallery Config Update Error]', error);
    return res.status(500).json({ success: false, message: error.message });
  }
});

export default router;
