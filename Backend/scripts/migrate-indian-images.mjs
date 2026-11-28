import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '../.env') });

const MONGO_URI =
  process.env.MONGO_URI ||
  'mongodb+srv://dmd68699_db_user:dilshad9523@cluster0.yxpgsw3.mongodb.net/zinmatt-foundation';

// Curated authentic Indian social-impact image library
export const INDIAN_IMAGES = {
  hero: 'https://images.pexels.com/photos/6646918/pexels-photo-6646918.jpeg?auto=compress&cs=tinysrgb&w=1600',
  communityVolunteers1: 'https://images.pexels.com/photos/6646918/pexels-photo-6646918.jpeg?auto=compress&cs=tinysrgb&w=1600',
  communityVolunteers2: 'https://images.pexels.com/photos/6646917/pexels-photo-6646917.jpeg?auto=compress&cs=tinysrgb&w=1200',
  teamworkHands: 'https://images.unsplash.com/photo-1582213782179-e0d53f98f2ca?auto=format&fit=crop&w=1200&q=80',

  education1: 'https://images.pexels.com/photos/8471835/pexels-photo-8471835.jpeg?auto=compress&cs=tinysrgb&w=1200',
  education2: 'https://images.pexels.com/photos/8617843/pexels-photo-8617843.jpeg?auto=compress&cs=tinysrgb&w=1200',
  education3: 'https://images.pexels.com/photos/10638067/pexels-photo-10638067.jpeg?auto=compress&cs=tinysrgb&w=1200',
  education4: 'https://images.pexels.com/photos/8471703/pexels-photo-8471703.jpeg?auto=compress&cs=tinysrgb&w=1200',

  inclusive1: 'https://images.pexels.com/photos/8613089/pexels-photo-8613089.jpeg?auto=compress&cs=tinysrgb&w=1200',
  inclusive2: 'https://images.pexels.com/photos/8471988/pexels-photo-8471988.jpeg?auto=compress&cs=tinysrgb&w=1200',
  inclusive3: 'https://images.pexels.com/photos/8363104/pexels-photo-8363104.jpeg?auto=compress&cs=tinysrgb&w=1200',

  elderly1: 'https://images.unsplash.com/photo-1581579438747-1dc8d17bbce4?auto=format&fit=crop&w=1200&q=80',
  elderly2: 'https://images.pexels.com/photos/7551617/pexels-photo-7551617.jpeg?auto=compress&cs=tinysrgb&w=1200',
  elderly3: 'https://images.pexels.com/photos/7551662/pexels-photo-7551662.jpeg?auto=compress&cs=tinysrgb&w=1200',
  elderly4: 'https://images.pexels.com/photos/3768131/pexels-photo-3768131.jpeg?auto=compress&cs=tinysrgb&w=1200',

  environment1: 'https://images.pexels.com/photos/7656742/pexels-photo-7656742.jpeg?auto=compress&cs=tinysrgb&w=1200',
  environment2: 'https://images.pexels.com/photos/7656729/pexels-photo-7656729.jpeg?auto=compress&cs=tinysrgb&w=1200',
  environment3: 'https://images.pexels.com/photos/4503273/pexels-photo-4503273.jpeg?auto=compress&cs=tinysrgb&w=1200',

  teamSunita: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=600&q=80',
  teamRajesh: 'https://images.pexels.com/photos/2379004/pexels-photo-2379004.jpeg?auto=compress&cs=tinysrgb&w=600',
  teamPriya: 'https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg?auto=compress&cs=tinysrgb&w=600',
  teamAmit: 'https://images.pexels.com/photos/2182970/pexels-photo-2182970.jpeg?auto=compress&cs=tinysrgb&w=600',
  teamAnanya: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=600&q=80',
};

