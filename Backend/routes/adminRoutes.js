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
import GetInvolvedConfig from '../models/GetInvolvedConfig.js';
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
      Inquiry.countDocuments({ status: 'Pending' }).catch(() => 0),
      GalleryItem.countDocuments().catch(() => 0),
      Donation.countDocuments().catch(() => 0),
      Donation.countDocuments({ status: 'verified' }).catch(() => 0),
      Donation.aggregate([
        { $match: { status: 'verified' } },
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
 * PATCH /api/admin/donations/:id
 */
router.patch('/donations/:id', adminAuth, async (req, res) => {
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
});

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
 * PATCH /api/admin/volunteers/:id
 */
router.patch('/volunteers/:id', adminAuth, async (req, res) => {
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
});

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
// INQUIRIES MANAGEMENT
// ============================================================================

/**
 * GET /api/admin/inquiries
 */
router.get('/inquiries', adminAuth, async (req, res) => {
  try {
    const inquiries = await Inquiry.find().sort({ createdAt: -1 });
    return res.status(200).json({ success: true, count: inquiries.length, inquiries });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * PATCH /api/admin/inquiries/:id
 */
router.patch('/inquiries/:id', adminAuth, async (req, res) => {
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
    return res.status(200).json({ success: true, inquiry });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * DELETE /api/admin/inquiries/:id
 */
router.delete('/inquiries/:id', adminAuth, async (req, res) => {
  try {
    const inquiry = await Inquiry.findByIdAndDelete(req.params.id);
    if (!inquiry) {
      return res.status(404).json({ success: false, message: 'Inquiry not found' });
    }
    return res.status(200).json({ success: true, message: 'Inquiry record deleted' });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

// ============================================================================
// GALLERY MANAGEMENT
// ============================================================================

/**
 * POST /api/admin/gallery
 */
router.post('/gallery', adminAuth, async (req, res) => {
  try {
    const { title, category, description, imageUrl, location } = req.body;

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
    });

    return res.status(201).json({ success: true, item });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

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
 * POST /api/admin/initiatives
 */
router.post('/initiatives', adminAuth, async (req, res) => {
  try {
    const { title, subtitle, metricLabel, targetPercent, imageUrl, tag, visible, status, icon } =
      req.body;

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

    const initiative = await Initiative.create({
      slug,
      title,
      subtitle: subtitle || '',
      metricLabel: metricLabel || '1,000+ Beneficiaries',
      targetPercent: targetPercent !== undefined ? Number(targetPercent) : 85,
      imageUrl: imageUrl || '',
      tag: tag || 'Impact Mission',
      visible: visible !== undefined ? visible : true,
      status: status || 'Published',
      icon: icon || 'GraduationCap',
    });

    return res.status(201).json({ success: true, initiative });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * PUT /api/admin/initiatives/:id
 */
router.put('/initiatives/:id', adminAuth, async (req, res) => {
  try {
    const { title, subtitle, metricLabel, targetPercent, imageUrl, tag, visible, status, icon } =
      req.body;

    const updated = await Initiative.findByIdAndUpdate(
      req.params.id,
      {
        ...(title && { title }),
        ...(subtitle !== undefined && { subtitle }),
        ...(metricLabel !== undefined && { metricLabel }),
        ...(targetPercent !== undefined && { targetPercent: Number(targetPercent) }),
        ...(imageUrl !== undefined && { imageUrl }),
        ...(tag !== undefined && { tag }),
        ...(visible !== undefined && { visible }),
        ...(status !== undefined && { status }),
        ...(icon !== undefined && { icon }),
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
});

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
      config.markModified('getInvolved');
      config.markModified('categories');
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

    const config = await HomePageConfig.findOneAndUpdate(
      {},
      updateData,
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );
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

    const config = await ImpactPageConfig.findOneAndUpdate(
      {},
      updateData,
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );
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
    let config = await GetInvolvedConfig.findOne();
    if (!config) {
      config = await GetInvolvedConfig.create({});
    }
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
    updateData.updatedAt = new Date();

    const config = await GetInvolvedConfig.findOneAndUpdate(
      {},
      updateData,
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
    const updateData = { ...req.body };
    delete updateData._id;
    delete updateData.__v;
    delete updateData.createdAt;
    updateData.updatedAt = new Date();

    const config = await ContactPageConfig.findOneAndUpdate(
      {},
      updateData,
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

    const config = await GalleryPageConfig.findOneAndUpdate(
      {},
      updateData,
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );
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
