import mongoose from 'mongoose';

const impactPageConfigSchema = new mongoose.Schema(
  {
    hero: {
      accentTag: { type: String, default: 'MEASURABLE OUTCOMES' },
      headline: {
        type: String,
        default: 'Transparent Accountability, Verified Transformation.',
      },
      subheadline: {
        type: String,
        default:
          'Every rupee, volunteer hour, and initiative tracked with radical clarity across our grassroots centers in India.',
      },
      bannerImage: {
        type: String,
        default:
          'https://images.pexels.com/photos/6646918/pexels-photo-6646918.jpeg?auto=compress&cs=tinysrgb&w=1600',
      },
      alt: {
        type: String,
        default: 'Indian community social impact and volunteer fieldwork',
      },
    },

    displayMode: {
      type: String,
      enum: ['verified', 'commitments', 'numbers', 'goals'],
      default: 'verified',
    },

    counters: [
      {
        id: { type: String },
        title: { type: String },
        label: { type: String },
        value: { type: String },
        subtitle: { type: String },
        goal: { type: String },
        goalLabel: { type: String },
        progress: { type: Number, default: 0 },
        percent: { type: Number, default: 0 },
        icon: { type: String, default: 'TrendingUp' },
        enabled: { type: Boolean, default: true },
        visible: { type: Boolean, default: true },
      },
    ],

    actionCards: [
      {
        id: { type: String },
        title: { type: String },
        description: { type: String },
        icon: { type: String, default: 'GraduationCap' },
        image: { type: String },
        imageUrl: { type: String },
        fallbackImage: { type: String },
        alt: { type: String },
        link: { type: String, default: '/initiatives' },
      },
    ],

    quotes: [
      {
        id: { type: String },
        name: { type: String },
        role: { type: String },
        quote: { type: String },
        avatar: { type: String },
        avatarUrl: { type: String },
        fallbackImage: { type: String },
      },
    ],

    reportingControls: {
      countUpAnimation: { type: Boolean, default: true },
      showCommitments: { type: Boolean, default: false },
      showCommitmentsInstead: { type: Boolean, default: false },
      showCommunityVoices: { type: Boolean, default: true },
    },
  },
  {
    timestamps: true,
  }
);

const ImpactPageConfig = mongoose.model('ImpactPageConfig', impactPageConfigSchema);
export default ImpactPageConfig;
