import mongoose from 'mongoose';

const ZINMATT_IMAGES = {
  banner1: 'https://ik.imagekit.io/Dilshad/Zinmatt-Foundation/banner1.png',
  banner3: 'https://ik.imagekit.io/Dilshad/Zinmatt-Foundation/banner3.png',
  banner4: 'https://ik.imagekit.io/Dilshad/Zinmatt-Foundation/banner4.png',
  banner5: 'https://ik.imagekit.io/Dilshad/Zinmatt-Foundation/banner5.png',
  card8: 'https://ik.imagekit.io/Dilshad/Zinmatt-Foundation/card8.png',
  card12: 'https://ik.imagekit.io/Dilshad/Zinmatt-Foundation/card12.png',
  card13: 'https://ik.imagekit.io/Dilshad/Zinmatt-Foundation/card13.png',
  card14: 'https://ik.imagekit.io/Dilshad/Zinmatt-Foundation/card14.png',
  card15: 'https://ik.imagekit.io/Dilshad/Zinmatt-Foundation/card15.png',
};

const isStockUrl = (u) =>
  typeof u === 'string' && (u.includes('pexels.com') || u.includes('unsplash.com'));

const DEFAULT_HERO_METRICS = [
  {
    id: 'hm-1',
    icon: 'Users',
    metric: '15,000+',
    title: 'Children Supported',
    subtitle: 'Free education, kits & nutrition across hubs',
    colorTheme: 'orange',
  },
  {
    id: 'hm-2',
    icon: 'Eye',
    metric: '2,400+',
    title: 'Educational Aids',
    subtitle: 'Braille toolkits, audio libraries & canes',
    colorTheme: 'peach',
  },
  {
    id: 'hm-3',
    icon: 'HeartHandshake',
    metric: '2,100+',
    title: 'Elderly Assisted',
    subtitle: 'Monthly medical checkups & warm meals',
    colorTheme: 'sage',
  },
];

const DEFAULT_CORE_INITIATIVES = [
  {
    id: 'init-edu-1',
    badge: 'ACTIVE PROGRAM',
    category: 'Education Support',
    title: 'Education Support',
    subtitle: 'Foundational schooling, study kits, and remedial tuition hubs',
    description:
      'Direct tuition support, evening classes, backpacks, and foundational education for children living in underserved urban clusters and rural hamlets.',
    bullets: [
      'Free school kits, textbooks, and digital tablets',
      'Daily evening remedial learning centers across 12+ states',
      'Girls scholarship and school re-enrollment guidance',
    ],
    ctaLabel: 'Support Education',
    ctaLink: '/get-involved',
    imageUrl: ZINMATT_IMAGES.banner3,
    theme: 'orange',
    visible: true,
  },
  {
    id: 'init-inc-2',
    badge: 'INCLUSIVE CARE',
    category: 'Inclusive Child Support',
    title: 'Inclusive Child Support',
    subtitle: 'Braille literacy, assistive readers & sensory mobility tools',
    description:
      'Specialized tactile learning toolkits, Braille slate packs, DAISY audio libraries, and ultrasonic mobility canes empowering visually impaired children.',
    bullets: [
      'Tactile Braille STEM kits & screen-reader training',
      'Multilingual talking book players for independent study',
      'Parent counseling & inclusive school integration',
    ],
    ctaLabel: 'Support Inclusion',
    ctaLink: '/get-involved',
    imageUrl: ZINMATT_IMAGES.banner4,
    theme: 'cream',
    visible: true,
  },
  {
    id: 'init-eld-3',
    badge: 'SENIOR WELFARE',
    category: 'Elderly Welfare',
    title: 'Elderly Welfare',
    subtitle: 'Nutritious ration kits, geriatric care & warm companionship',
    description:
      'Delivering monthly groceries, doorstep chronic medicine packs, vision screenings, and winter warmth directly to vulnerable senior citizens.',
    bullets: [
      'Monthly doorstep nutrition & chronic medicine packs',
      'Weekly doctor checkups & cataract screening camps',
      'Community companionship circles & winter relief drives',
    ],
    ctaLabel: 'Support Seniors',
    ctaLink: '/get-involved',
    imageUrl: ZINMATT_IMAGES.banner5,
    theme: 'peach',
    visible: true,
  },
  {
    id: 'init-env-4',
    badge: 'ECO ACTION',
    category: 'Clean Environment',
    title: 'Clean Environment',
    subtitle: 'Neighborhood cleanups, waste segregation & native tree planting',
    description:
      'Mobilizing local youth and volunteers every weekend to clear urban waste hotspots, recover recyclables, and nurture native sapling corridors.',
    bullets: [
      'Plastic recovery, riverbank & civic street cleanups',
      '12,000+ native saplings planted with community stewardship',
      'School eco-clubs & household waste segregation drives',
    ],
    ctaLabel: 'Join Clean Drives',
    ctaLink: '/get-involved',
    imageUrl: ZINMATT_IMAGES.card12,
    theme: 'sage',
    visible: true,
  },
];

