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
        default: 'https://ik.imagekit.io/Dilshad/Zinmatt-Foundation/bnnar3.png',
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
        linkLabel: { type: String, default: 'Learn More' },
        link: { type: String, default: '/initiatives' },
      },
    ],

    missionAction: {
      pillTag: { type: String, default: 'WORKING ON THE GROUND' },
      heading: { type: String, default: 'How Our Mission Translates Into Action' },
      subheading: {
        type: String,
        default:
          'Our foundational, grassroots actions dedicated to making immediate positive impacts on society.',
      },
      cards: [
        {
          id: { type: String },
          title: { type: String },
          description: { type: String },
          icon: { type: String, default: 'GraduationCap' },
          image: { type: String },
          imageUrl: { type: String },
          alt: { type: String },
          linkLabel: { type: String, default: 'Learn More' },
          link: { type: String, default: '/initiatives' },
        },
      ],
    },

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

    voicesSection: {
      pillTag: { type: String, default: 'VOICES FROM THE FIELD' },
      heading: { type: String, default: 'Why This Mission Matters' },
      subheading: {
        type: String,
        default:
          'Real perspectives from grassroots educators, volunteers, and the families whose lives are touched every day.',
      },
      quotes: [
        {
          id: { type: String },
          name: { type: String },
          role: { type: String },
          quote: { type: String },
          avatar: { type: String },
          avatarUrl: { type: String },
        },
      ],
    },

    transparencySection: {
      pillTag: { type: String, default: 'OUR COMMITMENT TO TRANSPARENCY' },
      heading: {
        type: String,
        default: 'Honest Reporting. Real Community Participation.',
      },
      description: {
        type: String,
        default:
          'We believe public trust is earned through complete honesty. ZINMATT Foundation is committed to sharing only verified milestones, genuine community photographs, and transparent updates on how resources are spent.',
      },
      imageUrl: {
        type: String,
        default: 'https://ik.imagekit.io/Dilshad/Zinmatt-Foundation/bnnar3.png',
      },
      imageBadge: { type: String, default: 'VERIFIED GROUND AUDITS' },
      bullets: {
        type: [String],
        default: [
          'Verified program reporting — Every progress milestone is verified with ground evidence',
          'Respectful community engagement — Programs designed in direct consultation with beneficiaries',
          'Open volunteer participation — Ground and outreach opportunities with total operational transparency',
        ],
      },
      ctaLabel: { type: String, default: 'Explore Our Initiatives' },
      ctaRoute: { type: String, default: '/initiatives' },
    },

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
