import mongoose from 'mongoose';
import Initiative from '../models/Initiative.js';
import GalleryItem from '../models/GalleryItem.js';
import HomePageConfig from '../models/HomePageConfig.js';
import AboutPageConfig from '../models/AboutPageConfig.js';
import ImpactPageConfig from '../models/ImpactPageConfig.js';
import GetInvolvedConfig from '../models/GetInvolvedConfig.js';
import ContactPageConfig from '../models/ContactPageConfig.js';
import InitiativePageConfig from '../models/InitiativePageConfig.js';
import GalleryPageConfig from '../models/GalleryPageConfig.js';

let connectionPromise = null;
let isReconnecting = false;

export const isDbConnected = () => mongoose.connection.readyState === 1;

export const connectDB = async () => {
  // 1. If already actively connected, return existing connection immediately
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  // 2. If connection is in progress, reuse the existing connection promise
  if (connectionPromise && mongoose.connection.readyState === 2) {
    return connectionPromise;
  }

  const mongoUri =
    process.env.MONGO_URI ||
    'mongodb+srv://dmd68699_db_user:dilshad9523@cluster0.yxpgsw3.mongodb.net/zinmatt-foundation';

  if (!mongoUri) {
    const err = new Error('MONGO_URI environment variable is missing.');
    console.error('[Database Error]', err.message);
    throw err;
  }

  connectionPromise = (async () => {
    try {
      console.log(`[Database] Connecting to MongoDB Atlas (${mongoUri.replace(/:([^:@]+)@/, ':****@')})...`);
      const conn = await mongoose.connect(mongoUri, {
        serverSelectionTimeoutMS: 10000,
        connectTimeoutMS: 10000,
        socketTimeoutMS: 45000,
      });
      console.log(`[Database] MongoDB Connected: ${conn.connection.host} | DB: ${conn.connection.name}`);

      // Seed default datasets on startup if collections are empty
      try {
        await seedDefaultInitiatives();
        await seedDefaultGallery();
        await seedDefaultHomePageConfig();
        await seedDefaultAboutPageConfig();
        await seedDefaultImpactPageConfig();
        await seedDefaultGetInvolvedConfig();
        await seedDefaultContactPageConfig();
        await seedDefaultInitiativePageConfig();
        await seedDefaultGalleryPageConfig();
      } catch (seedErr) {
        console.warn('[Database Seed Notice]', seedErr.message);
      }

      return conn.connection;
    } catch (error) {
      console.error(`[Database Error] Could not connect to MongoDB: ${error.message}`);
      connectionPromise = null;
      throw error;
    }
  })();

  return connectionPromise;
};

// Automatic event listeners for disconnection recovery
mongoose.connection.on('disconnected', () => {
  console.warn('[Database Event] MongoDB connection disconnected.');
  if (!isReconnecting) {
    isReconnecting = true;
    setTimeout(async () => {
      try {
        console.log('[Database] Attempting auto-reconnect to MongoDB...');
        await connectDB();
      } catch (err) {
        console.warn('[Database] Auto-reconnect retry error:', err.message);
      } finally {
        isReconnecting = false;
      }
    }, 4000);
  }
});

mongoose.connection.on('error', (err) => {
  console.error('[Database Event Error]', err.message);
});

export const ensureDbConnected = async (timeoutMs = 8000) => {
  if (mongoose.connection.readyState === 1) {
    return true;
  }

  const connectTask = connectDB();
  const timeoutTask = new Promise((_, reject) => {
    setTimeout(() => {
      reject(new Error(`Database connection timed out after ${timeoutMs}ms. Client must be connected before running operations.`));
    }, timeoutMs);
  });

  await Promise.race([connectTask, timeoutTask]);
  return mongoose.connection.readyState === 1;
};

const seedDefaultInitiatives = async () => {
  try {
    const count = await Initiative.countDocuments();
    if (count === 0) {
      const defaults = [
        {
          slug: 'free-education',
          tag: 'Education',
          title: 'Free Education',
          subtitle: 'Rural Learning Centers',
          metricLabel: '1,200 Children',
          targetPercent: 85,
          imageUrl:
            'https://images.pexels.com/photos/8613089/pexels-photo-8613089.jpeg?auto=compress&cs=tinysrgb&w=1200',
        },
        {
          slug: 'visually-impaired-care',
          tag: 'Inclusion',
          title: 'Visually Impaired Care',
          subtitle: 'Audiobooks & Smart Canes',
          metricLabel: '450 Beneficiaries',
          targetPercent: 80,
          imageUrl:
            'https://images.pexels.com/photos/8613089/pexels-photo-8613089.jpeg?auto=compress&cs=tinysrgb&w=1200',
        },
        {
          slug: 'elderly-welfare',
          tag: 'Care & Aid',
          title: 'Elderly Welfare',
          subtitle: 'Ration & Companionship',
          metricLabel: '680 Seniors Supported',
          targetPercent: 88,
          imageUrl:
            'https://images.unsplash.com/photo-1581579438747-1dc8d17bbce4?auto=format&fit=crop&w=600&q=80',
        },
        {
          slug: 'clean-environment',
          tag: 'Ecology',
          title: 'Clean Environment',
          subtitle: 'Waste Segregation & Trees',
          metricLabel: '5,000 Saplings Planted',
          targetPercent: 75,
          imageUrl:
            'https://images.pexels.com/photos/7656742/pexels-photo-7656742.jpeg?auto=compress&cs=tinysrgb&w=1200',
        },
      ];

      await Initiative.insertMany(defaults);
      console.log('[Database] Seeded 4 default core initiatives.');
    }
  } catch (err) {
    console.error('[Database Seed Error - Initiatives]', err.message);
  }
};

const seedDefaultGallery = async () => {
  try {
    const count = await GalleryItem.countDocuments();
    if (count === 0) {
      const defaults = [
        {
          title: 'Classroom Learning Session',
          category: 'Education',
          badge: 'EDUCATION',
          description: 'Foundational literacy classes across grassroots centers in Alwar.',
          imageUrl:
            'https://images.pexels.com/photos/8471835/pexels-photo-8471835.jpeg?auto=compress&cs=tinysrgb&w=1200',
          fallbackImage:
            'https://images.pexels.com/photos/8471835/pexels-photo-8471835.jpeg?auto=compress&cs=tinysrgb&w=1200',
          alt: 'Indian primary school children studying outdoors with textbooks and slates',
          location: 'Alwar Learning Center',
        },
        {
          title: 'Inclusive Study Support',
          category: 'Inclusive Learning',
          badge: 'INCLUSIVE LEARNING',
          description: 'Tactile Braille study kits and audio-assisted learning.',
          imageUrl:
            'https://images.pexels.com/photos/8613089/pexels-photo-8613089.jpeg?auto=compress&cs=tinysrgb&w=1200',
          fallbackImage:
            'https://images.pexels.com/photos/8471835/pexels-photo-8471835.jpeg?auto=compress&cs=tinysrgb&w=1200',
          alt: 'Teacher guiding rural Indian children with educational materials in community center',
          location: 'Lucknow Center',
        },
        {
          title: 'Senior Citizen Care Drive',
          category: 'Elderly Care',
          badge: 'ELDERLY CARE',
          description: 'Nutritional meal packages and healthcare visits in Delhi NCR.',
          imageUrl:
            'https://images.pexels.com/photos/7551617/pexels-photo-7551617.jpeg?auto=compress&cs=tinysrgb&w=1200',
          fallbackImage:
            'https://images.unsplash.com/photo-1581579438747-1dc8d17bbce4?auto=format&fit=crop&w=800&q=80',
          alt: 'Healthcare volunteer conducting routine health checkup for Indian senior citizen',
          location: 'Delhi NCR Field Camps',
        },
        {
          title: 'Neighborhood Greening',
          category: 'Cleanliness',
          badge: 'CLEANLINESS DRIVES',
          description: 'Civic waste transformation and community parks sapling plantation.',
          imageUrl:
            'https://images.pexels.com/photos/7656742/pexels-photo-7656742.jpeg?auto=compress&cs=tinysrgb&w=1200',
          fallbackImage:
            'https://images.pexels.com/photos/7656742/pexels-photo-7656742.jpeg?auto=compress&cs=tinysrgb&w=1200',
          alt: 'Volunteers planting indigenous tree saplings into fertile soil during community drive',
          location: 'Yamuna Riverbank Sector',
        },
        {
          title: 'Volunteer Orientation Hub',
          category: 'Volunteers',
          badge: 'VOLUNTEERS',
          description: 'Field coordination planning healthy distribution.',
          imageUrl:
            'https://images.pexels.com/photos/6646918/pexels-photo-6646918.jpeg?auto=compress&cs=tinysrgb&w=1600',
          fallbackImage:
            'https://images.unsplash.com/photo-1582213782179-e0d53f98f2ca?auto=format&fit=crop&w=800&q=80',
          alt: 'Youth and community volunteers in India planning field distribution and relief efforts',
          location: 'Central Volunteer Center',
        },
        {
          title: 'Art & Creativity Day',
          category: 'Education',
          badge: 'EDUCATION',
          description: 'Expressive workshops bringing joy through paints.',
          imageUrl:
            'https://images.pexels.com/photos/8471835/pexels-photo-8471835.jpeg?auto=compress&cs=tinysrgb&w=1200',
          fallbackImage:
            'https://images.pexels.com/photos/8471835/pexels-photo-8471835.jpeg?auto=compress&cs=tinysrgb&w=1200',
          alt: 'School library books and stationery supplies stacked for community learning centers',
          location: 'Jaipur Learning Pod',
        },
        {
          title: 'Audio & Sensory Assistance',
          category: 'Inclusive Learning',
          badge: 'INCLUSIVE LEARNING',
          description: 'Digital audiobooks and tactile sensory tools.',
          imageUrl:
            'https://images.pexels.com/photos/8613089/pexels-photo-8613089.jpeg?auto=compress&cs=tinysrgb&w=1200',
          fallbackImage:
            'https://images.pexels.com/photos/8613089/pexels-photo-8613089.jpeg?auto=compress&cs=tinysrgb&w=1200',
          alt: 'Digital audio tools and assistive devices for visually impaired Indian students',
          location: 'Assistive Tech Cell',
        },
        {
          title: 'Warm Companionship Circle',
          category: 'Elderly Care',
          badge: 'ELDERLY CARE',
          description: 'Emotional companionship and elderly tea circles.',
          imageUrl:
            'https://images.unsplash.com/photo-1581579438747-1dc8d17bbce4?auto=format&fit=crop&w=800&q=80',
          fallbackImage:
            'https://images.pexels.com/photos/7551617/pexels-photo-7551617.jpeg?auto=compress&cs=tinysrgb&w=1200',
          alt: 'Indian elderly grandmother smiling warmly during companionship circle visit',
          location: 'Varanasi Senior Circle',
        },
        {
          title: 'Civic Tree Plantation',
          category: 'Cleanliness',
          badge: 'CLEANLINESS DRIVES',
          description: 'Restoring urban greenery through sapling plantation.',
          imageUrl:
            'https://images.pexels.com/photos/7656742/pexels-photo-7656742.jpeg?auto=compress&cs=tinysrgb&w=1200',
          fallbackImage:
            'https://images.pexels.com/photos/7656742/pexels-photo-7656742.jpeg?auto=compress&cs=tinysrgb&w=1200',
          alt: 'Neighborhood clean green campaign with civic sapling plantations and waste cleanups',
          location: 'Noida Sector 62 Park',
        },
        {
          title: 'Community Nutrition Kitchen',
          category: 'Volunteers',
          badge: 'VOLUNTEERS',
          description: 'Daily hot meal preparation for underprivileged youth.',
          imageUrl:
            'https://images.pexels.com/photos/6646918/pexels-photo-6646918.jpeg?auto=compress&cs=tinysrgb&w=1600',
          fallbackImage:
            'https://images.pexels.com/photos/8471835/pexels-photo-8471835.jpeg?auto=compress&cs=tinysrgb&w=1200',
          alt: 'Indian volunteers preparing and packaging nutritious meal boxes for community outreach',
          location: 'Delhi Community Kitchen',
        },
        {
          title: 'STEM Science Workshop',
          category: 'Education',
          badge: 'EDUCATION',
          description: 'Hands-on experiments awakening scientific curiosity.',
          imageUrl:
            'https://images.pexels.com/photos/8471835/pexels-photo-8471835.jpeg?auto=compress&cs=tinysrgb&w=1200',
          fallbackImage:
            'https://images.pexels.com/photos/8471835/pexels-photo-8471835.jpeg?auto=compress&cs=tinysrgb&w=1200',
          alt: 'Indian children exploring interactive learning models and books in education workshop',
          location: 'Gurugram Activity Lab',
        },
        {
          title: 'Elderly Health Checkups',
          category: 'Elderly Care',
          badge: 'ELDERLY CARE',
          description: 'Routine blood pressure and geriatric screenings.',
          imageUrl:
            'https://images.pexels.com/photos/7551617/pexels-photo-7551617.jpeg?auto=compress&cs=tinysrgb&w=1200',
          fallbackImage:
            'https://images.pexels.com/photos/7551617/pexels-photo-7551617.jpeg?auto=compress&cs=tinysrgb&w=1200',
          alt: 'Community healthcare volunteer caring for an elderly patient during health camp',
          location: 'Mathura Outpost',
        },
        {
          title: 'Braille Literacy Workshop',
          category: 'Inclusive Learning',
          badge: 'INCLUSIVE LEARNING',
          description: 'Hands-on tactile training helping visually impaired youth excel.',
          imageUrl:
            'https://images.pexels.com/photos/8613089/pexels-photo-8613089.jpeg?auto=compress&cs=tinysrgb&w=1200',
          fallbackImage:
            'https://images.pexels.com/photos/8613089/pexels-photo-8613089.jpeg?auto=compress&cs=tinysrgb&w=1200',
          alt: 'Tactile Braille reading tools and mentorship for visually impaired Indian students',
          location: 'Delhi Inclusive Center',
        },
        {
          title: 'Urban Waterfront Restoration',
          category: 'Cleanliness',
          badge: 'CLEANLINESS DRIVES',
          description: 'Community volunteers revitalizing riverbanks and civic pathways.',
          imageUrl:
            'https://images.pexels.com/photos/7656742/pexels-photo-7656742.jpeg?auto=compress&cs=tinysrgb&w=1200',
          fallbackImage:
            'https://images.pexels.com/photos/7656742/pexels-photo-7656742.jpeg?auto=compress&cs=tinysrgb&w=1200',
          alt: 'Hands tending young green sapling along community ecological restoration zone',
          location: 'Yamuna Riverbank Clean Drive',
        },
        {
          title: 'Community Relief Operations',
          category: 'Volunteers',
          badge: 'VOLUNTEERS',
          description: 'Grassroots volunteer squads mobilizing aid and warm meals.',
          imageUrl:
            'https://images.pexels.com/photos/6646918/pexels-photo-6646918.jpeg?auto=compress&cs=tinysrgb&w=1600',
          fallbackImage:
            'https://images.pexels.com/photos/6646918/pexels-photo-6646918.jpeg?auto=compress&cs=tinysrgb&w=1600',
          alt: 'Indian volunteer relief coordinators packing essential supplies at field warehouse',
          location: 'Central Relief Depot',
        },
        {
          title: 'Digital Literacy Hub',
          category: 'Education',
          badge: 'EDUCATION',
          description: 'Foundational computer and digital learning tools for children.',
          imageUrl:
            'https://images.pexels.com/photos/8471835/pexels-photo-8471835.jpeg?auto=compress&cs=tinysrgb&w=1200',
          fallbackImage:
            'https://images.pexels.com/photos/8471835/pexels-photo-8471835.jpeg?auto=compress&cs=tinysrgb&w=1200',
          alt: 'Underprivileged Indian school students with study bags and learning notebooks',
          location: 'Faridabad Digital Hub',
        },
      ];

      await GalleryItem.insertMany(defaults);
      console.log('[Database] Seeded 16 complete Indian gallery items.');
    }
  } catch (err) {
    console.error('[Database Seed Error - Gallery]', err.message);
  }
};

