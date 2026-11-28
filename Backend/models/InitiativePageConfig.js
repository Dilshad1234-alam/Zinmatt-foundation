import mongoose from 'mongoose';

const heroCardSchema = new mongoose.Schema(
  {
    id: { type: String },
    label: { type: String, default: '' },
    value: { type: String, default: '' },
    tag: { type: String, default: '' },
    description: { type: String, default: '' },
    icon: { type: String, default: 'Sparkles' },
  },
  { _id: false }
);

const subCardSchema = new mongoose.Schema(
  {
    id: { type: String },
    tag: { type: String, default: 'OUR INITIATIVE 01' },
    badge: { type: String, default: 'OUR INITIATIVE 01' },
    title: { type: String, default: '' },
    subtitle: { type: String, default: '' },
    description: { type: String, default: '' },
    bullets: { type: [String], default: [] },
    bulletPoints: { type: [String], default: [] },
    metricBadge: { type: String, default: '' },
    metricLabel: { type: String, default: '' },
    ctaLabel: { type: String, default: 'Support Cause' },
    ctaLink: { type: String, default: '/get-involved' },
    imageUrl: { type: String, default: '' },
    icon: { type: String, default: 'BookOpen' },
    visible: { type: Boolean, default: true },
    status: { type: String, default: 'Published' },
  },
  { _id: false }
);

const categorySchema = new mongoose.Schema(
  {
    id: { type: String, default: '' },
    slug: { type: String, default: '' },
    name: { type: String, default: '' },
    subtitle: { type: String, default: '' },
    tag: { type: String, default: '' },
    icon: { type: String, default: 'BookOpen' },
    cards: [subCardSchema],
  },
  { _id: false }
);

const methodologyStepSchema = new mongoose.Schema(
  {
    id: { type: String },
    stepTag: { type: String, default: 'PHASE 01' },
    title: { type: String, default: '' },
    description: { type: String, default: '' },
    highlightStat: { type: String, default: '' },
  },
  { _id: false }
);

const getInvolvedCardSchema = new mongoose.Schema(
  {
    id: { type: String },
    metricValue: { type: String, default: '' },
    label: { type: String, default: '' },
    description: { type: String, default: '' },
    icon: { type: String, default: 'Users' },
    ctaLink: { type: String, default: '/get-involved' },
  },
  { _id: false }
);

const initiativePageConfigSchema = new mongoose.Schema(
  {
    // Section 1: Hero
    hero: {
      pillTag: { type: String, default: 'OUR COMMITMENTS' },
      headline: {
        type: String,
        default: 'Four Commitments. One Vision of a Better Society.',
      },
      subheadline: {
        type: String,
        default:
          'Explore how ZINMATT Foundation translates its core values into meaningful, ground-level action across education, inclusive care, elderly welfare, and environmental cleanliness.',
      },
      primaryBtnLabel: { type: String, default: 'Explore Initiatives' },
      secondaryBtnLabel: { type: String, default: 'Get Involved' },
      bannerImageUrl: {
        type: String,
        default:
          'https://images.pexels.com/photos/6646918/pexels-photo-6646918.jpeg?auto=compress&cs=tinysrgb&w=1600',
      },
      quickJumpPills: {
        type: [String],
        default: [
          'Education Support',
          'Inclusive Child Support',
          'Elderly Welfare',
          'Clean Environment',
        ],
      },
      cards: [heroCardSchema],
    },

    // Section 2: Education Support
    educationSupport: {
      sectionTag: { type: String, default: 'EDUCATION' },
      heading: { type: String, default: 'Education Support' },
      subheading: {
        type: String,
        default:
          'Foundational schooling, study kits, remedial tuition & girl scholar support',
      },
      cards: [subCardSchema],
    },

    // Section 3: Inclusive Child Support
    inclusiveChildSupport: {
      sectionTag: { type: String, default: 'INCLUSION' },
      heading: { type: String, default: 'Inclusive Child Support' },
      subheading: {
        type: String,
        default:
          'Braille literacy, assistive readers, smart canes & family counseling',
      },
      cards: [subCardSchema],
    },

    // Section 4: Elderly Welfare
    elderlyWelfare: {
      sectionTag: { type: String, default: 'ELDERLY CARE' },
      heading: { type: String, default: 'Elderly Welfare' },
      subheading: {
        type: String,
        default:
          'Ration delivery, medical camps, companionship & winter blankets',
      },
      cards: [subCardSchema],
    },

    // Section 5: Clean Environment
    cleanEnvironment: {
      sectionTag: { type: String, default: 'ENVIRONMENT' },
      heading: { type: String, default: 'Clean Environment' },
      subheading: {
        type: String,
        default:
          'Civic cleanups, waste segregation, native trees & eco-clubs',
      },
      cards: [subCardSchema],
    },

    // Section 6: Systemic Delivery (Methodology)
    systemicDelivery: {
      pillTag: { type: String, default: 'SYSTEMIC DELIVERY' },
      heading: { type: String, default: 'How We Execute Our Field Programs' },
      subheading: {
        type: String,
        default:
          'Every initiative follows a 4-stage verification framework to ensure maximum social return on every rupee donated.',
      },
      items: [methodologyStepSchema],
    },

    // Section 7: Get Involved
    getInvolved: {
      pillTag: { type: String, default: 'GET INVOLVED' },
      heading: { type: String, default: 'Be a Part of the Change.' },
      subheading: {
        type: String,
        default:
          'Every helping hand can make a meaningful difference across our focus programs.',
      },
      primaryBtnLabel: { type: String, default: 'Become a Volunteer' },
      secondaryBtnLabel: { type: String, default: 'Contact Us' },
      items: [getInvolvedCardSchema],
      headline: {
        type: String,
        default: 'Together, We Can Make a Difference.',
      },
      description: {
        type: String,
        default:
          'Small actions can create meaningful change. Join ZINMATT Foundation in building a future where education, care, and civic environment are accessible to everyone.',
      },
      bottomCtaBtnLabel: { type: String, default: 'Join Our Mission' },
    },

    // Top-Level Categories Array for backwards and forwards compatibility
    categories: [categorySchema],

    // Legacy Aliases
    coreInitiatives: {
      pillTag: { type: String, default: 'DEEP-DIVE PROGRAM ARCHITECTURE' },
      heading: { type: String, default: 'Grassroots Causes & Active Missions' },
      subheading: {
        type: String,
        default:
          'Every initiative is led by passionate educators, community volunteers, and on-ground field supervisors.',
      },
      categories: [categorySchema],
    },
    methodology: {
      pillTag: { type: String, default: 'SYSTEMIC DELIVERY' },
      heading: { type: String, default: 'How We Execute Our Field Programs' },
      subheading: {
        type: String,
        default:
          'Every initiative follows a 4-stage verification framework to ensure maximum social return on every rupee donated.',
      },
      items: [methodologyStepSchema],
    },
    impactHighlights: {
      pillTag: { type: String, default: 'GET INVOLVED' },
      heading: { type: String, default: 'Be a Part of the Change.' },
      subheading: {
        type: String,
        default:
          'Every helping hand can make a meaningful difference across our focus programs.',
      },
      items: [getInvolvedCardSchema],
    },
    bottomCta: {
      headline: {
        type: String,
        default: 'Together, We Can Make a Difference.',
      },
      description: {
        type: String,
        default:
          'Small actions can create meaningful change. Join ZINMATT Foundation in building a future where education, care, and civic environment are accessible to everyone.',
      },
      primaryBtnLabel: { type: String, default: 'Join Our Mission' },
      secondaryBtnLabel: { type: String, default: 'Explore Ways to Help' },
    },
  },
  {
    timestamps: true,
  }
);

