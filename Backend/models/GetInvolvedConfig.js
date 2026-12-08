import mongoose from 'mongoose';

const DEFAULT_HERO_PHOTOS = [
  'https://ik.imagekit.io/Dilshad/Zinmatt-Foundation/banner4.png',
  'https://ik.imagekit.io/Dilshad/Zinmatt-Foundation/banner3.png',
  'https://ik.imagekit.io/Dilshad/Zinmatt-Foundation/banner1.png',
  'https://ik.imagekit.io/Dilshad/Zinmatt-Foundation/banner5.png',
];

const DEFAULT_PATHWAY_CARDS = [
  {
    id: 'pathway-1',
    title: 'Volunteer With Us',
    subtitle:
      'Teach out-of-school children, support assistive Braille kits, visit elders, or lead weekend neighborhood drives.',
    icon: 'Users',
    tag: 'ON-GROUND ACTION',
  },
  {
    id: 'pathway-2',
    title: 'Support Our Initiatives',
    subtitle:
      'Back evening literacy hubs, community meal kitchens, and vital medical relief drives across India.',
    icon: 'Heart',
    tag: 'DIRECT IMPACT',
  },
  {
    id: 'pathway-3',
    title: 'Spread Awareness',
    subtitle:
      'Amplify grassroots stories across campuses, resident associations, and digital networks.',
    icon: 'Volume2',
    tag: 'ADVOCACY',
  },
  {
    id: 'pathway-4',
    title: 'CSR Partnerships',
    subtitle:
      'Collaborate with ZINMATT Foundation to sponsor school hubs, assistive labs, and employee volunteering days.',
    icon: 'HeartHandshake',
    tag: 'INSTITUTIONAL',
  },
  {
    id: 'pathway-5',
    title: 'Sponsor a Child',
    subtitle:
      'Ensure uninterrupted foundational literacy, study kits, and mentorship for a first-generation learner.',
    icon: 'GraduationCap',
    tag: 'EDUCATION',
  },
];

const DEFAULT_PROCESS_STEPS = [
  {
    id: 'step-1',
    title: 'Share Your Details & Cause Interest',
    description:
      'Complete the short volunteer registration with your preferred community focus area and city.',
  },
  {
    id: 'step-2',
    title: 'Coordinator Review & Verification',
    description:
      'Our field team reviews your application and conducts a quick orientation call.',
  },
  {
    id: 'step-3',
    title: 'Orientation & Welcome Onboarding',
    description:
      'Receive your welcome orientation guide and meet weekend or weekday project leads.',
  },
  {
    id: 'step-4',
    title: 'Step Onto the Ground',
    description:
      'Teach children, support inclusive kits, visit seniors, or lead neighborhood green drives.',
  },
];

const DEFAULT_TESTIMONIALS = [
  {
    id: 'vol-story-1',
    quote:
      'Spending two hours every Saturday teaching foundational math at our Gurugram learning center has been the most grounding experience of my week.',
    name: 'Ananya Verma',
    role: 'Weekend Education Volunteer',
    avatar: 'https://ik.imagekit.io/Dilshad/Zinmatt-Foundation/banner1.png',
  },
  {
    id: 'vol-story-2',
    quote:
      'Helping record Hindi audiobooks and Braille study modules gave me a direct way to empower visually impaired students across Delhi NCR.',
    name: 'Rohan Malhotra',
    role: 'Assistive Learning Mentor',
    avatar: 'https://ik.imagekit.io/Dilshad/Zinmatt-Foundation/banner3.png',
  },
];

