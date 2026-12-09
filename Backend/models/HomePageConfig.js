import mongoose from 'mongoose';

const ZINMATT_IMAGES = {
  banner1: 'https://ik.imagekit.io/Dilshad/Zinmatt-Foundation/banner1.png',
  banner3: 'https://ik.imagekit.io/Dilshad/Zinmatt-Foundation/banner3.png',
  banner4: 'https://ik.imagekit.io/Dilshad/Zinmatt-Foundation/banner4.png',
  banner5: 'https://ik.imagekit.io/Dilshad/Zinmatt-Foundation/banner5.png',
};

const DEFAULT_IMPACT_STRIP_ITEMS = [
  {
    id: 'stat-children',
    iconName: 'Users',
    metric: '15,000+',
    title: 'Children Supported',
    subtitle: 'Free education, kits & nutrition across active hubs',
    colorTheme: 'orange',
  },
  {
    id: 'stat-aids',
    iconName: 'Eye',
    metric: '2,400+',
    title: 'Educational Aids',
    subtitle: 'Braille kits, tactile books & assistive tools',
    colorTheme: 'peach',
  },
  {
    id: 'stat-elderly',
    iconName: 'HeartHandshake',
    metric: '2,100+',
    title: 'Elderly Assisted',
    subtitle: 'Monthly medicines, warm meals & checkups',
    colorTheme: 'sage',
  },
];

const DEFAULT_INITIATIVES_CARDS = [
  {
    id: 'init-1',
    badge: 'ACTIVE PROGRAM',
    title: 'Education Support',
    subtitle: 'Evening learning hubs and free study materials.',
    imageUrl: ZINMATT_IMAGES.banner3,
    bullets: [
      'Free school kits, notebooks, and backpacks',
      'Remedial evening learning centers across 12+ states',
      'Digital literacy and mentorship guidance',
    ],
    linkLabel: 'Learn More',
    link: '/initiatives',
    theme: 'orange',
  },
  {
    id: 'init-2',
    badge: 'SPECIALIZED CARE',
    title: 'Inclusive Child Support',
    subtitle: 'Braille toolkits, audio books, and screen-reader access.',
    imageUrl: ZINMATT_IMAGES.banner4,
    bullets: [
      'Braille textbooks and tactile STEM learning tools',
      'Screen-reader training and digital audio libraries',
      'Dedicated inclusive facilitators and scholarships',
    ],
    linkLabel: 'Learn More',
    link: '/initiatives',
    theme: 'cream',
  },
  {
    id: 'init-3',
    badge: 'SENIOR CARE',
    title: 'Elderly Welfare & Health',
    subtitle: 'Weekly doorstep medical checkups and nutritious meals.',
    imageUrl: ZINMATT_IMAGES.banner5,
    bullets: [
      'Weekly medical camps and essential medicine packs',
      'Warm daily meal support for neglected seniors',
      'Mobility aids, winter blankets, and community care',
    ],
    linkLabel: 'Learn More',
    link: '/initiatives',
    theme: 'peach',
  },
  {
    id: 'init-4',
    badge: 'ECO ACTION',
    title: 'Clean Environment Drives',
    subtitle: 'Community cleanups, waste segregation, and greening.',
    imageUrl: ZINMATT_IMAGES.banner1,
    bullets: [
      'Neighborhood lake and street cleanliness drives',
      'Community tree plantation and sapling care',
      'Grassroots zero-waste and recycling workshops',
    ],
    linkLabel: 'Learn More',
    link: '/initiatives',
    theme: 'sand',
  },
];

const DEFAULT_CORE_METRICS = [
  {
    id: 'cm-1',
    metric: '15,000+',
    title: 'Children Supported',
    subtitle: 'Evening classrooms & free kits',
  },
  {
    id: 'cm-2',
    metric: '2,400+',
    title: 'Educational Aids',
    subtitle: 'Braille kits & tactile modules',
  },
  {
    id: 'cm-3',
    metric: '2,100+',
    title: 'Elderly Assisted',
    subtitle: 'Monthly medical checkups',
  },
  {
    id: 'cm-4',
    metric: '340+',
    title: 'Cleanliness Drives',
    subtitle: 'Green community campaigns',
  },
];

