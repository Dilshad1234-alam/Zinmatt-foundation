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

const DEFAULT_PHILOSOPHY_CARDS = [
  {
    id: 'arch-mission',
    tag: 'DAILY COMMITMENT',
    title: 'Our Mission',
    highlightWord: 'Mission',
    description:
      'To deliver direct, zero-bureaucracy grassroots interventions across marginalized urban settlements and rural villages—providing free schooling, assistive visual tools, nutritious senior meals, and civic sanitation drives.',
    linkLabel: 'View Measurable Impact',
    linkTo: '/impact',
    icon: 'Target',
    imageUrl: ZINMATT_IMAGES.card15,
  },
  {
    id: 'arch-vision',
    tag: 'LONG-TERM ASPIRATION',
    title: 'Our Vision',
    highlightWord: 'Vision',
    description:
      'An equitable, compassionate society where poverty never denies a child high-quality education, elderly citizens live with cherished dignity, and communities take collective pride in ecological cleanliness.',
    linkLabel: 'Explore Our Initiatives',
    linkTo: '/initiatives',
    icon: 'Eye',
    imageUrl: ZINMATT_IMAGES.card14,
  },
  {
    id: 'arch-values',
    tag: 'CORE COMPASSION',
    title: 'Our Values',
    highlightWord: 'Values',
    description:
      'Compassion, dignity, transparency, and community ownership guiding every field decision.',
    linkLabel: 'Partner With Us',
    linkTo: '/get-involved',
    icon: 'HeartHandshake',
    imageUrl: ZINMATT_IMAGES.card13,
  },
  {
    id: 'arch-approach',
    tag: 'GRASSROOTS MODEL',
    title: 'Our Approach',
    highlightWord: 'Approach',
    description:
      'Working directly with local educators, volunteers, and families to build sustainable, measurable change.',
    linkLabel: 'Explore Our Initiatives',
    linkTo: '/initiatives',
    icon: 'Compass',
    imageUrl: ZINMATT_IMAGES.card8,
  },
];

const DEFAULT_MILESTONES = [
  {
    id: 'mile-2018',
    year: '2018',
    phase: 'Phase 01',
    title: 'The Spark',
    description:
      'Started with just 12 underprivileged street children in a makeshift learning center, providing slate pencils, basic notebooks, and daily nutritious snacks.',
    footerStat: '12 Children Enrolled • 1 Local Center',
    icon: 'Sparkles',
  },
  {
    id: 'mile-2020',
    year: '2020',
    phase: 'Phase 02',
    title: 'Expanding Care',
    description:
      'Recognized the acute vulnerability faced by abandoned elderly citizens during crises; launched doorstep ration packages, warm blankets, and mobile health visits.',
    footerStat: '1,500+ Ration Kits • 350+ Seniors Aided',
    icon: 'HeartHandshake',
  },
  {
    id: 'mile-2022',
    year: '2022',
    phase: 'Phase 03',
    title: 'Inclusive Learning',
    description:
      'Initiated specialized Braille literacy cells, tactile STEM diagrams, audio-assisted learning, and white mobility cane distribution for visually impaired children.',
    footerStat: '400+ Braille Kits • 8 District Camps',
    icon: 'BookOpen',
  },
  {
    id: 'mile-2024',
    year: '2024',
    phase: 'Phase 04',
    title: 'Sustainable Footprint',
    description:
      'Scaled youth civic drives, riverbank cleanup operations, 80G tax exemptions, and formal institutional CSR partnerships touching thousands every single month.',
    footerStat: '15,000+ Lives Touched • 7 States Active',
    icon: 'TrendingUp',
  },
];

