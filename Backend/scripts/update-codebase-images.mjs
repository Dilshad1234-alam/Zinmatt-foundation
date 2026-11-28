import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { REPLACEMENTS, INDIAN_IMAGES } from './migrate-indian-images.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '../../');

const filesToUpdate = [
  'Backend/config/db.js',
  'Backend/models/AboutPageConfig.js',
  'Backend/models/GetInvolvedConfig.js',
  'Backend/models/HomePageConfig.js',
  'Backend/models/ImpactPageConfig.js',
  'Backend/models/Initiative.js',
  'Backend/models/GalleryItem.js',
  'Backend/models/InitiativePageConfig.js',
  'Backend/models/GalleryPageConfig.js',
  'frontend/src/pages/Home.jsx',
  'frontend/src/pages/AboutUs.jsx',
  'frontend/src/pages/OurInitiatives.jsx',
  'frontend/src/pages/OurImpact.jsx',
  'frontend/src/pages/Gallery.jsx',
  'frontend/src/pages/GetInvolved.jsx',
  'frontend/src/pages/ContactUs.jsx',
  'frontend/src/pages/admin/AdminAboutUsTab.jsx',
  'frontend/src/pages/admin/AdminDashboard.jsx',
  'frontend/src/pages/admin/AdminHomeTab.jsx',
  'frontend/src/pages/admin/AdminImpactTab.jsx',
  'frontend/src/pages/admin/AdminInitiativesTab.jsx',
  'frontend/src/lib/defaultAboutConfig.js',
];

let totalReplacements = 0;

for (const relPath of filesToUpdate) {
  const fullPath = path.join(rootDir, relPath);
  if (!fs.existsSync(fullPath)) continue;

  let content = fs.readFileSync(fullPath, 'utf8');
  let fileReplacements = 0;

  for (const rule of REPLACEMENTS) {
    for (const matchToken of rule.matches) {
      // Matches both full URL quotes and partial occurrences
      const regex = new RegExp(`https://images\\.unsplash\\.com/${matchToken}[^"'\\s\`]*`, 'g');
      const matches = content.match(regex);
      if (matches) {
        content = content.replace(regex, rule.target);
        fileReplacements += matches.length;
      }
    }
  }

  // Also replace any specific avatar or western stock occurrences
  const avatarRules = [
    { token: 'photo-1534528741775', target: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=600&q=80' },
    { token: 'photo-1544005313', target: 'https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg?auto=compress&cs=tinysrgb&w=600' },
    { token: 'photo-1494790108377', target: 'https://images.pexels.com/photos/2379004/pexels-photo-2379004.jpeg?auto=compress&cs=tinysrgb&w=600' },
    { token: 'photo-1577896851231', target: INDIAN_IMAGES.inclusive1 },
  ];

  for (const r of avatarRules) {
    const rRegex = new RegExp(`https://images\\.unsplash\\.com/${r.token}[^"'\\s\`]*`, 'g');
    const rMatches = content.match(rRegex);
    if (rMatches) {
      content = content.replace(rRegex, r.target);
      fileReplacements += rMatches.length;
    }
  }

  if (fileReplacements > 0) {
    fs.writeFileSync(fullPath, content, 'utf8');
    console.log(`Updated ${relPath}: ${fileReplacements} image URLs replaced.`);
    totalReplacements += fileReplacements;
  } else {
    console.log(`Checked ${relPath}: Clean (no old stock URLs).`);
  }
}

console.log(`\nCodebase update complete! Total ${totalReplacements} URLs updated across files.`);
