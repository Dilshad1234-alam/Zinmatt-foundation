/**
 * Default About Us Configuration Module
 * Provides resilient fallback structure and prevents any 404 / undefined property errors
 */
export const defaultAboutConfig = {
  hero: {
    headline: 'Creating Opportunities. Spreading Hope.',
    subheadline: 'Dedicated grassroots foundation initiative delivering measurable human impact in the field.',
    story: 'Dedicated grassroots foundation initiative delivering measurable human impact in the field.',
    bannerImageUrl: 'https://images.pexels.com/photos/8471835/pexels-photo-8471835.jpeg?auto=compress&cs=tinysrgb&w=1200',
  },
  philosophy: {
    sectionTag: 'OUR APPROACH',
    heading: 'Core Philosophy & Operating Principles',
    subheading: 'Guided by transparency, dignity, and measurable human progress.',
    cards: [
      {
        id: 'phil-1',
        title: 'Community First',
        description: 'Empowering local communities with verified grassroots programs.',
        icon: 'Sparkles',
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
        image: 'https://images.pexels.com/photos/8613089/pexels-photo-8613089.jpeg?auto=compress&cs=tinysrgb&w=1200',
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
        image: 'https://images.pexels.com/photos/8471835/pexels-photo-8471835.jpeg?auto=compress&cs=tinysrgb&w=1200',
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