const getInvolvedConfigSchema = new mongoose.Schema(
  {
    // Tab 2: Hero Orange Card
    hero: {
      accentTag: { type: String, default: 'JOIN OUR MISSION' },
      headline: { type: String, default: 'Stand Beside Communities That Need You Most' },
      description: {
        type: String,
        default:
          'Real social change starts when dedicated individuals, student volunteers, and responsible institutions take action together.',
      },
      ctaLabel: { type: String, default: 'Sign Up to Volunteer' },
      bannerImage: {
        type: String,
        default: 'https://ik.imagekit.io/Dilshad/Zinmatt-Foundation/banner4.png',
      },
      carouselPhotos: {
        type: [String],
        default: DEFAULT_HERO_PHOTOS,
      },
      alt: {
        type: String,
        default: 'Volunteers and community gathering in India',
      },
    },

    // Tab 2: Overlapping 2-Photo Story Collage
    storyCollage: {
      pillTag: { type: String, default: 'WHY VOLUNTEER WITH US' },
      heading: { type: String, default: 'Your Time Sparks' },
      accentHeading: { type: String, default: 'Lasting Grassroots Change' },
      rightHeading: {
        type: String,
        default:
          'Every helping hand strengthens our evening classrooms, elderly care kits, and neighborhood cleanups.',
      },
      narrativeText: {
        type: String,
        default:
          'Real social change starts when dedicated individuals, student volunteers, and responsible institutions take action together.',
      },
      highlightedPhrase: { type: String, default: 'Just a few weekend hours' },
      narrativeSuffix: {
        type: String,
        default: 'can bring dignity, books, and emotional warmth to underserved neighborhoods.',
      },
      footerNote: {
        type: String,
        default: 'Active volunteer chapters across 12+ hubs with structured weekend & weekday batches.',
      },
      primaryPhotoUrl: {
        type: String,
        default: 'https://ik.imagekit.io/Dilshad/Zinmatt-Foundation/banner1.png',
      },
      overlapPhotoUrl: {
        type: String,
        default: 'https://ik.imagekit.io/Dilshad/Zinmatt-Foundation/banner3.png',
      },
    },

    // Tab 3: Quote Banner & Why Choose Us
    quoteSection: {
      quoteText: {
        type: String,
        default:
          'Real social change starts when dedicated individuals come together for grassroots action.',
      },
      quoteAuthor: {
        type: String,
        default: 'ZINMATT Foundation Volunteer Collective',
      },
      ctaLabel: { type: String, default: 'Start Your Journey' },
    },

    whyChooseSection: {
      heading: { type: String, default: 'Why Choose us?' },
      bannerImageUrl: {
        type: String,
        default: 'https://ik.imagekit.io/Dilshad/Zinmatt-Foundation/banner5.png',
      },
    },

    helpWays: [
      {
        id: { type: String },
        tag: { type: String },
        title: { type: String },
        description: { type: String },
        image: { type: String },
        fallbackImage: { type: String },
        alt: { type: String },
        icon: { type: String, default: 'Users' },
      },
    ],

    participationCards: [
      {
        id: { type: String },
        title: { type: String },
        subtitle: { type: String },
        description: { type: String },
        tag: { type: String },
        icon: { type: String, default: 'Users' },
      },
    ],

    // Tab 4: 4-Step Process & Testimonials
    processSection: {
      headline: {
        type: String,
        default: 'Apply. Get matched. Attend orientation. Start changing lives.',
      },
      description: {
        type: String,
        default:
          'Our onboarding journey pairs your interests and city location with real community programs across education, inclusive kits, elderly support, and green drives.',
      },
      ctaLabel: { type: String, default: 'Sign Up to Volunteer' },
      steps: {
        type: [
          {
            id: { type: String },
            title: { type: String },
            description: { type: String },
          },
        ],
        default: DEFAULT_PROCESS_STEPS,
      },
    },

    testimonialsSection: {
      pillTag: { type: String, default: 'VOLUNTEER VOICES' },
      heading: { type: String, default: 'Stories From Our Changemakers' },
      items: [
        {
          id: { type: String },
          quote: { type: String },
          name: { type: String },
          role: { type: String },
          avatar: { type: String },
        },
      ],
    },

    communityPeople: [
      {
        id: { type: String },
        name: { type: String },
        role: { type: String },
        bio: { type: String },
        image: { type: String },
        fallbackImage: { type: String },
        alt: { type: String },
        icon: { type: String, default: 'Heart' },
      },
    ],

    // Tab 5: Registration Form Options, Policies & Bottom Photo Marquee
    registrationSection: {
      pillTag: { type: String, default: 'BECOME A VOLUNTEER' },
      heading: { type: String, default: 'Your city needs you.' },
      highlightedPhrase: { type: String, default: 'Step up as a volunteer' },
      description: {
        type: String,
        default:
          'to mentor out-of-school children, support assistive Braille kits, assist elderly families, or join neighborhood cleanups.',
      },
      formTitle: { type: String, default: 'Volunteer Registration' },
      formSubtitle: {
        type: String,
        default: 'Share your details below and our volunteer coordinator will plan your orientation.',
      },
      preferredInitiatives: {
        type: [String],
        default: [
          'Education Support',
          'Inclusive Child Support',
          'Elderly Welfare',
          'Clean Environment',
          'General Volunteer',
        ],
      },
      availabilityOptions: {
        type: [String],
        default: [
          'Flexible / Weekends',
          'Weekdays (Mornings)',
          'Weekdays (Evenings)',
          'Monthly Community Drives',
        ],
      },
    },

    marqueeSection: {
      sectionLabel: { type: String, default: 'COMMUNITY MOMENTS IN ACTION' },
      photos: [String],
    },

    settings: {
      acceptApplications: { type: Boolean, default: true },
      autoSendWelcomeEmail: { type: Boolean, default: true },
      autoWelcomeEmail: { type: Boolean, default: true },
      requireVerification: { type: Boolean, default: true },
      requireIdVerification: { type: Boolean, default: true },
    },

    // One-time seed guards so deleted items are never re-injected
    pathwaysSeeded: { type: Boolean, default: false },
    testimonialsSeeded: { type: Boolean, default: false },
    marqueeSeeded: { type: Boolean, default: false },
    heroPhotosSeeded: { type: Boolean, default: false },
  },
  {
    timestamps: true,
  }
);