const DEFAULT_ACTION_PILLARS = [
  {
    id: 'pillar-01',
    badge: 'Pillar 01',
    title: 'Foundational Child Literacy',
    description: 'Free learning kits, evening tuition centers, and back-to-school counseling.',
    bullets: ['Free school kits & certified tutors', 'Mainstream school re-enrollment'],
    metricLabel: '15,000+ Students Educated',
    progressPercent: '94%',
    imageUrl: ZINMATT_IMAGES.banner3,
  },
  {
    id: 'pillar-02',
    badge: 'Pillar 02',
    title: 'Visually Impaired Assistive Care',
    description: 'Braille reading kits, audio libraries, and smart mobility white canes.',
    bullets: ['Custom Braille & tactile STEM kits', 'Digital screen-reader audio labs'],
    metricLabel: '1,200+ Kits Dispatched',
    progressPercent: '88%',
    imageUrl: ZINMATT_IMAGES.banner4,
  },
  {
    id: 'pillar-03',
    badge: 'Pillar 03',
    title: 'Elderly Welfare & Companionship',
    description: 'Doorstep health checkups, monthly chronic medicine, and daily hot meals.',
    bullets: ['Weekly doctor visits & medicines', 'Community nutrition & companionship'],
    metricLabel: '2,400+ Seniors Supported',
    progressPercent: '91%',
    imageUrl: ZINMATT_IMAGES.banner5,
  },
  {
    id: 'pillar-04',
    badge: 'Pillar 04',
    title: 'Environmental & Cleanliness Drives',
    description: 'Neighborhood plastic collection, riverbank cleanups, and native tree planting.',
    bullets: ['Plastic recovery & recycling drives', '12,000+ native saplings planted'],
    metricLabel: '45+ Tonnes Recycled',
    progressPercent: '86%',
    imageUrl: ZINMATT_IMAGES.card12,
  },
  {
    id: 'pillar-05',
    badge: 'Pillar 05',
    title: 'Women Livelihoods & Training',
    description: 'Certified garment tailoring, digital literacy, and self-help starter micro-grants.',
    bullets: ['Tailoring & handcraft workshops', 'Micro-grants for independence'],
    metricLabel: '850+ Women Independent',
    progressPercent: '90%',
    imageUrl: ZINMATT_IMAGES.card13,
  },
  {
    id: 'pillar-06',
    badge: 'Pillar 06',
    title: 'Community Nutrition & Relief',
    description: 'Daily nutritious meals and emergency disaster relief rations for poor families.',
    bullets: ['Daily community hot food kitchens', 'Disaster response dry ration kits'],
    metricLabel: '65,000+ Meals Served',
    progressPercent: '96%',
    imageUrl: ZINMATT_IMAGES.card14,
  },
  {
    id: 'pillar-07',
    badge: 'Pillar 07',
    title: 'Slum Healthcare & Medical Camps',
    description: 'Doorstep mobile clinic camps, basic diagnostics, and free prescription glasses.',
    bullets: ['Free generic medicines & checkups', 'Vision testing & free spectacles'],
    metricLabel: '8,200+ Patients Aided',
    progressPercent: '92%',
    imageUrl: ZINMATT_IMAGES.card15,
  },
  {
    id: 'pillar-08',
    badge: 'Pillar 08',
    title: 'Youth Career & Digital Skills',
    description: 'Practical computer labs, workplace digital training, and job interview coaching.',
    bullets: ['Computer lab skill certifications', 'Mock interviews & job placement'],
    metricLabel: '1,600+ Youth Placed',
    progressPercent: '89%',
    imageUrl: ZINMATT_IMAGES.card8,
  },
];

const DEFAULT_ALLOCATION_SEGMENTS = [
  { id: 'seg-1', label: 'Direct Program Aid', percent: 88, color: '#FB7336' },
  { id: 'seg-2', label: 'Field Operations', percent: 8, color: '#FCC241' },
  { id: 'seg-3', label: 'Core Administration', percent: 4, color: '#242424' },
];

