import mongoose from 'mongoose';

const initiativeSchema = new mongoose.Schema(
  {
    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },
    badge: {
      type: String,
      trim: true,
      default: 'OUR INITIATIVE',
    },
    category: {
      type: String,
      trim: true,
      default: 'Education Support',
    },
    tag: {
      type: String,
      trim: true,
      default: 'Impact Mission',
    },
    title: {
      type: String,
      required: [true, 'Initiative title is required'],
      trim: true,
    },
    subtitle: {
      type: String,
      trim: true,
      default: '',
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    bulletPoints: {
      type: [String],
      default: [],
    },
    metricLabel: {
      type: String,
      trim: true,
      default: '1,000+ Beneficiaries',
    },
    goalPercent: {
      type: Number,
      default: 85,
      min: 0,
      max: 100,
    },
    targetPercent: {
      type: Number,
      default: 85,
      min: 0,
      max: 100,
    },
    imageUrl: {
      type: String,
      trim: true,
      default: '',
    },
    ctaLabel: {
      type: String,
      trim: true,
      default: 'Support Initiative',
    },
    ctaLink: {
      type: String,
      trim: true,
      default: '/get-involved',
    },
    visible: {
      type: Boolean,
      default: true,
    },
    status: {
      type: String,
      enum: ['Published', 'Draft'],
      default: 'Published',
    },
    icon: {
      type: String,
      default: 'BookOpen',
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model('Initiative', initiativeSchema);