const DEFAULT_CORE_PILLARS = [
  {
    id: 'cv-1',
    iconName: 'GraduationCap',
    title: 'Free Education for Children',
    link: '/initiatives',
  },
  {
    id: 'cv-2',
    iconName: 'Eye',
    title: 'Supporting Visually Impaired',
    link: '/initiatives',
  },
  {
    id: 'cv-3',
    iconName: 'HeartHandshake',
    title: 'Elderly Care & Dignity',
    link: '/initiatives',
  },
  {
    id: 'cv-4',
    iconName: 'Leaf',
    title: 'Environmental Cleanliness',
    link: '/initiatives',
  },
];

const DEFAULT_STORIES_CATEGORIES = [
  'All',
  'Education',
  'Inclusive Learning',
  'Elderly Care',
  'Cleanliness',
];

const DEFAULT_STORIES_CARDS = [
  {
    id: 'story-1',
    tag: 'EDUCATION DRIVE',
    category: 'Education',
    title: 'Evening Classrooms Lighting Up Rural Hubs',
    description: 'Over 450 first-generation learners received backpacks, solar study lamps, and weekly mentorship.',
    imageUrl: ZINMATT_IMAGES.banner3,
    linkLabel: 'Read Story',
  },
  {
    id: 'story-2',
    tag: 'INCLUSIVE LEARNING',
    category: 'Inclusive Learning',
    title: 'Tactile Braille & Audio Resource Libraries',
    description: 'Empowering visually impaired youth with accessible STEM kits and voice-guided exam prep.',
    imageUrl: ZINMATT_IMAGES.banner4,
    linkLabel: 'Read Story',
  },
  {
    id: 'story-3',
    tag: 'ELDERLY WELFARE',
    category: 'Elderly Care',
    title: 'Dignity & Healthcare for Senior Citizens',
    description: 'Doorstep health screenings, blood pressure monitoring, and nutritious meal boxes delivered weekly.',
    imageUrl: ZINMATT_IMAGES.banner5,
    linkLabel: 'Read Story',
  },
  {
    id: 'story-4',
    tag: 'ENVIRONMENT DRIVE',
    category: 'Cleanliness',
    title: 'Neighborhood Zero-Waste & Plantation Drives',
    description: 'Local youth volunteers uniting every Sunday to clean civic corridors and plant native trees.',
    imageUrl: ZINMATT_IMAGES.banner1,
    linkLabel: 'Read Story',
  },
];

const DEFAULT_TESTIMONIALS = [
  {
    id: 'test-1',
    quote:
      '"The evening study kits and assistive learning mentors changed my son\'s confidence completely. Today he helps younger kids in our basti read and dream bigger."',
    authorName: 'Pooja Devi',
    authorRole: 'Vocational Training Beneficiary',
  },
  {
    id: 'test-2',
    quote:
      '"Receiving weekly doorstep checkups and medicines gave my parents renewed comfort and dignity when we needed community support the most."',
    authorName: 'Rajesh Sharma',
    authorRole: 'Elderly Care Family Member',
  },
];

const DEFAULT_SECTION_ORDER = [
  { id: 'hero', label: 'Hero Banner & Stat Strip', visible: true },
  { id: 'about', label: 'About & Story Split', visible: true },
  { id: 'pillars', label: 'Core Values & Field Metrics', visible: true },
  { id: 'initiatives', label: 'Core Impact Programs', visible: true },
  { id: 'get_involved', label: 'Bento Donate Grid & Bottom CTA', visible: true },
  { id: 'stories', label: 'Stories & Community Carousel', visible: true },
];