const seedDefaultHomePageConfig = async () => {
  try {
    const defaultConfig = {
      hero: {
        accentTag: 'MAKING A DIFFERENCE TOGETHER',
        headline: 'Building a Better Tomorrow, One Life at a Time.',
        highlightText: 'One Life at a Time.',
        description:
          'Empowering children with education, supporting visually impaired youth, caring for elders, and building cleaner communities across India.',
        subheadline:
          'Empowering children with education, supporting visually impaired youth, caring for elders, and building cleaner communities across India.',
        primaryBtnLabel: 'Support Our Cause',
        secondaryBtnLabel: 'Explore Our Mission',
        heroImage:
          'https://images.pexels.com/photos/6646918/pexels-photo-6646918.jpeg?auto=compress&cs=tinysrgb&w=1600',
        imageUrl:
          'https://images.pexels.com/photos/6646918/pexels-photo-6646918.jpeg?auto=compress&cs=tinysrgb&w=1600',
        supportersTitle: '+2,500 Supporters & Volunteers',
        supportersSubtitle: 'Standing with our grassroots mission',
        trustBadges: ['80G Tax Exempt', '100% Verified Field Programs', 'Transparent Allocation'],
      },
      aboutPreview: {
        accentTag: 'ABOUT ZINMATT FOUNDATION',
        heading: 'Creating Opportunities. Spreading Hope.',
        paragraph1:
          'ZINMATT Foundation was born out of a relentless belief that sustainable change begins at the grassroots level. By working directly with underserved communities, we dismantle barriers to free education for out-of-school children, deliver specialized tactile learning tools and audio libraries for visually impaired youth, restore dignity to neglected elders through doorstep healthcare, and lead civic cleanliness drives for thriving neighborhoods.',
        paragraph2:
          'Every initiative is built on radical financial transparency, community empowerment, and direct field action ensuring measurable, lasting transformation for thousands of families across India.',
        ctaLabel: 'Discover Our Story',
        phoneLabel: 'Direct Inquiries',
        phoneNumber: '+91 98200 12345',
        operationsBadge: 'Direct Grassroots Field Operations • 12+ States',
        archImages: [
          'https://images.pexels.com/photos/8471835/pexels-photo-8471835.jpeg?auto=compress&cs=tinysrgb&w=1200',
          'https://images.pexels.com/photos/8613089/pexels-photo-8613089.jpeg?auto=compress&cs=tinysrgb&w=1200',
          'https://images.unsplash.com/photo-1581579438747-1dc8d17bbce4?auto=format&fit=crop&w=800&q=80',
        ],
      },
      coreValues: {
        sectionTag: 'OUR CORE VALUES',
        heading: 'Guided by Compassion, Driven by Impact.',
        subheading:
          'Four fundamental pillars anchoring every field operation and volunteer commitment.',
        cards: [
          {
            id: 'education',
            title: 'Free Education for Children',
            description:
              'Every child deserves access to foundational education. We provide uniforms, school bags, tuition support, and digital tablets to break cycles of poverty.',
            linkLabel: 'Learn commitment',
            icon: 'GraduationCap',
            link: '/initiatives',
          },
          {
            id: 'visually_impaired',
            title: 'Supporting Visually Impaired',
            description:
              'Visual impairment must never cap a child’s dreams. We distribute customized tactile kits, Braille readers, and audio materials for independent learning.',
            linkLabel: 'Learn commitment',
            icon: 'Eye',
            link: '/initiatives',
          },
          {
            id: 'elderly',
            title: 'Elderly Care & Dignity',
            description:
              'Restoring dignity to neglected seniors through doorstep medical screenings, subsidized medications, healthy rations, and affectionate companionship.',
            linkLabel: 'Learn commitment',
            icon: 'HeartHandshake',
            link: '/initiatives',
          },
          {
            id: 'environment',
            title: 'Environmental Cleanliness',
            description:
              'Clean public spaces create healthier futures. We mobilize citizen cleanups, community waste segregation, and tree plantations across neighborhoods.',
            linkLabel: 'Learn commitment',
            icon: 'Sparkles',
            link: '/initiatives',
          },
        ],
      },
      initiativesShowcase: {
        pillTag: '',
        heading: 'Our 4 Core Impact Programs',
        subheading:
          'Comprehensive interventions addressing critical grassroots challenges with measured progress.',
        cards: [
          {
            id: 'init-1',
            badge: 'Active Program',
            title: 'Education Support',
            bullets: [
              'Learning material & textbook distribution',
              'Remedial after-school tutoring hubs',
              'Digital literacy & tablet classrooms',
            ],
            imageUrl:
              'https://images.pexels.com/photos/8471835/pexels-photo-8471835.jpeg?auto=compress&cs=tinysrgb&w=1200',
            linkLabel: 'Learn More',
            link: '/initiatives',
          },
          {
            id: 'init-2',
            badge: 'Specialized Care',
            title: 'Inclusive Child Support',
            bullets: [
              'Tactile & Braille curriculum toolkits',
              'Assistive audio device distribution',
              'Specialized mobility & confidence mentoring',
            ],
            imageUrl:
              'https://images.pexels.com/photos/8471835/pexels-photo-8471835.jpeg?auto=compress&cs=tinysrgb&w=1200',
            linkLabel: 'Learn More',
            link: '/initiatives',
          },
          {
            id: 'init-3',
            badge: 'Compassion Drive',
            title: 'Elderly Welfare',
            bullets: [
              'Monthly ration & dietary essentials',
              'Routine geriatric health screenings',
              'Doorstep emotional companionship visits',
            ],
            imageUrl:
              'https://images.unsplash.com/photo-1581579438747-1dc8d17bbce4?auto=format&fit=crop&w=800&q=80',
            linkLabel: 'Learn More',
            link: '/initiatives',
          },
          {
            id: 'init-4',
            badge: 'Civic Action',
            title: 'Clean Environment',
            bullets: [
              'Neighborhood waste clean-up drives',
              'Waste segregation & recycling workshops',
              'Urban indigenous sapling planting',
            ],
            imageUrl:
              'https://images.pexels.com/photos/7656742/pexels-photo-7656742.jpeg?auto=compress&cs=tinysrgb&w=1200',
            linkLabel: 'Learn More',
            link: '/initiatives',
          },
        ],
        photoStrip: [
          'https://images.pexels.com/photos/8471835/pexels-photo-8471835.jpeg?auto=compress&cs=tinysrgb&w=1200',
          'https://images.pexels.com/photos/6646918/pexels-photo-6646918.jpeg?auto=compress&cs=tinysrgb&w=1600',
          'https://images.pexels.com/photos/7551617/pexels-photo-7551617.jpeg?auto=compress&cs=tinysrgb&w=1200',
          'https://images.pexels.com/photos/6646918/pexels-photo-6646918.jpeg?auto=compress&cs=tinysrgb&w=1600',
          'https://images.pexels.com/photos/7656742/pexels-photo-7656742.jpeg?auto=compress&cs=tinysrgb&w=1200',
        ],
      },
      getInvolvedSection: {
        pillTag: '',
        heading: 'Make a Difference Today',
        subheading:
          'Multiple transparent pathways to stand beside vulnerable lives.',
        cards: [
          {
            id: 'help-1',
            title: 'Volunteer With Us',
            description:
              'Lend your time, teaching skills, medical expertise, or event coordination on the ground.',
            imageUrl:
              'https://images.pexels.com/photos/6646918/pexels-photo-6646918.jpeg?auto=compress&cs=tinysrgb&w=1600',
            linkLabel: 'LEARN MORE',
            icon: 'Users',
            link: '/get-involved',
          },
          {
            id: 'help-2',
            title: 'Sponsor a Child',
            description:
              'Fund tuition, learning kits, school bags, and digital tablets to keep vulnerable children in school.',
            imageUrl:
              'https://images.pexels.com/photos/8471835/pexels-photo-8471835.jpeg?auto=compress&cs=tinysrgb&w=1200',
            linkLabel: 'LEARN MORE',
            icon: 'GraduationCap',
            link: '/get-involved',
          },
          {
            id: 'help-3',
            title: 'Support Our Causes',
            description:
              'Sponsor monthly elder medicines, Braille kits for visually impaired youth, or clean environment drives.',
            imageUrl:
              'https://images.pexels.com/photos/6646918/pexels-photo-6646918.jpeg?auto=compress&cs=tinysrgb&w=1600',
            linkLabel: 'LEARN MORE',
            icon: 'Heart',
            link: '/get-involved',
          },
          {
            id: 'help-4',
            title: 'CSR & Partnerships',
            description:
              'Collaborate with us for compliant corporate CSR grants, employee giving drives, and community projects.',
            imageUrl:
              'https://images.unsplash.com/photo-1582213782179-e0d53f98f2ca?auto=format&fit=crop&w=800&q=80',
            linkLabel: 'LEARN MORE',
            icon: 'Award',
            link: '/contact',
          },
          {
            id: 'help-5',
            title: 'Spread Awareness',
            description:
              'Amplify the voices of visually impaired children and isolated elders by sharing field stories.',
            imageUrl:
              'https://images.pexels.com/photos/6646918/pexels-photo-6646918.jpeg?auto=compress&cs=tinysrgb&w=1600',
            linkLabel: 'LEARN MORE',
            icon: 'Share2',
            link: '/contact',
          },
        ],
      },
      trustStrip: {
        headline: 'Every Contribution Can Change a Life Today.',
        subheadline:
          'Your generous donation directly funds free schooling and digital kits for underprivileged children, assistive Braille materials for visually impaired youth, nutritious daily meals and medical care for isolated elders, and cleaner green communities across India.',
        buttonText: 'Start Donate',
        trustStripHighlights: [
          '80G Tax Exemption Available',
          '100% Direct Grassroots Impact',
          'Transparent Audited Reporting',
        ],
      },
      storiesSection: {
        pillTag: 'STORIES & COMMUNITY',
        heading: 'Moments of Impact & Community',
        subheading:
          'Visual highlights from field classrooms, care visits, and volunteer cleanups.',
        filterCategories: ['All', 'Education', 'Inclusive Learning', 'Elderly Care', 'Cleanliness'],
        cards: [
          {
            id: 'story-1',
            tag: 'Education Support',
            category: 'Education',
            title: 'First-Generation Med-Spur Readiness',
            description:
              'Empowering first-generation rural students with foundational literacy, digital tablets, and certified instructors.',
            imageUrl:
              'https://images.pexels.com/photos/8471835/pexels-photo-8471835.jpeg?auto=compress&cs=tinysrgb&w=1200',
            linkLabel: 'View Story',
          },
          {
            id: 'story-2',
            tag: 'Specialized Aid',
            category: 'Inclusive Learning',
            title: 'Innovating Through Touch & Sound',
            description:
              'Specialized tactile learning and Braille reading kits introduced to visually impaired students across our Delhi centers.',
            imageUrl:
              'https://images.pexels.com/photos/8613089/pexels-photo-8613089.jpeg?auto=compress&cs=tinysrgb&w=1200',
            linkLabel: 'View Story',
          },
          {
            id: 'story-3',
            tag: 'Elderly Welfare',
            category: 'Elderly Care',
            title: 'Affectionate Friendship & Nutrition',
            description:
              'Weekly dietary baskets, routine health monitoring, and heartfelt companionship delivered to vulnerable senior citizens.',
            imageUrl:
              'https://images.pexels.com/photos/7551617/pexels-photo-7551617.jpeg?auto=compress&cs=tinysrgb&w=1200',
            linkLabel: 'View Story',
          },
          {
            id: 'story-4',
            tag: 'Environment Drive',
            category: 'Cleanliness',
            title: 'Riverbank Cleanliness Drive',
            description:
              'Mobilizing over 200 community volunteers to clean and protect local river ecosystems and plant native trees.',
            imageUrl:
              'https://images.pexels.com/photos/7656742/pexels-photo-7656742.jpeg?auto=compress&cs=tinysrgb&w=1200',
            linkLabel: 'View Story',
          },
          {
            id: 'story-5',
            tag: 'Digital Learning',
            category: 'Education',
            title: 'Milestone Classroom Graduation',
            description:
              'Celebrating foundational academic milestones and scholarship distributions for dedicated evening study students.',
            imageUrl:
              'https://images.pexels.com/photos/8471835/pexels-photo-8471835.jpeg?auto=compress&cs=tinysrgb&w=1200',
            linkLabel: 'View Story',
          },
        ],
      },
      ctaHeadline: 'Every Contribution Can Change a Life Today.',
      ctaButtonText: 'Start Donate',
      sectionOrder: [
        { id: 'hero', number: 1, name: '1. Hero Banner', label: '1. Hero Banner', enabled: true, visible: true },
        { id: 'about', number: 2, name: '2. About ZINMATT', label: '2. About ZINMATT', enabled: true, visible: true },
        { id: 'pillars', number: 3, name: '3. Our Core Values', label: '3. Our Core Values', enabled: true, visible: true },
        { id: 'initiatives', number: 4, name: '4. Our 4 Core Impact Programs', label: '4. Our 4 Core Impact Programs', enabled: true, visible: true },
        { id: 'get_involved', number: 5, name: '5. Make a Difference Today', label: '5. Make a Difference Today', enabled: true, visible: true },
        { id: 'trust_strip', number: 6, name: '6. Orange Gradient Trust Strip', label: '6. Orange Gradient Trust Strip', enabled: true, visible: true },
        { id: 'stories', number: 7, name: '7. Moments of Impact & Community', label: '7. Moments of Impact & Community', enabled: true, visible: true },
      ],
    };

    const count = await HomePageConfig.countDocuments();
    if (count === 0) {
      await HomePageConfig.create(defaultConfig);
      console.log('[Database] Seeded default Home Page configuration.');
    }
  } catch (err) {
    console.error('[Database Seed Error - HomePageConfig]', err.message);
  }
};

