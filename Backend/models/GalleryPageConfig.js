import mongoose from 'mongoose';

const galleryPageConfigSchema = new mongoose.Schema(
  {
    hero: {
      tag: { type: String, default: 'PHOTO GALLERY & COMMUNITY MOMENTS' },
      headline: { type: String, default: 'Moments of Hope, Action, and Community' },
      subheadline: {
        type: String,
        default: 'Raw, unvarnished visual highlights from our fieldwork across North India.',
      },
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
