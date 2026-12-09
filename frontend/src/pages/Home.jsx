import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import Lenis from 'lenis';
import {
  motion,
  useScroll,
  useTransform,
  useInView,
} from 'framer-motion';
import api from '../lib/api';
import { useDonateModal } from '../context/DonateModalContext';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import Container from '../components/ui/Container';
import BannerImage from '../components/ui/BannerImage';
import {
  Heart,
  GraduationCap,
  Eye,
  HeartHandshake,
  Sparkles,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Users,
  Share2,
  ShieldCheck,
  Calendar,
  BookOpen,
  Award,
  Leaf,
  PhoneCall,
  Quote,
  CheckCircle2,
} from 'lucide-react';

const SMOOTH_EASE = [0.22, 1, 0.36, 1];

/**
 * Animated count-up component for strings like "15,000+", "2,400+", "340+".
 * Preserves exact formatting and suffix while counting cleanly on viewport entry.
 */
function AnimatedCount({ value }) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, amount: 0.35 });
  const raw = String(value || '0');
  const match = raw.match(/^([^\d]*)([\d,]+)(.*)$/);
  const prefix = match ? match[1] : '';
  const targetNum = match ? parseInt(match[2].replace(/,/g, ''), 10) : 0;
  const suffix = match ? match[3] : '';
  const [displayNum, setDisplayNum] = useState(0);

  useEffect(() => {
    if (!isInView || !targetNum) return;
    let rafId;
    const duration = 1200;
    const startTime = performance.now();

    const step = (now) => {
      const elapsed = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - elapsed, 3);
      setDisplayNum(Math.round(targetNum * eased));
      if (elapsed < 1) {
        rafId = requestAnimationFrame(step);
      }
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [isInView, targetNum]);

  if (!match) {
    return <span ref={ref}>{raw}</span>;
  }

  return (
    <span ref={ref} className="tabular-nums">
      {prefix}
      {isInView ? displayNum.toLocaleString('en-IN') : '0'}
      {suffix}
    </span>
  );
}

/**
 * Hero Banner with dedicated mounted ref so useScroll never binds to null during loading.
 */
function HeroBannerSection({
  hero,
  rawHeadline,
  headlinePart1,
  headlinePart2,
  headlinePart3,
  bannerSrc,
  openDonateModal,
  onScrollToAbout,
}) {
  const heroRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const heroImageY = useTransform(scrollYProgress, [0, 1], [0, 56]);

  return (
    <section
      ref={heroRef}
      id="hero"
      className="relative w-full min-h-[85vh] flex items-center overflow-hidden bg-[#1A1614]"
    >
      {bannerSrc && (
        <motion.div
          style={{ y: heroImageY }}
          className="absolute inset-0 w-full h-[112%] -top-[6%] pointer-events-none will-change-transform transform-gpu"
        >
          <BannerImage
            src={bannerSrc}
            alt={rawHeadline || 'ZINMATT Foundation'}
            skeletonClassName="bg-[#1A1614]"
            className="w-full h-full object-cover object-[center_20%] select-none"
          />
        </motion.div>
      )}

      {/* Left-to-right editorial gradient scrim */}
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#1A1614]/92 via-[#1A1614]/65 to-[#1A1614]/15"
        aria-hidden="true"
      />

      <Container className="relative z-10 py-24 sm:py-28">
        <motion.div
          initial="hidden"
          animate="visible"
          variants={{
            hidden: {},
            visible: {
              transition: { staggerChildren: 0.09 },
            },
          }}
          className="max-w-2xl text-left space-y-5"
        >
          {hero.accentTag && (
            <motion.div
              variants={{
                hidden: { opacity: 0, y: 18 },
                visible: { opacity: 1, y: 0, transition: { duration: 0.55, ease: SMOOTH_EASE } },
              }}
            >
              <span className="inline-flex items-center px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-[#FCC241] text-xs font-bold uppercase tracking-wider">
                <span>{hero.accentTag}</span>
              </span>
            </motion.div>
          )}

          {rawHeadline && (
            <motion.h1
              variants={{
                hidden: { opacity: 0, y: 24 },
                visible: { opacity: 1, y: 0, transition: { duration: 0.65, ease: SMOOTH_EASE } },
              }}
              className="font-['Arial',_Helvetica,_sans-serif] text-4xl sm:text-5xl lg:text-[58px] font-bold tracking-tight leading-[1.1] text-white"
            >
              {headlinePart1 && <span>{headlinePart1} </span>}
              {headlinePart2 && (
                <span className="bg-gradient-to-r from-[#FB7336] to-[#FCC241] bg-clip-text text-transparent">
                  {headlinePart2}
                </span>
              )}
              {headlinePart3 && <span> {headlinePart3}</span>}
            </motion.h1>
          )}

          {(hero.supportersTitle || (Array.isArray(hero.trustBadges) && hero.trustBadges.length > 0)) && (
            <motion.p
              variants={{
                hidden: { opacity: 0, y: 20 },
                visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: SMOOTH_EASE } },
              }}
              className="font-['Inter',_sans-serif] italic text-base sm:text-lg text-[#FCC241] font-medium"
            >
              {hero.supportersTitle || hero.trustBadges.join(' • ')}
            </motion.p>
          )}

          {(hero.description || hero.subheadline) && (
            <motion.p
              variants={{
                hidden: { opacity: 0, y: 20 },
                visible: { opacity: 1, y: 0, transition: { duration: 0.65, ease: SMOOTH_EASE } },
              }}
              className="font-['Inter',_sans-serif] text-sm sm:text-base lg:text-lg text-gray-200 leading-relaxed max-w-xl"
            >
              {hero.description || hero.subheadline}
            </motion.p>
          )}

          <motion.div
            variants={{
              hidden: { opacity: 0, y: 20 },
              visible: { opacity: 1, y: 0, transition: { duration: 0.65, ease: SMOOTH_EASE } },
            }}
            className="pt-2 flex flex-wrap items-center gap-3.5"
          >
            {(hero.primaryBtnLabel || hero.primaryCtaLabel) && (
              <button
                type="button"
                onClick={() => openDonateModal()}
                className="bg-gradient-to-r from-[#FB7336] to-[#FCC241] text-[#242424] font-bold px-7 py-3.5 text-sm sm:text-base rounded-full shadow-lg hover:brightness-105 hover:-translate-y-0.5 transition-all inline-flex items-center gap-2 cursor-pointer"
              >
                <span>{hero.primaryBtnLabel || hero.primaryCtaLabel}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}

            {(hero.secondaryBtnLabel || hero.secondaryCtaLabel) && (
              <button
                type="button"
                onClick={onScrollToAbout}
                className="bg-white/10 backdrop-blur-md text-white border border-white/40 hover:bg-white/20 font-semibold px-7 py-3.5 text-sm sm:text-base rounded-full transition-all cursor-pointer"
              >
                {hero.secondaryBtnLabel || hero.secondaryCtaLabel}
              </button>
            )}
          </motion.div>
        </motion.div>
      </Container>
    </section>
  );
}