const seedDefaultAboutPageConfig = async () => {
  try {
    const defaultAboutData = {
      hero: {
        accentLabel: 'ABOUT ZINMATT FOUNDATION',
        headline: 'Creating Opportunities. Spreading Hope.',
        subheadline:
          'ZINMATT Foundation is committed to building a more inclusive, compassionate, and responsible society through education, care, and environmental action.',
        story:
          'ZINMATT Foundation is committed to building a more inclusive, compassionate, and responsible society through education, care, and environmental action.',
        bannerImageUrl: 'https://ik.imagekit.io/Dilshad/Zinmatt-Foundation/banner1.png',
        imageUrl: 'https://ik.imagekit.io/Dilshad/Zinmatt-Foundation/banner1.png',
      },
      banner: {
        accentLabel: 'ABOUT ZINMATT FOUNDATION',
        headline: 'Creating Opportunities. Spreading Hope.',
        story:
          'ZINMATT Foundation is committed to building a more inclusive, compassionate, and responsible society through education, care, and environmental action.',
        imageUrl: 'https://ik.imagekit.io/Dilshad/Zinmatt-Foundation/banner1.png',
      },
      philosophy: {
        pillTag: 'ORGANIZATIONAL ARCHITECTURE',
        heading: 'Our Vision, Mission & Core Pillars',
        subheading:
          'A structured blueprint balancing ambitious long-term systemic transformation with day-to-day compassion, transparency, and accountability.',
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
        pillTag: 'MILESTONES & EVOLUTION',
        heading: 'How It All Began',
        subheading:
          'From a small, determined circle of volunteers teaching on borrowed floor mats to an institutional, multi-state humanitarian footprint.',
        highlightPill: '7+ Years of Continuous Fieldwork',
        milestones: [
          {
            id: 'mile-2018',
            year: '2018',
            phase: 'Phase 01',
            title: 'The Spark',
            description:
              'Started with just 12 underprivileged street children in a makeshift learning center, providing slate pencils, basic notebooks, and daily nutritious snacks.',
            footerStat: '12 Children Enrolled • 1 Local Center',
            metric: '12 Children Enrolled • 1 Local Center',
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
            metric: '1,500+ Ration Kits • 350+ Seniors Aided',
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
            metric: '400+ Braille Kits • 8 District Camps',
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
            metric: '15,000+ Lives Touched • 7 States Active',
            icon: 'TrendingUp',
          },
        ],
      },
      actionPillarsSection: {
        pillTag: 'ACTION PILLARS',
        heading: 'Action Pillars Driving Measurable Change',
        subheading:
          'Eight foundational intervention tracks operating simultaneously across North India to deliver verified, root-cause transformation.',
        pillars: [
          {
            id: 'pillar-01',
            pillarTag: 'Pillar 01',
            number: 'Pillar 01',
            title: 'Foundational Child Literacy',
            description: 'Free learning kits, evening tuition centers, and back-to-school counseling.',
            bullet1: 'Free school kits & certified tutors',
            bullet2: 'Mainstream school re-enrollment',
            bullets: ['Free school kits & certified tutors', 'Mainstream school re-enrollment'],
            metricLabel: '15,000+ Students Educated',
            progressLabel: '15,000+ Students Educated',
            progressPercent: '94%',
            imageUrl:
              'https://images.pexels.com/photos/8613089/pexels-photo-8613089.jpeg?auto=compress&cs=tinysrgb&w=1200',
            image:
              'https://images.pexels.com/photos/8613089/pexels-photo-8613089.jpeg?auto=compress&cs=tinysrgb&w=1200',
          },
          {
            id: 'pillar-02',
            pillarTag: 'Pillar 02',
            number: 'Pillar 02',
            title: 'Visually Impaired Assistive Care',
            description: 'Braille reading kits, audio libraries, and smart mobility white canes.',
            bullet1: 'Custom Braille & tactile STEM kits',
            bullet2: 'Digital screen-reader audio labs',
            bullets: ['Custom Braille & tactile STEM kits', 'Digital screen-reader audio labs'],
            metricLabel: '1,200+ Kits Dispatched',
            progressLabel: '1,200+ Kits Dispatched',
            progressPercent: '88%',
            imageUrl:
              'https://images.pexels.com/photos/8613089/pexels-photo-8613089.jpeg?auto=compress&cs=tinysrgb&w=1200',
            image:
              'https://images.pexels.com/photos/8613089/pexels-photo-8613089.jpeg?auto=compress&cs=tinysrgb&w=1200',
          },
          {
            id: 'pillar-03',
            pillarTag: 'Pillar 03',
            number: 'Pillar 03',
            title: 'Elderly Welfare & Companionship',
            description: 'Doorstep health checkups, monthly chronic medicine, and daily hot meals.',
            bullet1: 'Weekly doctor visits & medicines',
            bullet2: 'Community nutrition & companionship',
            bullets: ['Weekly doctor visits & medicines', 'Community nutrition & companionship'],
            metricLabel: '2,400+ Seniors Supported',
            progressLabel: '2,400+ Seniors Supported',
            progressPercent: '91%',
            imageUrl:
              'https://images.unsplash.com/photo-1581579438747-1dc8d17bbce4?auto=format&fit=crop&w=800&q=80',
            image:
              'https://images.unsplash.com/photo-1581579438747-1dc8d17bbce4?auto=format&fit=crop&w=800&q=80',
          },
          {
            id: 'pillar-04',
            pillarTag: 'Pillar 04',
            number: 'Pillar 04',
            title: 'Environmental & Cleanliness Drives',
            description: 'Neighborhood plastic collection, riverbank cleanups, and native tree planting.',
            bullet1: 'Plastic recovery & recycling drives',
            bullet2: '12,000+ native saplings planted',
            bullets: ['Plastic recovery & recycling drives', '12,000+ native saplings planted'],
            metricLabel: '45+ Tonnes Recycled',
            progressLabel: '45+ Tonnes Recycled',
            progressPercent: '86%',
            imageUrl:
              'https://images.pexels.com/photos/7656742/pexels-photo-7656742.jpeg?auto=compress&cs=tinysrgb&w=1200',
            image:
              'https://images.pexels.com/photos/7656742/pexels-photo-7656742.jpeg?auto=compress&cs=tinysrgb&w=1200',
          },
          {
            id: 'pillar-05',
            pillarTag: 'Pillar 05',
            number: 'Pillar 05',
            title: 'Women Livelihoods & Training',
            description: 'Certified garment tailoring, digital literacy, and self-help starter micro-grants.',
            bullet1: 'Tailoring & handcraft workshops',
            bullet2: 'Micro-grants for independence',
            bullets: ['Tailoring & handcraft workshops', 'Micro-grants for independence'],
            metricLabel: '850+ Women Independent',
            progressLabel: '850+ Women Independent',
            progressPercent: '90%',
            imageUrl:
              'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=600&q=80',
            image:
              'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=600&q=80',
          },
          {
            id: 'pillar-06',
            pillarTag: 'Pillar 06',
            number: 'Pillar 06',
            title: 'Community Nutrition & Relief',
            description: 'Daily nutritious meals and emergency disaster relief rations for poor families.',
            bullet1: 'Daily community hot food kitchens',
            bullet2: 'Disaster response dry ration kits',
            bullets: ['Daily community hot food kitchens', 'Disaster response dry ration kits'],
            metricLabel: '65,000+ Meals Served',
            progressLabel: '65,000+ Meals Served',
            progressPercent: '96%',
            imageUrl:
              'https://images.pexels.com/photos/6646918/pexels-photo-6646918.jpeg?auto=compress&cs=tinysrgb&w=1600',
            image:
              'https://images.pexels.com/photos/6646918/pexels-photo-6646918.jpeg?auto=compress&cs=tinysrgb&w=1600',
          },
          {
            id: 'pillar-07',
            pillarTag: 'Pillar 07',
            number: 'Pillar 07',
            title: 'Slum Healthcare & Medical Camps',
            description: 'Doorstep mobile clinic camps, basic diagnostics, and free prescription glasses.',
            bullet1: 'Free generic medicines & checkups',
            bullet2: 'Vision testing & free spectacles',
            bullets: ['Free generic medicines & checkups', 'Vision testing & free spectacles'],
            metricLabel: '8,200+ Patients Aided',
            progressLabel: '8,200+ Patients Aided',
            progressPercent: '92%',
            imageUrl:
              'https://images.pexels.com/photos/7551617/pexels-photo-7551617.jpeg?auto=compress&cs=tinysrgb&w=1200',
            image:
              'https://images.pexels.com/photos/7551617/pexels-photo-7551617.jpeg?auto=compress&cs=tinysrgb&w=1200',
          },
          {
            id: 'pillar-08',
            pillarTag: 'Pillar 08',
            number: 'Pillar 08',
            title: 'Youth Career & Digital Skills',
            description: 'Practical computer labs, workplace digital training, and job interview coaching.',
            bullet1: 'Computer lab skill certifications',
            bullet2: 'Mock interviews & job placement',
            bullets: ['Computer lab skill certifications', 'Mock interviews & job placement'],
            metricLabel: '1,600+ Youth Placed',
            progressLabel: '1,600+ Youth Placed',
            progressPercent: '89%',
            imageUrl:
              'https://images.pexels.com/photos/6646918/pexels-photo-6646918.jpeg?auto=compress&cs=tinysrgb&w=1600',
            image:
              'https://images.pexels.com/photos/6646918/pexels-photo-6646918.jpeg?auto=compress&cs=tinysrgb&w=1600',
          },
        ],
      },
      governance: {
        pillTag: 'UNCOMPROMISING TRUST',
        heading: 'Ethical Governance & Financial Transparency',
        description:
          'Radical transparency is not an aspirational slogan at ZINMATT Foundation; it is our primary operating contract with communities, donors, and regulators alike.',
        directAidPercent: 88,
        fieldOpsPercent: 8,
        adminPercent: 4,
        auditCycleLabel: 'Audited FY 2023-24',
        annualReportLabel: 'Annual Report 2023-24 (PDF)',
        annualReportUrl: '/annual-report-2023-24.pdf',
        auditedStatementsLabel: 'Audited Statements',
        auditedStatementsUrl: '/audited-statements.pdf',
        complianceCards: [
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
        ],
      },
      teamSection: {
        pillTag: 'OUR TEAM & VOLUNTEERS',
        heading: 'Meet the People Driving Change',
        subheading:
          'Governed by educators, social workers, and civic organizers passionate about grassroots equity.',
        teamMembers: [
          {
            id: 'tm-1',
            locationTag: 'Delhi HQ',
            location: 'Delhi HQ',
            name: 'Ms. Sunita Sharma',
            role: 'Founder & Managing Trustee',
            bullet1: '10+ Yrs Grassroots Leadership',
            bullet2: 'Strategic Vision & Governance',
            points: ['10+ Yrs Grassroots Leadership', 'Strategic Vision & Governance'],
            avatarUrl:
              'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=600&q=80',
            image:
              'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=600&q=80',
          },
          {
            id: 'tm-2',
            locationTag: 'Pan-India Operations',
            location: 'Pan-India Operations',
            name: 'Rajesh Varma',
            role: 'Director of Field Operations',
            bullet1: 'Grassroots Logistics & Aid',
            bullet2: '7+ States Volunteer Network',
            points: ['Grassroots Logistics & Aid', '7+ States Volunteer Network'],
            avatarUrl:
              'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=600&q=80',
            image:
              'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=600&q=80',
          },
          {
            id: 'tm-3',
            locationTag: 'Learning Centers',
            location: 'Learning Centers',
            name: 'Priya Awasthi',
            role: 'Head of Inclusive Education',
            bullet1: 'Braille & Special Curriculums',
            bullet2: '15,000+ Students Mentored',
            points: ['Braille & Special Curriculums', '15,000+ Students Mentored'],
            avatarUrl:
              'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=400&q=80',
            image:
              'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=400&q=80',
          },
          {
            id: 'tm-4',
            locationTag: 'Cleanliness Cell',
            location: 'Cleanliness Cell',
            name: 'Amit Deshmukh',
            role: 'Head of Environment Drives',
            bullet1: 'Civic Cleanups & Recycling',
            bullet2: '12,000+ Native Trees Planted',
            points: ['Civic Cleanups & Recycling', '12,000+ Native Trees Planted'],
            avatarUrl:
              'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=600&q=80',
            image:
              'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=600&q=80',
          },
          {
            id: 'tm-5',
            locationTag: 'Mobile Medical Camps',
            location: 'Mobile Medical Camps',
            name: 'Dr. Ananya Sen',
            role: 'Head of Healthcare & Elder Care',
            bullet1: 'Geriatric Healthcare & Visits',
            bullet2: 'Free Medicine & Diagnostics',
            points: ['Geriatric Healthcare & Visits', 'Free Medicine & Diagnostics'],
            avatarUrl:
              'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=600&q=80',
            image:
              'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=600&q=80',
          },
        ],
      },
      bottomCta: {
        headline: 'Together, We Can Make a Difference.',
        description:
          'Small actions can create meaningful change. Join ZINMATT Foundation in building a future where education, care, and civic environment are accessible to everyone.',
        primaryBtnLabel: 'Join Our Mission',
        primaryBtnLink: '/get-involved',
        secondaryBtnLabel: 'Contact Our Team',
        secondaryBtnLink: '/contact',
      },
    };

    const count = await AboutPageConfig.countDocuments();
    if (count === 0) {
      await AboutPageConfig.create(defaultAboutData);
      console.log('[Database] Seeded default About Page configuration with all 7 sections.');
    }
  } catch (err) {
    console.error('[Database Seed Error - AboutPageConfig]', err.message);
  }
};