const homePageConfigSchema = new mongoose.Schema(
  {
    hero: {
      accentTag: { type: String, default: 'MAKING A DIFFERENCE TOGETHER' },
      headline: { type: String, default: 'Building a Better Tomorrow, One Life at a Time.' },
      highlightText: { type: String, default: 'One Life at a Time.' },
      supportersTitle: { type: String, default: '+2,500 Supporters & Volunteers' },
      trustBadges: { type: [String], default: ['+2,500 Supporters & Volunteers'] },
      description: {
        type: String,
        default:
          'Empowering children with education, supporting visually impaired youth, caring for elders, and building cleaner communities across India.',
      },
      subheadline: {
        type: String,
        default:
          'Empowering children with education, supporting visually impaired youth, caring for elders, and building cleaner communities across India.',
      },
      primaryBtnLabel: { type: String, default: 'Support Our Cause' },
      secondaryBtnLabel: { type: String, default: 'Explore Our Mission' },
      imageUrl: { type: String, default: ZINMATT_IMAGES.banner1 },
      bannerImages: { type: [String], default: [ZINMATT_IMAGES.banner1] },
    },

    impactStrip: {
      bannerText: { type: String, default: 'Verified Field Impact Across Active Hubs' },
      items: {
        type: [
          {
            id: String,
            iconName: { type: String, default: 'Users' },
            metric: String,
            title: String,
            subtitle: String,
            colorTheme: { type: String, default: 'orange' },
          },
        ],
        default: DEFAULT_IMPACT_STRIP_ITEMS,
      },
    },

    aboutPreview: {
      accentTag: { type: String, default: 'Direct Grassroots Field Operations • 12+ States' },
      heading: { type: String, default: 'Creating Opportunities. Spreading Hope.' },
      paragraph1: {
        type: String,
        default:
          'ZINMATT Foundation was born out of a relentless belief that sustainable change begins at the grassroots level. By working directly with underserved communities, we dismantle barriers to free education for out-of-school children, deliver specialized tactile learning tools and audio libraries for visually impaired youth, restore dignity to neglected elders through doorstep healthcare, and lead civic cleanliness drives for thriving neighborhoods.',
      },
      paragraph2: {
        type: String,
        default:
          'Every initiative is built on radical financial transparency, community empowerment, and direct field action ensuring measurable, lasting transformation for thousands of families across India.',
      },
      featurePhotoUrl: { type: String, default: ZINMATT_IMAGES.banner3 },
      archImages: {
        type: [String],
        default: [ZINMATT_IMAGES.banner3, ZINMATT_IMAGES.banner4, ZINMATT_IMAGES.banner5],
      },
      ctaLabel: { type: String, default: 'Discover Our Story' },
      ctaLink: { type: String, default: '/about' },
      inquiriesLabel: { type: String, default: 'Direct Inquiries' },
      phone: { type: String, default: '+91 98200 12345' },
    },

    initiativesShowcase: {
      pillTag: { type: String, default: 'WHAT WE DO' },
      heading: { type: String, default: 'Our 4 Core Impact Programs' },
      subheading: {
        type: String,
        default: 'Grassroots action designed for long-term transformation across communities.',
      },
      cards: {
        type: [
          {
            id: String,
            badge: String,
            title: String,
            subtitle: String,
            imageUrl: String,
            bullets: [String],
            linkLabel: { type: String, default: 'Learn More' },
            link: { type: String, default: '/initiatives' },
            theme: { type: String, default: 'orange' },
          },
        ],
        default: DEFAULT_INITIATIVES_CARDS,
      },
      photoStrip: {
        type: [String],
        default: [ZINMATT_IMAGES.banner3, ZINMATT_IMAGES.banner4, ZINMATT_IMAGES.banner5],
      },
    },

    coreValues: {
      pillTag: { type: String, default: 'OUR CORE VALUES' },
      heading: { type: String, default: 'Guided by Compassion,' },
      accentHighlight: { type: String, default: 'Driven by Impact.' },
      subheading: {
        type: String,
        default:
          'Our work combines empathy with real community outcomes—delivering sustainable social development with complete accountability.',
      },
      featureImageUrl: { type: String, default: ZINMATT_IMAGES.banner4 },
      imageBadge: {
        type: String,
        default: 'Real-time verified field metrics across active beneficiary centers',
      },
      metrics: {
        type: [
          {
            id: String,
            metric: String,
            title: String,
            subtitle: String,
          },
        ],
        default: DEFAULT_CORE_METRICS,
      },
      cards: {
        type: [
          {
            id: String,
            iconName: { type: String, default: 'GraduationCap' },
            title: String,
            description: { type: String, default: '' },
            link: { type: String, default: '/initiatives' },
          },
        ],
        default: DEFAULT_CORE_PILLARS,
      },
    },

    storiesSection: {
      pillTag: { type: String, default: 'STORIES & COMMUNITY' },
      heading: { type: String, default: 'Moments of Impact & Community' },
      subheading: {
        type: String,
        default:
          'Inside our active hubs across communities—snapshots of learning, inclusion, care, and positive action.',
      },
      ctaLabel: { type: String, default: 'Explore All Stories & Gallery' },
      ctaLink: { type: String, default: '/gallery' },
      categories: { type: [String], default: DEFAULT_STORIES_CATEGORIES },
      cards: {
        type: [
          {
            id: String,
            tag: String,
            category: String,
            title: String,
            description: String,
            imageUrl: String,
            linkLabel: { type: String, default: 'Read Story' },
          },
        ],
        default: DEFAULT_STORIES_CARDS,
      },
    },

    testimonialsSection: {
      pillTag: { type: String, default: 'VOICES OF IMPACT' },
      heading: { type: String, default: 'Words From Our Community' },
      items: {
        type: [
          {
            id: String,
            quote: String,
            authorName: String,
            authorRole: String,
          },
        ],
        default: DEFAULT_TESTIMONIALS,
      },
    },

    bentoDonateSection: {
      leftPhotoUrl: { type: String, default: ZINMATT_IMAGES.banner5 },
      leftHeadline: { type: String, default: 'Be the Reason' },
      leftAccentText: { type: String, default: 'Someone Smiles.' },
      leftSubtext: {
        type: String,
        default: 'Multiple transparent pathways to stand beside vulnerable lives.',
      },
      rightPhoto1Url: { type: String, default: ZINMATT_IMAGES.banner3 },
      rightPhoto2Url: { type: String, default: ZINMATT_IMAGES.banner4 },
      donateMetric: { type: String, default: '15,000+' },
      donateMetricLabel: { type: String, default: 'Children Supported' },
      donateHeadline: { type: String, default: 'Every Contribution Can Change a Life Today.' },
      donateButtonLabel: { type: String, default: 'Start Donate' },
    },

    getInvolvedSection: {
      headline: { type: String, default: 'Be Part of Real Change.' },
      subheadline: {
        type: String,
        default: 'Join thousands of supporters powering education, dignity, and sustainable communities.',
      },
      cards: { type: [mongoose.Schema.Types.Mixed], default: [] },
    },

    trustStrip: {
      headline: { type: String, default: 'Become a Catalyst for Lasting Grassroots Change' },
      subheadline: {
        type: String,
        default:
          'Whether through volunteering your weekend, sponsoring a study kit, or contributing toward elderly care—every action counts.',
      },
      buttonText: { type: String, default: 'Donate Now' },
      trustStripHighlights: {
        type: [String],
        default: [
          '80G Tax Exemption Available',
          '100% Direct Grassroots Impact',
          'Transparent Audited Reporting',
        ],
      },
    },

    ctaHeadline: { type: String, default: 'Become a Catalyst for Lasting Grassroots Change' },
    ctaButtonText: { type: String, default: 'Donate Now' },
    sectionOrder: { type: [mongoose.Schema.Types.Mixed], default: DEFAULT_SECTION_ORDER },

    // One-time seed flags so admin deletes (including empty arrays []) are permanently respected
    impactStripSeeded: { type: Boolean, default: false },
    initiativesSeeded: { type: Boolean, default: false },
    coreMetricsSeeded: { type: Boolean, default: false },
    coreValuesSeeded: { type: Boolean, default: false },
    storiesSeeded: { type: Boolean, default: false },
    testimonialsSeeded: { type: Boolean, default: false },
    bentoSeeded: { type: Boolean, default: false },

    updatedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

/**
 * Ensures the singleton HomePageConfig exists and runs a one-time seed for any
 * newly introduced section arrays that haven't been seeded yet, without ever
 * overwriting admin deletions after first save.
 */
async function ensureHomeConfig() {
  const HomePageConfig = mongoose.models.HomePageConfig;
  let config = await HomePageConfig.findOne();
  let dirty = false;

  if (!config) {
    config = new HomePageConfig({
      impactStripSeeded: true,
      initiativesSeeded: true,
      coreMetricsSeeded: true,
      coreValuesSeeded: true,
      storiesSeeded: true,
      testimonialsSeeded: true,
      bentoSeeded: true,
    });
    await config.save();
    return config;
  }

  // Migrate/Seed overlapping 3 stat cards once
  if (!config.impactStripSeeded) {
    if (!config.impactStrip || !Array.isArray(config.impactStrip.items) || config.impactStrip.items.length === 0) {
      config.impactStrip = {
        bannerText: config.impactStrip?.bannerText || 'Verified Field Impact Across Active Hubs',
        items: DEFAULT_IMPACT_STRIP_ITEMS,
      };
      config.markModified('impactStrip');
    }
    config.impactStripSeeded = true;
    dirty = true;
  }

  // Seed Core Impact Programs once
  if (!config.initiativesSeeded) {
    if (
      !config.initiativesShowcase ||
      !Array.isArray(config.initiativesShowcase.cards) ||
      config.initiativesShowcase.cards.length === 0
    ) {
      config.initiativesShowcase = {
        ...(config.initiativesShowcase?.toObject?.() || config.initiativesShowcase || {}),
        pillTag: config.initiativesShowcase?.pillTag || 'WHAT WE DO',
        heading: config.initiativesShowcase?.heading || 'Our 4 Core Impact Programs',
        subheading:
          config.initiativesShowcase?.subheading ||
          'Grassroots action designed for long-term transformation across communities.',
        cards: DEFAULT_INITIATIVES_CARDS,
      };
      config.markModified('initiativesShowcase');
    }
    config.initiativesSeeded = true;
    dirty = true;
  }

  // Seed 2x2 Core Metrics once
  if (!config.coreMetricsSeeded) {
    if (!config.coreValues || !Array.isArray(config.coreValues.metrics) || config.coreValues.metrics.length === 0) {
      config.coreValues = {
        ...(config.coreValues?.toObject?.() || config.coreValues || {}),
        pillTag: config.coreValues?.pillTag || 'OUR CORE VALUES',
        heading: config.coreValues?.heading || 'Guided by Compassion,',
        accentHighlight: config.coreValues?.accentHighlight || 'Driven by Impact.',
        subheading:
          config.coreValues?.subheading ||
          'Our work combines empathy with real community outcomes—delivering sustainable social development with complete accountability.',
        featureImageUrl:
          config.coreValues?.featureImageUrl ||
          config.aboutPreview?.archImages?.[1] ||
          ZINMATT_IMAGES.banner4,
        imageBadge:
          config.coreValues?.imageBadge ||
          'Real-time verified field metrics across active beneficiary centers',
        metrics: DEFAULT_CORE_METRICS,
      };
      config.markModified('coreValues');
    }
    config.coreMetricsSeeded = true;
    dirty = true;
  }

  // Seed 2x2 Mini Pillar Pills once
  if (!config.coreValuesSeeded) {
    if (!config.coreValues || !Array.isArray(config.coreValues.cards) || config.coreValues.cards.length === 0) {
      config.coreValues = {
        ...(config.coreValues?.toObject?.() || config.coreValues || {}),
        cards: DEFAULT_CORE_PILLARS,
      };
      config.markModified('coreValues');
    }
    config.coreValuesSeeded = true;
    dirty = true;
  }

  // Seed Stories Carousel once
  if (!config.storiesSeeded) {
    if (!config.storiesSection || !Array.isArray(config.storiesSection.cards) || config.storiesSection.cards.length === 0) {
      config.storiesSection = {
        ...(config.storiesSection?.toObject?.() || config.storiesSection || {}),
        pillTag: config.storiesSection?.pillTag || 'STORIES & COMMUNITY',
        heading: config.storiesSection?.heading || 'Moments of Impact & Community',
        subheading:
          config.storiesSection?.subheading ||
          'Inside our active hubs across communities—snapshots of learning, inclusion, care, and positive action.',
        ctaLabel: config.storiesSection?.ctaLabel || 'Explore All Stories & Gallery',
        ctaLink: config.storiesSection?.ctaLink || '/gallery',
        categories:
          Array.isArray(config.storiesSection?.categories) && config.storiesSection.categories.length > 0
            ? config.storiesSection.categories
            : DEFAULT_STORIES_CATEGORIES,
        cards: DEFAULT_STORIES_CARDS,
      };
      config.markModified('storiesSection');
    }
    config.storiesSeeded = true;
    dirty = true;
  }

  // Seed Testimonials once
  if (!config.testimonialsSeeded) {
    if (
      !config.testimonialsSection ||
      !Array.isArray(config.testimonialsSection.items) ||
      config.testimonialsSection.items.length === 0
    ) {
      config.testimonialsSection = {
        pillTag: 'VOICES OF IMPACT',
        heading: 'Words From Our Community',
        items: DEFAULT_TESTIMONIALS,
      };
      config.markModified('testimonialsSection');
    }
    config.testimonialsSeeded = true;
    dirty = true;
  }

  // Seed Bento Donate Section once
  if (!config.bentoSeeded) {
    if (!config.bentoDonateSection || !config.bentoDonateSection.donateHeadline) {
      config.bentoDonateSection = {
        leftPhotoUrl: config.bentoDonateSection?.leftPhotoUrl || ZINMATT_IMAGES.banner5,
        leftHeadline: config.bentoDonateSection?.leftHeadline || 'Be the Reason',
        leftAccentText: config.bentoDonateSection?.leftAccentText || 'Someone Smiles.',
        leftSubtext:
          config.bentoDonateSection?.leftSubtext ||
          'Multiple transparent pathways to stand beside vulnerable lives.',
        rightPhoto1Url: config.bentoDonateSection?.rightPhoto1Url || ZINMATT_IMAGES.banner3,
        rightPhoto2Url: config.bentoDonateSection?.rightPhoto2Url || ZINMATT_IMAGES.banner4,
        donateMetric: config.bentoDonateSection?.donateMetric || '15,000+',
        donateMetricLabel: config.bentoDonateSection?.donateMetricLabel || 'Children Supported',
        donateHeadline:
          config.bentoDonateSection?.donateHeadline || 'Every Contribution Can Change a Life Today.',
        donateButtonLabel: config.bentoDonateSection?.donateButtonLabel || 'Start Donate',
      };
      config.markModified('bentoDonateSection');
    }
    config.bentoSeeded = true;
    dirty = true;
  }

  if (dirty) {
    await config.save();
  }

  return config;
}

const HomePageConfig = mongoose.model('HomePageConfig', homePageConfigSchema);
HomePageConfig.ensureHomeConfig = ensureHomeConfig;

export { ensureHomeConfig };
export default HomePageConfig;