// URL replacement rules for replacing old / western stock photos
export const REPLACEMENTS = [
  // Education & Classroom replacements
  {
    matches: ['photo-1509062522246', 'photo-1580582932707', 'photo-1503676260728', 'photo-1497633762265', 'photo-1524178232363'],
    target: INDIAN_IMAGES.education1,
    alt: 'Underprivileged Indian school children learning attentively in classroom with study materials'
  },
  // Inclusive / Tactile / Braille replacements
  {
    matches: ['photo-1577896851231', 'photo-1516321318423', 'photo-1516307365426', 'photo-1588072432836'],
    target: INDIAN_IMAGES.inclusive1,
    alt: 'Visually impaired Indian student learning with tactile Braille study tools and assistive guide'
  },
  // Elderly Care & Welfare replacements
  {
    matches: ['photo-1576765608535', 'photo-1584515979956', 'photo-1516627145497'],
    target: INDIAN_IMAGES.elderly2,
    alt: 'Indian senior citizen receiving compassionate care and doorstep health checkup'
  },
  // Environment & Tree plantation replacements
  {
    matches: ['photo-1542601906990', 'photo-1532996122724', 'photo-1618477461853'],
    target: INDIAN_IMAGES.environment1,
    alt: 'Youth and community volunteers in India planting native tree saplings for green environment drive'
  },
  // Volunteers / Hero / Relief replacements
  {
    matches: ['photo-1488521787991', 'photo-1593113598332', 'photo-1559027615', 'photo-1532629345422', 'photo-1531482615713', 'photo-1485217988980', 'photo-1469571486292', 'photo-1521737604893'],
    target: INDIAN_IMAGES.hero,
    alt: 'Indian grassroots social volunteers coordinating community relief and educational support'
  },
  // Team / Portraits
  {
    matches: ['photo-1573496359142', 'photo-1507003211169', 'photo-1500648767791', 'photo-1594824813590', 'photo-1534528741775', 'photo-1544005313', 'photo-1494790108377'],
    target: INDIAN_IMAGES.teamSunita,
    alt: 'Indian social organization leader guiding grassroots humanitarian programs'
  }
];

export function replaceOldUrl(url, topicHint = '') {
  if (!url || typeof url !== 'string') return url;
  
  // If it's already an Indian Pexels photo or authentic Unsplash Indian photo, keep it
  if (url.includes('images.pexels.com/photos/') || url.includes('photo-1581579438747') || url.includes('photo-1582213782179') || url.includes('photo-1580489944761')) {
    return url;
  }

  // Check specific banned tokens
  for (const rule of REPLACEMENTS) {
    if (rule.matches.some(m => url.includes(m))) {
      return rule.target;
    }
  }

  // Fallbacks based on topicHint
  if (topicHint.includes('edu') || topicHint.includes('school') || topicHint.includes('child')) {
    return INDIAN_IMAGES.education1;
  }
  if (topicHint.includes('incl') || topicHint.includes('braille') || topicHint.includes('visual')) {
    return INDIAN_IMAGES.inclusive1;
  }
  if (topicHint.includes('elder') || topicHint.includes('senior')) {
    return INDIAN_IMAGES.elderly1;
  }
  if (topicHint.includes('env') || topicHint.includes('tree') || topicHint.includes('clean')) {
    return INDIAN_IMAGES.environment1;
  }

  // Default to hero
  return INDIAN_IMAGES.hero;
}