const seedDefaultImpactPageConfig = async () => {
  try {
    const defaultActionCards = [
      {
        id: 'action-1',
        title: 'Free Education for Underprivileged Children',
        description:
          'Bridging the learning gap through accessible evening centers, foundational literacy learning, and government school re-enrollment assistance.',
        icon: 'GraduationCap',
        imageUrl:
          'https://images.pexels.com/photos/8471835/pexels-photo-8471835.jpeg?auto=compress&cs=tinysrgb&w=1200',
        image:
          'https://images.pexels.com/photos/8471835/pexels-photo-8471835.jpeg?auto=compress&cs=tinysrgb&w=1200',
        fallbackImage:
          'https://images.pexels.com/photos/8471835/pexels-photo-8471835.jpeg?auto=compress&cs=tinysrgb&w=1200',
        alt: 'Indian primary school children studying outdoors with textbooks and slates',
        link: '/initiatives',
      },
      {
        id: 'action-2',
        title: 'Inclusive Support for Visually Impaired Children',
        description:
          'Custom tactile STEM learning kits, customized Braille toolkits, and screen-reader digital assistive technology training.',
        icon: 'Eye',
        imageUrl:
          'https://images.pexels.com/photos/8613089/pexels-photo-8613089.jpeg?auto=compress&cs=tinysrgb&w=1200',
        image:
          'https://images.pexels.com/photos/8613089/pexels-photo-8613089.jpeg?auto=compress&cs=tinysrgb&w=1200',
        fallbackImage:
          'https://images.pexels.com/photos/8471835/pexels-photo-8471835.jpeg?auto=compress&cs=tinysrgb&w=1200',
        alt: 'Teacher guiding rural Indian children in community learning classroom',
        link: '/initiatives',
      },
      {
        id: 'action-3',
        title: 'Elderly Care & Welfare',
        description:
          'Restoring dignity, respect, and companionship through routine doorstep checkups, essential medicines, and nutritious meals.',
        icon: 'HeartHandshake',
        imageUrl:
          'https://images.pexels.com/photos/7551617/pexels-photo-7551617.jpeg?auto=compress&cs=tinysrgb&w=1200',
        image:
          'https://images.pexels.com/photos/7551617/pexels-photo-7551617.jpeg?auto=compress&cs=tinysrgb&w=1200',
        fallbackImage:
          'https://images.unsplash.com/photo-1581579438747-1dc8d17bbce4?auto=format&fit=crop&w=800&q=80',
        alt: 'Healthcare volunteer conducting routine health checkup for Indian senior citizen',
        link: '/initiatives',
      },
      {
        id: 'action-4',
        title: 'Environmental Cleanliness & Green Drives',
        description:
          'Mobilizing youth brigades for riverbank cleanups, neighborhood waste segregation, and native sapling plantations.',
        icon: 'Leaf',
        imageUrl:
          'https://images.pexels.com/photos/7656742/pexels-photo-7656742.jpeg?auto=compress&cs=tinysrgb&w=1200',
        image:
          'https://images.pexels.com/photos/7656742/pexels-photo-7656742.jpeg?auto=compress&cs=tinysrgb&w=1200',
        fallbackImage:
          'https://images.pexels.com/photos/7656742/pexels-photo-7656742.jpeg?auto=compress&cs=tinysrgb&w=1200',
        alt: 'Volunteers planting indigenous tree saplings during clean green community drive',
        link: '/initiatives',
      },
      {
        id: 'action-5',
        title: 'Women Livelihoods & Self-Reliance',
        description:
          'Certified vocational garment tailoring, digital skills, and starter micro-grants empowering women to achieve economic independence.',
        icon: 'Sparkles',
        imageUrl:
          'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=600&q=80',
        image:
          'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=600&q=80',
        fallbackImage:
          'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=800&q=80',
        alt: 'Indian women participating in skill development and vocational independence program',
        link: '/initiatives',
      },
      {
        id: 'action-6',
        title: 'Community Nutrition & Hot Kitchens',
        description:
          'Daily community hot food kitchens and rapid disaster relief dry ration kits serving marginalized families across settlements.',
        icon: 'Heart',
        imageUrl:
          'https://images.pexels.com/photos/6646918/pexels-photo-6646918.jpeg?auto=compress&cs=tinysrgb&w=1600',
        image:
          'https://images.pexels.com/photos/6646918/pexels-photo-6646918.jpeg?auto=compress&cs=tinysrgb&w=1600',
        fallbackImage:
          'https://images.pexels.com/photos/6646918/pexels-photo-6646918.jpeg?auto=compress&cs=tinysrgb&w=1600',
        alt: 'Indian volunteers preparing and distributing hot nutritious meals to underserved families',
        link: '/initiatives',
      },
      {
        id: 'action-7',
        title: 'Slum Healthcare & Mobile Medical Camps',
        description:
          'Doorstep mobile health camps, essential generic medicines, vision testing, and free spectacles for low-income families.',
        icon: 'HeartPulse',
        imageUrl:
          'https://images.pexels.com/photos/7551617/pexels-photo-7551617.jpeg?auto=compress&cs=tinysrgb&w=1200',
        image:
          'https://images.pexels.com/photos/7551617/pexels-photo-7551617.jpeg?auto=compress&cs=tinysrgb&w=1200',
        fallbackImage:
          'https://images.pexels.com/photos/7551617/pexels-photo-7551617.jpeg?auto=compress&cs=tinysrgb&w=1200',
        alt: 'Community healthcare lead attending to patients in mobile field clinic',
        link: '/initiatives',
      },
      {
        id: 'action-8',
        title: 'Youth Career & Digital Skills',
        description:
          'Practical computer labs, workplace digital certifications, interview coaching, and career guidance for ambitious youth.',
        icon: 'Award',
        imageUrl:
          'https://images.pexels.com/photos/6646918/pexels-photo-6646918.jpeg?auto=compress&cs=tinysrgb&w=1600',
        image:
          'https://images.pexels.com/photos/6646918/pexels-photo-6646918.jpeg?auto=compress&cs=tinysrgb&w=1600',
        fallbackImage:
          'https://images.pexels.com/photos/8471835/pexels-photo-8471835.jpeg?auto=compress&cs=tinysrgb&w=1200',
        alt: 'Indian youth learning digital technologies and software skills in community computer lab',
        link: '/initiatives',
      },
    ];

    const defaultCounters = [
      {
        id: 'c-1',
        title: 'Children Supported',
        label: 'Children Supported',
        value: '14,000+ Children',
        subtitle: 'Foundational Education & Study Kits',
        goal: '18,000 by Q4',
        goalLabel: 'Goal: 18,000 by Q4',
        progress: 78,
        percent: 78.8,
        icon: 'GraduationCap',
        enabled: true,
        visible: true,
      },
      {
        id: 'c-2',
        title: 'Assistive Tech Kits',
        label: 'Educational Resources',
        value: '1,200+ Kits',
        subtitle: 'Braille Tablets & Smart Canes',
        goal: '1,500 by Q4',
        goalLabel: 'Goal: 1,500 by Q4',
        progress: 80,
        percent: 80.0,
        icon: 'Eye',
        enabled: true,
        visible: true,
      },
      {
        id: 'c-3',
        title: 'Elderly Citizens Reached',
        label: 'Elderly People Reached',
        value: '2,400+ Seniors',
        subtitle: 'Doorstep Healthcare & Companionship',
        goal: '3,000 by Q4',
        goalLabel: 'Goal: 3,000 by Q4',
        progress: 88,
        percent: 88.5,
        icon: 'HeartHandshake',
        enabled: true,
        visible: true,
      },
      {
        id: 'c-4',
        title: 'Environmental Drives',
        label: 'Cleanliness Drives',
        value: '45+ Tonnes Recycled',
        subtitle: '18,000+ Native Trees Planted',
        goal: '50 Tonnes by Q4',
        goalLabel: 'Goal: 50 Tonnes by Q4',
        progress: 90,
        percent: 90.0,
        icon: 'Leaf',
        enabled: true,
        visible: true,
      },
    ];

    const defaultQuotes = [
      {
        id: 'q-1',
        name: 'Sunita Sharma',
        role: 'Community Volunteer & Teacher',
        quote: "Seeing the spark in children's eyes when they learn to read is unforgettable. ZINMATT makes sure no child is left behind.",
        avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=600&q=80',
        avatarUrl: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=600&q=80',
        fallbackImage: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=600&q=80',
      },
      {
        id: 'q-2',
        name: 'Ramesh Kulkarni',
        role: 'Education Mentor',
        quote: 'The specialized braille materials unlocked an entire world of self-reliance and academic confidence for our visually impaired students.',
        avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=600&q=80',
        avatarUrl: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=600&q=80',
        fallbackImage: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=600&q=80',
      },
      {
        id: 'q-3',
        name: 'Priya Awasthi',
        role: 'Inclusive Literacy Mentor',
        quote: 'Weekly care visits and nutritious rations brought cherished dignity, warmth, and reliable healthcare to our community elders.',
        avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=160&q=80',
        avatarUrl: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=160&q=80',
        fallbackImage: 'https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?w=160&q=80',
      },
    ];

    let impactConfig = await ImpactPageConfig.findOne();
    if (!impactConfig) {
      await ImpactPageConfig.create({
        hero: {
          accentTag: 'MEASURABLE OUTCOMES',
          headline: 'Transparent Accountability, Verified Transformation.',
          subheadline:
            'Every rupee, volunteer hour, and initiative tracked with radical clarity across our grassroots centers in India.',
          bannerImage: 'https://ik.imagekit.io/Dilshad/Zinmatt-Foundation/bnnar3.png',
          alt: 'Indian community social impact and volunteer fieldwork',
        },
        displayMode: 'verified',
        counters: defaultCounters,
        actionCards: defaultActionCards,
        missionAction: {
          pillTag: 'WORKING ON THE GROUND',
          heading: 'How Our Mission Translates Into Action',
          subheading:
            'Our foundational, grassroots actions dedicated to making immediate positive impacts on society.',
          cards: defaultActionCards,
        },
        quotes: defaultQuotes,
        voicesSection: {
          pillTag: 'VOICES FROM THE FIELD',
          heading: 'Why This Mission Matters',
          subheading:
            'Real perspectives from grassroots educators, volunteers, and the families whose lives are touched every day.',
          quotes: defaultQuotes,
        },
        reportingControls: {
          countUpAnimation: true,
          showCommitments: false,
          showCommitmentsInstead: false,
          showCommunityVoices: true,
        },
      });
      console.log('[Database] Seeded default Impact Page configuration with action cards.');
    }
  } catch (err) {
    console.error('[Database Seed Error - ImpactPageConfig]', err.message);
  }
};

