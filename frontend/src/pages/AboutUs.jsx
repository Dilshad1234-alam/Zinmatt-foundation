import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Lenis from 'lenis';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../lib/api';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import Container from '../components/ui/Container';
import BannerImage from '../components/ui/BannerImage';
import {
  Heart,
  Eye,
  HeartHandshake,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Award,
  Target,
  CheckCircle2,
  Download,
  FileText,
  TrendingUp,
  BookOpen,
  MapPin,
  Compass,
  Layers,
  Sprout,
  Plus,
  Users,
  Calendar,
} from 'lucide-react';

const SMOOTH_EASE = [0.22, 1, 0.36, 1];

const EMPTY_ABOUT_CONFIG = {
  hero: {},
  banner: {},
  philosophy: { cards: [] },
  vision: {},
  mission: {},
  milestonesSection: { milestones: [] },
  actionPillarsSection: { pillars: [] },
  pillars: [],
  governance: { complianceCards: [] },
  teamSection: { teamMembers: [] },
  teamMembers: [],
  bottomCta: {},
  visibility: [],
};

const ICON_MAP = {
  heart: Heart,
  eye: Eye,
  hearthandshake: HeartHandshake,
  sparkles: Sparkles,
  shieldcheck: ShieldCheck,
  award: Award,
  target: Target,
  trendingup: TrendingUp,
  bookopen: BookOpen,
  mappin: MapPin,
  compass: Compass,
  layers: Layers,
  sprout: Sprout,
  users: Users,
  filetext: FileText,
  calendar: Calendar,
};

function resolveIcon(name, fallback = Sparkles) {
  if (!name) return fallback;
  const key = String(name).toLowerCase().replace(/[^a-z0-9]/g, '');
  return ICON_MAP[key] || fallback;
}

function isCleanPhotoUrl(url) {
  if (typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (!trimmed) return false;
  return !trimmed.includes('unsplash.com') && !trimmed.includes('pexels.com');
}

function splitHeadlineAccent(headline = '') {
  const clean = String(headline || '').trim();
  if (!clean) return { primary: '', accent: '' };
  const periodIdx = clean.indexOf('.');
  if (periodIdx > 0 && periodIdx < clean.length - 1) {
    return {
      primary: clean.slice(0, periodIdx + 1).trim(),
      accent: clean.slice(periodIdx + 1).trim(),
    };
  }
  const words = clean.split(/\s+/);
  if (words.length <= 2) return { primary: clean, accent: '' };
  const splitAt = Math.ceil(words.length / 2);
  return {
    primary: words.slice(0, splitAt).join(' '),
    accent: words.slice(splitAt).join(' '),
  };
}

function getInitials(name = '') {
  return String(name || 'Z')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('');
}

function mergeArrayPreferRealImages(primaryList = [], secondaryList = [], urlField = 'imageUrl') {
  const primary = Array.isArray(primaryList) ? primaryList : [];
  const secondary = Array.isArray(secondaryList) ? secondaryList : [];
  if (!primary.length && !secondary.length) return [];
  if (!primary.length) return secondary;
  if (!secondary.length) return primary;

  const primaryHasStock = primary.some((item) => !isCleanPhotoUrl(item?.[urlField]));
  const secondaryAllClean = secondary.every((item) => isCleanPhotoUrl(item?.[urlField]));

  if (primaryHasStock && secondaryAllClean && secondary.length >= primary.length) {
    return secondary;
  }

  return primary.map((item, idx) => {
    if (isCleanPhotoUrl(item?.[urlField])) return item;
    const match =
      secondary.find(
        (s) =>
          (item?.id && s?.id === item.id) ||
          (item?.title && s?.title === item.title) ||
          (item?.name && s?.name === item.name)
      ) || secondary[idx];
    if (match && isCleanPhotoUrl(match?.[urlField])) {
      return { ...item, [urlField]: match[urlField] };
    }
    return item;
  });
}

function TeamPortraitCard({ member, idx }) {
  const [imgFailed, setImgFailed] = useState(false);
  const avatarSrc = isCleanPhotoUrl(member?.avatarUrl) ? member.avatarUrl : '';
  const showImage = Boolean(avatarSrc) && !imgFailed;

  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.5, delay: idx * 0.06, ease: SMOOTH_EASE }}
      className="group relative h-[320px] sm:h-[360px] rounded-2xl overflow-hidden bg-[#242424] shadow-md hover:shadow-xl transition-shadow duration-300"
    >
      {showImage ? (
        <img
          src={avatarSrc}
          alt={member?.name || 'Leadership member'}
          loading="lazy"
          decoding="async"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
        />
      ) : (
        <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#2C2521] to-[#1A1614] p-5 text-center">
          <div className="w-16 h-16 rounded-full bg-[#FFEAD0] text-[#FB7336] font-['Arial',_Helvetica,_sans-serif] font-bold text-xl flex items-center justify-center shadow-inner mb-2">
            {getInitials(member?.name)}
          </div>
          {member?.badge && (
            <span className="px-2.5 py-0.5 rounded-full bg-white/10 text-[#FCC241] text-[10px] font-semibold uppercase tracking-wider">
              {member.badge}
            </span>
          )}
        </div>
      )}

      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/90 via-black/35 to-transparent"
        aria-hidden="true"
      />

      <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6 text-left">
        {member?.department && (
          <span className="inline-block mb-1.5 px-2 py-0.5 rounded-full bg-[#FB7336]/90 text-white text-[10px] font-bold uppercase tracking-wider">
            {member.department}
          </span>
        )}
        <h3 className="font-['Arial',_Helvetica,_sans-serif] text-xl font-bold text-white leading-snug">
          {member?.name}
        </h3>
        {member?.role && (
          <p className="text-sm text-gray-300 font-medium mt-0.5 line-clamp-1">{member.role}</p>
        )}
      </div>
    </motion.article>
  );
}