const DEFAULT_METHODOLOGY_STEPS = [
  {
    id: 'step-1',
    title: 'Grassroots Need Assessment',
    highlightStat: '100% Verified Field Mapping',
  },
  {
    id: 'step-2',
    title: 'Structured Community Hubs',
    highlightStat: '42+ Neighborhood Centers',
  },
  {
    id: 'step-3',
    title: 'Continuous Monitoring & Audits',
    highlightStat: 'Transparent Monthly Reporting',
  },
];

const DEFAULT_MINI_STATS = [
  { id: 'ms-1', icon: 'Users', value: '15,000+', label: 'Children Supported', subtext: 'Evening classrooms & kits' },
  { id: 'ms-2', icon: 'Eye', value: '2,400+', label: 'Educational Aids', subtext: 'Braille & audio kits' },
  { id: 'ms-3', icon: 'HeartHandshake', value: '2,100+', label: 'Elderly Assisted', subtext: 'Monthly healthcare' },
  { id: 'ms-4', icon: 'Leaf', value: '340+', label: 'Cleanliness Drives', subtext: 'Civic green campaigns' },
  { id: 'ms-5', icon: 'Building2', value: '42+', label: 'Community Hubs', subtext: 'Across active states' },
  { id: 'ms-6', icon: 'ShieldCheck', value: '94%', label: 'Direct Program Aid', subtext: 'Audited deployment' },
];

const DEFAULT_QUOTE = {
  quote: 'Every small act of compassion creates ripples of lifelong empowerment for families who need us most.',
  authorName: 'Pooja Devi',
  authorRole: 'Community Program Beneficiary',
};

const DEFAULT_BENTO_CARDS = [
  {
    id: 'bento-1',
    imageUrl: ZINMATT_IMAGES.banner5,
    tag: 'COMMUNITY ACTION',
    title: 'Be the Reason Someone Smiles.',
    metricLabel: '15,000+ lives reached',
    ctaLabel: 'Explore Programs',
    ctaLink: '/initiatives',
  },
  {
    id: 'bento-2',
    imageUrl: ZINMATT_IMAGES.banner3,
    tag: 'EDUCATION',
    title: 'Education Support',
    metricLabel: '42+ Study Hubs',
    ctaLabel: 'Support',
    ctaLink: '/get-involved',
  },
  {
    id: 'bento-3',
    imageUrl: ZINMATT_IMAGES.banner4,
    tag: 'INCLUSION',
    title: 'Inclusive Care',
    metricLabel: '2,400+ Braille Kits',
    ctaLabel: 'Support',
    ctaLink: '/get-involved',
  },
];