const seedDefaultGetInvolvedConfig = async () => {
  try {
    const defaultHelpWays = [
      {
        id: 'way-1',
        tag: 'ON-GROUND ACTION',
        title: 'Volunteer With Us',
        description:
          'Contribute your time, energy, and skillsets directly to our community programs across schools, elder centers, and neighborhoods.',
        image:
          'https://images.pexels.com/photos/6646918/pexels-photo-6646918.jpeg?auto=compress&cs=tinysrgb&w=1600',
        fallbackImage:
          'https://images.pexels.com/photos/8471835/pexels-photo-8471835.jpeg?auto=compress&cs=tinysrgb&w=1200',
        alt: 'Youth and community volunteers in India participating in grassroots social welfare work',
        icon: 'Users',
      },
      {
        id: 'way-2',
        tag: 'RESOURCE CONTRIBUTION',
        title: 'Support Our Initiatives',
        description:
          'Provide resources for education continuity, food distribution, elderly welfare kits, and green civic cleanliness drives.',
        image:
          'https://images.pexels.com/photos/6646918/pexels-photo-6646918.jpeg?auto=compress&cs=tinysrgb&w=1600',
        fallbackImage:
          'https://images.pexels.com/photos/6646918/pexels-photo-6646918.jpeg?auto=compress&cs=tinysrgb&w=1600',
        alt: 'Indian volunteers preparing ration packets and educational kits for community distribution',
        icon: 'Heart',
      },
      {
        id: 'way-3',
        tag: 'CSR & PARTNERSHIP',
        title: 'CSR Partnerships',
        description:
          'Collaborate with compliant corporate grants, workplace giving, and scalable community outreach projects across regions.',
        image:
          'https://images.unsplash.com/photo-1582213782179-e0d53f98f2ca?auto=format&fit=crop&w=800&q=80',
        fallbackImage:
          'https://images.pexels.com/photos/6646918/pexels-photo-6646918.jpeg?auto=compress&cs=tinysrgb&w=1600',
        alt: 'Indian CSR partners and NGO field leads coordinating sustainable community development programs',
        icon: 'HeartHandshake',
      },
      {
        id: 'way-4',
        tag: 'COMMUNITY ADVOCACY',
        title: 'Spread Awareness',
        description:
          'Help more people discover and become allies with ZINMATT Foundation’s transparent grassroots social missions and civic causes.',
        image:
          'https://images.pexels.com/photos/6646918/pexels-photo-6646918.jpeg?auto=compress&cs=tinysrgb&w=1600',
        fallbackImage:
          'https://images.pexels.com/photos/8613089/pexels-photo-8613089.jpeg?auto=compress&cs=tinysrgb&w=1200',
        alt: 'Indian youth leaders and student advocates raising awareness for inclusive education and social reform',
        icon: 'Volume2',
      },
    ];

    const defaultCommunityPeople = [
      {
        id: 'person-1',
        name: 'Ms. Sunita Sharma',
        role: 'Founder, Trustee & Director',
        bio: 'Guiding organizational vision, policy, and direct grassroots programs.',
        image:
          'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=600&q=80',
        fallbackImage:
          'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=300&q=80',
        alt: 'Ms. Sunita Sharma, Founder & Managing Trustee',
        icon: 'Heart',
      },
      {
        id: 'person-2',
        name: 'Rajesh Varma',
        role: 'Director of Field Operations',
        bio: 'Directing on-ground distribution, logistics, and grassroots coordination.',
        image:
          'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=600&q=80',
        fallbackImage:
          'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=600&q=80',
        alt: 'Rajesh Varma, Director of Field Operations',
        icon: 'Users',
      },
      {
        id: 'person-3',
        name: 'Priya Awasthi',
        role: 'Head of Inclusive Education',
        bio: 'Special education curriculum, Braille literacy, and assistive tools.',
        image:
          'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=300&q=80',
        fallbackImage:
          'https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?auto=format&fit=crop&w=300&q=80',
        alt: 'Priya Awasthi, Head of Inclusive Education',
        icon: 'Eye',
      },
      {
        id: 'person-4',
        name: 'Amit Deshmukh',
        role: 'Head of Environment & Sanitation',
        bio: 'Directing municipal cleanup partnerships, citizen waste drives, and tree planting.',
        image:
          'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=600&q=80',
        fallbackImage:
          'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=600&q=80',
        alt: 'Amit Deshmukh, Head of Environment & Sanitation',
        icon: 'Leaf',
      },
      {
        id: 'person-5',
        name: 'Dr. Ananya Sen',
        role: 'Community Health Lead',
        bio: 'Leading mobile health camps, geriatric care packages, and rural volunteer missions.',
        image:
          'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=600&q=80',
        fallbackImage:
          'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=600&q=80',
        alt: 'Dr. Ananya Sen, Community Health Lead',
        icon: 'HeartHandshake',
      },
    ];

    let getInvolvedConfig = await GetInvolvedConfig.findOne();
    if (!getInvolvedConfig) {
      await GetInvolvedConfig.create({
        hero: {
          accentTag: 'JOIN OUR MISSION',
          headline: 'Stand Beside Communities That Need You Most',
          description:
            'Real social change starts when dedicated individuals, student volunteers, and responsible institutions take action together.',
          bannerImage: 'https://ik.imagekit.io/Dilshad/Zinmatt-Foundation/banner4.png',
          alt: 'Volunteers and community gathering in India',
        },
        helpWays: defaultHelpWays,
        participationCards: [
          {
            id: 'card-1',
            title: 'Volunteer With Us',
            subtitle: 'Contribute your time, skills, and empathy directly on-ground',
            icon: 'Users',
          },
          {
            id: 'card-2',
            title: 'Support Our Initiatives',
            subtitle: 'Participate in resource distribution and community cleanliness drives',
            icon: 'Heart',
          },
          {
            id: 'card-3',
            title: 'Spread Awareness',
            subtitle: 'Help amplify humanitarian stories and invite changemakers to our cause',
            icon: 'Sparkles',
          },
        ],
        communityPeople: defaultCommunityPeople,
        settings: {
          acceptApplications: true,
          autoSendWelcomeEmail: true,
          autoWelcomeEmail: true,
          requireVerification: true,
          requireIdVerification: true,
        },
      });
      console.log('[Database] Seeded default Get Involved configuration.');
    } else {
      let needsSave = false;
      if (!getInvolvedConfig.helpWays || getInvolvedConfig.helpWays.length === 0) {
        getInvolvedConfig.helpWays = defaultHelpWays;
        needsSave = true;
      }
      if (!getInvolvedConfig.communityPeople || getInvolvedConfig.communityPeople.length === 0) {
        getInvolvedConfig.communityPeople = defaultCommunityPeople;
        needsSave = true;
      }
      if (!getInvolvedConfig.hero || !getInvolvedConfig.hero.headline) {
        getInvolvedConfig.hero = {
          accentTag: 'JOIN OUR MISSION',
          headline: 'Stand Beside Communities That Need You Most',
          description:
            'Real social change starts when dedicated individuals, student volunteers, and responsible institutions take action together.',
          bannerImage: 'https://ik.imagekit.io/Dilshad/Zinmatt-Foundation/banner4.png',
          alt: 'Volunteers and community gathering in India',
        };
        needsSave = true;
      }
      if (needsSave) {
        getInvolvedConfig.markModified('helpWays');
        getInvolvedConfig.markModified('communityPeople');
        getInvolvedConfig.markModified('hero');
        await getInvolvedConfig.save();
        console.log('[Database] Synchronized Get Involved help ways & community people.');
      }
    }
  } catch (err) {
    console.error('[Database Seed Error - GetInvolvedConfig]', err.message);
  }
};

const seedDefaultContactPageConfig = async () => {
  try {
    const count = await ContactPageConfig.countDocuments();
    if (count === 0) {
      await ContactPageConfig.create({
        publicInfo: {
          email: 'contact@zinmattfoundation.org',
          phone: '+91 98200 12345 / +91 11 4050 67',
          address: 'Plot 42, Institutional Area, Sector 18, Gurugram, Delhi NCR - 122015, India',
          mapPin: {
            coordinates: '28.4517° N, 77.0512° E (Delhi NCR HQ)',
            label: 'Active GPS Pin on Public Map',
            lat: 28.4517,
            lng: 77.0512,
            active: true,
          },
        },
        channels: {
          instagram: { handle: '@zinmattfoundation', enabled: true },
          facebook: { handle: '/zinmattfoundation', enabled: true },
          linkedin: { handle: 'company/zinmatt-foundation', enabled: true },
          youtube: { handle: '@zinmattfoundation', enabled: true },
        },
        securityAlerts: {
          spamProtection: true,
          emailAlerts: true,
          autoAckReply: true,
        },
      });
      console.log('[Database] Seeded default Contact Page configuration.');
    }
  } catch (err) {
    console.error('[Database Seed Error - ContactPageConfig]', err.message);
  }
};

