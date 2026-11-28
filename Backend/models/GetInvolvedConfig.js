import mongoose from 'mongoose';

const getInvolvedConfigSchema = new mongoose.Schema(
  {
    hero: {
      accentTag: { type: String, default: 'JOIN OUR MISSION' },
      headline: { type: String, default: 'Stand Beside Communities That Need You Most' },
      description: {
        type: String,
        default:
          'Real social change starts when dedicated individuals, student volunteers, and responsible institutions take action together.',
      },
      bannerImage: {
        type: String,
        default:
          'https://images.pexels.com/photos/6646918/pexels-photo-6646918.jpeg?auto=compress&cs=tinysrgb&w=1600',
      },
      alt: {
        type: String,
        default: 'Volunteers and community gathering in India',
      },
    },

    helpWays: [
      {
        id: { type: String },
        tag: { type: String },
        title: { type: String },
        description: { type: String },
        image: { type: String },
        fallbackImage: { type: String },
        alt: { type: String },
        icon: { type: String, default: 'Users' },
      },
    ],

    participationCards: [
      {
        id: { type: String },
        title: { type: String },
        subtitle: { type: String },
        icon: { type: String, default: 'Users' },
      },
    ],

    communityPeople: [
      {
        id: { type: String },
        name: { type: String },
        role: { type: String },
        bio: { type: String },
        image: { type: String },
        fallbackImage: { type: String },
        alt: { type: String },
        icon: { type: String, default: 'Heart' },
      },
    ],

    settings: {
      acceptApplications: { type: Boolean, default: true },
      autoSendWelcomeEmail: { type: Boolean, default: true },
      autoWelcomeEmail: { type: Boolean, default: true },
      requireVerification: { type: Boolean, default: true },
      requireIdVerification: { type: Boolean, default: true },
    },
  },
  {
    timestamps: true,
  }
);

const GetInvolvedConfig = mongoose.model('GetInvolvedConfig', getInvolvedConfigSchema);
export default GetInvolvedConfig;
