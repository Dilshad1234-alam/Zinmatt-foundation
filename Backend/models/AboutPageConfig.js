import mongoose from 'mongoose';

const aboutPageConfigSchema = new mongoose.Schema(
  {
    // Section 1: Hero Banner
    hero: {
      accentLabel: { type: String, default: 'ABOUT ZINMATT FOUNDATION' },
      headline: { type: String, default: 'Creating Opportunities. Spreading Hope.' },
      subheadline: {
        type: String,
        default:
          'ZINMATT Foundation is committed to building a more inclusive, compassionate, and responsible society through education, care, and environmental action.',
      },
      story: { type: String }, // Backward compatibility alias
      bannerImageUrl: {
        type: String,
        default: 'https://ik.imagekit.io/Dilshad/Zinmatt-Foundation/banner1.png',
      },
      imageUrl: { type: String }, // Backward compatibility alias
    },

    // Backward compatibility alias for hero banner
    banner: {
      accentLabel: { type: String, default: 'ABOUT ZINMATT FOUNDATION' },
      headline: { type: String, default: 'Creating Opportunities. Spreading Hope.' },
      story: { type: String },
      imageUrl: { type: String },
    },

    // Section 2: Organizational Architecture (4 Philosophy Cards)
    philosophy: {
      pillTag: { type: String, default: 'ORGANIZATIONAL ARCHITECTURE' },
      heading: { type: String, default: 'Our Vision, Mission & Guiding Philosophy' },
      subheading: {
        type: String,
        default:
          'A structured blueprint balancing ambitious long-term systemic transformation with day-to-day compassion, transparency, and accountability.',
      },
      cards: [
        {
          id: { type: String },
          badge: { type: String },
          tag: { type: String },
          title: { type: String },
          description: { type: String },
          linkLabel: { type: String },
          linkText: { type: String },
          linkTo: { type: String, default: '/initiatives' },
          icon: { type: String, default: 'Eye' },
          imageUrl: { type: String, default: '' },
        },
      ],
    },

    // Section 3: Milestones & Evolution (How It All Began)
    milestonesSection: {
      pillTag: { type: String, default: 'MILESTONES & EVOLUTION' },
      heading: { type: String, default: 'How It All Began' },
      subheading: {
        type: String,
        default:
          'From a small, determined circle of volunteers teaching on borrowed floor mats to an institutional, multi-state humanitarian footprint.',
      },
      highlightPill: { type: String, default: '7+ Years of Continuous Fieldwork' },
      milestones: [
        {
          id: { type: String },
          year: { type: String },
          phase: { type: String },
          title: { type: String },
          description: { type: String },
          footerStat: { type: String },
          metric: { type: String },
          icon: { type: String, default: 'Sparkles' },
        },
      ],
    },

    // Section 4: Action Pillars Driving Measurable Change (8 Cards)
    actionPillarsSection: {
      pillTag: { type: String, default: 'ACTION PILLARS' },
      heading: { type: String, default: 'Action Pillars Driving Measurable Change' },
      subheading: {
        type: String,
        default:
          'Eight foundational intervention tracks operating simultaneously across North India to deliver verified, root-cause transformation.',
      },
      pillars: [
        {
          id: { type: String },
          pillarTag: { type: String },
          number: { type: String },
          title: { type: String },
          description: { type: String },
          bullet1: { type: String },
          bullet2: { type: String },
          bullets: [{ type: String }],
          metricLabel: { type: String },
          progressLabel: { type: String },
          progressPercent: { type: String, default: '90%' },
          imageUrl: { type: String },
          image: { type: String },
        },
      ],
    },

    // Section 5: Ethical Governance & Financial Transparency
    governance: {
      pillTag: { type: String, default: 'UNCOMPROMISING TRUST' },
      heading: { type: String, default: 'Ethical Governance & Financial Transparency' },
      description: {
        type: String,
        default:
          'Radical transparency is not an aspirational slogan at ZINMATT Foundation; it is our primary operating contract with communities, donors, and regulators alike.',
      },
      directAidPercent: { type: Number, default: 88 },
      fieldOpsPercent: { type: Number, default: 8 },
      adminPercent: { type: Number, default: 4 },
      auditCycleLabel: { type: String, default: 'Audited FY 2023-24' },
      annualReportLabel: { type: String, default: 'Annual Report 2023-24 (PDF)' },
      annualReportUrl: { type: String, default: '/annual-report-2023-24.pdf' },
      auditedStatementsLabel: { type: String, default: 'Audited Statements' },
      auditedStatementsUrl: { type: String, default: '/audited-statements.pdf' },
      complianceCards: [
        {
          id: { type: String },
          title: { type: String },
          description: { type: String },
          badge: { type: String },
          code: { type: String },
          icon: { type: String, default: 'Award' },
        },
      ],
    },

    // Section 6: Meet the People Driving Change (Team & Volunteers)
    teamSection: {
      pillTag: { type: String, default: 'OUR TEAM & VOLUNTEERS' },
      heading: { type: String, default: 'Meet the People Driving Change' },
      subheading: {
        type: String,
        default:
          'Governed by educators, social workers, and civic organizers passionate about grassroots equity.',
      },
      teamMembers: [
        {
          id: { type: String },
          locationTag: { type: String },
          location: { type: String },
          name: { type: String },
          role: { type: String },
          bullet1: { type: String },
          bullet2: { type: String },
          points: [{ type: String }],
          avatarUrl: { type: String },
          image: { type: String },
        },
      ],
    },

    // Section 7: Bottom Gradient CTA Banner
    bottomCta: {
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

    // Legacy fields for backward compatibility
    vision: {
      title: { type: String, default: 'Our Vision' },
      subtitle: { type: String, default: 'Target horizon & human aspiration' },
      description: { type: String },
    },
    mission: {
      title: { type: String, default: 'Our Mission' },
      subtitle: { type: String, default: 'Operational action & resource delivery' },
      description: { type: String },
    },
    pillars: [{ type: mongoose.Schema.Types.Mixed }],
    teamMembers: [{ type: mongoose.Schema.Types.Mixed }],
  },
  {
    timestamps: true,
  }
);

const AboutPageConfig = mongoose.model('AboutPageConfig', aboutPageConfigSchema);
export default AboutPageConfig;