const initiativePageConfigSchema = new mongoose.Schema(
  {
    // Tab 1: Hero & Metric Cards
    hero: {
      pillTag: { type: String, default: 'OUR COMMITMENTS' },
      headline: { type: String, default: 'Four Commitments. One Vision of a Better Society.' },
      subheadline: {
        type: String,
        default:
          'Explore how ZINMATT Foundation translates its core values into meaningful, ground-level action across education, inclusive care, elderly welfare, and environmental cleanliness.',
      },
      primaryBtnLabel: { type: String, default: 'Explore Initiatives' },
      secondaryBtnLabel: { type: String, default: 'Get Involved' },
      bannerImageUrl: { type: String, default: ZINMATT_IMAGES.banner1 },
      cards: {
        type: [
          {
            id: String,
            icon: { type: String, default: 'Users' },
            metric: String,
            title: String,
            subtitle: String,
            colorTheme: { type: String, default: 'orange' },
          },
        ],
        default: DEFAULT_HERO_METRICS,
      },
    },

    // Tab 2: Core Initiatives (Sticky Cards)
    coreInitiatives: {
      pillTag: { type: String, default: 'OUR INITIATIVES' },
      heading: { type: String, default: 'Grassroots Causes & Active Missions' },
      subheading: {
        type: String,
        default:
          'Every initiative is led by passionate educators, community volunteers, and on-ground field supervisors.',
      },
      cards: {
        type: [
          {
            id: String,
            badge: String,
            category: String,
            title: String,
            subtitle: String,
            description: String,
            bullets: [String],
            ctaLabel: { type: String, default: 'Support Cause' },
            ctaLink: { type: String, default: '/get-involved' },
            imageUrl: { type: String, default: '' },
            theme: { type: String, default: 'orange' },
            visible: { type: Boolean, default: true },
          },
        ],
        default: DEFAULT_CORE_INITIATIVES,
      },
    },

    // Tab 3: Systemic Delivery & 6-Stat Mini Grid
    systemicDelivery: {
      pillTag: { type: String, default: 'SYSTEMIC DELIVERY' },
      heading: { type: String, default: 'How We Execute Our Field' },
      accentHighlight: { type: String, default: 'Programs' },
      description: {
        type: String,
        default:
          'Every initiative follows a multi-stage verification framework to ensure maximum social return on every rupee donated.',
      },
      ctaLabel: { type: String, default: 'Explore Verified Impact' },
      ctaLink: { type: String, default: '/impact' },
      featureImageUrl: { type: String, default: ZINMATT_IMAGES.banner4 },
      items: {
        type: [{ id: String, title: String, highlightStat: String }],
        default: DEFAULT_METHODOLOGY_STEPS,
      },
      miniStats: {
        type: [
          {
            id: String,
            icon: { type: String, default: 'Users' },
            value: String,
            label: String,
            subtext: String,
          },
        ],
        default: DEFAULT_MINI_STATS,
      },
    },

    // Tab 4: Quote & Bento Photo Grid
    quoteSection: {
      quote: { type: String, default: DEFAULT_QUOTE.quote },
      authorName: { type: String, default: DEFAULT_QUOTE.authorName },
      authorRole: { type: String, default: DEFAULT_QUOTE.authorRole },
    },

    bentoSection: {
      donateHeading: { type: String, default: 'Be a Part of the Change.' },
      donateMetricText: { type: String, default: '15,000+ reached across grassroots centers' },
      donateButtonLabel: { type: String, default: 'Donate Now' },
      cards: {
        type: [
          {
            id: String,
            imageUrl: String,
            tag: String,
            title: String,
            metricLabel: String,
            ctaLabel: String,
            ctaLink: String,
          },
        ],
        default: DEFAULT_BENTO_CARDS,
      },
    },

    // Tab 5: Get Involved & Bottom CTA
    bottomCta: {
      pillTag: { type: String, default: 'JOIN THE MOVEMENT' },
      headline: { type: String, default: 'Together, We Can Make a Difference.' },
      description: {
        type: String,
        default:
          'Small actions can create meaningful change. Join ZINMATT Foundation in building a future where education, care, and civic environment are accessible to everyone.',
      },
      primaryBtnLabel: { type: String, default: 'Volunteer with ZINMATT' },
      primaryBtnLink: { type: String, default: '/get-involved' },
      secondaryBtnLabel: { type: String, default: 'Donate Now' },
      secondaryBtnLink: { type: String, default: '/contact' },
      accentStyle: { type: String, default: 'gradient' },
    },

    // One-time seed flags so admin edits & deletions persist permanently
    heroSeeded: { type: Boolean, default: false },
    heroMetricsSeeded: { type: Boolean, default: false },
    coreInitiativesSeeded: { type: Boolean, default: false },
    systemicSeeded: { type: Boolean, default: false },
    miniStatsSeeded: { type: Boolean, default: false },
    quoteSeeded: { type: Boolean, default: false },
    bentoSeeded: { type: Boolean, default: false },
    bottomCtaSeeded: { type: Boolean, default: false },
  },
  { timestamps: true }
);