function EditorialPhotoFrame({ src, alt, className = '', aspectClass = 'aspect-[4/3]' }) {
  if (!src) {
    return (
      <div
        className={`w-full ${aspectClass} rounded-3xl bg-[#FFEAD0]/50 border border-[#FB7336]/15 flex items-center justify-center ${className}`}
      >
        <Sparkles className="w-8 h-8 text-[#FB7336]/40" />
      </div>
    );
  }

  return (
    <div
      className={`w-full ${aspectClass} rounded-3xl overflow-hidden shadow-lg bg-[#FAF8F4] ${className}`}
    >
      <img
        src={src}
        alt={alt || 'ZINMATT Foundation field work'}
        loading="lazy"
        decoding="async"
        className="w-full h-full object-cover transition-transform duration-700 hover:scale-[1.02]"
      />
    </div>
  );
}

export default function AboutUs() {
  const [aboutConfig, setAboutConfig] = useState(EMPTY_ABOUT_CONFIG);
  const [fieldPhotos, setFieldPhotos] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activePillarIdx, setActivePillarIdx] = useState(0);
  const [activePolicyIdx, setActivePolicyIdx] = useState(0);

  // Smooth scrolling via Lenis (matching Home.jsx)
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 0.95,
      touchMultiplier: 1.5,
    });

    let rafId;
    function raf(time) {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    }
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, []);

  // Fetch MongoDB aboutConfig (+ optional ZINMATT ImageKit field photos from home-config)
  useEffect(() => {
    let isMounted = true;
    const loadPageData = async () => {
      try {
        const [aboutRes, homeRes] = await Promise.allSettled([
          api.get('/api/about-config'),
          api.get('/api/home-config'),
        ]);

        if (!isMounted) return;

        const aboutPayload =
          aboutRes.status === 'fulfilled'
            ? aboutRes.value?.config || aboutRes.value || {}
            : {};

        setAboutConfig({
          ...EMPTY_ABOUT_CONFIG,
          ...aboutPayload,
          hero: { ...EMPTY_ABOUT_CONFIG.hero, ...(aboutPayload.hero || {}) },
          philosophy: {
            ...EMPTY_ABOUT_CONFIG.philosophy,
            ...(aboutPayload.philosophy || {}),
          },
          milestonesSection: {
            ...EMPTY_ABOUT_CONFIG.milestonesSection,
            ...(aboutPayload.milestonesSection || {}),
          },
          actionPillarsSection: {
            ...EMPTY_ABOUT_CONFIG.actionPillarsSection,
            ...(aboutPayload.actionPillarsSection || {}),
          },
          governance: {
            ...EMPTY_ABOUT_CONFIG.governance,
            ...(aboutPayload.governance || {}),
          },
          teamSection: {
            ...EMPTY_ABOUT_CONFIG.teamSection,
            ...(aboutPayload.teamSection || {}),
          },
          bottomCta: {
            ...EMPTY_ABOUT_CONFIG.bottomCta,
            ...(aboutPayload.bottomCta || {}),
          },
        });

        // Build clean ZINMATT ImageKit editorial photo list exclusively from MongoDB records
        const homePayload =
          homeRes.status === 'fulfilled'
            ? homeRes.value?.config || homeRes.value || {}
            : {};

        const collectedPhotos = [
          ...(Array.isArray(aboutPayload.pillars)
            ? aboutPayload.pillars.map((p) => p?.imageUrl)
            : []),
          ...(Array.isArray(aboutPayload.actionPillarsSection?.pillars)
            ? aboutPayload.actionPillarsSection.pillars.map((p) => p?.imageUrl)
            : []),
          ...(Array.isArray(homePayload.aboutPreview?.archImages)
            ? homePayload.aboutPreview.archImages
            : []),
          ...(Array.isArray(homePayload.initiativesShowcase?.photoStrip)
            ? homePayload.initiativesShowcase.photoStrip
            : []),
          aboutPayload.hero?.bannerImageUrl ||
            aboutPayload.hero?.imageUrl ||
            aboutPayload.banner?.imageUrl,
        ].filter(isCleanPhotoUrl);

        setFieldPhotos([...new Set(collectedPhotos)]);
      } catch (err) {
        console.error('[AboutUs] Failed to load page config:', err);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };

    loadPageData();
    return () => {
      isMounted = false;
    };
  }, []);

  const isSectionVisible = (id) => {
    if (!Array.isArray(aboutConfig.visibility) || aboutConfig.visibility.length === 0) {
      return true;
    }
    const found = aboutConfig.visibility.find((v) => v?.id === id);
    return found ? found.enabled !== false : true;
  };

  // Hero & Founding Story accessors
  const hero = aboutConfig.hero || {};
  const banner = aboutConfig.banner || {};
  const heroAccentLabel = hero.accentLabel || banner.accentLabel || '';
  const heroHeadline = hero.headline || banner.headline || '';
  const heroSubheadline = hero.subheadline || banner.story || '';
  const heroStory = hero.story || '';
  const heroBannerUrl =
    hero.bannerImageUrl || hero.imageUrl || banner.imageUrl || '';
  const { primary: headlinePrimary, accent: headlineAccent } =
    splitHeadlineAccent(heroHeadline);

  // Mission & Vision accessors
  const philosophy = aboutConfig.philosophy || {};
  const philosophyCards = Array.isArray(philosophy.cards) ? philosophy.cards : [];
  const missionCard = philosophyCards.find((c) =>
    String(c?.title || '').toLowerCase().includes('mission')
  );
  const visionCard = philosophyCards.find((c) =>
    String(c?.title || '').toLowerCase().includes('vision')
  );
  const extraPhilosophyCards = philosophyCards.filter(
    (c) => c !== missionCard && c !== visionCard
  );

  const missionText =
    missionCard?.description || aboutConfig.mission?.description || '';
  const visionText =
    visionCard?.description || aboutConfig.vision?.description || '';

  // Pillars & Milestones accessors (preserving ImageKit URLs)
  const actionPillarsSection = aboutConfig.actionPillarsSection || {};
  const pillars = mergeArrayPreferRealImages(
    actionPillarsSection.pillars,
    aboutConfig.pillars,
    'imageUrl'
  );
  const milestonesSection = aboutConfig.milestonesSection || {};
  const milestones = Array.isArray(milestonesSection.milestones)
    ? milestonesSection.milestones
    : [];

  // Team accessors (preserving ImageKit URLs)
  const teamSection = aboutConfig.teamSection || {};
  const teamMembers = mergeArrayPreferRealImages(
    teamSection.teamMembers,
    aboutConfig.teamMembers,
    'avatarUrl'
  );

  // Governance & Compliance
  const governance = aboutConfig.governance || {};
  const complianceCards = Array.isArray(governance.complianceCards)
    ? governance.complianceCards
    : [];

  // Bottom CTA
  const bottomCta = aboutConfig.bottomCta || {};

  // Dynamic photo slots from MongoDB ZINMATT photography pool
  const storyPhoto =
    fieldPhotos[3] || fieldPhotos[0] || heroBannerUrl || '';
  const missionPhoto =
    (isCleanPhotoUrl(missionCard?.imageUrl) && missionCard.imageUrl) ||
    fieldPhotos[0] ||
    storyPhoto;
  const visionPhoto =
    (isCleanPhotoUrl(visionCard?.imageUrl) && visionCard.imageUrl) ||
    fieldPhotos[1] ||
    fieldPhotos[0] ||
    storyPhoto;
  const activePillar = pillars[activePillarIdx] || pillars[0];
  const activePillarPhoto =
    (isCleanPhotoUrl(activePillar?.imageUrl) && activePillar.imageUrl) ||
    fieldPhotos[2] ||
    missionPhoto;
  const governancePhoto =
    fieldPhotos[4] || fieldPhotos[2] || fieldPhotos[1] || storyPhoto;

  const allocationItems = [
    {
      label: 'Direct Program Aid',
      percent: Number(governance.directAidPercent ?? 0),
      color: 'bg-[#FB7336]',
    },
    {
      label: 'Field Operations',
      percent: Number(governance.fieldOpsPercent ?? 0),
      color: 'bg-[#FCC241]',
    },
    {
      label: 'Core Administration',
      percent: Number(governance.adminPercent ?? 0),
      color: 'bg-[#242424]',
    },
  ].filter((item) => item.percent > 0);

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#242424] font-['Inter',_sans-serif] overflow-x-clip">
      <Navbar />

      <main className="flex-1">
        {/* ================================================================
            1. FULL-BLEED EDITORIAL HERO BANNER
           ================================================================ */}
        <section className="relative w-full min-h-[65vh] flex items-center overflow-hidden bg-[#1A1614]">
          {heroBannerUrl && (
            <div className="absolute inset-0 w-full h-full pointer-events-none">
              <BannerImage
                src={heroBannerUrl}
                alt={heroHeadline || 'About ZINMATT Foundation'}
                skeletonClassName="bg-[#1A1614]"
                className="w-full h-full object-cover object-[center_22%] select-none"
              />
            </div>
          )}

          {/* Smooth left-to-right dark editorial scrim */}
          <div
            className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#1A1614]/92 via-[#1A1614]/65 to-[#1A1614]/15"
            aria-hidden="true"
          />

          <Container className="relative z-10 py-20 sm:py-24 md:py-28">
            {isLoading ? (
              <div className="max-w-2xl space-y-4 animate-pulse">
                <div className="h-7 w-48 rounded-full bg-white/15" />
                <div className="h-12 w-full rounded-xl bg-white/15" />
                <div className="h-12 w-3/4 rounded-xl bg-white/15" />
              </div>
            ) : (
              <motion.div
                initial="hidden"
                animate="visible"
                variants={{
                  hidden: {},
                  visible: { transition: { staggerChildren: 0.1 } },
                }}
                className="max-w-3xl text-left space-y-5"
              >
                {heroAccentLabel && (
                  <motion.div
                    variants={{
                      hidden: { opacity: 0, y: 18 },
                      visible: {
                        opacity: 1,
                        y: 0,
                        transition: { duration: 0.55, ease: SMOOTH_EASE },
                      },
                    }}
                  >
                    <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#FB7336] text-white text-xs font-bold uppercase tracking-wider shadow-md">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>{heroAccentLabel}</span>
                    </span>
                  </motion.div>
                )}

                {heroHeadline && (
                  <motion.h1
                    variants={{
                      hidden: { opacity: 0, y: 24 },
                      visible: {
                        opacity: 1,
                        y: 0,
                        transition: { duration: 0.65, ease: SMOOTH_EASE },
                      },
                    }}
                    className="font-['Arial',_Helvetica,_sans-serif] text-3xl sm:text-5xl lg:text-[56px] font-bold leading-[1.12] tracking-tight text-white"
                  >
                    {headlinePrimary}
                    {headlineAccent && (
                      <>
                        {' '}
                        <span className="text-[#FF9514] italic font-bold">
                          {headlineAccent}
                        </span>
                      </>
                    )}
                  </motion.h1>
                )}
              </motion.div>
            )}
          </Container>
        </section>

        {/* ================================================================
            2. FOUNDING STORY & WIDE EDITORIAL PHOTOGRAPH
           ================================================================ */}
        <section className="bg-white py-8 md:py-12">
          <Container>
            {isLoading ? (
              <div className="max-w-5xl mx-auto space-y-6 animate-pulse">
                <div className="max-w-3xl mx-auto space-y-3">
                  <div className="h-5 bg-gray-200 rounded w-full" />
                  <div className="h-5 bg-gray-200 rounded w-5/6" />
                  <div className="h-5 bg-gray-200 rounded w-4/6" />
                </div>
                <div className="w-full h-[380px] rounded-3xl bg-gray-200" />
              </div>
            ) : (
              <div className="max-w-5xl mx-auto space-y-7 md:space-y-9">
                {(heroSubheadline || heroStory) && (
                  <motion.div
                    initial={{ opacity: 0, y: 22 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.25 }}
                    transition={{ duration: 0.65, ease: SMOOTH_EASE }}
                    className="max-w-3xl mx-auto text-center space-y-4"
                  >
                    {heroSubheadline && (
                      <p className="text-lg sm:text-xl font-medium text-[#242424] leading-relaxed">
                        {heroSubheadline}
                      </p>
                    )}
                    {heroStory && heroStory !== heroSubheadline && (
                      <p className="text-base sm:text-lg text-[#242424]/75 leading-relaxed">
                        {heroStory}
                      </p>
                    )}
                  </motion.div>
                )}

                {storyPhoto && (
                  <motion.div
                    initial={{ opacity: 0, y: 28 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.7, ease: SMOOTH_EASE }}
                  >
                    <EditorialPhotoFrame
                      src={storyPhoto}
                      alt={heroHeadline || 'ZINMATT Foundation community program'}
                      aspectClass="aspect-[16/9] md:aspect-[21/10]"
                    />
                  </motion.div>
                )}
              </div>
            )}
          </Container>
        </section>

        {/* ================================================================
            3. ALTERNATING MISSION, VISION & CORE PILLARS SPLIT ROWS
           ================================================================ */}
        {isSectionVisible('vision_mission') && (philosophyCards.length > 0 || missionText || visionText) && (
          <section className="bg-[#FFF9F5] py-10 md:py-12 border-y border-[#FFEAD0]/70">
            <Container className="space-y-10 lg:space-y-12">
              {(philosophyCards.length > 0
                ? philosophyCards
                : [
                    ...(missionText
                      ? [
                          {
                            id: 'fallback-mission',
                            tag: 'DAILY COMMITMENT',
                            title: 'Our Mission',
                            description: missionText,
                            imageUrl: missionPhoto,
                            icon: 'Target',
                          },
                        ]
                      : []),
                    ...(visionText
                      ? [
                          {
                            id: 'fallback-vision',
                            tag: 'LONG-TERM ASPIRATION',
                            title: 'Our Vision',
                            description: visionText,
                            imageUrl: visionPhoto,
                            icon: 'Eye',
                          },
                        ]
                      : []),
                  ]
              ).map((card, idx) => {
                const isPhotoLeft = idx % 2 === 1;
                const CardIcon = resolveIcon(
                  card?.icon,
                  idx === 0 ? Target : idx === 1 ? Eye : Compass
                );
                const cardPhoto =
                  (isCleanPhotoUrl(card?.imageUrl) && card.imageUrl) ||
                  fieldPhotos[idx % Math.max(fieldPhotos.length, 1)] ||
                  storyPhoto;

                const rawTitle = String(card?.title || '').trim();
                const words = rawTitle.split(/\s+/);
                const titleFirst = words.length > 1 ? words[0] : rawTitle;
                const titleRest = words.length > 1 ? words.slice(1).join(' ') : '';
                const linkLabel = card?.linkText || card?.linkLabel;

                return (
                  <div
                    key={card?.id || `${rawTitle}-${idx}`}
                    className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center"
                  >
                    <motion.div
                      initial={{ opacity: 0, x: isPhotoLeft ? 24 : -24 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true, amount: 0.25 }}
                      transition={{ duration: 0.65, ease: SMOOTH_EASE }}
                      className={`lg:col-span-6 space-y-5 ${
                        isPhotoLeft ? 'order-1 lg:order-2' : 'order-1 lg:order-1'
                      }`}
                    >
                      <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#FFEAD0] text-[#FB7336] text-xs font-bold uppercase tracking-wider">
                        <CardIcon className="w-3.5 h-3.5" />
                        <span>{card?.tag || card?.badge || 'CORE PILLAR'}</span>
                      </span>
                      <h2 className="font-['Arial',_Helvetica,_sans-serif] text-3xl sm:text-4xl font-bold text-[#242424] leading-tight">
                        {titleFirst}{' '}
                        {titleRest && (
                          <span className="text-[#FB7336] italic">{titleRest}</span>
                        )}
                      </h2>
                      {card?.description && (
                        <p className="text-base sm:text-lg text-[#242424]/80 leading-relaxed">
                          {card.description}
                        </p>
                      )}
                      {linkLabel && card?.linkTo && (
                        <Link
                          to={card.linkTo}
                          className="inline-flex items-center gap-2 text-sm font-bold text-[#FB7336] hover:text-[#FF9514] transition-colors group"
                        >
                          <span>{linkLabel}</span>
                          <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                        </Link>
                      )}
                    </motion.div>

                    <motion.div
                      initial={{ opacity: 0, x: isPhotoLeft ? -24 : 24 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true, amount: 0.25 }}
                      transition={{ duration: 0.65, ease: SMOOTH_EASE }}
                      className={`lg:col-span-6 ${
                        isPhotoLeft ? 'order-2 lg:order-1' : 'order-2 lg:order-2'
                      }`}
                    >
                      <EditorialPhotoFrame
                        src={cardPhoto}
                        alt={rawTitle || 'ZINMATT Foundation pillar'}
                        className="max-w-[550px] mx-auto"
                      />
                    </motion.div>
                  </div>
                );
              })}
            </Container>
          </section>
        )}

        {/* ================================================================
            4. "TOGETHER, WE BUILD LASTING IMPACT" — INTERACTIVE ACCORDION + FEATURE PHOTO
           ================================================================ */}
        {isSectionVisible('core_values') && (pillars.length > 0 || milestones.length > 0) && (
          <section className="bg-white py-10 md:py-12">
            <Container className="space-y-8 md:space-y-10">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.6, ease: SMOOTH_EASE }}
                className="max-w-3xl mx-auto text-center space-y-4"
              >
                {actionPillarsSection.pillTag && (
                  <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#FFEAD0] text-[#FB7336] text-xs font-bold uppercase tracking-wider">
                    <HeartHandshake className="w-3.5 h-3.5" />
                    <span>{actionPillarsSection.pillTag}</span>
                  </span>
                )}
                <h2 className="font-['Arial',_Helvetica,_sans-serif] text-3xl sm:text-4xl lg:text-[42px] font-bold text-[#242424] leading-tight">
                  {actionPillarsSection.heading ? (
                    <>
                      {splitHeadlineAccent(actionPillarsSection.heading).primary}{' '}
                      <span className="text-[#FB7336] italic">
                        {splitHeadlineAccent(actionPillarsSection.heading).accent}
                      </span>
                    </>
                  ) : (
                    <>
                      Together, We Build{' '}
                      <span className="text-[#FB7336] italic">Lasting Impact</span>
                    </>
                  )}
                </h2>
                {actionPillarsSection.subheading && (
                  <p className="text-base sm:text-lg text-[#242424]/75 leading-relaxed">
                    {actionPillarsSection.subheading}
                  </p>
                )}
              </motion.div>

              {pillars.length > 0 && (
                <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
                  {/* Left: Brand-Accent Interactive Accordion Card */}
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.6, ease: SMOOTH_EASE }}
                    className="lg:col-span-6 rounded-3xl bg-gradient-to-br from-[#FB7336] to-[#FF9514] p-5 sm:p-6 text-white shadow-xl flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-2">
                      <span className="inline-block px-3 py-1 rounded-full bg-white/15 text-[#FFEAD0] text-[11px] font-bold uppercase tracking-wider">
                        {milestonesSection.highlightPill || 'GRASSROOTS PILLARS'}
                      </span>
                      <p className="text-sm text-white/95 font-medium leading-relaxed">
                        {actionPillarsSection.subheading ||
                          'Every initiative combines community ownership, volunteer energy, and measurable outcomes.'}
                      </p>
                    </div>

                    <div className="divide-y divide-white/20 border-t border-white/20">
                      {pillars.map((pillar, idx) => {
                        const isOpen = activePillarIdx === idx;
                        const PillarIcon = resolveIcon(pillar?.icon, Layers);
                        return (
                          <div key={pillar?.id || idx} className="py-2.5">
                            <button
                              type="button"
                              onClick={() => setActivePillarIdx(isOpen ? -1 : idx)}
                              aria-expanded={isOpen}
                              className="w-full flex items-center justify-between gap-3 text-left group"
                            >
                              <div className="flex items-center gap-3 min-w-0">
                                <span className="w-7 h-7 rounded-lg bg-white/15 flex items-center justify-center shrink-0">
                                  <PillarIcon className="w-3.5 h-3.5 text-white" />
                                </span>
                                <div className="min-w-0">
                                  {pillar?.badge && (
                                    <span className="block text-[10px] font-bold uppercase tracking-wider text-[#FFEAD0]">
                                      {pillar.badge}
                                    </span>
                                  )}
                                  <span className="block font-['Arial',_Helvetica,_sans-serif] text-sm sm:text-base font-bold text-white truncate">
                                    {pillar?.title}
                                  </span>
                                </div>
                              </div>

                              <motion.span
                                animate={{ rotate: isOpen ? 45 : 0 }}
                                transition={{ duration: 0.25, ease: SMOOTH_EASE }}
                                className="w-7 h-7 rounded-full bg-white/15 group-hover:bg-white/25 flex items-center justify-center shrink-0 transition-colors"
                              >
                                <Plus className="w-3.5 h-3.5 text-white" />
                              </motion.span>
                            </button>

                            <AnimatePresence initial={false}>
                              {isOpen && (
                                <motion.div
                                  initial={{ opacity: 0, height: 0 }}
                                  animate={{ opacity: 1, height: 'auto' }}
                                  exit={{ opacity: 0, height: 0 }}
                                  transition={{ duration: 0.3, ease: SMOOTH_EASE }}
                                  className="overflow-hidden"
                                >
                                  <div className="pt-2 pl-10 pr-2 space-y-2 text-xs text-white/95 leading-relaxed">
                                    {pillar?.description && <p>{pillar.description}</p>}

                                    {Array.isArray(pillar?.bullets) && pillar.bullets.length > 0 && (
                                      <ul className="space-y-1">
                                        {pillar.bullets.filter(Boolean).map((bullet, bIdx) => (
                                          <li key={bIdx} className="flex items-start gap-2">
                                            <CheckCircle2 className="w-3.5 h-3.5 text-[#FCC241] shrink-0 mt-0.5" />
                                            <span>{bullet}</span>
                                          </li>
                                        ))}
                                      </ul>
                                    )}

                                    {(pillar?.metric || pillar?.progressPercent > 0) && (
                                      <div className="pt-1.5 flex flex-wrap items-center justify-between gap-2 text-[11px] font-semibold text-[#FFEAD0]">
                                        {pillar?.metric && <span>{pillar.metric}</span>}
                                        {pillar?.progressPercent > 0 && (
                                          <span>{pillar.progressPercent}% Target Progress</span>
                                        )}
                                      </div>
                                    )}
                                  </div>
                                </motion.div>
                              )}
                            </AnimatePresence>
                          </div>
                        );
                      })}
                    </div>
                  </motion.div>

                  {/* Right: Feature Editorial Photograph */}
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.6, delay: 0.08, ease: SMOOTH_EASE }}
                    className="lg:col-span-6 relative rounded-3xl overflow-hidden shadow-xl min-h-[300px] lg:min-h-[400px] bg-[#FAF8F4]"
                  >
                    <AnimatePresence mode="wait">
                      {activePillarPhoto && (
                        <motion.img
                          key={activePillarPhoto}
                          src={activePillarPhoto}
                          alt={activePillar?.title || 'ZINMATT impact pillar'}
                          initial={{ opacity: 0.4, scale: 1.02 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0.4 }}
                          transition={{ duration: 0.45, ease: SMOOTH_EASE }}
                          className="w-full h-full object-cover absolute inset-0"
                        />
                      )}
                    </AnimatePresence>

                    <div
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent"
                      aria-hidden="true"
                    />

                    {activePillar && (
                      <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6 text-white">
                        {activePillar.badge && (
                          <span className="inline-block mb-1 px-2.5 py-0.5 rounded-full bg-[#FB7336] text-white text-[10px] font-bold uppercase tracking-wider">
                            {activePillar.badge}
                          </span>
                        )}
                        <h3 className="font-['Arial',_Helvetica,_sans-serif] text-lg sm:text-xl font-bold">
                          {activePillar.title}
                        </h3>
                        {activePillar.footerNote && (
                          <p className="text-xs text-gray-200 mt-0.5">
                            {activePillar.footerNote}
                          </p>
                        )}
                      </div>
                    )}
                  </motion.div>
                </div>
              )}

              {/* Compact Milestones Strip (from MongoDB milestonesSection.milestones) */}
              {milestones.length > 0 && (
                <div className="pt-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                    {milestones.map((m, idx) => {
                      const MIcon = resolveIcon(m?.icon, Calendar);
                      return (
                        <motion.div
                          key={m?.id || idx}
                          initial={{ opacity: 0, y: 18 }}
                          whileInView={{ opacity: 1, y: 0 }}
                          viewport={{ once: true, amount: 0.2 }}
                          transition={{ duration: 0.5, delay: idx * 0.06, ease: SMOOTH_EASE }}
                          className="rounded-2xl bg-[#FFF9F5] border border-[#FFEAD0] p-5 space-y-2.5"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold uppercase tracking-wider text-[#FB7336]">
                              {m?.year || m?.phase}
                            </span>
                            <MIcon className="w-4 h-4 text-[#FB7336]" />
                          </div>
                          <h3 className="font-['Arial',_Helvetica,_sans-serif] text-base font-bold text-[#242424]">
                            {m?.title}
                          </h3>
                          {m?.description && (
                            <p className="text-xs text-[#242424]/75 leading-relaxed">
                              {m.description}
                            </p>
                          )}
                          {(m?.footerStat || m?.metric) && (
                            <p className="text-xs font-bold text-[#242424] pt-1">
                              {m.footerStat || m.metric}
                            </p>
                          )}
                        </motion.div>
                      );
                    })}
                  </div>
                </div>
              )}
            </Container>
          </section>
        )}

        {/* ================================================================
            5. "OUR LEADERSHIP / TEAM" — 3-COLUMN EDITORIAL PORTRAIT GRID
           ================================================================ */}
        {isSectionVisible('team_leadership') && (
          <section className="bg-[#FFF9F5] py-10 md:py-12 border-y border-[#FFEAD0]/70">
            <Container className="space-y-8 md:space-y-10">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.6, ease: SMOOTH_EASE }}
                className="max-w-2xl mx-auto text-center space-y-3"
              >
                {teamSection.pillTag && (
                  <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#FFEAD0] text-[#FB7336] text-xs font-bold uppercase tracking-wider">
                    <Users className="w-3.5 h-3.5" />
                    <span>{teamSection.pillTag}</span>
                  </span>
                )}
                <h2 className="font-['Arial',_Helvetica,_sans-serif] text-3xl sm:text-4xl lg:text-[42px] font-bold text-[#242424]">
                  {teamSection.heading ? (
                    <>
                      {splitHeadlineAccent(teamSection.heading).primary}{' '}
                      <span className="text-[#FB7336] italic">
                        {splitHeadlineAccent(teamSection.heading).accent}
                      </span>
                    </>
                  ) : (
                    <>
                      Our <span className="text-[#FB7336] italic">Leadership</span>
                    </>
                  )}
                </h2>
                {teamSection.subheading && (
                  <p className="text-base text-[#242424]/75 leading-relaxed">
                    {teamSection.subheading}
                  </p>
                )}
              </motion.div>

              {teamMembers.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {teamMembers.map((member, idx) => (
                    <TeamPortraitCard
                      key={member?.id || member?.name || idx}
                      member={member}
                      idx={idx}
                    />
                  ))}
                </div>
              ) : (
                !isLoading && (
                  <p className="text-center text-sm text-[#242424]/60 py-8">
                    Leadership profiles can be added from the Admin Panel.
                  </p>
                )
              )}
            </Container>
          </section>
        )}

        {/* ================================================================
            6. COMMUNITY / GOVERNANCE SPOTLIGHT SPLIT
           ================================================================ */}
        {(governance.heading || governance.description) && (
          <section className="bg-white py-10 md:py-12">
            <Container>
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
                <motion.div
                  initial={{ opacity: 0, x: -24 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ duration: 0.65, ease: SMOOTH_EASE }}
                  className="lg:col-span-6 space-y-6"
                >
                  {governance.pillTag && (
                    <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#FFEAD0] text-[#FB7336] text-xs font-bold uppercase tracking-wider">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      <span>{governance.pillTag}</span>
                    </span>
                  )}

                  {governance.heading && (
                    <h2 className="font-['Arial',_Helvetica,_sans-serif] text-3xl sm:text-4xl font-bold text-[#242424] leading-tight">
                      {splitHeadlineAccent(governance.heading).primary}{' '}
                      <span className="text-[#FB7336] italic">
                        {splitHeadlineAccent(governance.heading).accent}
                      </span>
                    </h2>
                  )}

                  {governance.description && (
                    <p className="text-base sm:text-lg text-[#242424]/75 leading-relaxed">
                      {governance.description}
                    </p>
                  )}

                  {allocationItems.length > 0 && (
                    <div className="rounded-2xl bg-[#FFF9F5] border border-[#FFEAD0] p-5 space-y-3">
                      <div className="flex h-3 rounded-full overflow-hidden bg-gray-100">
                        {allocationItems.map((item) => (
                          <div
                            key={item.label}
                            style={{ width: `${item.percent}%` }}
                            className={item.color}
                            title={`${item.label}: ${item.percent}%`}
                          />
                        ))}
                      </div>
                      <div className="flex flex-wrap gap-x-6 gap-y-2 text-xs font-semibold text-[#242424]/85">
                        {allocationItems.map((item) => (
                          <div key={item.label} className="flex items-center gap-2">
                            <span className={`w-2.5 h-2.5 rounded-full ${item.color}`} />
                            <span>
                              {item.percent}% {item.label}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <Link
                      to="/initiatives"
                      className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-[#FB7336] to-[#FF9514] text-white text-sm font-bold shadow-md hover:shadow-lg transition-all group"
                    >
                      <span>Know more</span>
                      <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                    </Link>

                    {governance.annualReportLabel &&
                      governance.annualReportUrl &&
                      governance.annualReportUrl !== '#' && (
                        <a
                          href={governance.annualReportUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-2 px-5 py-3 rounded-full border border-[#242424]/20 text-sm font-bold text-[#242424] hover:border-[#FB7336] hover:text-[#FB7336] transition-colors"
                        >
                          <Download className="w-4 h-4" />
                          <span>{governance.annualReportLabel}</span>
                        </a>
                      )}
                  </div>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, x: 24 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ duration: 0.65, ease: SMOOTH_EASE }}
                  className="lg:col-span-6"
                >
                  <EditorialPhotoFrame
                    src={governancePhoto}
                    alt={governance.heading || 'Ethical Governance at ZINMATT Foundation'}
                  />
                </motion.div>
              </div>
            </Container>
          </section>
        )}

        {/* ================================================================
            7. CLEAN GOVERNANCE / POLICIES LIST & BOTTOM CTA
           ================================================================ */}
        {(complianceCards.length > 0 || bottomCta.headline) && (
          <section className="bg-[#FFF9F5] py-10 md:py-12 border-t border-[#FFEAD0]/70">
            <Container className="space-y-10">
              {complianceCards.length > 0 && (
                <div className="max-w-4xl mx-auto space-y-6">
                  <motion.div
                    initial={{ opacity: 0, y: 18 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.25 }}
                    transition={{ duration: 0.6, ease: SMOOTH_EASE }}
                    className="text-center space-y-2"
                  >
                    <h2 className="font-['Arial',_Helvetica,_sans-serif] text-3xl sm:text-4xl font-bold text-[#242424]">
                      <span className="text-[#FB7336] italic">Our</span> Policies &amp; Compliance
                    </h2>
                    {governance.auditCycleLabel && (
                      <p className="text-sm font-medium text-[#242424]/65">
                        {governance.auditCycleLabel}
                      </p>
                    )}
                  </motion.div>

                  <div className="rounded-3xl bg-white border border-[#FFEAD0] shadow-sm divide-y divide-[#FFEAD0]">
                    {complianceCards.map((policy, idx) => {
                      const isExpanded = activePolicyIdx === idx;
                      const PolicyIcon = resolveIcon(policy?.icon, FileText);
                      const numLabel = String(idx + 1).padStart(2, '0');
                      return (
                        <div key={policy?.id || idx} className="px-6 sm:px-8 py-5">
                          <button
                            type="button"
                            onClick={() => setActivePolicyIdx(isExpanded ? -1 : idx)}
                            aria-expanded={isExpanded}
                            className="w-full flex items-center justify-between gap-4 text-left group"
                          >
                            <div className="flex items-center gap-4 min-w-0">
                              <span className="font-['Arial',_Helvetica,_sans-serif] text-sm font-bold text-[#FB7336] tabular-nums shrink-0">
                                {numLabel}
                              </span>
                              <div className="w-9 h-9 rounded-xl bg-[#FFEAD0]/70 text-[#FB7336] flex items-center justify-center shrink-0">
                                <PolicyIcon className="w-4 h-4" />
                              </div>
                              <div className="min-w-0">
                                <h3 className="font-['Arial',_Helvetica,_sans-serif] text-base sm:text-lg font-bold text-[#242424] group-hover:text-[#FB7336] transition-colors">
                                  {policy?.title}
                                </h3>
                                {(policy?.badge || policy?.code) && (
                                  <span className="text-xs font-medium text-[#242424]/55">
                                    {[policy?.badge, policy?.code].filter(Boolean).join(' • ')}
                                  </span>
                                )}
                              </div>
                            </div>

                            <ArrowRight
                              className={`w-4 h-4 text-[#FB7336] shrink-0 transition-transform duration-300 ${
                                isExpanded ? 'rotate-90' : 'group-hover:translate-x-1'
                              }`}
                            />
                          </button>

                          <AnimatePresence initial={false}>
                            {isExpanded && policy?.description && (
                              <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                exit={{ opacity: 0, height: 0 }}
                                transition={{ duration: 0.28, ease: SMOOTH_EASE }}
                                className="overflow-hidden"
                              >
                                <p className="pt-3 pl-9 sm:pl-[84px] text-sm sm:text-base text-[#242424]/75 leading-relaxed">
                                  {policy.description}
                                </p>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Bottom CTA Banner */}
              {bottomCta.headline && (
                <motion.div
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.65, ease: SMOOTH_EASE }}
                  className="rounded-3xl bg-gradient-to-br from-[#242424] via-[#2C2521] to-[#1A1614] p-8 sm:p-12 md:p-14 text-white shadow-2xl flex flex-col lg:flex-row lg:items-center lg:justify-between gap-8"
                >
                  <div className="max-w-2xl space-y-3">
                    <h2 className="font-['Arial',_Helvetica,_sans-serif] text-2xl sm:text-3xl lg:text-4xl font-bold leading-tight">
                      {bottomCta.headline}
                    </h2>
                    {bottomCta.description && (
                      <p className="text-sm sm:text-base text-gray-300 leading-relaxed">
                        {bottomCta.description}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-3 shrink-0">
                    {bottomCta.primaryBtnLabel && (
                      <Link
                        to={bottomCta.primaryBtnLink || '/get-involved'}
                        className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-gradient-to-r from-[#FB7336] to-[#FF9514] text-white text-sm font-bold shadow-lg hover:shadow-xl transition-all group"
                      >
                        <span>{bottomCta.primaryBtnLabel}</span>
                        <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                      </Link>
                    )}

                    {bottomCta.secondaryBtnLabel && (
                      <Link
                        to={bottomCta.secondaryBtnLink || '/contact'}
                        className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-white text-sm font-bold transition-colors"
                      >
                        <span>{bottomCta.secondaryBtnLabel}</span>
                      </Link>
                    )}
                  </div>
                </motion.div>
              )}
            </Container>
          </section>
        )}
      </main>

      <Footer />
    </div>
  );
}