// Pre-save hook to synchronize named categories with categories array automatically
initiativePageConfigSchema.pre('save', function (next) {
  try {
    if (!this.categories || this.categories.length === 0) {
      this.categories = [];
    }

    const namedSections = [
      { id: 'education', slug: 'education-support', name: 'Education Support', data: this.educationSupport },
      { id: 'inclusion', slug: 'inclusive-child-support', name: 'Inclusive Child Support', data: this.inclusiveChildSupport },
      { id: 'elderly', slug: 'elderly-welfare', name: 'Elderly Welfare', data: this.elderlyWelfare },
      { id: 'environment', slug: 'clean-environment', name: 'Clean Environment', data: this.cleanEnvironment },
    ];

    namedSections.forEach(({ id, slug, name, data }) => {
      if (data && Array.isArray(data.cards)) {
        const existingIdx = this.categories.findIndex((c) => c.id === id);
        const catObj = {
          id,
          slug,
          name: data.heading || name,
          subtitle: data.subheading || '',
          tag: data.sectionTag || '',
          icon:
            id === 'education'
              ? 'BookOpen'
              : id === 'inclusion'
              ? 'Eye'
              : id === 'elderly'
              ? 'HeartHandshake'
              : 'Leaf',
          cards: data.cards,
        };
        if (existingIdx >= 0) {
          this.categories[existingIdx] = catObj;
        } else {
          this.categories.push(catObj);
        }
      }
    });

    if (this.systemicDelivery && this.systemicDelivery.items) {
      this.methodology = {
        pillTag: this.systemicDelivery.pillTag || 'SYSTEMIC DELIVERY',
        heading: this.systemicDelivery.heading || 'How We Execute Our Field Programs',
        subheading: this.systemicDelivery.subheading || '',
        items: this.systemicDelivery.items,
      };
    }

    if (this.getInvolved && this.getInvolved.items) {
      this.impactHighlights = {
        pillTag: this.getInvolved.pillTag || 'GET INVOLVED',
        heading: this.getInvolved.heading || 'Be a Part of the Change.',
        subheading: this.getInvolved.subheading || '',
        items: this.getInvolved.items,
      };
      if (this.getInvolved.headline) {
        this.bottomCta = {
          headline: this.getInvolved.headline,
          description: this.getInvolved.description || '',
          primaryBtnLabel: this.getInvolved.bottomCtaBtnLabel || this.getInvolved.primaryBtnLabel || 'Join Our Mission',
        };
      }
    }
  } catch (err) {
    console.warn('InitiativePageConfig pre-save sync warning:', err);
  }
  next();
});

const InitiativePageConfig = mongoose.model(
  'InitiativePageConfig',
  initiativePageConfigSchema
);
export default InitiativePageConfig;