/**
 * Signature sticky stacking card for "What We Do" programs.
 * Driven cleanly by parent non-sticky scroll progress to avoid sticky jitter.
 */
function StackingProgramCard({ item, index, total, palette, progress }) {
  const stepStart = index / Math.max(total, 1);
  const targetScale = 1 - (total - 1 - index) * 0.025;
  const scale = useTransform(progress, [stepStart, 1], [1, targetScale]);
  const isLightText = palette.isDarkText === false;

  return (
    <div
      className="md:sticky w-full"
      style={{
        top: `calc(6.25rem + ${index * 12}px)`,
        zIndex: index + 1,
      }}
    >
      <motion.div
        style={{ scale }}
        className={`rounded-3xl overflow-hidden shadow-xl border border-black/5 grid grid-cols-1 md:grid-cols-12 min-h-[340px] lg:min-h-[390px] will-change-transform transform-gpu ${palette.bg}`}
      >
        {/* Left Copy */}
        <div className="md:col-span-6 p-7 sm:p-10 lg:p-12 flex flex-col justify-between gap-5">
          <div className="space-y-3">
            {item.badge && (
              <span
                className={`inline-block px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider ${
                  isLightText
                    ? 'bg-white/20 text-white border border-white/30'
                    : 'bg-white/80 text-[#FB7336] border border-[#FB7336]/20'
                }`}
              >
                {item.badge}
              </span>
            )}

            <h3
              className={`font-['Arial',_Helvetica,_sans-serif] font-bold text-2xl sm:text-3xl lg:text-[34px] leading-tight ${
                isLightText ? 'text-white' : 'text-[#242424]'
              }`}
            >
              {item.title}
            </h3>

            {item.subtitle && (
              <p
                className={`font-['Inter',_sans-serif] italic text-sm sm:text-base font-medium ${
                  isLightText ? 'text-white/95' : 'text-[#FB7336]'
                }`}
              >
                {item.subtitle}
              </p>
            )}

            {item.bullets && item.bullets.length > 0 && (
              <ul
                className={`space-y-2 pt-2 text-xs sm:text-sm ${
                  isLightText ? 'text-white/90' : 'text-[#444444]'
                }`}
              >
                {item.bullets.map((b, bIdx) => (
                  <li key={bIdx} className="flex items-start gap-2.5">
                    <CheckCircle2
                      className={`w-4 h-4 mt-0.5 flex-shrink-0 ${
                        isLightText ? 'text-white' : 'text-[#FB7336]'
                      }`}
                    />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="pt-2">
            <Link
              to={item.link || '/initiatives'}
              className={`inline-flex items-center gap-2 font-bold text-sm px-5 py-2.5 rounded-full transition-all shadow-sm hover:shadow-md group ${
                isLightText
                  ? 'bg-white text-[#242424] hover:bg-[#FFF9F5]'
                  : 'bg-[#242424] text-white hover:bg-[#FB7336]'
              }`}
            >
              <span>{item.linkLabel || 'Learn More'}</span>
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        </div>

        {/* Right Image */}
        <div className="md:col-span-6 relative min-h-[240px] md:min-h-full overflow-hidden bg-black/10 group">
          {item.image ? (
            <img
              src={item.image}
              alt={item.title}
              loading="lazy"
              decoding="async"
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-[#FFF9F5]">
              <Heart className="w-10 h-10 text-[#FB7336]/40" />
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}

/**
 * Sticky Stacking Programs wrapper so scroll tracking is attached to a non-sticky parent.
 */
function InitiativesStackSection({ initiativesSec, displayedInitiatives, cardPalettes }) {
  const stackRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: stackRef,
    offset: ['start start', 'end end'],
  });

  return (
    <section id="initiatives" className="pt-5 sm:pt-6 pb-4 sm:pb-6 bg-[#FFFFFF]">
      <Container size="default">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.08 }}
          transition={{ duration: 0.5, ease: SMOOTH_EASE }}
          className="text-center max-w-2xl mx-auto mb-5 sm:mb-6 space-y-3"
        >
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#FFEAD0] border border-[#FB7336]/25 text-[#FB7336] text-xs font-bold uppercase tracking-wider">
            <span>{initiativesSec.pillTag || 'WHAT WE DO'}</span>
          </div>

          {initiativesSec.heading && (
            <h2 className="font-['Arial',_Helvetica,_sans-serif] text-3xl sm:text-4xl lg:text-[42px] font-bold text-[#242424] leading-tight">
              {initiativesSec.heading}
            </h2>
          )}

          {initiativesSec.subheading && (
            <p className="text-sm sm:text-base text-[#666666]">
              {initiativesSec.subheading}
            </p>
          )}
        </motion.div>

        <div ref={stackRef} className="space-y-8 sm:space-y-10 pb-2">
          {displayedInitiatives.map((item, idx) => {
            const themeMap = {
              orange: cardPalettes[0],
              cream: cardPalettes[1],
              peach: cardPalettes[2],
              sand: cardPalettes[3],
            };
            const chosenPalette = themeMap[item.theme] || cardPalettes[idx % cardPalettes.length];
            return (
              <StackingProgramCard
                key={item.id || idx}
                item={item}
                index={idx}
                total={displayedInitiatives.length}
                palette={chosenPalette}
                progress={scrollYProgress}
              />
            );
          })}
        </div>
      </Container>
    </section>
  );
}

export default function Home() {
  const { isOpen: isDonateModalOpen, openDonateModal } = useDonateModal();
  const [homeConfig, setHomeConfig] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const lenisRef = useRef(null);

  // Stories & Testimonials State
  const [galleryFilter, setGalleryFilter] = useState('All');
  const [activeStoryIndex, setActiveStoryIndex] = useState(0);
  const [storyDirection, setStoryDirection] = useState(1);
  const [isCarouselPaused, setIsCarouselPaused] = useState(false);
  const [activeTestimonialIndex, setActiveTestimonialIndex] = useState(0);

  // Smooth inertia scroll with Lenis
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.0,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 0.9,
      touchMultiplier: 1.4,
    });
    lenisRef.current = lenis;

    let rafId;
    const raf = (time) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!lenisRef.current) return;
    if (isDonateModalOpen) lenisRef.current.stop();
    else lenisRef.current.start();
  }, [isDonateModalOpen]);

  const scrollToAbout = () => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo('#about', { offset: -80 });
    } else {
      document.getElementById('about')?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  // Load live published configuration strictly from MongoDB
  useEffect(() => {
    let isMounted = true;
    setIsLoading(true);

    api
      .get('/api/home-config')
      .then((res) => {
        if (!isMounted) return;
        if (res) {
          setHomeConfig(res.config || res);
        }
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const isSectionVisible = (secId) => {
    if (!homeConfig?.sectionOrder || !Array.isArray(homeConfig.sectionOrder)) return true;
    const item = homeConfig.sectionOrder.find((s) => s.id === secId);
    if (!item) return true;
    return item.enabled !== false && item.visible !== false;
  };

  const iconMap = {
    GraduationCap,
    Eye,
    HeartHandshake,
    Sparkles,
    Users,
    Heart,
    Award,
    Share2,
    ShieldCheck,
    Calendar,
    BookOpen,
    Leaf,
  };

  const resolveIcon = (name) => iconMap[name] || Heart;

  // Dynamic collections derived strictly from MongoDB HomePageConfig
  const hero = homeConfig?.hero || {};
  const about = homeConfig?.aboutPreview || {};
  const initiativesSec = homeConfig?.initiativesShowcase || {};
  const coreValuesSec = homeConfig?.coreValues || {};
  const getInvolvedSec = homeConfig?.getInvolvedSection || {};
  const trustStrip = homeConfig?.trustStrip || {};
  const storiesSec = homeConfig?.storiesSection || {};
  const testimonialsSec = homeConfig?.testimonialsSection || {};
  const bentoSec = homeConfig?.bentoDonateSection || {};

  const displayedInitiatives = Array.isArray(initiativesSec.cards)
    ? initiativesSec.cards.map((c, i) => ({
        id: c.id || `init-${i}`,
        badge: c.badge || '',
        title: c.title || '',
        subtitle: c.subtitle || '',
        image: c.imageUrl || c.image || '',
        bullets: Array.isArray(c.bullets) ? c.bullets.filter(Boolean) : [],
        linkLabel: c.linkLabel || 'Learn More',
        link: c.link || '/initiatives',
        theme: c.theme || '',
      }))
    : [];

  const overlappingStats = Array.isArray(homeConfig?.impactStrip?.items)
    ? homeConfig.impactStrip.items.map((it, idx) => ({
        id: it.id || `stat-${idx}`,
        metric: it.metric || '0',
        title: it.title || it.label || '',
        subtitle: it.subtitle || it.description || '',
        icon: resolveIcon(it.iconName || it.icon),
        colorTheme: it.colorTheme || ['orange', 'peach', 'sage'][idx % 3],
      }))
    : [];

  const coreMetrics = Array.isArray(coreValuesSec.metrics)
    ? coreValuesSec.metrics.map((m, idx) => ({
        id: m.id || `cm-${idx}`,
        metric: m.metric || '0',
        title: m.title || '',
        subtitle: m.subtitle || '',
      }))
    : [];

  const displayedCoreValues = Array.isArray(coreValuesSec.cards)
    ? coreValuesSec.cards.map((v, i) => ({
        id: v.id || `val-${i}`,
        title: v.title || '',
        description: v.description || '',
        linkLabel: v.linkLabel || 'Learn More',
        icon: resolveIcon(v.iconName || v.icon),
        link: v.link || '/initiatives',
      }))
    : [];

  const displayedCategories =
    Array.isArray(storiesSec.categories) && storiesSec.categories.length > 0
      ? storiesSec.categories
      : Array.isArray(storiesSec.filterCategories) && storiesSec.filterCategories.length > 0
      ? storiesSec.filterCategories
      : ['All'];

  const displayedStoryItems = Array.isArray(storiesSec.cards)
    ? storiesSec.cards.map((s, i) => ({
        id: s.id || `story-${i}`,
        category: s.category || '',
        tag: s.tag || '',
        title: s.title || '',
        description: s.description || '',
        image: s.imageUrl || s.image || '',
        linkLabel: s.linkLabel || 'Read Story',
      }))
    : [];

  const filteredStories =
    galleryFilter === 'All'
      ? displayedStoryItems
      : displayedStoryItems.filter(
          (item) => item.category?.toLowerCase() === galleryFilter.toLowerCase()
        );

  useEffect(() => {
    setActiveStoryIndex(0);
  }, [galleryFilter]);

  useEffect(() => {
    if (isCarouselPaused || filteredStories.length <= 1) return;
    const timer = setInterval(() => {
      setStoryDirection(1);
      setActiveStoryIndex((prev) => (prev + 1) % filteredStories.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [isCarouselPaused, filteredStories.length]);

  const testimonialItems = Array.isArray(testimonialsSec.items)
    ? testimonialsSec.items.filter((t) => t && t.quote)
    : [];
  const safeTestimonialIdx =
    testimonialItems.length > 0 ? activeTestimonialIndex % testimonialItems.length : 0;
  const featuredQuote = testimonialItems[safeTestimonialIdx] || null;

  // Headline split for Orange/Gold accent phrase
  const rawHeadline = hero.headline || '';
  const highlightText = hero.highlightText || '';
  let headlinePart1 = rawHeadline;
  let headlinePart2 = '';
  let headlinePart3 = '';

  if (highlightText && rawHeadline.includes(highlightText)) {
    const idx = rawHeadline.indexOf(highlightText);
    headlinePart1 = rawHeadline.slice(0, idx);
    headlinePart2 = highlightText;
    headlinePart3 = rawHeadline.slice(idx + highlightText.length);
  } else if (rawHeadline.includes(',')) {
    const commaIdx = rawHeadline.indexOf(',');
    headlinePart1 = rawHeadline.slice(0, commaIdx + 1);
    headlinePart2 = rawHeadline.slice(commaIdx + 1).trim();
  }

  const bannerSrc = hero.heroImage || hero.imageUrl || hero.bannerImage || hero.image || '';
  const archImages = Array.isArray(about.archImages) ? about.archImages.filter(Boolean) : [];
  const aboutFeaturePhoto = about.featurePhotoUrl || archImages[0] || '';

  const cardPalettes = [
    { bg: 'bg-[#FF9514]', isDarkText: false },
    { bg: 'bg-[#FFF2D6]', isDarkText: true },
    { bg: 'bg-[#FFE4C4]', isDarkText: true },
    { bg: 'bg-[#F8F4EC]', isDarkText: true },
  ];

  // Center-focus 3 cards indices
  const storyCount = filteredStories.length;
  const visibleTriplet =
    storyCount === 0
      ? []
      : storyCount === 1
      ? [{ item: filteredStories[0], pos: 'center', idx: 0 }]
      : storyCount === 2
      ? [
          { item: filteredStories[activeStoryIndex % 2], pos: 'center', idx: activeStoryIndex % 2 },
          { item: filteredStories[(activeStoryIndex + 1) % 2], pos: 'right', idx: (activeStoryIndex + 1) % 2 },
        ]
      : [
          {
            item: filteredStories[(activeStoryIndex - 1 + storyCount) % storyCount],
            pos: 'left',
            idx: (activeStoryIndex - 1 + storyCount) % storyCount,
          },
          {
            item: filteredStories[activeStoryIndex % storyCount],
            pos: 'center',
            idx: activeStoryIndex % storyCount,
          },
          {
            item: filteredStories[(activeStoryIndex + 1) % storyCount],
            pos: 'right',
            idx: (activeStoryIndex + 1) % storyCount,
          },
        ];

  // Clean helper vars for Bento & Core Values
  const coreFeaturePhoto = coreValuesSec.featureImageUrl || archImages[1] || displayedInitiatives[0]?.image || '';

  return (
    <div className="min-h-screen bg-[#FFF9F5] flex flex-col font-['Inter',_sans-serif] text-[#242424] antialiased overflow-x-clip w-full">
      <Navbar />

      <main className="flex-grow w-full">
        {isLoading ? (
          <div className="w-full">
            <div className="w-full min-h-[85vh] bg-[#2A221E] animate-pulse" />
            <Container className="-mt-16 relative z-20 pb-16">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[1, 2, 3].map((n) => (
                  <div key={n} className="h-32 rounded-2xl bg-white border border-[#EEEEEE] animate-pulse shadow-md" />
                ))}
              </div>
            </Container>
          </div>
        ) : (
          <>
            {/* =================================================================
                1. FULL-BLEED EDITORIAL HERO BANNER
                ================================================================= */}
            {isSectionVisible('hero') && (
              <HeroBannerSection
                hero={hero}
                rawHeadline={rawHeadline}
                headlinePart1={headlinePart1}
                headlinePart2={headlinePart2}
                headlinePart3={headlinePart3}
                bannerSrc={bannerSrc}
                openDonateModal={openDonateModal}
                onScrollToAbout={scrollToAbout}
              />
            )}

            {/* =================================================================
                2. OVERLAPPING 3-CARD IMPACT STAT STRIP
                ================================================================= */}
            {overlappingStats.length > 0 && (
              <section className="-mt-16 relative z-20 px-4 sm:px-6 pb-2">
                <Container size="default">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
                    {overlappingStats.map((stat, idx) => {
                      const themeMap = {
                        orange: {
                          wrap: 'bg-[#FB7336] text-white border-[#FB7336]',
                          title: 'text-white',
                          sub: 'text-white/90',
                          iconWrap: 'bg-white/20 text-white',
                        },
                        peach: {
                          wrap: 'bg-[#FFEAD0] text-[#242424] border-[#FB7336]/20',
                          title: 'text-[#242424]',
                          sub: 'text-[#555555]',
                          iconWrap: 'bg-[#FB7336]/15 text-[#FB7336]',
                        },
                        sage: {
                          wrap: 'bg-[#EAF4E2] text-[#242424] border-emerald-200/70',
                          title: 'text-[#242424]',
                          sub: 'text-[#555555]',
                          iconWrap: 'bg-emerald-700/10 text-emerald-700',
                        },
                      };
                      const theme = themeMap[stat.colorTheme] || Object.values(themeMap)[idx % 3];
                      const IconComp = stat.icon || Heart;

                      return (
                        <motion.div
                          key={stat.id || idx}
                          initial={{ opacity: 0, y: 24 }}
                          whileInView={{ opacity: 1, y: 0 }}
                          viewport={{ once: true, amount: 0.25 }}
                          transition={{ duration: 0.55, delay: idx * 0.08, ease: SMOOTH_EASE }}
                          whileHover={{ y: -4 }}
                          className={`rounded-2xl shadow-lg border p-6 sm:p-7 flex items-center gap-4 transition-shadow hover:shadow-xl ${theme.wrap}`}
                        >
                          <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${theme.iconWrap}`}>
                            <IconComp className="w-6 h-6" />
                          </div>
                          <div className="min-w-0">
                            <div className={`font-['Arial',_Helvetica,_sans-serif] text-2xl sm:text-3xl font-bold leading-none ${theme.title}`}>
                              <AnimatedCount value={stat.metric} />
                            </div>
                            <div className={`text-sm font-bold mt-1.5 truncate ${theme.title}`}>
                              {stat.title}
                            </div>
                            {stat.subtitle && (
                              <p className={`text-xs mt-0.5 line-clamp-1 ${theme.sub}`}>
                                {stat.subtitle}
                              </p>
                            )}
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                </Container>
              </section>
            )}

            {/* =================================================================
                3. "THE CHALLENGE / ABOUT" SPLIT EDITORIAL CARD
                ================================================================= */}
            {isSectionVisible('about') && (about.heading || about.paragraph1) && (
              <section id="about" className="pt-4 sm:pt-5 pb-4 sm:pb-5 bg-[#FFF9F5]">
                <Container size="default">
                  <motion.div
                    initial={{ opacity: 0, y: 14 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.1 }}
                    transition={{ duration: 0.5, ease: SMOOTH_EASE }}
                    className="text-center max-w-4xl mx-auto mb-4 sm:mb-5 space-y-2"
                  >
                    {about.accentTag && (
                      <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#FFEAD0] border border-[#FB7336]/25 text-[#FB7336] text-xs font-bold uppercase tracking-wider">
                        <span>{about.accentTag}</span>
                      </div>
                    )}

                    {about.heading && (
                      <h2 className="font-['Arial',_Helvetica,_sans-serif] text-3xl sm:text-4xl lg:text-[42px] font-bold text-[#242424] leading-tight">
                        {about.heading.split('.')[0]}
                        {about.heading.includes('.') && (
                          <>
                            .{' '}
                            <span className="text-[#FB7336] italic">
                              {about.heading.slice(about.heading.indexOf('.') + 1).trim()}
                            </span>
                          </>
                        )}
                      </h2>
                    )}

                    {about.operationsBadge && (
                      <p className="text-sm sm:text-base text-[#666666] font-medium">
                        {about.operationsBadge}
                      </p>
                    )}
                  </motion.div>

                  <motion.div
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.1 }}
                    transition={{ duration: 0.5, ease: SMOOTH_EASE }}
                    className="w-full rounded-3xl overflow-hidden shadow-lg border border-[#EEEEEE] bg-white grid grid-cols-1 lg:grid-cols-12"
                  >
                    {/* Left Photo */}
                    <div className="lg:col-span-5 relative h-[280px] sm:h-[340px] lg:h-auto lg:min-h-[430px] bg-[#FFEAD0]/40 overflow-hidden group">
                      {aboutFeaturePhoto ? (
                        <img
                          src={aboutFeaturePhoto}
                          alt={about.heading || 'About ZINMATT Foundation'}
                          loading="lazy"
                          decoding="async"
                          className="w-full h-full object-cover object-[center_20%] transition-transform duration-700 group-hover:scale-105"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <HeartHandshake className="w-12 h-12 text-[#FB7336]/40" />
                        </div>
                      )}
                    </div>

                    {/* Right Editorial White Surface */}
                    <div className="lg:col-span-7 p-7 sm:p-9 lg:p-11 flex flex-col justify-center space-y-4">
                      {about.heading && (
                        <h3 className="font-['Arial',_Helvetica,_sans-serif] text-2xl sm:text-[26px] lg:text-[28px] font-bold text-[#FB7336] leading-snug">
                          {about.heading}
                        </h3>
                      )}

                      <div className="space-y-3 text-sm sm:text-[15px] text-[#555555] leading-relaxed">
                        {(about.paragraph1 || about.descriptionParagraph1) && (
                          <p>{about.paragraph1 || about.descriptionParagraph1}</p>
                        )}
                        {(about.paragraph2 || about.descriptionParagraph2) && (
                          <p className="italic text-[#242424]/85 font-medium">
                            {about.paragraph2 || about.descriptionParagraph2}
                          </p>
                        )}
                      </div>

                      <div className="pt-2 flex flex-wrap items-center gap-5">
                        {about.ctaLabel && (
                          <Link
                            to={about.ctaLink || '/about'}
                            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-[#FB7336] to-[#FCC241] text-[#242424] font-bold text-sm shadow-md hover:shadow-lg hover:-translate-y-0.5 transition-all"
                          >
                            <span>{about.ctaLabel}</span>
                            <ArrowRight className="w-4 h-4" />
                          </Link>
                        )}

                        {(about.phone || about.phoneNumber) && (
                          <a
                            href={`tel:${(about.phone || about.phoneNumber).replace(/[^0-9+]/g, '')}`}
                            className="inline-flex items-center gap-3 group"
                          >
                            <div className="w-10 h-10 rounded-full bg-[#FFF0E8] text-[#FB7336] flex items-center justify-center group-hover:bg-[#FB7336] group-hover:text-white transition-colors">
                              <PhoneCall className="w-4 h-4" />
                            </div>
                            <div className="text-left">
                              {(about.inquiriesLabel || about.phoneLabel) && (
                                <div className="text-[11px] text-[#666666]">
                                  {about.inquiriesLabel || about.phoneLabel}
                                </div>
                              )}
                              <div className="font-bold text-sm text-[#242424] group-hover:text-[#FB7336] transition-colors">
                                {about.phone || about.phoneNumber}
                              </div>
                            </div>
                          </a>
                        )}
                      </div>
                    </div>
                  </motion.div>
                </Container>
              </section>
            )}

            {/* =================================================================
                4. "WHAT WE DO" — STICKY STACKING PROGRAM CARDS
                ================================================================= */}
            {isSectionVisible('initiatives') && displayedInitiatives.length > 0 && (
              <InitiativesStackSection
                initiativesSec={initiativesSec}
                displayedInitiatives={displayedInitiatives}
                cardPalettes={cardPalettes}
              />
            )}

            {/* =================================================================
                5. "CORE VALUES & FIELD METRICS" — SPLIT IMPACT SECTION
                ================================================================= */}
            {(isSectionVisible('pillars') || coreMetrics.length > 0 || displayedCoreValues.length > 0) && (
              <section className="relative py-6 sm:py-8 bg-[#FAF6EE] overflow-x-clip border-y border-[#EEEEEE]">
                {/* Organic Corner Accents */}
                <svg
                  className="pointer-events-none absolute top-0 right-0 w-64 h-64 text-[#FB7336]/10"
                  viewBox="0 0 200 200"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M200,0 L200,140 C150,130 110,95 90,50 C78,22 65,10 40,0 Z" />
                </svg>
                <svg
                  className="pointer-events-none absolute bottom-0 left-0 w-64 h-64 text-[#FCC241]/15"
                  viewBox="0 0 200 200"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M0,200 L0,60 C50,70 90,105 110,150 C122,178 135,190 160,200 Z" />
                </svg>

                <Container size="default" className="relative z-10">
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
                    {/* Left Large Field Photo */}
                    <motion.div
                      initial={{ opacity: 0, y: 14 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.08 }}
                      transition={{ duration: 0.5, ease: SMOOTH_EASE }}
                      className="lg:col-span-6"
                    >
                      <div className="relative rounded-3xl overflow-hidden shadow-xl border border-white bg-[#FFEAD0]/40 aspect-[4/3] group">
                        {coreFeaturePhoto && (
                          <img
                            src={coreFeaturePhoto}
                            alt={coreValuesSec.heading || 'ZINMATT Foundation Impact'}
                            loading="lazy"
                            decoding="async"
                            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                          />
                        )}
                        {coreValuesSec.imageBadge && (
                          <div className="absolute bottom-4 left-4 right-4 sm:right-auto bg-white/95 backdrop-blur-md px-4 py-2 rounded-xl border border-black/5 shadow-md text-xs font-bold text-[#242424] flex items-center gap-2">
                            <span className="w-2.5 h-2.5 rounded-full bg-[#FB7336] shrink-0" />
                            <span>{coreValuesSec.imageBadge}</span>
                          </div>
                        )}
                      </div>
                    </motion.div>

                    {/* Right Narrative + 2x2 Animated Count-Up Metrics */}
                    <motion.div
                      initial={{ opacity: 0, y: 14 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.08 }}
                      transition={{ duration: 0.5, ease: SMOOTH_EASE }}
                      className="lg:col-span-6 space-y-6"
                    >
                      {(coreValuesSec.pillTag || coreValuesSec.sectionTag) && (
                        <span className="inline-block px-3.5 py-1 rounded-full bg-[#FFEAD0] text-[#FB7336] text-xs font-bold uppercase tracking-wider">
                          {coreValuesSec.pillTag || coreValuesSec.sectionTag}
                        </span>
                      )}

                      {(coreValuesSec.heading || coreValuesSec.accentHighlight) && (
                        <h2 className="font-['Arial',_Helvetica,_sans-serif] text-3xl sm:text-4xl font-bold text-[#242424] leading-tight">
                          {coreValuesSec.heading}{' '}
                          {coreValuesSec.accentHighlight && (
                            <span className="text-[#FB7336] italic">
                              {coreValuesSec.accentHighlight}
                            </span>
                          )}
                        </h2>
                      )}

                      {coreValuesSec.subheading && (
                        <p className="text-sm sm:text-base text-[#555555] leading-relaxed">
                          {coreValuesSec.subheading}
                        </p>
                      )}

                      {coreMetrics.length > 0 && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                          {coreMetrics.map((m, idx) => (
                            <motion.div
                              key={m.id || idx}
                              whileHover={{ y: -4 }}
                              className="p-5 rounded-2xl bg-white border border-[#EEEEEE] shadow-sm hover:shadow-md transition-all"
                            >
                              <div className="font-['Arial',_Helvetica,_sans-serif] text-2xl sm:text-3xl font-bold text-[#FB7336]">
                                <AnimatedCount value={m.metric} />
                              </div>
                              <div className="font-bold text-sm text-[#242424] mt-1">{m.title}</div>
                              {m.subtitle && (
                                <p className="text-xs text-[#666666] mt-1 line-clamp-2">{m.subtitle}</p>
                              )}
                            </motion.div>
                          ))}
                        </div>
                      )}

                      {displayedCoreValues.length > 0 && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                          {displayedCoreValues.map((val) => {
                            const IconC = val.icon;
                            return (
                              <Link
                                key={val.id}
                                to={val.link}
                                className="flex items-center gap-2.5 p-3 rounded-xl bg-white/80 hover:bg-white border border-[#EEEEEE] text-xs font-semibold text-[#242424] hover:text-[#FB7336] transition-colors"
                              >
                                <IconC className="w-4 h-4 text-[#FB7336] shrink-0" />
                                <span className="truncate">{val.title}</span>
                              </Link>
                            );
                          })}
                        </div>
                      )}
                    </motion.div>
                  </div>
                </Container>
              </section>
            )}

            {/* =================================================================
                6. "STORIES & COMMUNITY" — 3-CARD CENTER-FOCUS CAROUSEL
                ================================================================= */}
            {isSectionVisible('stories') && displayedStoryItems.length > 0 && (
              <section
                id="stories"
                className="py-6 sm:py-8 bg-[#FFF9F5] overflow-x-clip"
                onMouseEnter={() => setIsCarouselPaused(true)}
                onMouseLeave={() => setIsCarouselPaused(false)}
              >
                <Container size="default">
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.6, ease: SMOOTH_EASE }}
                    className="text-center max-w-2xl mx-auto mb-5 space-y-2.5"
                  >
                    {storiesSec.pillTag && (
                      <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#FFEAD0] border border-[#FB7336]/25 text-[#FB7336] text-xs font-bold uppercase tracking-wider">
                        <span>{storiesSec.pillTag}</span>
                      </div>
                    )}
                    {storiesSec.heading && (
                      <h2 className="font-['Arial',_Helvetica,_sans-serif] text-3xl sm:text-4xl font-bold text-[#242424]">
                        {storiesSec.heading}
                      </h2>
                    )}
                    {storiesSec.subheading && (
                      <p className="text-sm sm:text-base text-[#666666]">{storiesSec.subheading}</p>
                    )}
                  </motion.div>

                  {/* Filter Pills */}
                  {displayedCategories.length > 1 && (
                    <div className="flex items-center justify-center flex-wrap gap-2 mb-6">
                      {displayedCategories.map((cat) => (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => setGalleryFilter(cat)}
                          className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                            galleryFilter === cat
                              ? 'bg-[#242424] text-white shadow-sm'
                              : 'bg-white text-[#666666] border border-[#EEEEEE] hover:border-[#FB7336]/40 hover:text-[#FB7336]'
                          }`}
                        >
                          {cat}
                        </button>
                      ))}
                    </div>
                  )}

                  {/* 3-Card Center-Focus Showcase */}
                  <div className="relative flex items-center justify-center gap-4">
                    {storyCount > 1 && (
                      <button
                        type="button"
                        aria-label="Previous story"
                        onClick={() => {
                          setStoryDirection(-1);
                          setActiveStoryIndex((prev) => (prev - 1 + storyCount) % storyCount);
                        }}
                        className="flex w-10 h-10 rounded-full bg-white border border-[#EEEEEE] shadow-md items-center justify-center text-[#242424] hover:text-[#FB7336] hover:border-[#FB7336]/40 transition-colors cursor-pointer shrink-0 z-20"
                      >
                        <ChevronLeft className="w-5 h-5" />
                      </button>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6 items-center w-full max-w-6xl mx-auto py-2">
                      {visibleTriplet.map(({ item, pos, idx }) => {
                        const isCenter = pos === 'center';
                        return (
                          <div
                            key={pos}
                            onClick={() => {
                              if (!isCenter) {
                                setStoryDirection(pos === 'right' ? 1 : -1);
                                setActiveStoryIndex(idx);
                              }
                            }}
                            className={`rounded-3xl overflow-hidden bg-white border border-[#EEEEEE] transition-all duration-300 ${
                              isCenter
                                ? 'md:scale-[1.04] opacity-100 shadow-2xl z-10 ring-2 ring-[#FB7336]/20'
                                : 'md:scale-95 opacity-55 shadow-sm cursor-pointer hover:opacity-80 hidden md:block'
                            }`}
                          >
                            <motion.div
                              key={item.id}
                              initial={{ opacity: 0.35, x: storyDirection * 18 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ duration: 0.28, ease: SMOOTH_EASE }}
                              className="will-change-transform transform-gpu"
                            >
                              <div className="relative h-56 sm:h-64 overflow-hidden bg-gray-100">
                                {item.image && (
                                  <img
                                    src={item.image}
                                    alt={item.title}
                                    loading="eager"
                                    decoding="async"
                                    className="w-full h-full object-cover"
                                  />
                                )}
                                {item.tag && (
                                  <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-white/95 text-[#FB7336] text-[10px] font-bold uppercase tracking-wider shadow-sm">
                                    {item.tag}
                                  </span>
                                )}
                              </div>
                              <div className="p-5 sm:p-6 space-y-2 min-h-[120px]">
                                <h3 className="font-['Arial',_Helvetica,_sans-serif] font-bold text-lg text-[#242424] line-clamp-1">
                                  {item.title}
                                </h3>
                                <p className="text-xs sm:text-sm text-[#666666] line-clamp-2 leading-relaxed">
                                  {item.description}
                                </p>
                              </div>
                            </motion.div>
                          </div>
                        );
                      })}
                    </div>

                    {storyCount > 1 && (
                      <button
                        type="button"
                        aria-label="Next story"
                        onClick={() => {
                          setStoryDirection(1);
                          setActiveStoryIndex((prev) => (prev + 1) % storyCount);
                        }}
                        className="flex w-10 h-10 rounded-full bg-white border border-[#EEEEEE] shadow-md items-center justify-center text-[#242424] hover:text-[#FB7336] hover:border-[#FB7336]/40 transition-colors cursor-pointer shrink-0 z-20"
                      >
                        <ChevronRight className="w-5 h-5" />
                      </button>
                    )}
                  </div>

                  {/* Pill CTA Button */}
                  {storiesSec.ctaLabel !== '' && (
                    <div className="mt-6 text-center">
                      <Link
                        to={storiesSec.ctaLink || '/gallery'}
                        className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-[#242424] text-white font-bold text-sm shadow-md hover:bg-[#FB7336] transition-colors"
                      >
                        <span>{storiesSec.ctaLabel || 'Explore All Stories & Gallery'}</span>
                        <ArrowRight className="w-4 h-4" />
                      </Link>
                    </div>
                  )}
                </Container>
              </section>
            )}

            {/* =================================================================
                7. MINIMALIST CENTERED QUOTE SECTION (MONGODB-DRIVEN)
                ================================================================= */}
            {featuredQuote && featuredQuote.quote && (
              <section className="py-6 sm:py-8 bg-white border-y border-[#EEEEEE]">
                <Container size="default">
                  <motion.div
                    initial={{ opacity: 0, y: 14 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.1 }}
                    transition={{ duration: 0.5, ease: SMOOTH_EASE }}
                    className="max-w-3xl mx-auto text-center space-y-3.5"
                  >
                    <div className="w-14 h-14 mx-auto rounded-full bg-[#FFF0E8] border border-[#FB7336]/20 flex items-center justify-center text-[#FB7336]">
                      <Quote className="w-6 h-6" />
                    </div>

                    <blockquote className="font-['Arial',_Helvetica,_sans-serif] italic text-xl sm:text-2xl lg:text-3xl font-bold text-[#242424] leading-snug">
                      &ldquo;{String(featuredQuote.quote || '').replace(/^["“]+|["”]+$/g, '')}&rdquo;
                    </blockquote>

                    <div className="text-sm sm:text-base font-bold text-[#FB7336]">
                      &mdash; {featuredQuote.authorName || featuredQuote.name}
                      {(featuredQuote.authorRole || featuredQuote.role) && (
                        <span className="font-normal text-[#666666]">
                          , {featuredQuote.authorRole || featuredQuote.role}
                        </span>
                      )}
                    </div>

                    {testimonialItems.length > 1 && (
                      <div className="pt-2 flex items-center justify-center gap-2">
                        {testimonialItems.map((t, idx) => (
                          <button
                            key={t.id || idx}
                            type="button"
                            aria-label={`View quote ${idx + 1}`}
                            onClick={() => setActiveTestimonialIndex(idx)}
                            className={`h-2 rounded-full transition-all cursor-pointer ${
                              safeTestimonialIdx === idx
                                ? 'w-6 bg-[#FB7336]'
                                : 'w-2 bg-[#EEEEEE] hover:bg-[#FB7336]/40'
                            }`}
                          />
                        ))}
                      </div>
                    )}
                  </motion.div>
                </Container>
              </section>
            )}

            {/* =================================================================
                8. ASYMMETRIC BENTO PHOTO & DONATION GRID
                ================================================================= */}
            {(bentoSec.leftPhotoUrl || bentoSec.leftHeadline || bentoSec.donateHeadline) && (
              <section className="py-6 sm:py-8 bg-[#FFF9F5]">
                <Container size="default">
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-stretch">
                    {/* Left Tall Portrait Card */}
                    <motion.div
                      initial={{ opacity: 0, y: 14 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.08 }}
                      transition={{ duration: 0.5, ease: SMOOTH_EASE }}
                      className="lg:col-span-6 relative rounded-3xl overflow-hidden min-h-[380px] sm:min-h-[480px] shadow-lg bg-[#242424] group"
                    >
                      {bentoSec.leftPhotoUrl && (
                        <img
                          src={bentoSec.leftPhotoUrl}
                          alt={bentoSec.leftHeadline || 'Be the reason someone smiles'}
                          loading="lazy"
                          decoding="async"
                          className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                        />
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent" />
                      <div className="relative z-10 h-full flex flex-col justify-end p-7 sm:p-10">
                        <h3 className="font-['Arial',_Helvetica,_sans-serif] text-2xl sm:text-4xl font-bold text-white leading-tight">
                          {bentoSec.leftHeadline || 'Be the Reason'}{' '}
                          {bentoSec.leftAccentText && (
                            <span className="text-[#FCC241] italic">{bentoSec.leftAccentText}</span>
                          )}
                        </h3>
                        {bentoSec.leftSubtext && (
                          <p className="text-sm text-gray-200 mt-2 max-w-md">
                            {bentoSec.leftSubtext}
                          </p>
                        )}
                      </div>
                    </motion.div>

                    {/* Right Column: Top 2 Square Photos + Bottom Orange CTA Card */}
                    <div className="lg:col-span-6 flex flex-col gap-5 sm:gap-6">
                      <div className="grid grid-cols-2 gap-4 sm:gap-6">
                        {[bentoSec.rightPhoto1Url, bentoSec.rightPhoto2Url].map((imgUrl, idx) => (
                          <motion.div
                            key={`bento-sq-${idx}`}
                            initial={{ opacity: 0, y: 14 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true, amount: 0.08 }}
                            transition={{ duration: 0.45, delay: idx * 0.06, ease: SMOOTH_EASE }}
                            className="relative aspect-square rounded-3xl overflow-hidden shadow-md bg-[#FFEAD0]/50 group"
                          >
                            {imgUrl ? (
                              <img
                                src={imgUrl}
                                alt={`Field highlight ${idx + 1}`}
                                loading="lazy"
                                decoding="async"
                                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center">
                                <Heart className="w-8 h-8 text-[#FB7336]/40" />
                              </div>
                            )}
                          </motion.div>
                        ))}
                      </div>

                      {/* Bottom Vibrant Orange CTA Card */}
                      <motion.div
                        initial={{ opacity: 0, y: 14 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 0.08 }}
                        transition={{ duration: 0.5, ease: SMOOTH_EASE }}
                        className="flex-1 rounded-3xl bg-[#FB7336] text-white p-7 sm:p-8 shadow-lg flex flex-col justify-between gap-5"
                      >
                        <div className="space-y-2">
                          {(bentoSec.donateMetric || bentoSec.donateMetricLabel) && (
                            <div className="font-['Arial',_Helvetica,_sans-serif] text-3xl sm:text-4xl font-bold text-[#FFEAD0]">
                              {bentoSec.donateMetric && <AnimatedCount value={bentoSec.donateMetric} />}{' '}
                              {bentoSec.donateMetricLabel && (
                                <span className="text-base font-semibold text-white/90">
                                  {bentoSec.donateMetricLabel}
                                </span>
                              )}
                            </div>
                          )}
                          <h3 className="font-['Arial',_Helvetica,_sans-serif] text-xl sm:text-2xl font-bold text-white leading-snug">
                            {bentoSec.donateHeadline || 'Every Contribution Can Change a Life Today.'}
                          </h3>
                        </div>

                        <button
                          type="button"
                          onClick={() => openDonateModal()}
                          className="w-full py-3.5 px-6 rounded-full bg-white text-[#242424] font-bold text-sm sm:text-base shadow-md hover:bg-[#FFF9F5] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
                        >
                          <span>{bentoSec.donateButtonLabel || 'Start Donate'}</span>
                          <ArrowRight className="w-4 h-4" />
                        </button>
                      </motion.div>
                    </div>
                  </div>
                </Container>
              </section>
            )}

            {/* =================================================================
                9. FULL-WIDTH BOTTOM MOVEMENT BANNER
                ================================================================= */}
            {(isSectionVisible('trust_strip') || isSectionVisible('get_involved')) && (
              <section className="relative py-16 sm:py-20 lg:py-24 bg-gradient-to-r from-[#FB7336] via-[#FF8C3B] to-[#FCC241] text-white overflow-hidden">
                {/* Subtle White Corner Accents */}
                <svg
                  className="pointer-events-none absolute top-0 left-0 w-56 h-56 text-white/15"
                  viewBox="0 0 200 200"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M0,0 L160,0 C130,30 95,60 65,105 C40,145 20,175 0,190 Z" />
                </svg>
                <svg
                  className="pointer-events-none absolute bottom-0 right-0 w-56 h-56 text-white/15"
                  viewBox="0 0 200 200"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M200,200 L40,200 C70,170 105,140 135,95 C160,55 180,25 200,10 Z" />
                </svg>

                <Container size="default" className="relative z-10 text-center">
                  <motion.div
                    initial={{ opacity: 0, y: 14 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.08 }}
                    transition={{ duration: 0.5, ease: SMOOTH_EASE }}
                    className="max-w-3xl mx-auto space-y-5"
                  >
                    <span className="inline-block px-4 py-1.5 rounded-full bg-[#242424] text-white text-xs font-bold uppercase tracking-wider shadow-sm">
                      {getInvolvedSec.pillTag || 'JOIN THE MOVEMENT'}
                    </span>

                    <h2 className="font-['Arial',_Helvetica,_sans-serif] text-3xl sm:text-4xl lg:text-5xl font-bold text-white leading-tight">
                      {getInvolvedSec.heading || trustStrip.headline || 'Make a Difference Today'}
                    </h2>

                    {(trustStrip.subheadline || getInvolvedSec.subheading) && (
                      <p className="text-sm sm:text-base lg:text-lg text-white/95 max-w-2xl mx-auto leading-relaxed">
                        {trustStrip.subheadline || getInvolvedSec.subheading}
                      </p>
                    )}

                    <div className="pt-3 flex flex-wrap items-center justify-center gap-4">
                      <Link
                        to="/get-involved"
                        className="px-7 py-3.5 rounded-full bg-[#242424] text-white font-bold text-sm sm:text-base shadow-lg hover:bg-black transition-all"
                      >
                        {getInvolvedSec.primaryBtnLabel || 'Volunteer with ZINMATT'}
                      </Link>
                      <button
                        type="button"
                        onClick={() => openDonateModal()}
                        className="px-7 py-3.5 rounded-full bg-white text-[#242424] font-bold text-sm sm:text-base shadow-lg hover:bg-[#FFF9F5] transition-all inline-flex items-center gap-2 cursor-pointer"
                      >
                        <span>{trustStrip.buttonText || 'Donate Now'}</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </motion.div>
                </Container>
              </section>
            )}
          </>
        )}
      </main>

      <Footer />
    </div>
  );
}