/**
 * Ensures the singleton InitiativePageConfig exists and runs a one-time seed
 * for any newly introduced sections without ever re-injecting admin deletions.
 */
async function ensureInitiativesConfig() {
  const InitiativePageConfig = mongoose.models.InitiativePageConfig;
  let config = await InitiativePageConfig.findOne();
  let dirty = false;

  if (!config) {
    config = new InitiativePageConfig({
      heroSeeded: true,
      heroMetricsSeeded: true,
      coreInitiativesSeeded: true,
      systemicSeeded: true,
      miniStatsSeeded: true,
      quoteSeeded: true,
      bentoSeeded: true,
      bottomCtaSeeded: true,
    });
    await config.save();
    return config;
  }

  if (!config.heroSeeded) {
    const h = config.hero?.toObject?.() || config.hero || {};
    config.hero = {
      ...h,
      pillTag: h.pillTag || 'OUR COMMITMENTS',
      headline: h.headline || 'Four Commitments. One Vision of a Better Society.',
      subheadline:
        h.subheadline ||
        'Explore how ZINMATT Foundation translates its core values into meaningful, ground-level action across education, inclusive care, elderly welfare, and environmental cleanliness.',
      primaryBtnLabel: h.primaryBtnLabel || 'Explore Initiatives',
      secondaryBtnLabel: h.secondaryBtnLabel || 'Get Involved',
      bannerImageUrl:
        !h.bannerImageUrl || isStockUrl(h.bannerImageUrl)
          ? ZINMATT_IMAGES.banner1
          : h.bannerImageUrl,
      cards: Array.isArray(h.cards) && h.cards.length > 0 ? h.cards : DEFAULT_HERO_METRICS,
    };
    config.markModified('hero');
    config.heroSeeded = true;
    config.heroMetricsSeeded = true;
    dirty = true;
  }

  if (!config.heroMetricsSeeded) {
    const h = config.hero?.toObject?.() || config.hero || {};
    if (!Array.isArray(h.cards) || h.cards.length === 0) {
      config.hero = { ...h, cards: DEFAULT_HERO_METRICS };
      config.markModified('hero');
    }
    config.heroMetricsSeeded = true;
    dirty = true;
  }

  if (!config.coreInitiativesSeeded) {
    const ci = config.coreInitiatives?.toObject?.() || config.coreInitiatives || {};
    const existingCards = Array.isArray(ci.cards) ? ci.cards : [];
    const fallbackPool = [ZINMATT_IMAGES.banner3, ZINMATT_IMAGES.banner4, ZINMATT_IMAGES.banner5, ZINMATT_IMAGES.card12];
    const cleanCards =
      existingCards.length > 0
        ? existingCards.map((c, idx) => ({
            ...c,
            imageUrl:
              !c.imageUrl || isStockUrl(c.imageUrl)
                ? fallbackPool[idx % fallbackPool.length]
                : c.imageUrl,
          }))
        : DEFAULT_CORE_INITIATIVES;

    config.coreInitiatives = {
      pillTag: ci.pillTag || 'OUR INITIATIVES',
      heading: ci.heading || 'Grassroots Causes & Active Missions',
      subheading:
        ci.subheading ||
        'Every initiative is led by passionate educators, community volunteers, and on-ground field supervisors.',
      cards: cleanCards,
    };
    config.markModified('coreInitiatives');
    config.coreInitiativesSeeded = true;
    dirty = true;
  }

  if (!config.systemicSeeded) {
    const sd = config.systemicDelivery?.toObject?.() || config.systemicDelivery || {};
    config.systemicDelivery = {
      ...sd,
      pillTag: sd.pillTag || 'SYSTEMIC DELIVERY',
      heading: sd.heading || 'How We Execute Our Field',
      accentHighlight: sd.accentHighlight || 'Programs',
      description:
        sd.description ||
        sd.subheading ||
        'Every initiative follows a multi-stage verification framework to ensure maximum social return on every rupee donated.',
      ctaLabel: sd.ctaLabel || 'Explore Verified Impact',
      ctaLink: sd.ctaLink || '/impact',
      featureImageUrl: sd.featureImageUrl || ZINMATT_IMAGES.banner4,
      items: Array.isArray(sd.items) && sd.items.length > 0 ? sd.items : DEFAULT_METHODOLOGY_STEPS,
      miniStats:
        Array.isArray(sd.miniStats) && sd.miniStats.length > 0 ? sd.miniStats : DEFAULT_MINI_STATS,
    };
    config.markModified('systemicDelivery');
    config.systemicSeeded = true;
    config.miniStatsSeeded = true;
    dirty = true;
  }

  if (!config.miniStatsSeeded) {
    const sd = config.systemicDelivery?.toObject?.() || config.systemicDelivery || {};
    if (!Array.isArray(sd.miniStats) || sd.miniStats.length === 0) {
      config.systemicDelivery = { ...sd, miniStats: DEFAULT_MINI_STATS };
      config.markModified('systemicDelivery');
    }
    config.miniStatsSeeded = true;
    dirty = true;
  }

  if (!config.quoteSeeded) {
    const q = config.quoteSection?.toObject?.() || config.quoteSection || {};
    if (!q.quote) {
      config.quoteSection = DEFAULT_QUOTE;
      config.markModified('quoteSection');
    }
    config.quoteSeeded = true;
    dirty = true;
  }

  if (!config.bentoSeeded) {
    const b = config.bentoSection?.toObject?.() || config.bentoSection || {};
    if (!Array.isArray(b.cards) || b.cards.length === 0) {
      config.bentoSection = {
        donateHeading: b.donateHeading || 'Be a Part of the Change.',
        donateMetricText: b.donateMetricText || '15,000+ reached across grassroots centers',
        donateButtonLabel: b.donateButtonLabel || 'Donate Now',
        cards: DEFAULT_BENTO_CARDS,
      };
      config.markModified('bentoSection');
    }
    config.bentoSeeded = true;
    dirty = true;
  }

  if (!config.bottomCtaSeeded) {
    const cta = config.bottomCta?.toObject?.() || config.bottomCta || {};
    config.bottomCta = {
      pillTag: cta.pillTag || 'JOIN THE MOVEMENT',
      headline: cta.headline || 'Together, We Can Make a Difference.',
      description:
        cta.description ||
        'Small actions can create meaningful change. Join ZINMATT Foundation in building a future where education, care, and civic environment are accessible to everyone.',
      primaryBtnLabel: cta.primaryBtnLabel || 'Volunteer with ZINMATT',
      primaryBtnLink: cta.primaryBtnLink || '/get-involved',
      secondaryBtnLabel: cta.secondaryBtnLabel || 'Donate Now',
      secondaryBtnLink: cta.secondaryBtnLink || '/contact',
      accentStyle: cta.accentStyle || 'gradient',
    };
    config.markModified('bottomCta');
    config.bottomCtaSeeded = true;
    dirty = true;
  }

  if (dirty) {
    await config.save();
  }

  return config;
}

const InitiativePageConfig = mongoose.model('InitiativePageConfig', initiativePageConfigSchema);
InitiativePageConfig.ensureInitiativesConfig = ensureInitiativesConfig;

export { ensureInitiativesConfig };
export default InitiativePageConfig;