const DEFAULT_COMPLIANCE_CARDS = [
  {
    id: 'comp-1',
    title: 'Section 8 Registered',
    description:
      'Incorporated under Ministry of Corporate Affairs (MCA), Govt. of India as a licensed non-profit.',
    badge: 'CIN Verified',
    code: 'Govt. Licensed NGO',
    icon: 'Award',
  },
  {
    id: 'comp-2',
    title: '80G Tax Exemption',
    description:
      'All donations qualify for 50% tax deduction under Section 80G with instant digital receipts.',
    badge: '50% Tax Relief',
    code: '80G Certified',
    icon: 'ShieldCheck',
  },
  {
    id: 'comp-3',
    title: 'NITI Aayog Darpan',
    description:
      'Vetted and active on central Govt. of India NGO-Darpan portal for transparent public monitoring.',
    badge: 'ID: DL/2021/029',
    code: 'NITI Aayog Vetted',
    icon: 'Target',
  },
  {
    id: 'comp-4',
    title: 'External Statutory Audit',
    description:
      'Audited by independent Chartered Accountants with public quarterly balance sheets.',
    badge: '100% Clean Audit',
    code: 'Audited Statements',
    icon: 'CheckCircle2',
  },
];

const DEFAULT_TEAM_MEMBERS = [
  {
    id: 'tm-1',
    name: 'Ms. Sunita Sharma',
    role: 'Founder & Managing Trustee',
    locationTag: 'Delhi HQ',
    avatarUrl: '',
  },
  {
    id: 'tm-2',
    name: 'Rajesh Varma',
    role: 'Director of Field Operations',
    locationTag: 'Pan-India Operations',
    avatarUrl: '',
  },
  {
    id: 'tm-3',
    name: 'Priya Awasthi',
    role: 'Head of Inclusive Education',
    locationTag: 'Learning Centers',
    avatarUrl: '',
  },
  {
    id: 'tm-4',
    name: 'Amit Deshmukh',
    role: 'Head of Environment Drives',
    locationTag: 'Cleanliness Cell',
    avatarUrl: '',
  },
  {
    id: 'tm-5',
    name: 'Dr. Ananya Sen',
    role: 'Head of Healthcare & Elder Care',
    locationTag: 'Mobile Medical Camps',
    avatarUrl: '',
  },
  {
    id: 'tm-6',
    name: 'Vikram Singh',
    role: 'Volunteer Network & Partnerships Lead',
    locationTag: 'Community Outreach',
    avatarUrl: '',
  },
];