const seedDefaultInitiativePageConfig = async () => {
  try {
    const defaultCategories = [
      {
        id: 'education',
        slug: 'education-support',
        name: 'Education Support',
        subtitle: 'Foundational schooling, study kits, remedial tuition & girl scholar support',
        tag: 'EDUCATION',
        icon: 'BookOpen',
        cards: [
          {
            id: 'edu-card-1',
            tag: 'OUR INITIATIVE 01',
            title: 'Foundational Schooling & Tuition Access',
            description:
              'Direct tuition support, evening classes, and foundational education for children living in underserved urban clusters and rural hamlets.',
            bullets: [
              'Learning resources & foundational study materials',
              'Remedial education centers & tutoring',
              'Long-term learning opportunities for underprivileged children',
            ],
            bulletPoints: [
              'Learning resources & foundational study materials',
              'Remedial education centers & tutoring',
              'Long-term learning opportunities for underprivileged children',
            ],
            metricBadge: '14,000+ ENROLLED & REGULAR LEARNERS',
            metricLabel: '14,000+ ENROLLED & REGULAR LEARNERS',
            ctaLabel: 'Support Education',
            ctaLink: '/get-involved',
            imageUrl:
              'https://images.pexels.com/photos/8471835/pexels-photo-8471835.jpeg?auto=compress&cs=tinysrgb&w=1200',
            icon: 'BookOpen',
            visible: true,
          },
          {
            id: 'edu-card-2',
            tag: 'OUR INITIATIVE 02',
            title: 'Learning Kits, Uniforms & Digital Tablets',
            description:
              'Supplying age-appropriate textbooks, sturdy school bags, tailored uniforms, and solar-enabled digital tablets to remove learning hurdles.',
            bullets: [
              'Quality backpacks, notebooks, stationery & uniforms',
              'Smart digital tablets loaded with bilingual curriculums',
              'Annual replenishment drives before each academic cycle',
            ],
            bulletPoints: [
              'Quality backpacks, notebooks, stationery & uniforms',
              'Smart digital tablets loaded with bilingual curriculums',
              'Annual replenishment drives before each academic cycle',
            ],
            metricBadge: '9,500+ STUDY KITS DISTRIBUTED',
            metricLabel: '9,500+ STUDY KITS DISTRIBUTED',
            ctaLabel: 'Sponsor Study Kits',
            ctaLink: '/get-involved',
            imageUrl:
              'https://images.pexels.com/photos/8471835/pexels-photo-8471835.jpeg?auto=compress&cs=tinysrgb&w=1200',
            icon: 'BookOpen',
            visible: true,
          },
          {
            id: 'edu-card-3',
            tag: 'OUR INITIATIVE 03',
            title: 'After-School Remedial & Mentoring Hubs',
            description:
              'Community-embedded centers offering homework assistance, foundational numeracy, science workshops, and personal mentorship.',
            bullets: [
              'Daily evening tutoring sessions led by certified educators',
              'Foundational STEM & communicative language workshops',
              'Parent engagement & attendance retention tracking',
            ],
            bulletPoints: [
              'Daily evening tutoring sessions led by certified educators',
              'Foundational STEM & communicative language workshops',
              'Parent engagement & attendance retention tracking',
            ],
            metricBadge: '42+ COMMUNITY LEARNING CENTERS',
            metricLabel: '42+ COMMUNITY LEARNING CENTERS',
            ctaLabel: 'Fund Learning Hubs',
            ctaLink: '/get-involved',
            imageUrl:
              'https://images.pexels.com/photos/8471835/pexels-photo-8471835.jpeg?auto=compress&cs=tinysrgb&w=1200',
            icon: 'BookOpen',
            visible: true,
          },
          {
            id: 'edu-card-4',
            tag: 'OUR INITIATIVE 04',
            title: "Girls' Scholarship & Bridge-to-School Program",
            description:
              'Dedicated financial aid, mentor guidance, and bridge courses preventing school dropouts among first-generation female learners.',
            bullets: [
              '100% tuition coverage and secondary examination fee waivers',
              'Life-skills coaching, digital literacy & career orientation',
              'Safe travel assistance and dignity hygiene kits',
            ],
            bulletPoints: [
              '100% tuition coverage and secondary examination fee waivers',
              'Life-skills coaching, digital literacy & career orientation',
              'Safe travel assistance and dignity hygiene kits',
            ],
            metricBadge: '3,200+ GIRL SCHOLARS SUPPORTED',
            metricLabel: '3,200+ GIRL SCHOLARS SUPPORTED',
            ctaLabel: 'Sponsor a Scholar',
            ctaLink: '/get-involved',
            imageUrl:
              'https://images.pexels.com/photos/8613089/pexels-photo-8613089.jpeg?auto=compress&cs=tinysrgb&w=1200',
            icon: 'BookOpen',
            visible: true,
          },
        ],
      },
      {
        id: 'inclusion',
        slug: 'inclusive-child-support',
        name: 'Inclusive Child Support',
        subtitle: 'Braille literacy, assistive readers, smart canes & family counseling',
        tag: 'INCLUSION',
        icon: 'Eye',
        cards: [
          {
            id: 'inc-card-1',
            tag: 'OUR INITIATIVE 01',
            title: 'Braille Literacy & Tactile Learning Labs',
            description:
              'Specialized tactile learning toolkits, Braille slate and stylus packs, and sensory development materials empowering visually impaired kids.',
            bullets: [
              'Tactile & audio learning kits for visually impaired children',
              'Accessible learning resources & assistive tool kits',
              'Inclusive community participation & sensory empowerment',
            ],
            bulletPoints: [
              'Tactile & audio learning kits for visually impaired children',
              'Accessible learning resources & assistive tool kits',
              'Inclusive community participation & sensory empowerment',
            ],
            metricBadge: '1,200+ BRAILLE & AUDIO KITS PROVIDED',
            metricLabel: '1,200+ BRAILLE & AUDIO KITS PROVIDED',
            ctaLabel: 'Support Inclusion',
            ctaLink: '/get-involved',
            imageUrl:
              'https://images.pexels.com/photos/8613089/pexels-photo-8613089.jpeg?auto=compress&cs=tinysrgb&w=1200',
            icon: 'Eye',
            visible: true,
          },
          {
            id: 'inc-card-2',
            tag: 'OUR INITIATIVE 02',
            title: 'Assistive Audio Libraries & Smart Readers',
            description:
              'Voice-assisted digital reading tablets, DAISY audiobooks, and localized screen readers enabling barrier-free independent studying.',
            bullets: [
              'Multilingual talking book players & curated audio textbooks',
              'AI-powered document readers converting print to speech',
              'Audio-guided STEM modules and adaptive homework tools',
            ],
            bulletPoints: [
              'Multilingual talking book players & curated audio textbooks',
              'AI-powered document readers converting print to speech',
              'Audio-guided STEM modules and adaptive homework tools',
            ],
            metricBadge: '850+ AUDIO DEVICES DEPLOYED',
            metricLabel: '850+ AUDIO DEVICES DEPLOYED',
            ctaLabel: 'Donate Assistive Tech',
            ctaLink: '/get-involved',
            imageUrl:
              'https://images.pexels.com/photos/7551617/pexels-photo-7551617.jpeg?auto=compress&cs=tinysrgb&w=1200',
            icon: 'Eye',
            visible: true,
          },
          {
            id: 'inc-card-3',
            tag: 'OUR INITIATIVE 03',
            title: 'Smart Mobility Canes & Orientation Training',
            description:
              'Supplying ultrasonic sensory white canes and one-on-one spatial navigation training to navigate schools and public spaces safely.',
            bullets: [
              'Ergonomic smart white canes with ultrasonic obstacle warning',
              'Professional orientation and spatial navigation mentoring',
              'Tactile pathway mapping across community learning centers',
            ],
            bulletPoints: [
              'Ergonomic smart white canes with ultrasonic obstacle warning',
              'Professional orientation and spatial navigation mentoring',
              'Tactile pathway mapping across community learning centers',
            ],
            metricBadge: '1,500+ MOBILITY AIDS DELIVERED',
            metricLabel: '1,500+ MOBILITY AIDS DELIVERED',
            ctaLabel: 'Support Mobility',
            ctaLink: '/get-involved',
            imageUrl:
              'https://images.pexels.com/photos/8471835/pexels-photo-8471835.jpeg?auto=compress&cs=tinysrgb&w=1200',
            icon: 'Eye',
            visible: true,
          },
          {
            id: 'inc-card-4',
            tag: 'OUR INITIATIVE 04',
            title: 'Inclusive Classroom Integration & Parent Counseling',
            description:
              'Sensitizing mainstream school educators and offering psychological, legal, and educational counseling to parents of special-needs children.',
            bullets: [
              'Specialized teacher sensitizing workshops for inclusive classrooms',
              'Doorstep psycho-social family counseling and support circles',
              'Government disability certification & scheme linkage assistance',
            ],
            bulletPoints: [
              'Specialized teacher sensitizing workshops for inclusive classrooms',
              'Doorstep psycho-social family counseling and support circles',
              'Government disability certification & scheme linkage assistance',
            ],
            metricBadge: '600+ FAMILIES COUNSELED',
            metricLabel: '600+ FAMILIES COUNSELED',
            ctaLabel: 'Join Inclusive Care',
            ctaLink: '/get-involved',
            imageUrl:
              'https://images.pexels.com/photos/8613089/pexels-photo-8613089.jpeg?auto=compress&cs=tinysrgb&w=1200',
            icon: 'Eye',
            visible: true,
          },
        ],
      },
      {
        id: 'elderly',
        slug: 'elderly-welfare',
        name: 'Elderly Welfare',
        subtitle: 'Ration delivery, medical camps, companionship & winter blankets',
        tag: 'ELDERLY CARE',
        icon: 'HeartHandshake',
        cards: [
          {
            id: 'eld-card-1',
            tag: 'OUR INITIATIVE 01',
            title: 'Monthly Nutritious Ration & Grocery Kits',
            description:
              'Delivering fortified food staples, cooking essentials, fresh lentils, and dietary supplements directly to doorsteps of vulnerable seniors.',
            bullets: [
              'Community care and provision of nutritional daily food kits',
              'Regular companionship visits & support for lonely elders',
              'Personalized social activities restoring dignity & emotional health',
            ],
            bulletPoints: [
              'Community care and provision of nutritional daily food kits',
              'Regular companionship visits & support for lonely elders',
              'Personalized social activities restoring dignity & emotional health',
            ],
            metricBadge: '4,700+ ELDERS SUPPORTED MONTHLY',
            metricLabel: '4,700+ ELDERS SUPPORTED MONTHLY',
            ctaLabel: 'Support Elderly Care',
            ctaLink: '/get-involved',
            imageUrl:
              'https://images.pexels.com/photos/7551617/pexels-photo-7551617.jpeg?auto=compress&cs=tinysrgb&w=1200',
            icon: 'HeartHandshake',
            visible: true,
          },
          {
            id: 'eld-card-2',
            tag: 'OUR INITIATIVE 02',
            title: 'Doorstep Geriatric Health & Medicine Camps',
            description:
              'Monthly home visits by doctors, chronic disease medication packs, blood pressure/sugar monitoring, and vision screenings for elderly.',
            bullets: [
              'Free monthly prescription medicines for hypertension & diabetes',
              'Regular doctor diagnostics and specialized geriatric vitals checks',
              'Cataract screening, corrective spectacles & hospital transport',
            ],
            bulletPoints: [
              'Free monthly prescription medicines for hypertension & diabetes',
              'Regular doctor diagnostics and specialized geriatric vitals checks',
              'Cataract screening, corrective spectacles & hospital transport',
            ],
            metricBadge: '3,100+ HEALTH CHECKUPS COMPLETED',
            metricLabel: '3,100+ HEALTH CHECKUPS COMPLETED',
            ctaLabel: 'Sponsor Senior Health',
            ctaLink: '/get-involved',
            imageUrl:
              'https://images.pexels.com/photos/7551617/pexels-photo-7551617.jpeg?auto=compress&cs=tinysrgb&w=1200',
            icon: 'HeartHandshake',
            visible: true,
          },
          {
            id: 'eld-card-3',
            tag: 'OUR INITIATIVE 03',
            title: 'Companionship Visits & Emotional Wellbeing',
            description:
              'Pairing lonely, abandoned seniors with trained youth volunteers for weekly conversations, emotional support, and festive celebrations.',
            bullets: [
              'Weekly volunteer home visits combating social isolation',
              'Memory sharing, storytelling circles & recreational board games',
              'Emergency SOS hotline and neighborhood caregiver support',
            ],
            bulletPoints: [
              'Weekly volunteer home visits combating social isolation',
              'Memory sharing, storytelling circles & recreational board games',
              'Emergency SOS hotline and neighborhood caregiver support',
            ],
            metricBadge: '1,800+ LONELY SENIORS ADOPTED',
            metricLabel: '1,800+ LONELY SENIORS ADOPTED',
            ctaLabel: 'Volunteer With Elders',
            ctaLink: '/get-involved',
            imageUrl:
              'https://images.unsplash.com/photo-1581579438747-1dc8d17bbce4?auto=format&fit=crop&w=1200&q=80',
            icon: 'HeartHandshake',
            visible: true,
          },
          {
            id: 'eld-card-4',
            tag: 'OUR INITIATIVE 04',
            title: 'Winter Warmth Blankets & Emergency Shelter Aid',
            description:
              'Rapid distribution of heavy thermal blankets, woolen cardigans, socks, and emergency dry rations during harsh winter seasons.',
            bullets: [
              'Double-ply heavy thermal blankets and insulated bedding',
              'Winter clothing sets including woolen caps, cardigans & shawls',
              'Emergency shelter support for homeless & abandoned elderly',
            ],
            bulletPoints: [
              'Double-ply heavy thermal blankets and insulated bedding',
              'Winter clothing sets including woolen caps, cardigans & shawls',
              'Emergency shelter support for homeless & abandoned elderly',
            ],
            metricBadge: '5,200+ WINTER KITS DELIVERED',
            metricLabel: '5,200+ WINTER KITS DELIVERED',
            ctaLabel: 'Provide Warmth',
            ctaLink: '/get-involved',
            imageUrl:
              'https://images.pexels.com/photos/6646918/pexels-photo-6646918.jpeg?auto=compress&cs=tinysrgb&w=1600',
            icon: 'HeartHandshake',
            visible: true,
          },
        ],
      },
      {
        id: 'environment',
        slug: 'clean-environment',
        name: 'Clean Environment',
        subtitle: 'Civic cleanups, waste segregation, native trees & eco-clubs',
        tag: 'ENVIRONMENT',
        icon: 'Leaf',
        cards: [
          {
            id: 'env-card-1',
            tag: 'OUR INITIATIVE 01',
            title: 'Neighborhood & Riverbank Cleanliness Drives',
            description:
              'Mobilizing youth volunteers and local civic sanitation workers to clean public roads, market zones, water drains, and riverfronts.',
            bullets: [
              'Youth-led community cleanliness drives & waste sorting',
              'Civic environmental awareness campaigns in schools & neighborhoods',
              'Tree planting and environmental responsibility initiatives',
            ],
            bulletPoints: [
              'Youth-led community cleanliness drives & waste sorting',
              'Civic environmental awareness campaigns in schools & neighborhoods',
              'Tree planting and environmental responsibility initiatives',
            ],
            metricBadge: '360+ CLEAN DRIVES COMPLETED',
            metricLabel: '360+ CLEAN DRIVES COMPLETED',
            ctaLabel: 'Join Cleanliness Drives',
            ctaLink: '/get-involved',
            imageUrl:
              'https://images.pexels.com/photos/7656742/pexels-photo-7656742.jpeg?auto=compress&cs=tinysrgb&w=1200',
            icon: 'Leaf',
            visible: true,
          },
          {
            id: 'env-card-2',
            tag: 'OUR INITIATIVE 02',
            title: 'Door-to-Door Waste Segregation & Composting',
            description:
              'Educating resident clusters on wet/dry/e-waste segregation, installing decentralized community compost pits, and reducing landfills.',
            bullets: [
              'Color-coded dual bin distribution for household source segregation',
              'Community aerobic composting pits turning organic waste to manure',
              'Ragpicker welfare and organized scrap collector formalization',
            ],
            bulletPoints: [
              'Color-coded dual bin distribution for household source segregation',
              'Community aerobic composting pits turning organic waste to manure',
              'Ragpicker welfare and organized scrap collector formalization',
            ],
            metricBadge: '45+ TONNES WASTE RECYCLED',
            metricLabel: '45+ TONNES WASTE RECYCLED',
            ctaLabel: 'Support Zero-Waste',
            ctaLink: '/get-involved',
            imageUrl:
              'https://images.pexels.com/photos/7656742/pexels-photo-7656742.jpeg?auto=compress&cs=tinysrgb&w=1200',
            icon: 'Leaf',
            visible: true,
          },
          {
            id: 'env-card-3',
            tag: 'OUR INITIATIVE 03',
            title: 'Urban Native Sapling Plantation & Green Belts',
            description:
              'Creating urban mini-forests, planting indigenous fruit and shade trees in school grounds, public parks, and road medians.',
            bullets: [
              'High-survival indigenous species (Neem, Peepal, Jamun, Gulmohar)',
              'Geo-tagged sapling care tracking with 2-year maintenance pledge',
              'Drip irrigation setups and rainwater harvesting channels',
            ],
            bulletPoints: [
              'High-survival indigenous species (Neem, Peepal, Jamun, Gulmohar)',
              'Geo-tagged sapling care tracking with 2-year maintenance pledge',
              'Drip irrigation setups and rainwater harvesting channels',
            ],
            metricBadge: '18,000+ NATIVE TREES PLANTED',
            metricLabel: '18,000+ NATIVE TREES PLANTED',
            ctaLabel: 'Sponsor Tree Drives',
            ctaLink: '/get-involved',
            imageUrl:
              'https://images.pexels.com/photos/7656742/pexels-photo-7656742.jpeg?auto=compress&cs=tinysrgb&w=1200',
            icon: 'Leaf',
            visible: true,
          },
          {
            id: 'env-card-4',
            tag: 'OUR INITIATIVE 04',
            title: 'School Eco-Clubs & Civic Hygiene Workshops',
            description:
              'Engaging student eco-warriors with hands-on recycling projects, anti-single-use plastic drives, and neighborhood hygiene rallies.',
            bullets: [
              'Interactive school sustainability clubs & student green badges',
              'Zero-plastic pledge campaigns and cloth bag distribution drives',
              'Neighborhood street plays (Nukkad Natak) on civic cleanliness',
            ],
            bulletPoints: [
              'Interactive school sustainability clubs & student green badges',
              'Zero-plastic pledge campaigns and cloth bag distribution drives',
              'Neighborhood street plays (Nukkad Natak) on civic cleanliness',
            ],
            metricBadge: '120+ SCHOOLS & WARDS REACHED',
            metricLabel: '120+ SCHOOLS & WARDS REACHED',
            ctaLabel: 'Partner For Green',
            ctaLink: '/get-involved',
            imageUrl:
              'https://images.pexels.com/photos/6646918/pexels-photo-6646918.jpeg?auto=compress&cs=tinysrgb&w=1600',
            icon: 'Leaf',
            visible: true,
          },
        ],
      },
    ];

    const defaultInitiativeItems = [
      {
        id: 'init-1',
        slug: 'free-education',
        badge: 'OUR INITIATIVE 01',
        category: 'Education Support',
        tag: 'Education',
        title: 'Education Support',
        subtitle: 'Rural Learning Centers & Tutoring',
        description:
          'Every child deserves the opportunity to learn and build a brighter future. We work to make quality education accessible to children from economically disadvantaged backgrounds through direct tuition and learning materials.',
        bulletPoints: [
          'Learning resources & foundational study materials',
          'Remedial education centers & tutoring',
          'Long-term learning opportunities for underprivileged children',
        ],
        metricLabel: '14,000+ Enrolled & Regular Learners',
        goalPercent: 85,
        targetPercent: 85,
        imageUrl:
          'https://images.pexels.com/photos/8471835/pexels-photo-8471835.jpeg?auto=compress&cs=tinysrgb&w=1200',
        ctaLabel: 'Support Education',
        ctaLink: '/get-involved',
        visible: true,
        status: 'Published',
        icon: 'BookOpen',
      },
      {
        id: 'init-2',
        slug: 'visually-impaired-care',
        badge: 'OUR INITIATIVE 02',
        category: 'Inclusive Child Support',
        tag: 'Inclusion',
        title: 'Inclusive Child Support',
        subtitle: 'Audiobooks, Braille & Smart Canes',
        description:
          'Specialized educational support tailored for visually impaired children. We aim to empower visually impaired children through care, education assistance, and inclusive opportunities that build lifelong independence.',
        bulletPoints: [
          'Tactile & audio learning kits for visually impaired children',
          'Accessible learning resources & assistive tool kits',
          'Inclusive community participation & sensory empowerment',
        ],
        metricLabel: '1,200+ Braille & Audio Kits Provided',
        goalPercent: 80,
        targetPercent: 80,
        imageUrl:
          'https://images.pexels.com/photos/8613089/pexels-photo-8613089.jpeg?auto=compress&cs=tinysrgb&w=1200',
        ctaLabel: 'Support Inclusion',
        ctaLink: '/get-involved',
        visible: true,
        status: 'Published',
        icon: 'Eye',
      },
      {
        id: 'init-3',
        slug: 'elderly-welfare',
        badge: 'OUR INITIATIVE 03',
        category: 'Elderly Welfare',
        tag: 'Care & Aid',
        title: 'Elderly Welfare',
        subtitle: 'Doorstep Rations, Healthcare & Companionship',
        description:
          'Every elderly person deserves dignity, respect, and companionship. We aim to support senior citizens and abandoned elderly through care and community support networks that restore emotional warmth.',
        bulletPoints: [
          'Community care and provision of nutritional daily food kits',
          'Regular companionship visits & support for lonely elders',
          'Personalized social activities restoring dignity & emotional health',
        ],
        metricLabel: '4,700+ Elders Supported Monthly',
        goalPercent: 88,
        targetPercent: 88,
        imageUrl:
          'https://images.pexels.com/photos/7551617/pexels-photo-7551617.jpeg?auto=compress&cs=tinysrgb&w=1200',
        ctaLabel: 'Support Elderly Care',
        ctaLink: '/get-involved',
        visible: true,
        status: 'Published',
        icon: 'HeartHandshake',
      },
      {
        id: 'init-4',
        slug: 'clean-environment',
        badge: 'OUR INITIATIVE 04',
        category: 'Clean Environment',
        tag: 'Ecology',
        title: 'Clean Environment',
        subtitle: 'Civic Drives, Sapling Drives & Riverbank Cleanups',
        description:
          'A cleaner environment creates a healthier future. We aim to encourage cleanliness, environmental awareness, and responsible community participation through youth mobilization and tree planting.',
        bulletPoints: [
          'Youth-led community cleanliness drives & waste sorting',
          'Civic environmental awareness campaigns in schools & neighborhoods',
          'Tree planting and environmental responsibility initiatives',
        ],
        metricLabel: '360+ Clean Drives Completed',
        goalPercent: 75,
        targetPercent: 75,
        imageUrl:
          'https://images.pexels.com/photos/7656742/pexels-photo-7656742.jpeg?auto=compress&cs=tinysrgb&w=1200',
        ctaLabel: 'Join Cleanliness Drives',
        ctaLink: '/get-involved',
        visible: true,
        status: 'Published',
        icon: 'Leaf',
      },
    ];

    const defaultMethodology = [
      {
        id: 'meth-1',
        stepTag: 'PHASE 01',
        title: 'Grassroots Need Assessment',
        description:
          'Mapping underserved clusters, school dropouts, isolated seniors, and neglected civic zones with local field leaders.',
        highlightStat: '100% Verified Field Mapping',
      },
      {
        id: 'meth-2',
        stepTag: 'PHASE 02',
        title: 'Structured Community Hubs',
        description:
          'Setting up neighborhood evening study centers, braille tool distribution hubs, and geriatric care delivery routes.',
        highlightStat: '24/7 Field Coordination',
      },
      {
        id: 'meth-3',
        stepTag: 'PHASE 03',
        title: 'Continuous Monitoring & Audits',
        description:
          'Tracking daily attendance, student learning outcomes, elder vital signs, and verified waste kilograms removed.',
        highlightStat: 'Transparent Monthly Ledgers',
      },
      {
        id: 'meth-4',
        stepTag: 'PHASE 04',
        title: 'Community Self-Reliance',
        description:
          'Training youth leaders and parents to take active ownership of programs, creating sustainable intergenerational impact.',
        highlightStat: 'Long-term Empowerment',
      },
    ];

    const defaultImpactHighlights = [
      {
        id: 'part-1',
        metricValue: 'Volunteering',
        label: 'Volunteer With Us',
        description:
          'Contribute your time, skills, and energy directly to our grassroots field missions.',
        icon: 'Users',
      },
      {
        id: 'part-2',
        metricValue: 'Education',
        label: 'Sponsor a Child',
        description:
          'Fund foundational learning kits, uniforms, and schooling to keep children in class.',
        icon: 'GraduationCap',
      },
      {
        id: 'part-3',
        metricValue: 'Direct Aid',
        label: 'Support Causes',
        description:
          'Provide continuous resources for Braille kits, elderly meals, and green drives.',
        icon: 'Heart',
      },
      {
        id: 'part-4',
        metricValue: 'CSR Grants',
        label: 'CSR Partnerships',
        description:
          'Collaborate for compliant corporate CSR grants and scalable community projects.',
        icon: 'Building2',
      },
      {
        id: 'part-5',
        metricValue: 'Advocacy',
        label: 'Spread Awareness',
        description:
          'Champion our mission and share inspiring grassroots stories with your network.',
        icon: 'Volume2',
      },
    ];

    let config = await InitiativePageConfig.findOne();
    if (!config) {
      await InitiativePageConfig.create({
        hero: {
          pillTag: 'OUR COMMITMENTS',
          headline: 'Four Commitments. One Vision of a Better Society.',
          subheadline:
            'Explore how ZINMATT Foundation translates its core values into meaningful, ground-level action across education, inclusive care, elderly welfare, and environmental cleanliness.',
          primaryBtnLabel: 'Explore Initiatives',
          secondaryBtnLabel: 'Get Involved',
          bannerImageUrl:
            'https://images.pexels.com/photos/6646918/pexels-photo-6646918.jpeg?auto=compress&cs=tinysrgb&w=1600',
          quickJumpPills: [
            'Education Support',
            'Inclusive Child Support',
            'Elderly Welfare',
            'Clean Environment',
          ],
        },
        educationSupport: {
          sectionTag: 'EDUCATION',
          heading: 'Education Support',
          subheading: 'Foundational schooling, study kits, remedial tuition & girl scholar support',
          cards: defaultCategories[0].cards,
        },
        inclusiveChildSupport: {
          sectionTag: 'INCLUSION',
          heading: 'Inclusive Child Support',
          subheading: 'Braille literacy, assistive readers, smart canes & family counseling',
          cards: defaultCategories[1].cards,
        },
        elderlyWelfare: {
          sectionTag: 'ELDERLY CARE',
          heading: 'Elderly Welfare',
          subheading: 'Ration delivery, medical camps, companionship & winter blankets',
          cards: defaultCategories[2].cards,
        },
        cleanEnvironment: {
          sectionTag: 'ENVIRONMENT',
          heading: 'Clean Environment',
          subheading: 'Civic cleanups, waste segregation, native trees & eco-clubs',
          cards: defaultCategories[3].cards,
        },
        systemicDelivery: {
          pillTag: 'SYSTEMIC DELIVERY',
          heading: 'How We Execute Our Field Programs',
          subheading:
            'Every initiative follows a 4-stage verification framework to ensure maximum social return on every rupee donated.',
          items: defaultMethodology,
        },
        getInvolved: {
          pillTag: 'GET INVOLVED',
          heading: 'Be a Part of the Change.',
          subheading:
            'Every helping hand can make a meaningful difference across our focus programs.',
          primaryBtnLabel: 'Become a Volunteer',
          secondaryBtnLabel: 'Contact Us',
          items: defaultImpactHighlights,
          headline: 'Together, We Can Make a Difference.',
          description:
            'Small actions can create meaningful change. Join ZINMATT Foundation in building a future where education, care, and civic environment are accessible to everyone.',
          bottomCtaBtnLabel: 'Join Our Mission',
        },
        categories: defaultCategories,
        coreInitiatives: {
          pillTag: 'DEEP-DIVE PROGRAM ARCHITECTURE',
          heading: 'Grassroots Causes & Active Missions',
          subheading:
            'Every initiative is led by passionate educators, community volunteers, and on-ground field supervisors.',
          categories: defaultCategories,
          initiatives: defaultInitiativeItems,
        },
        initiatives: defaultInitiativeItems,
        methodology: {
          pillTag: 'SYSTEMIC DELIVERY',
          heading: 'How We Execute Our Field Programs',
          subheading:
            'Every initiative follows a 4-stage verification framework to ensure maximum social return on every rupee donated.',
          items: defaultMethodology,
        },
        impactHighlights: {
          pillTag: 'GET INVOLVED',
          heading: 'Be a Part of the Change.',
          subheading:
            'Every helping hand can make a meaningful difference across our focus programs.',
          items: defaultImpactHighlights,
        },
        bottomCta: {
          headline: 'Together, We Can Make a Difference.',
          description:
            'Small actions can create meaningful change. Join ZINMATT Foundation in building a future where education, care, and civic environment are accessible to everyone.',
          primaryBtnLabel: 'Join Our Mission',
          secondaryBtnLabel: 'Explore Ways to Help',
        },
      });
      console.log('[Database] Seeded default 5-section Initiative Page configuration with 4 categories.');
    } else {
      // Synchronize and backfill 4 categories if missing or empty
      let needsSave = false;

      if (!config.categories || config.categories.length === 0 || !config.categories[0]?.cards || config.categories[0].cards.length === 0) {
        config.categories = defaultCategories;
        if (!config.coreInitiatives) config.coreInitiatives = {};
        config.coreInitiatives.categories = defaultCategories;
        needsSave = true;
      }

      if (!config.hero?.headline) {
        config.hero = {
          pillTag: 'OUR COMMITMENTS',
          headline: 'Four Commitments. One Vision of a Better Society.',
          subheadline:
            'Explore how ZINMATT Foundation translates its core values into meaningful, ground-level action across education, inclusive care, elderly welfare, and environmental cleanliness.',
          primaryBtnLabel: 'Explore Initiatives',
          secondaryBtnLabel: 'Get Involved',
          bannerImageUrl:
            'https://images.pexels.com/photos/6646918/pexels-photo-6646918.jpeg?auto=compress&cs=tinysrgb&w=1600',
        };
        needsSave = true;
      }

      if (!config.coreInitiatives?.initiatives || config.coreInitiatives.initiatives.length === 0) {
        config.coreInitiatives = {
          pillTag: 'DEEP-DIVE PROGRAM ARCHITECTURE',
          heading: 'Grassroots Causes & Active Missions',
          subheading:
            'Every initiative is led by passionate educators, community volunteers, and on-ground field supervisors.',
          categories: defaultCategories,
          initiatives: defaultInitiativeItems,
        };
        needsSave = true;
      } else if (!config.coreInitiatives.categories || config.coreInitiatives.categories.length === 0) {
        config.coreInitiatives.categories = defaultCategories;
        needsSave = true;
      }

      if (!config.methodology?.items || config.methodology.items.length === 0) {
        config.methodology = {
          pillTag: 'SYSTEMIC DELIVERY',
          heading: 'How We Execute Our Field Programs',
          subheading:
            'Every initiative follows a 4-stage verification framework to ensure maximum social return on every rupee donated.',
          items: defaultMethodology,
        };
        needsSave = true;
      }

      if (!config.impactHighlights?.items || config.impactHighlights.items.length === 0) {
        config.impactHighlights = {
          pillTag: 'GET INVOLVED',
          heading: 'Be a Part of the Change.',
          subheading:
            'Every helping hand can make a meaningful difference across our focus programs.',
          items: defaultImpactHighlights,
        };
        needsSave = true;
      }

      if (!config.bottomCta?.headline) {
        config.bottomCta = {
          headline: 'Together, We Can Make a Difference.',
          description:
            'Small actions can create meaningful change. Join ZINMATT Foundation in building a future where education, care, and civic environment are accessible to everyone.',
          primaryBtnLabel: 'Join Our Mission',
          secondaryBtnLabel: 'Explore Ways to Help',
        };
        needsSave = true;
      }

      if (!config.educationSupport?.cards || config.educationSupport.cards.length === 0) {
        config.educationSupport = {
          sectionTag: 'EDUCATION',
          heading: 'Education Support',
          subheading: 'Foundational schooling, study kits, remedial tuition & girl scholar support',
          cards: defaultCategories[0].cards,
        };
        needsSave = true;
      }

      if (!config.inclusiveChildSupport?.cards || config.inclusiveChildSupport.cards.length === 0) {
        config.inclusiveChildSupport = {
          sectionTag: 'INCLUSION',
          heading: 'Inclusive Child Support',
          subheading: 'Braille literacy, assistive readers, smart canes & family counseling',
          cards: defaultCategories[1].cards,
        };
        needsSave = true;
      }

      if (!config.elderlyWelfare?.cards || config.elderlyWelfare.cards.length === 0) {
        config.elderlyWelfare = {
          sectionTag: 'ELDERLY CARE',
          heading: 'Elderly Welfare',
          subheading: 'Ration delivery, medical camps, companionship & winter blankets',
          cards: defaultCategories[2].cards,
        };
        needsSave = true;
      }

      if (!config.cleanEnvironment?.cards || config.cleanEnvironment.cards.length === 0) {
        config.cleanEnvironment = {
          sectionTag: 'ENVIRONMENT',
          heading: 'Clean Environment',
          subheading: 'Civic cleanups, waste segregation, native trees & eco-clubs',
          cards: defaultCategories[3].cards,
        };
        needsSave = true;
      }

      if (!config.systemicDelivery?.items || config.systemicDelivery.items.length === 0) {
        config.systemicDelivery = {
          pillTag: 'SYSTEMIC DELIVERY',
          heading: 'How We Execute Our Field Programs',
          subheading:
            'Every initiative follows a 4-stage verification framework to ensure maximum social return on every rupee donated.',
          items: defaultMethodology,
        };
        needsSave = true;
      }

      if (!config.getInvolved?.items || config.getInvolved.items.length === 0) {
        config.getInvolved = {
          pillTag: 'GET INVOLVED',
          heading: 'Be a Part of the Change.',
          subheading:
            'Every helping hand can make a meaningful difference across our focus programs.',
          primaryBtnLabel: 'Become a Volunteer',
          secondaryBtnLabel: 'Contact Us',
          items: defaultImpactHighlights,
          headline: 'Together, We Can Make a Difference.',
          description:
            'Small actions can create meaningful change. Join ZINMATT Foundation in building a future where education, care, and civic environment are accessible to everyone.',
          bottomCtaBtnLabel: 'Join Our Mission',
        };
        needsSave = true;
      }

      if (needsSave) {
        await config.save();
        console.log('[Database] Backfilled 4 categories and missing sections in Initiative Page configuration.');
      }
    }
  } catch (err) {
    console.error('[Database Seed Error - InitiativePageConfig]', err.message);
  }
};