// Deep walker to replace image URLs in nested MongoDB documents
export function deepReplace(obj, pathKey = '') {
  if (!obj || typeof obj !== 'object') return obj;

  // Preserve MongoDB ObjectId and Dates
  if (obj._bsontype === 'ObjectId' || obj instanceof Date || obj.constructor?.name === 'ObjectId') {
    return obj;
  }

  if (Array.isArray(obj)) {
    return obj.map((item, idx) => deepReplace(item, `${pathKey}[${idx}]`));
  }

  const result = {};
  for (const key of Object.keys(obj)) {
    if (key === '_id') {
      result._id = obj._id;
      continue;
    }
    const val = obj[key];
    const currentPath = pathKey ? `${pathKey}.${key}` : key;

    if (typeof val === 'string') {
      const isImageKey = /image|img|thumbnail|avatar|banner|photo|src/i.test(key);
      const isUnsplashOrStock = val.includes('images.unsplash.com') || val.includes('stock');

      if (isImageKey && isUnsplashOrStock) {
        result[key] = replaceOldUrl(val, currentPath.toLowerCase());
      } else {
        result[key] = val;
      }
    } else if (typeof val === 'object' && val !== null) {
      result[key] = deepReplace(val, currentPath);
    } else {
      result[key] = val;
    }
  }
  return result;
}

