/**
 * Default About Us Configuration Module
 * Provides resilient fallback structure and prevents any 404 / undefined property errors
 */
export const defaultAboutConfig = {
  hero: {
    headline: 'Creating Opportunities. Spreading Hope.',
    subheadline: 'Dedicated grassroots foundation initiative delivering measurable human impact in the field.',
    story: 'Dedicated grassroots foundation initiative delivering measurable human impact in the field.',
    bannerImageUrl: 'https://ik.imagekit.io/Dilshad/Zinmatt-Foundation/banner1.png',
  },
  philosophy: {
    pillTag: 'ORGANIZATIONAL ARCHITECTURE',
    sectionTag: 'OUR APPROACH',
    heading: 'Our Vision, Mission & Core Pillars',
    subheading: 'Guided by transparency, dignity, and measurable human progress.',
    cards: [
      {
        id: 'arch-mission',
        badge: 'DAILY COMMITMENT',
        tag: 'DAILY COMMITMENT',
        title: 'Our Mission',
        description:
          'To deliver direct, zero-bureaucracy grassroots interventions across marginalized urban settlements and rural villages—providing free schooling, assistive visual tools, nutritious senior meals, and civic sanitation drives.',
        linkLabel: 'View Measurable Impact',
        linkText: 'View Measurable Impact',
        linkTo: '/impact',
        icon: 'Target',
        imageUrl: 'https://ik.imagekit.io/Dilshad/Zinmatt-Foundation/card15.png',
      },
      {
        id: 'arch-vision',
        badge: 'LONG-TERM ASPIRATION',
        tag: 'LONG-TERM ASPIRATION',
        title: 'Our Vision',
        description:
          'An equitable, compassionate society where poverty never denies a child high-quality education, elderly citizens live with cherished dignity, and communities take collective pride in ecological cleanliness.',
        linkLabel: 'Explore Our Initiatives',
        linkText: 'Explore Our Initiatives',
        linkTo: '/initiatives',
        icon: 'Eye',
        imageUrl: 'https://ik.imagekit.io/Dilshad/Zinmatt-Foundation/card14.png',
      },
      {
        id: 'arch-values',
        badge: 'CORE COMPASSION',
        tag: 'CORE COMPASSION',
        title: 'Our Values',
        description:
          'Compassion, dignity, transparency, and community ownership guiding every field decision.',
        linkLabel: 'Partner With Us',
        linkText: 'Partner With Us',
        linkTo: '/get-involved',
        icon: 'HeartHandshake',
        imageUrl: 'https://ik.imagekit.io/Dilshad/Zinmatt-Foundation/card13.png',
      },
      {
        id: 'arch-approach',
        badge: 'GRASSROOTS MODEL',
        tag: 'GRASSROOTS MODEL',
        title: 'Our Approach',
        description:
          'Working directly with local educators, volunteers, and families to build sustainable, measurable change.',
        linkLabel: 'Explore Our Initiatives',
        linkText: 'Explore Our Initiatives',
        linkTo: '/initiatives',
        icon: 'Compass',
        imageUrl: 'https://ik.imagekit.io/Dilshad/Zinmatt-Foundation/card8.png',
      },
      {
        id: 'arch-promise',
        badge: 'ACCOUNTABLE IMPACT',
        tag: 'ACCOUNTABLE IMPACT',
        title: 'Our Promise',
        description:
          'Responsible resource stewardship with verified ground updates and long-term community support.',
        linkLabel: 'Our Governance',
        linkText: 'Our Governance',
        linkTo: '/impact',
        icon: 'ShieldCheck',
        imageUrl: 'https://ik.imagekit.io/Dilshad/Zinmatt-Foundation/card12.png',
      },
    ],
  },
  milestonesSection: {
    sectionTag: 'OUR JOURNEY',
    heading: 'Milestones & Impact Journey',
    subheading: 'Key achievements that have defined our grassroots outreach.',
    milestones: [
      {
        id: 'mile-1',
        year: '2020',
        title: 'Foundation Established',
        description: 'Began field operations supporting underprivileged children and senior citizens.',
      },
    ],
  },
  actionPillarsSection: {
    sectionTag: 'ACTION PILLARS',
    heading: 'Dedicated Focus Areas',
    subheading: 'Direct interventions in education, healthcare, and community empowerment.',
    pillars: [
      {
        id: 'pil-1',
        title: 'Education & Learning Support',
        description: 'Foundational learning kits, digital literacy, and community study centers.',
        image: '',
        bullets: ['Foundational learning kits', 'Evening study centers'],
      },
    ],
  },
  governance: {
    sectionTag: 'GOVERNANCE & TRUST',
    heading: 'Radical Financial Transparency',
    subheading: 'Every rupee accounted for with third-party audits and compliance reporting.',
    complianceCards: [
      {
        id: 'gov-1',
        title: '80G Tax Exemption & Audited Ledgers',
        description: 'Compliant with Indian regulatory standards and complete public audit disclosures.',
      },
    ],
  },
  teamSection: {
    sectionTag: 'OUR LEADERSHIP',
    heading: 'People Driving Change',
    subheading: 'Passionate coordinators, educators, and field champions.',
    teamMembers: [
      {
        id: 'team-1',
        name: 'Field Leadership Team',
        role: 'Community Outreach Coordinator',
        bio: 'Dedicated to impactful on-ground execution across India.',
        image: '',
      },
    ],
  },
  bottomCta: {
    headline: 'Together, We Can Transform More Lives',
    subheadline: 'Join our grassroots movement as a supporter, volunteer, or partner.',
    buttonText: 'Support Our Mission',
    buttonLink: '/get-involved',
  },
};

export default defaultAboutConfig;
