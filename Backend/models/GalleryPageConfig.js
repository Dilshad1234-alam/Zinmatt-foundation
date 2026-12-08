import mongoose from 'mongoose';

const galleryPageConfigSchema = new mongoose.Schema(
  {
    hero: {
      tag: { type: String, default: 'PHOTO GALLERY & COMMUNITY MOMENTS' },
      headline: { type: String, default: 'Stories & Moments of Change.' },
      subheadline: {
        type: String,
        default:
          'Glimpses of our community engagement across free education, inclusive learning, elderly care, and environmental cleanliness.',
      },
      bannerImageUrl: {
        type: String,
        default: 'https://ik.imagekit.io/Dilshad/Zinmatt-Foundation/banner3.png',
      },
    },
    categories: {
      type: [String],
      default: [
        'Education',
        'Inclusive Learning',
        'Elderly Care',
        'Cleanliness Drives',
        'Volunteers',
      ],
    },
    snapshotsSection: {
      pillTag: { type: String, default: 'COMMUNITY HIGHLIGHTS' },
      heading: { type: String, default: 'Snapshots From the Field' },
      subheading: {
        type: String,
        default:
          'Key ground-level milestones and heartfelt engagements captured across our active hubs.',
      },
      cards: [
        {
          id: { type: String },
          badge: { type: String, default: 'FIELD OUTREACH' },
          category: { type: String, default: 'Education' },
          title: { type: String },
          description: { type: String },
          location: { type: String, default: 'Verified Activity Outpost' },
          image: { type: String, default: '' },
          imageUrl: { type: String, default: '' },
        },
      ],
    },
    snapshotsInitialized: { type: Boolean, default: false },
    bottomCta: {
      heading: { type: String, default: 'Together, We Can Make a Difference.' },
      description: {
        type: String,
        default:
          'Small actions can create meaningful change. Join ZINMATT Foundation in building a future where education, care, and civic environment are accessible to everyone.',
      },
      buttonLabel: { type: String, default: 'Join Our Mission' },
      buttonRoute: { type: String, default: '/get-involved' },
    },
    pinnedPhotos: [
      {
        id: { type: String },
        title: { type: String },
        category: { type: String, default: 'Education' },
        thumbnail: { type: String },
        url: { type: String },
      },
    ],
    guidelines: {
      consentVerified: { type: Boolean, default: true },
      autoWebpOptimization: { type: Boolean, default: true },
      altTextSeoEnabled: { type: Boolean, default: true },
    },
    storage: {
      usedGb: { type: Number, default: 4.2 },
      totalGb: { type: Number, default: 10.0 },
    },
  },
  {
    timestamps: true,
  }
);

const GalleryPageConfig = mongoose.model(
  'GalleryPageConfig',
  galleryPageConfigSchema
);
export default GalleryPageConfig;