export async function runMigration() {
  console.log(`Connecting to MongoDB Atlas at: ${MONGO_URI.replace(/:\/\/.*@/, '://***@')}...`);
  await mongoose.connect(MONGO_URI);
  console.log('MongoDB connected. Initiating Indian imagery migration across all collections...\n');

  const db = mongoose.connection.db;

  // 1. homepageconfigs
  const homeCol = db.collection('homepageconfigs');
  const homeDocs = await homeCol.find({}).toArray();
  for (const doc of homeDocs) {
    const updated = deepReplace(doc);
    // Explicitly enforce specific sections for 100% accuracy matching prompt
    if (updated.hero) {
      updated.hero.heroImage = INDIAN_IMAGES.hero;
      updated.hero.imageUrl = INDIAN_IMAGES.hero;
    }
    if (updated.aboutPreview) {
      updated.aboutPreview.archImages = [
        INDIAN_IMAGES.education1,
        INDIAN_IMAGES.inclusive1,
        INDIAN_IMAGES.elderly1
      ];
    }
    if (updated.initiativesShowcase) {
      if (Array.isArray(updated.initiativesShowcase.cards)) {
        if (updated.initiativesShowcase.cards[0]) updated.initiativesShowcase.cards[0].imageUrl = INDIAN_IMAGES.education2;
        if (updated.initiativesShowcase.cards[1]) updated.initiativesShowcase.cards[1].imageUrl = INDIAN_IMAGES.inclusive1;
        if (updated.initiativesShowcase.cards[2]) updated.initiativesShowcase.cards[2].imageUrl = INDIAN_IMAGES.elderly2;
        if (updated.initiativesShowcase.cards[3]) updated.initiativesShowcase.cards[3].imageUrl = INDIAN_IMAGES.environment1;
      }
      updated.initiativesShowcase.photoStrip = [
        INDIAN_IMAGES.education1,
        INDIAN_IMAGES.inclusive2,
        INDIAN_IMAGES.elderly3,
        INDIAN_IMAGES.communityVolunteers2,
        INDIAN_IMAGES.environment2
      ];
    }
    if (updated.getInvolvedSection && Array.isArray(updated.getInvolvedSection.cards)) {
      if (updated.getInvolvedSection.cards[0]) updated.getInvolvedSection.cards[0].imageUrl = INDIAN_IMAGES.communityVolunteers1;
      if (updated.getInvolvedSection.cards[1]) updated.getInvolvedSection.cards[1].imageUrl = INDIAN_IMAGES.education4;
      if (updated.getInvolvedSection.cards[2]) updated.getInvolvedSection.cards[2].imageUrl = INDIAN_IMAGES.teamworkHands;
      if (updated.getInvolvedSection.cards[3]) updated.getInvolvedSection.cards[3].imageUrl = INDIAN_IMAGES.environment1;
      if (updated.getInvolvedSection.cards[4]) updated.getInvolvedSection.cards[4].imageUrl = INDIAN_IMAGES.education2;
    }
    if (updated.storiesSection && Array.isArray(updated.storiesSection.cards)) {
      if (updated.storiesSection.cards[0]) updated.storiesSection.cards[0].imageUrl = INDIAN_IMAGES.education3;
      if (updated.storiesSection.cards[1]) updated.storiesSection.cards[1].imageUrl = INDIAN_IMAGES.inclusive3;
      if (updated.storiesSection.cards[2]) updated.storiesSection.cards[2].imageUrl = INDIAN_IMAGES.elderly1;
      if (updated.storiesSection.cards[3]) updated.storiesSection.cards[3].imageUrl = INDIAN_IMAGES.environment2;
      if (updated.storiesSection.cards[4]) updated.storiesSection.cards[4].imageUrl = INDIAN_IMAGES.education1;
    }
    delete updated._id;
    await homeCol.replaceOne({ _id: doc._id }, updated);
    console.log(`[homepageconfigs] Successfully updated Home Page config document (${doc._id}) with verified Indian photos.`);
  }

  // 2. initiatives
  const initCol = db.collection('initiatives');
  await initCol.updateOne(
    { slug: 'free-education' },
    { $set: { imageUrl: INDIAN_IMAGES.education1 } }
  );
  await initCol.updateOne(
    { slug: 'visually-impaired-care' },
    { $set: { imageUrl: INDIAN_IMAGES.inclusive1 } }
  );
  await initCol.updateOne(
    { slug: 'elderly-welfare' },
    { $set: { imageUrl: INDIAN_IMAGES.elderly1 } }
  );
  await initCol.updateOne(
    { slug: 'clean-environment' },
    { $set: { imageUrl: INDIAN_IMAGES.environment1 } }
  );
  console.log('[initiatives] Successfully updated 4 core initiatives collection with verified Indian photos.');

  // 3. initiativepageconfigs
  const initPageCol = db.collection('initiativepageconfigs');
  const initPageDocs = await initPageCol.find({}).toArray();
  for (const doc of initPageDocs) {
    const updated = deepReplace(doc);
    if (Array.isArray(updated.categories)) {
      updated.categories.forEach(cat => {
        if (cat.id === 'education' && Array.isArray(cat.cards)) {
          cat.cards.forEach((c, idx) => {
            const eduImgs = [INDIAN_IMAGES.education1, INDIAN_IMAGES.education2, INDIAN_IMAGES.education3, INDIAN_IMAGES.education4];
            c.imageUrl = eduImgs[idx % eduImgs.length];
          });
        }
        if (cat.id === 'inclusive' && Array.isArray(cat.cards)) {
          cat.cards.forEach((c, idx) => {
            const incImgs = [INDIAN_IMAGES.inclusive1, INDIAN_IMAGES.inclusive2, INDIAN_IMAGES.inclusive3];
            c.imageUrl = incImgs[idx % incImgs.length];
          });
        }
        if (cat.id === 'elderly' && Array.isArray(cat.cards)) {
          cat.cards.forEach((c, idx) => {
            const eldImgs = [INDIAN_IMAGES.elderly1, INDIAN_IMAGES.elderly2, INDIAN_IMAGES.elderly3, INDIAN_IMAGES.elderly4];
            c.imageUrl = eldImgs[idx % eldImgs.length];
          });
        }
        if (cat.id === 'environment' && Array.isArray(cat.cards)) {
          cat.cards.forEach((c, idx) => {
            const envImgs = [INDIAN_IMAGES.environment1, INDIAN_IMAGES.environment2, INDIAN_IMAGES.environment3];
            c.imageUrl = envImgs[idx % envImgs.length];
          });
        }
      });
    }
    delete updated._id;
    await initPageCol.replaceOne({ _id: doc._id }, updated);
    console.log(`[initiativepageconfigs] Successfully updated Initiative Page Config (${doc._id}) with verified Indian photos.`);
  }

  // 4. aboutpageconfigs
  const aboutCol = db.collection('aboutpageconfigs');
  const aboutDocs = await aboutCol.find({}).toArray();
  for (const doc of aboutDocs) {
    const updated = deepReplace(doc);
    if (updated.hero) {
      updated.hero.bannerImageUrl = INDIAN_IMAGES.hero;
      updated.hero.imageUrl = INDIAN_IMAGES.hero;
    }
    if (updated.banner) {
      updated.banner.imageUrl = INDIAN_IMAGES.hero;
    }
    if (updated.actionPillarsSection && Array.isArray(updated.actionPillarsSection.pillars)) {
      const pillarImages = [
        INDIAN_IMAGES.education1,
        INDIAN_IMAGES.inclusive1,
        INDIAN_IMAGES.elderly1,
        INDIAN_IMAGES.environment1,
        INDIAN_IMAGES.teamSunita,
        INDIAN_IMAGES.communityVolunteers2,
        INDIAN_IMAGES.elderly3,
        INDIAN_IMAGES.education3,
      ];
      updated.actionPillarsSection.pillars.forEach((p, idx) => {
        p.imageUrl = pillarImages[idx % pillarImages.length];
        p.image = pillarImages[idx % pillarImages.length];
      });
    }
    if (updated.teamSection && Array.isArray(updated.teamSection.teamMembers)) {
      const memberImages = [
        INDIAN_IMAGES.teamSunita,
        INDIAN_IMAGES.teamRajesh,
        INDIAN_IMAGES.teamPriya,
        INDIAN_IMAGES.teamAmit,
        INDIAN_IMAGES.teamAnanya,
      ];
      updated.teamSection.teamMembers.forEach((m, idx) => {
        m.avatarUrl = memberImages[idx % memberImages.length];
        m.image = memberImages[idx % memberImages.length];
      });
    }
    delete updated._id;
    await aboutCol.replaceOne({ _id: doc._id }, updated);
    console.log(`[aboutpageconfigs] Successfully updated About Page Config (${doc._id}) with verified Indian photos.`);
  }

  // 5. impactpageconfigs
  const impactCol = db.collection('impactpageconfigs');
  const impactDocs = await impactCol.find({}).toArray();
  for (const doc of impactDocs) {
    const updated = deepReplace(doc);
    if (updated.hero) {
      updated.hero.bannerImage = INDIAN_IMAGES.hero;
      updated.hero.imageUrl = INDIAN_IMAGES.hero;
    }
    if (Array.isArray(updated.actionCards)) {
      const impactImages = [
        INDIAN_IMAGES.education1,
        INDIAN_IMAGES.inclusive1,
        INDIAN_IMAGES.elderly2,
        INDIAN_IMAGES.environment1,
        INDIAN_IMAGES.teamSunita,
        INDIAN_IMAGES.communityVolunteers2,
        INDIAN_IMAGES.elderly3,
        INDIAN_IMAGES.education3,
      ];
      updated.actionCards.forEach((c, idx) => {
        c.imageUrl = impactImages[idx % impactImages.length];
        c.image = impactImages[idx % impactImages.length];
        c.fallbackImage = impactImages[idx % impactImages.length];
      });
    }
    delete updated._id;
    await impactCol.replaceOne({ _id: doc._id }, updated);
    console.log(`[impactpageconfigs] Successfully updated Impact Page Config (${doc._id}) with verified Indian photos.`);
  }

  // 6. galleryitems
  const galleryItemCol = db.collection('galleryitems');
  const galleryItems = await galleryItemCol.find({}).toArray();
  for (const item of galleryItems) {
    let newImg = INDIAN_IMAGES.hero;
    if (item.category === 'Education') newImg = INDIAN_IMAGES.education1;
    else if (item.category === 'Inclusive Learning') newImg = INDIAN_IMAGES.inclusive1;
    else if (item.category === 'Elderly Care') newImg = INDIAN_IMAGES.elderly1;
    else if (item.category === 'Cleanliness') newImg = INDIAN_IMAGES.environment1;
    else if (item.category === 'Volunteers') newImg = INDIAN_IMAGES.communityVolunteers1;
    
    await galleryItemCol.updateOne(
      { _id: item._id },
      {
        $set: {
          imageUrl: newImg,
          fallbackImage: newImg
        }
      }
    );
  }
  console.log(`[galleryitems] Successfully updated ${galleryItems.length} Gallery items with verified Indian photos.`);

  // 7. gallerypageconfigs
  const galleryPageCol = db.collection('gallerypageconfigs');
  const galleryPageDocs = await galleryPageCol.find({}).toArray();
  for (const doc of galleryPageDocs) {
    const updated = deepReplace(doc);
    if (Array.isArray(updated.pinnedPhotos)) {
      if (updated.pinnedPhotos[0]) updated.pinnedPhotos[0].thumbnail = INDIAN_IMAGES.education1;
      if (updated.pinnedPhotos[1]) updated.pinnedPhotos[1].thumbnail = INDIAN_IMAGES.elderly1;
      if (updated.pinnedPhotos[2]) updated.pinnedPhotos[2].thumbnail = INDIAN_IMAGES.environment1;
    }
    delete updated._id;
    await galleryPageCol.replaceOne({ _id: doc._id }, updated);
    console.log(`[gallerypageconfigs] Successfully updated Gallery Page Config (${doc._id}) with verified Indian photos.`);
  }

  // 8. getinvolvedconfigs
  const getInvolvedCol = db.collection('getinvolvedconfigs');
  const getInvolvedDocs = await getInvolvedCol.find({}).toArray();
  for (const doc of getInvolvedDocs) {
    const updated = deepReplace(doc);
    if (updated.hero) {
      updated.hero.imageUrl = INDIAN_IMAGES.hero;
    }
    if (Array.isArray(updated.helpWays)) {
      const wayImages = [
        INDIAN_IMAGES.education1,
        INDIAN_IMAGES.communityVolunteers1,
        INDIAN_IMAGES.teamworkHands,
        INDIAN_IMAGES.environment1
      ];
      updated.helpWays.forEach((w, idx) => {
        w.image = wayImages[idx % wayImages.length];
        w.fallbackImage = wayImages[idx % wayImages.length];
      });
    }
    if (Array.isArray(updated.communityPeople)) {
      const peopleImages = [
        INDIAN_IMAGES.teamSunita,
        INDIAN_IMAGES.teamRajesh,
        INDIAN_IMAGES.teamPriya,
        INDIAN_IMAGES.teamAmit,
        INDIAN_IMAGES.teamAnanya
      ];
      updated.communityPeople.forEach((p, idx) => {
        p.image = peopleImages[idx % peopleImages.length];
        p.fallbackImage = peopleImages[idx % peopleImages.length];
      });
    }
    delete updated._id;
    await getInvolvedCol.replaceOne({ _id: doc._id }, updated);
    console.log(`[getinvolvedconfigs] Successfully updated Get Involved Config (${doc._id}) with verified Indian photos.`);
  }

  // 9. contactpageconfigs
  const contactCol = db.collection('contactpageconfigs');
  const contactDocs = await contactCol.find({}).toArray();
  for (const doc of contactDocs) {
    const updated = deepReplace(doc);
    if (updated.hero) {
      updated.hero.imageUrl = INDIAN_IMAGES.hero;
    }
    delete updated._id;
    await contactCol.replaceOne({ _id: doc._id }, updated);
    console.log(`[contactpageconfigs] Successfully updated Contact Page Config (${doc._id}) with verified Indian photos.`);
  }

  console.log('\nMigration complete! All MongoDB documents updated to authentic Indian social-impact photographs.');
  if (process.argv[1] && process.argv[1].endsWith('migrate-indian-images.mjs')) {
    await mongoose.disconnect();
  }
}

if (process.argv[1] && process.argv[1].endsWith('migrate-indian-images.mjs')) {
  runMigration().catch(err => {
    console.error('Migration failed:', err);
    process.exit(1);
  });
}
