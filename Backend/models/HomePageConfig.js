import mongoose from 'mongoose';

const homePageConfigSchema = new mongoose.Schema(
  {
    // Section 1: Hero Banner (image_f26e06.jpg / media_1795758388013_ab8e12a7.jpg)
    hero: {
      accentTag: { type: String, default: 'MAKING A DIFFERENCE TOGETHER' },
      headline: { type: String, default: 'Building a Better Tomorrow, One Life at a Time.' },
      highlightText: { type: String, default: 'One Life at a Time.' },
      description: {
        type: String,
        default:
          'Empowering children with education, supporting visually impaired youth, caring for elders, and building cleaner communities across India.',
      },
      subheadline: { type: String }, // Backward compatibility alias
      primaryBtnLabel: { type: String, default: 'Support Our Cause' },
      secondaryBtnLabel: { type: String, default: 'Explore Our Mission' },
      heroImage: {
        type: String,
        default:
          'https://images.pexels.com/photos/6646918/pexels-photo-6646918.jpeg?auto=compress&cs=tinysrgb&w=1600',
      },
      imageUrl: { type: String }, // Backward compatibility alias
      supportersTitle: { type: String, default: '+2,500 Supporters & Volunteers' },
      supportersSubtitle: { type: String, default: 'Standing with our grassroots mission' },
      trustBadges: {
        type: [String],
        default: ['80G Tax Exempt', '100% Verified Field Programs', 'Transparent Allocation'],
      },
    },

    // Section 2: About ZINMATT Preview (media_1795758403984_98dfc13f.jpg)
    aboutPreview: {
      accentTag: { type: String, default: 'ABOUT ZINMATT FOUNDATION' },
      heading: {
        type: String,
        default: 'Creating Opportunities. Spreading Hope.',
      },
      paragraph1: {
        type: String,
        default:
          'ZINMATT Foundation was born out of a relentless belief that sustainable change begins at the grassroots level. By working directly with underserved communities, we dismantle barriers to free education for out-of-school children, deliver specialized tactile learning tools and audio libraries for visually impaired youth, restore dignity to neglected elders through doorstep healthcare, and lead civic cleanliness drives for thriving neighborhoods.',
      },
      descriptionParagraph1: { type: String }, // Backward compatibility alias
      paragraph2: {
        type: String,
        default:
          'Every initiative is built on radical financial transparency, community empowerment, and direct field action ensuring measurable, lasting transformation for thousands of families across India.',
      },
      descriptionParagraph2: { type: String }, // Backward compatibility alias
      ctaLabel: { type: String, default: 'Discover Our Story' },
      phoneLabel: { type: String, default: 'Direct Inquiries' },
      phoneNumber: { type: String, default: '+91 98200 12345' },
      operationsBadge: {
        type: String,
        default: 'Direct Grassroots Field Operations • 12+ States',
      },
      archImages: {
        type: [String],
        default: [
          'https://images.pexels.com/photos/8471835/pexels-photo-8471835.jpeg?auto=compress&cs=tinysrgb&w=1200',
          'https://images.pexels.com/photos/8613089/pexels-photo-8613089.jpeg?auto=compress&cs=tinysrgb&w=1200',
          'https://images.unsplash.com/photo-1581579438747-1dc8d17bbce4?auto=format&fit=crop&w=800&q=80',
        ],
      },
    },

    // Section 3: 4 Core Values / Commitments Grid (media_1795758403984_98dfc13f.jpg bottom)
    coreValues: {
      sectionTag: { type: String, default: 'OUR CORE VALUES' },
      heading: { type: String, default: 'Guided by Compassion, Driven by Impact.' },
      subheading: {
        type: String,
        default:
          'Four fundamental pillars anchoring every field operation and volunteer commitment.',
      },
      cards: [
        {
          id: { type: String },
          title: { type: String },
          description: { type: String },
          linkLabel: { type: String, default: 'Learn commitment' },
          icon: { type: String, default: 'GraduationCap' },
          link: { type: String, default: '/initiatives' },
        },
      ],
      items: [
        // Backward compatibility
        {
          id: { type: String },
          title: { type: String },
          description: { type: String },
          linkLabel: { type: String },
          icon: { type: String },
          active: { type: Boolean, default: true },
        },
      ],
    },

    // Section 4: What We Do / Initiatives Showcase (media_1795758421001_b866a0b8.jpg)
    initiativesShowcase: {
      pillTag: { type: String, default: '' },
      heading: { type: String, default: 'Our 4 Core Impact Programs' },
      subheading: {
        type: String,
        default:
          'Comprehensive interventions addressing critical grassroots challenges with measured progress.',
      },
      cards: [
        {
          id: { type: String },
          badge: { type: String, default: 'Active Program' },
          title: { type: String, default: 'Education Support' },
          bullets: [{ type: String }],
          imageUrl: { type: String },
          image: { type: String }, // Backward compatibility alias
          linkLabel: { type: String, default: 'Learn More' },
          link: { type: String, default: '/initiatives' },
        },
      ],
      items: [{ type: mongoose.Schema.Types.Mixed }], // Dynamic alias
      photoStrip: {
        type: [String],
        default: [
          'https://images.pexels.com/photos/8471835/pexels-photo-8471835.jpeg?auto=compress&cs=tinysrgb&w=1200',
          'https://images.pexels.com/photos/6646918/pexels-photo-6646918.jpeg?auto=compress&cs=tinysrgb&w=1600',
          'https://images.pexels.com/photos/7551617/pexels-photo-7551617.jpeg?auto=compress&cs=tinysrgb&w=1200',
          'https://images.pexels.com/photos/6646918/pexels-photo-6646918.jpeg?auto=compress&cs=tinysrgb&w=1600',
          'https://images.pexels.com/photos/7656742/pexels-photo-7656742.jpeg?auto=compress&cs=tinysrgb&w=1200',
        ],
      },
    },

    // Section 5: Be a Part of the Change / Make a Difference Today (media_1795758436682_0b7ecf6a.jpg)
    getInvolvedSection: {
      pillTag: { type: String, default: '' },
      heading: { type: String, default: 'Make a Difference Today' },
      subheading: {
        type: String,
        default:
          'Multiple transparent pathways to stand beside vulnerable lives.',
      },
      cards: [
        {
          id: { type: String },
          title: { type: String },
          description: { type: String },
          imageUrl: { type: String },
          image: { type: String }, // Backward compatibility alias
          linkLabel: { type: String, default: 'LEARN MORE' },
          link: { type: String, default: '/get-involved' },
          icon: { type: String, default: 'Users' },
        },
      ],
      items: [{ type: mongoose.Schema.Types.Mixed }], // Dynamic alias
    },

    // Section 6: Orange Gradient Trust Strip (Optional)
    trustStrip: {
      headline: {
        type: String,
        default: 'Every Contribution Can Change a Life Today.',
      },
      subheadline: {
        type: String,
        default:
          'Your generous donation directly funds free schooling and digital kits for underprivileged children, assistive Braille materials for visually impaired youth, nutritious daily meals and medical care for isolated elders, and cleaner green communities across India.',
      },
      buttonText: { type: String, default: 'Start Donate' },
      trustStripHighlights: {
        type: [String],
        default: [
          '80G Tax Exemption Available',
          '100% Direct Grassroots Impact',
          'Transparent Audited Reporting',
        ],
      },
    },

    // Section 7: Moments of Impact & Community (media_1795758455118_207b7ac8.jpg)
    storiesSection: {
      pillTag: { type: String, default: 'STORIES & COMMUNITY' },
      heading: { type: String, default: 'Moments of Impact & Community' },
      subheading: {
        type: String,
        default:
          'Visual highlights from field classrooms, care visits, and volunteer cleanups.',
      },
      filterCategories: {
        type: [String],
        default: ['All', 'Education', 'Inclusive Learning', 'Elderly Care', 'Cleanliness'],
      },
      cards: [
        {
          id: { type: String },
          tag: { type: String },
          category: { type: String },
          title: { type: String },
          description: { type: String },
          imageUrl: { type: String },
          image: { type: String }, // Backward compatibility alias
          linkLabel: { type: String, default: 'View Story' },
        },
      ],
      stories: [{ type: mongoose.Schema.Types.Mixed }], // Dynamic alias
    },

    // Global CTA aliases
    ctaHeadline: { type: String, default: 'Every Contribution Can Change a Life Today.' },
    ctaButtonText: { type: String, default: 'Start Donate' },

    // Section Order & Visibility
    sectionOrder: [
      {
        id: { type: String },
        label: { type: String },
        name: { type: String },
        number: { type: Number },
        visible: { type: Boolean, default: true },
        enabled: { type: Boolean, default: true },
      },
    ],
  },
  {
    timestamps: true,
  }
);

const HomePageConfig = mongoose.model('HomePageConfig', homePageConfigSchema);
export default HomePageConfig;