const GetInvolvedConfig = mongoose.model('GetInvolvedConfig', getInvolvedConfigSchema);

/**
 * Loads or creates GetInvolvedConfig and applies one-time seeding ONLY if never seeded yet.
 */
export async function ensureGetInvolvedConfig() {
  let config = await GetInvolvedConfig.findOne();
  if (!config) {
    config = await GetInvolvedConfig.create({
      participationCards: DEFAULT_PATHWAY_CARDS,
      testimonialsSection: {
        pillTag: 'VOLUNTEER VOICES',
        heading: 'Stories From Our Changemakers',
        items: DEFAULT_TESTIMONIALS,
      },
      marqueeSection: {
        sectionLabel: 'COMMUNITY MOMENTS IN ACTION',
        photos: DEFAULT_HERO_PHOTOS,
      },
      pathwaysSeeded: true,
      testimonialsSeeded: true,
      marqueeSeeded: true,
      heroPhotosSeeded: true,
    });
    return config;
  }

  const patch = {};
  if (!config.pathwaysSeeded) {
    if (!Array.isArray(config.participationCards) || config.participationCards.length === 0) {
      patch.participationCards = DEFAULT_PATHWAY_CARDS;
    }
    patch.pathwaysSeeded = true;
  }

  if (!config.testimonialsSeeded) {
    if (!Array.isArray(config.testimonialsSection?.items) || config.testimonialsSection.items.length === 0) {
      patch['testimonialsSection.items'] = DEFAULT_TESTIMONIALS;
    }
    patch.testimonialsSeeded = true;
  }

  if (!config.marqueeSeeded) {
    if (!Array.isArray(config.marqueeSection?.photos) || config.marqueeSection.photos.length === 0) {
      patch['marqueeSection.photos'] = DEFAULT_HERO_PHOTOS;
    }
    patch.marqueeSeeded = true;
  }

  if (!config.heroPhotosSeeded) {
    if (!Array.isArray(config.hero?.carouselPhotos) || config.hero.carouselPhotos.length === 0) {
      const firstHero = config.hero?.bannerImage || DEFAULT_HERO_PHOTOS[0];
      patch['hero.carouselPhotos'] = [firstHero, ...DEFAULT_HERO_PHOTOS.filter((u) => u !== firstHero)];
    }
    patch.heroPhotosSeeded = true;
  }

  if (Object.keys(patch).length > 0) {
    config = await GetInvolvedConfig.findByIdAndUpdate(
      config._id,
      { $set: patch },
      { new: true }
    );
  }

  return config;
}

export default GetInvolvedConfig;