const aboutPageConfigSchema = new mongoose.Schema(
  {
    // Tab 1: Hero Banner & Storyboard
    hero: {
      accentLabel: { type: String, default: 'ABOUT ZINMATT FOUNDATION' },
      headline: { type: String, default: 'Creating Opportunities.' },
      highlightText: { type: String, default: 'Spreading Hope.' },
      subheadline: {
        type: String,
        default:
          'ZINMATT Foundation is committed to building a more inclusive, compassionate, and responsible society through education, care, and environmental action.',
      },
      bannerImageUrl: { type: String, default: ZINMATT_IMAGES.banner1 },
      storyBannerUrl: { type: String, default: ZINMATT_IMAGES.banner3 },
    },

    // Tab 2: Philosophy (Alternating Split Cards)
    philosophy: {
      pillTag: { type: String, default: 'ORGANIZATIONAL ARCHITECTURE' },
      heading: { type: String, default: 'Our Vision, Mission & Guiding Philosophy' },
      subheading: {
        type: String,
        default:
          'A structured blueprint balancing ambitious long-term systemic transformation with day-to-day compassion, transparency, and accountability.',
      },
      cards: {
        type: [
          {
            id: String,
            tag: String,
            badge: String,
            title: String,
            highlightWord: String,
            description: String,
            linkLabel: String,
            linkText: String,
            linkTo: { type: String, default: '/initiatives' },
            icon: { type: String, default: 'Target' },
            imageUrl: { type: String, default: '' },
          },
        ],
        default: DEFAULT_PHILOSOPHY_CARDS,
      },
    },

    // Tab 3: Milestones (4-Column Timeline Cards)
    milestonesSection: {
      pillTag: { type: String, default: 'MILESTONES & EVOLUTION' },
      heading: { type: String, default: 'How It All Began' },
      subheading: {
        type: String,
        default:
          'From a small, determined circle of volunteers teaching on borrowed floor mats to an institutional, multi-state humanitarian footprint.',
      },
      highlightPill: { type: String, default: '7+ Years of Continuous Fieldwork' },
      milestones: {
        type: [
          {
            id: String,
            year: String,
            phase: String,
            title: String,
            description: String,
            footerStat: String,
            metric: String,
            icon: { type: String, default: 'Sparkles' },
          },
        ],
        default: DEFAULT_MILESTONES,
      },
    },

    // Tab 4: Action Pillars (Orange Accordion + Feature Photo)
    actionPillarsSection: {
      pillTag: { type: String, default: 'ACTION PILLARS' },
      heading: { type: String, default: 'Action Pillars Driving' },
      accentHighlight: { type: String, default: 'Measurable Change' },
      subheading: {
        type: String,
        default:
          'Eight foundational intervention tracks operating simultaneously across North India to deliver verified, root-cause transformation.',
      },
      cardBadge: { type: String, default: '7+ YEARS OF CONTINUOUS FIELDWORK' },
      cardIntro: {
        type: String,
        default:
          'Every initiative combines community ownership, volunteer energy, and measurable grassroots outcomes.',
      },
      featureImageUrl: { type: String, default: ZINMATT_IMAGES.banner4 },
      pillars: {
        type: [
          {
            id: String,
            badge: String,
            pillarTag: String,
            number: String,
            title: String,
            description: String,
            bullets: [String],
            metricLabel: String,
            progressPercent: { type: String, default: '90%' },
            imageUrl: { type: String, default: '' },
          },
        ],
        default: DEFAULT_ACTION_PILLARS,
      },
    },

    // Tab 5: Ethical Governance & Financial Transparency
    governance: {
      pillTag: { type: String, default: 'UNCOMPROMISING TRUST' },
      heading: { type: String, default: 'Ethical Governance &' },
      accentHighlight: { type: String, default: 'Financial Transparency' },
      description: {
        type: String,
        default:
          'Radical transparency is not an aspirational slogan at ZINMATT Foundation; it is our primary operating contract with communities, donors, and regulators alike.',
      },
      segments: {
        type: [
          {
            id: String,
            label: String,
            percent: Number,
            color: String,
          },
        ],
        default: DEFAULT_ALLOCATION_SEGMENTS,
      },
      primaryBtnLabel: { type: String, default: 'Know more' },
      primaryBtnLink: { type: String, default: '/initiatives' },
      annualReportLabel: { type: String, default: 'Annual Report 2023-24 (PDF)' },
      annualReportUrl: { type: String, default: '/annual-report-2023-24.pdf' },
      featureImageUrl: { type: String, default: ZINMATT_IMAGES.banner5 },
      auditCycleLabel: { type: String, default: 'Audited FY 2023-24' },
      complianceCards: {
        type: [
          {
            id: String,
            title: String,
            description: String,
            badge: String,
            code: String,
            icon: { type: String, default: 'Award' },
          },
        ],
        default: DEFAULT_COMPLIANCE_CARDS,
      },
      // Legacy scalar numeric fields kept for backward compatibility
      directAidPercent: { type: Number, default: 88 },
      fieldOpsPercent: { type: Number, default: 8 },
      adminPercent: { type: Number, default: 4 },
    },

    // Tab 6: Team & Volunteers
    teamSection: {
      pillTag: { type: String, default: 'OUR TEAM & VOLUNTEERS' },
      heading: { type: String, default: 'Meet the People' },
      accentHighlight: { type: String, default: 'Driving Change' },
      subheading: {
        type: String,
        default:
          'Governed by educators, social workers, and civic organizers passionate about grassroots equity.',
      },
      teamMembers: {
        type: [
          {
            id: String,
            locationTag: String,
            name: String,
            role: String,
            avatarUrl: { type: String, default: '' },
          },
        ],
        default: DEFAULT_TEAM_MEMBERS,
      },
    },

    // Tab 7: Bottom Gradient CTA Banner
    bottomCta: {
      badge: { type: String, default: 'JOIN OUR MOVEMENT' },
      headline: { type: String, default: 'Together, We Can Make a Difference.' },
      description: {
        type: String,
        default:
          'Small actions can create meaningful change. Join ZINMATT Foundation in building a future where education, care, and civic environment are accessible to everyone.',
      },
      primaryBtnLabel: { type: String, default: 'Join Our Mission' },
      primaryBtnLink: { type: String, default: '/get-involved' },
      secondaryBtnLabel: { type: String, default: 'Contact Our Team' },
      secondaryBtnLink: { type: String, default: '/contact' },
    },

    // One-time seed flags so admin deletions (including empty []) stay deleted forever
    heroSeeded: { type: Boolean, default: false },
    philosophySeeded: { type: Boolean, default: false },
    milestonesSeeded: { type: Boolean, default: false },
    actionPillarsSeeded: { type: Boolean, default: false },
    governanceSeeded: { type: Boolean, default: false },
    teamSeeded: { type: Boolean, default: false },
    bottomCtaSeeded: { type: Boolean, default: false },

    visibility: [{ type: mongoose.Schema.Types.Mixed }],
  },
  {
    timestamps: true,
  }
);

