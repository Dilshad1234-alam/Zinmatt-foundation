import mongoose from 'mongoose';

const DEFAULT_HERO_BANNER =
  'https://ik.imagekit.io/Dilshad/Zinmatt-Foundation/banner5.png';
const DEFAULT_SUPPORT_LEFT_PHOTO =
  'https://ik.imagekit.io/Dilshad/Zinmatt-Foundation/banner1.png';
const DEFAULT_SUPPORT_RIGHT_PHOTO =
  'https://ik.imagekit.io/Dilshad/Zinmatt-Foundation/banner3.png';
const DEFAULT_MESSAGE_PHOTO =
  'https://ik.imagekit.io/Dilshad/Zinmatt-Foundation/banner4.png';

const contactPageConfigSchema = new mongoose.Schema(
  {
    // Section 1 / Hero Banner (Admin Tab 2)
    hero: {
      pillTag: { type: String, default: 'CONTACT US' },
      headline: { type: String, default: 'Reach out.' },
      accentSubheadline: { type: String, default: 'We are here always..' },
      bannerImageUrl: { type: String, default: DEFAULT_HERO_BANNER },
    },

    // Section 2 / General Support (Admin Tab 2)
    generalSupport: {
      sectionHeading: { type: String, default: 'General Support' },
      leftPhotoUrl: { type: String, default: DEFAULT_SUPPORT_LEFT_PHOTO },
      rightCardHeading: { type: String, default: 'Ready To Bring The Change?' },
      rightCardAccent: { type: String, default: 'Let’s get to work.' },
      rightCardPhotoUrl: { type: String, default: DEFAULT_SUPPORT_RIGHT_PHOTO },
      rightCardButtonLabel: { type: String, default: 'Contact Us Now' },
    },

    // Section 3 / Message Form & Help Desk (Admin Tab 3)
    messageSection: {
      sectionHeading: { type: String, default: 'Send Us a Message' },
      badge: { type: String, default: 'DIRECT INQUIRY DESK' },
      formTitle: { type: String, default: 'We’d Love to Hear From You' },
      formSubtitle: {
        type: String,
        default:
          'Share your question about volunteering, CSR partnerships, 80G tax exemptions, or community field support.',
      },
      topics: {
        type: [String],
        default: [
          'General Inquiry',
          'Volunteering Opportunities',
          'Donations & 80G Tax Exemption',
          'CSR & Corporate Partnership',
          'Field Support & Outreach',
        ],
      },
      rightPhotoUrl: { type: String, default: DEFAULT_MESSAGE_PHOTO },
      urgentHeading: {
        type: String,
        default: 'Need quicker assistance with urgent outreach or corporate CSR grants?',
      },
      urgentDescription: {
        type: String,
        default:
          'Our Delhi NCR coordinators review all community and partner inquiries Monday through Friday, 9:30 AM – 6:00 PM IST.',
      },
      supportEmail: { type: String, default: 'contact@zinmattfoundation.org' },
      whatsappHelpline: { type: String, default: '+91 98200 12345 / +91 11 4050 67' },
    },

    // Section 4 / Regional Offices & Map (Admin Tab 4)
    regionalOffices: {
      sectionHeading: { type: String, default: 'Our Regional Offices' },
      officeLabel: { type: String, default: 'Active GPS Pin on Public Map' },
      fullAddress: {
        type: String,
        default: 'Plot 42, Institutional Area, Sector 18, Gurugram, Delhi NCR - 122015, India',
      },
      gpsCoordinates: {
        type: String,
        default: '28.4517° N, 77.0512° E (Delhi NCR HQ)',
      },
      mapsUrl: {
        type: String,
        default: 'https://www.google.com/maps/search/?api=1&query=28.4517,77.0512',
      },
      buttonLabel: { type: String, default: 'Get Directions' },
    },

    // Verified Public Contact Info (Synced with General Support & Regional Offices)
    publicInfo: {
      email: { type: String, default: 'contact@zinmattfoundation.org' },
      phone: { type: String, default: '+91 98200 12345 / +91 11 4050 67' },
      address: {
        type: String,
        default: 'Plot 42, Institutional Area, Sector 18, Gurugram, Delhi NCR - 122015, India',
      },
      mapPin: {
        coordinates: { type: String, default: '28.4517° N, 77.0512° E (Delhi NCR HQ)' },
        label: { type: String, default: 'Active GPS Pin on Public Map' },
        lat: { type: Number, default: 28.4517 },
        lng: { type: Number, default: 77.0512 },
        active: { type: Boolean, default: true },
      },
    },

    channels: {
      type: mongoose.Schema.Types.Mixed,
      default: {
        instagram: { handle: '@zinmattfoundation', enabled: true },
        facebook: { handle: '/zinmattfoundation', enabled: true },
        linkedin: { handle: 'company/zinmatt-foundation', enabled: true },
        youtube: { handle: '@zinmattfoundation', enabled: true },
      },
    },

    securityAlerts: {
      spamProtection: { type: Boolean, default: true },
      emailAlerts: { type: Boolean, default: true },
      autoAckReply: { type: Boolean, default: true },
    },
  },
  {
    timestamps: true,
  }
);

const ContactPageConfig = mongoose.model('ContactPageConfig', contactPageConfigSchema);
export default ContactPageConfig;