const seedDefaultGalleryPageConfig = async () => {
  try {
    const count = await GalleryPageConfig.countDocuments();
    if (count === 0) {
      const defaultSnapshots = [
        {
          id: 'snap-1',
          badge: 'FIELD OUTREACH',
          category: 'Education',
          title: 'Learning & Book Distribution Drive',
          description:
            'Equipped over 800 rural primary students with curriculum books, stationery, and learning materials.',
          location: 'Verified Activity Outpost',
          imageUrl: '',
        },
        {
          id: 'snap-2',
          badge: 'FIELD OUTREACH',
          category: 'Elderly Care',
          title: 'Senior Care & Warm Meals Drive',
          description:
            'Weekly companionship routines, medical screenings, and home-delivered nutrition for vulnerable elders.',
          location: 'Verified Activity Outpost',
          imageUrl: '',
        },
        {
          id: 'snap-3',
          badge: 'FIELD OUTREACH',
          category: 'Cleanliness Drives',
          title: 'Green Community Plantation Drive',
          description:
            'Revitalizing public parks and riverbanks across neighborhood outposts through weekly clean-ups.',
          location: 'Verified Activity Outpost',
          imageUrl: '',
        },
      ];

      await GalleryPageConfig.create({
        hero: {
          tag: 'PHOTO GALLERY & COMMUNITY MOMENTS',
          headline: 'Stories & Moments of Change.',
          subheadline:
            'Glimpses of our community engagement across free education, inclusive learning, elderly care, and environmental cleanliness.',
          bannerImageUrl: 'https://ik.imagekit.io/Dilshad/Zinmatt-Foundation/banner3.png',
        },
        categories: [
          'Education',
          'Inclusive Learning',
          'Elderly Care',
          'Cleanliness Drives',
          'Volunteers',
        ],
        snapshotsSection: {
          pillTag: 'COMMUNITY HIGHLIGHTS',
          heading: 'Snapshots From the Field',
          subheading:
            'Key ground-level milestones and heartfelt engagements captured across our active hubs.',
          cards: defaultSnapshots.map((s) => ({ ...s, image: s.imageUrl || '' })),
        },
        snapshotsInitialized: true,
        bottomCta: {
          heading: 'Together, We Can Make a Difference.',
          description:
            'Small actions can create meaningful change. Join ZINMATT Foundation in building a future where education, care, and civic environment are accessible to everyone.',
          buttonLabel: 'Join Our Mission',
          buttonRoute: '/get-involved',
        },
        guidelines: {
          consentVerified: true,
          autoWebpOptimization: true,
          altTextSeoEnabled: true,
        },
        storage: {
          usedGb: 4.2,
          totalGb: 10.0,
        },
      });
      console.log('[Database] Seeded default Gallery Page configuration.');
    }
  } catch (err) {
    console.error('[Database Seed Error - GalleryPageConfig]', err.message);
  }
};