/**
 * Ensures the singleton AboutPageConfig exists and populates empty sections
 * once on initial boot, without ever overriding admin edits or deletions.
 */
async function ensureAboutConfig() {
  const AboutPageConfig = mongoose.models.AboutPageConfig;
  let config = await AboutPageConfig.findOne();
  let dirty = false;

  if (!config) {
    config = new AboutPageConfig({
      heroSeeded: true,
      philosophySeeded: true,
      milestonesSeeded: true,
      actionPillarsSeeded: true,
      governanceSeeded: true,
      teamSeeded: true,
      bottomCtaSeeded: true,
    });
    await config.save();
    return config;
  }

  if (!config.heroSeeded) {
    const h = config.hero?.toObject?.() || config.hero || {};
    config.hero = {
      accentLabel: h.accentLabel || 'ABOUT ZINMATT FOUNDATION',
      headline: h.headline || 'Creating Opportunities.',
      highlightText: h.highlightText || 'Spreading Hope.',
      subheadline:
        h.subheadline ||
        'ZINMATT Foundation is committed to building a more inclusive, compassionate, and responsible society through education, care, and environmental action.',
      bannerImageUrl: h.bannerImageUrl || ZINMATT_IMAGES.banner1,
      storyBannerUrl: h.storyBannerUrl || ZINMATT_IMAGES.banner3,
    };
    config.markModified('hero');
    config.heroSeeded = true;
    dirty = true;
  }

  if (!config.philosophySeeded) {
    if (!config.philosophy || !Array.isArray(config.philosophy.cards) || config.philosophy.cards.length === 0) {
      config.philosophy = {
        ...(config.philosophy?.toObject?.() || config.philosophy || {}),
        cards: DEFAULT_PHILOSOPHY_CARDS,
      };
      config.markModified('philosophy');
    }
    config.philosophySeeded = true;
    dirty = true;
  }

  if (!config.milestonesSeeded) {
    if (
      !config.milestonesSection ||
      !Array.isArray(config.milestonesSection.milestones) ||
      config.milestonesSection.milestones.length === 0
    ) {
      config.milestonesSection = {
        ...(config.milestonesSection?.toObject?.() || config.milestonesSection || {}),
        milestones: DEFAULT_MILESTONES,
      };
      config.markModified('milestonesSection');
    }
    config.milestonesSeeded = true;
    dirty = true;
  }

  if (!config.actionPillarsSeeded) {
    const ap = config.actionPillarsSection?.toObject?.() || config.actionPillarsSection || {};
    config.actionPillarsSection = {
      ...ap,
      pillTag: ap.pillTag || 'ACTION PILLARS',
      heading: ap.heading || 'Action Pillars Driving',
      accentHighlight: ap.accentHighlight || 'Measurable Change',
      subheading:
        ap.subheading ||
        'Eight foundational intervention tracks operating simultaneously across North India to deliver verified, root-cause transformation.',
      cardBadge: ap.cardBadge || '7+ YEARS OF CONTINUOUS FIELDWORK',
      cardIntro:
        ap.cardIntro ||
        'Every initiative combines community ownership, volunteer energy, and measurable grassroots outcomes.',
      featureImageUrl: ap.featureImageUrl || ZINMATT_IMAGES.banner4,
      pillars:
        Array.isArray(ap.pillars) && ap.pillars.length > 0 ? ap.pillars : DEFAULT_ACTION_PILLARS,
    };
    config.markModified('actionPillarsSection');
    config.actionPillarsSeeded = true;
    dirty = true;
  }

  if (!config.governanceSeeded) {
    const gov = config.governance?.toObject?.() || config.governance || {};
    config.governance = {
      ...gov,
      pillTag: gov.pillTag || 'UNCOMPROMISING TRUST',
      heading: gov.heading || 'Ethical Governance &',
      accentHighlight: gov.accentHighlight || 'Financial Transparency',
      segments:
        Array.isArray(gov.segments) && gov.segments.length > 0
          ? gov.segments
          : DEFAULT_ALLOCATION_SEGMENTS,
      primaryBtnLabel: gov.primaryBtnLabel || 'Know more',
      primaryBtnLink: gov.primaryBtnLink || '/initiatives',
      annualReportLabel: gov.annualReportLabel || 'Annual Report 2023-24 (PDF)',
      annualReportUrl: gov.annualReportUrl || '/annual-report-2023-24.pdf',
      featureImageUrl: gov.featureImageUrl || ZINMATT_IMAGES.banner5,
      complianceCards:
        Array.isArray(gov.complianceCards) && gov.complianceCards.length > 0
          ? gov.complianceCards
          : DEFAULT_COMPLIANCE_CARDS,
    };
    config.markModified('governance');
    config.governanceSeeded = true;
    dirty = true;
  }

  if (!config.teamSeeded) {
    const ts = config.teamSection?.toObject?.() || config.teamSection || {};
    config.teamSection = {
      ...ts,
      pillTag: ts.pillTag || 'OUR TEAM & VOLUNTEERS',
      heading: ts.heading || 'Meet the People',
      accentHighlight: ts.accentHighlight || 'Driving Change',
      teamMembers:
        Array.isArray(ts.teamMembers) && ts.teamMembers.length > 0
          ? ts.teamMembers
          : DEFAULT_TEAM_MEMBERS,
    };
    config.markModified('teamSection');
    config.teamSeeded = true;
    dirty = true;
  }

  if (!config.bottomCtaSeeded) {
    const cta = config.bottomCta?.toObject?.() || config.bottomCta || {};
    config.bottomCta = {
      badge: cta.badge || 'JOIN OUR MOVEMENT',
      headline: cta.headline || 'Together, We Can Make a Difference.',
      description:
        cta.description ||
        'Small actions can create meaningful change. Join ZINMATT Foundation in building a future where education, care, and civic environment are accessible to everyone.',
      primaryBtnLabel: cta.primaryBtnLabel || 'Join Our Mission',
      primaryBtnLink: cta.primaryBtnLink || '/get-involved',
      secondaryBtnLabel: cta.secondaryBtnLabel || 'Contact Our Team',
      secondaryBtnLink: cta.secondaryBtnLink || '/contact',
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

const AboutPageConfig = mongoose.model('AboutPageConfig', aboutPageConfigSchema);
AboutPageConfig.ensureAboutConfig = ensureAboutConfig;

export { ensureAboutConfig };
export default AboutPageConfig;
