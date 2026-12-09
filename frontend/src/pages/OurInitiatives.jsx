import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Link, useSearchParams, useLocation } from 'react-router-dom';
import Lenis from 'lenis';
import { motion, useScroll, useTransform, useInView } from 'framer-motion';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import Container from '../components/ui/Container';
import BannerImage from '../components/ui/BannerImage';
import api from '../lib/api';
import { useDonateModal } from '../context/DonateModalContext';
import {
  Heart,
  BookOpen,
  Eye,
  HeartHandshake,
  Leaf,
  Users,
  GraduationCap,
  Building2,
  CheckCircle2,
  ArrowRight,
  Compass,
  Layers,
  Sparkles,
  Award,
  ShieldCheck,
  Quote,
} from 'lucide-react';

const SMOOTH_EASE = [0.22, 1, 0.36, 1];

const ICON_MAP = {
  BookOpen,
  Eye,
  HeartHandshake,
  Heart,
  Leaf,
  Users,
  GraduationCap,
  Building2,
  Compass,
  Layers,
  Sparkles,
  Award,
  ShieldCheck,
};

const resolveIcon = (name, Fallback = Users) => ICON_MAP[name] || Fallback;

const CARD_THEME_MAP = {
  orange: {
    bg: 'bg-[#FF9514]',
    titleColor: 'text-white',
    subtitleColor: 'text-[#FFF4D6]',
    bodyColor: 'text-white/95',
    checkColor: 'text-white',
    pillBg: 'bg-white/20 text-white border-white/25',
  },
  cream: {
    bg: 'bg-[#FFF2D6]',
    titleColor: 'text-[#242424]',
    subtitleColor: 'text-[#FB7336]',
    bodyColor: 'text-[#242424]/80',
    checkColor: 'text-[#FB7336]',
    pillBg: 'bg-[#FB7336]/12 text-[#FB7336] border-[#FB7336]/20',
  },
  peach: {
    bg: 'bg-[#FFE4C4]',
    titleColor: 'text-[#242424]',
    subtitleColor: 'text-[#FB7336]',
    bodyColor: 'text-[#242424]/80',
    checkColor: 'text-[#FB7336]',
    pillBg: 'bg-white/80 text-[#FB7336] border-[#FB7336]/20',
  },
  sage: {
    bg: 'bg-[#EAF4E2]',
    titleColor: 'text-[#242424]',
    subtitleColor: 'text-[#2E6B3E]',
    bodyColor: 'text-[#242424]/80',
    checkColor: 'text-[#2E6B3E]',
    pillBg: 'bg-white/80 text-[#2E6B3E] border-[#2E6B3E]/20',
  },
};

const CARD_THEME_FALLBACKS = [
  CARD_THEME_MAP.orange,
  CARD_THEME_MAP.cream,
  CARD_THEME_MAP.peach,
  CARD_THEME_MAP.sage,
];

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

function AnimatedCount({ value }) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, amount: 0.3 });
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

  if (!match || !targetNum) {
    return <span ref={ref}>{raw}</span>;
  }

  return (
    <span ref={ref} className="tabular-nums">
      {prefix}
      {displayNum.toLocaleString('en-IN')}
      {suffix}
    </span>
  );
}

function StickyInitiativeCard({ card, index, totalCards }) {
  const cardRef = useRef(null);
  const isLast = index === totalCards - 1;
  const theme =
    CARD_THEME_MAP[card.theme] || CARD_THEME_FALLBACKS[index % CARD_THEME_FALLBACKS.length];

  const { scrollYProgress } = useScroll({
    target: cardRef,
    offset: ['start 96px', 'end 96px'],
  });

  const scale = useTransform(scrollYProgress, [0, 1], [1, isLast ? 1 : 0.96]);
  const bullets = Array.isArray(card.bullets) ? card.bullets.filter(Boolean) : [];
  const stickyTopOffset = 92 + Math.min(index, 5) * 12;

  return (
    <div ref={cardRef} style={{ top: `${stickyTopOffset}px` }} className="sticky w-full">
      <motion.article
        style={{ scale }}
        className={`origin-top rounded-3xl overflow-hidden shadow-xl border border-black/5 ${theme.bg} transition-shadow duration-300`}
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch min-h-[400px] lg:min-h-[440px]">
          <div className="lg:col-span-6 p-7 sm:p-10 lg:p-12 flex flex-col justify-between gap-6">
            <div className="space-y-4">
              {(card.badge || card.category) && (
                <div className="flex flex-wrap items-center gap-2.5">
                  {card.badge && (
                    <span
                      className={`inline-flex items-center px-3 py-1 rounded-full border text-[11px] font-bold uppercase tracking-wider ${theme.pillBg}`}
                    >
                      {card.badge}
                    </span>
                  )}
                  {card.category && (
                    <span className={`text-sm font-semibold italic ${theme.subtitleColor}`}>
                      {card.category}
                    </span>
                  )}
                </div>
              )}

              <h3
                className={`font-['Arial',_Helvetica,_sans-serif] text-2xl sm:text-3xl lg:text-[34px] font-bold leading-tight ${theme.titleColor}`}
              >
                {card.title}
              </h3>

              {card.subtitle && (
                <p className={`text-sm font-semibold italic ${theme.subtitleColor}`}>
                  {card.subtitle}
                </p>
              )}

              {card.description && (
                <p className={`text-sm sm:text-base leading-relaxed ${theme.bodyColor}`}>
                  {card.description}
                </p>
              )}

              {bullets.length > 0 && (
                <ul className="space-y-2 pt-1">
                  {bullets.map((bullet, bIdx) => (
                    <li key={bIdx} className="flex items-start gap-2.5 text-sm leading-snug">
                      <CheckCircle2 className={`w-4 h-4 shrink-0 mt-0.5 ${theme.checkColor}`} />
                      <span className={`font-medium ${theme.bodyColor}`}>{bullet}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          <div className="lg:col-span-6 relative min-h-[280px] sm:min-h-[340px] lg:min-h-full overflow-hidden bg-[#1A1614]/10 group">
            {card.imageUrl ? (
              <img
                src={card.imageUrl}
                alt={card.title || 'ZINMATT initiative'}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover absolute inset-0 transition-transform duration-700 group-hover:scale-105"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <Heart className="w-12 h-12 text-[#FB7336]/40" />
              </div>
            )}

            <div
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent"
              aria-hidden="true"
            />

            {card.ctaLabel && (
              <div className="absolute inset-x-0 bottom-6 flex justify-center px-4">
                <Link
                  to={card.ctaLink || '/get-involved'}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white text-[#242424] hover:bg-[#FFF9F5] text-xs font-bold uppercase tracking-wider shadow-lg hover:shadow-xl transition-all duration-300 group/btn"
                >
                  <span>{card.ctaLabel}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#FB7336] transition-transform group-hover/btn:translate-x-1" />
                </Link>
              </div>
            )}
          </div>
        </div>
      </motion.article>
    </div>
  );
}

export default function OurInitiatives() {
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();
  const { openDonateModal } = useDonateModal();

  const [config, setConfig] = useState(null);
  const [activeCategory, setActiveCategory] = useState('All');
  const [isLoading, setIsLoading] = useState(true);
  const lenisRef = useRef(null);

  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 0.95,
      touchMultiplier: 1.5,
    });
    lenisRef.current = lenis;

    let rafId;
    function raf(time) {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    }
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  // Load 100% strictly from MongoDB /api/initiatives-config
  useEffect(() => {
    let isMounted = true;
    setIsLoading(true);

    api
      .get('/api/initiatives-config')
      .then((res) => {
        if (isMounted && res) {
          setConfig(res.config || res);
        }
      })
      .catch((err) => {
        console.warn('[OurInitiatives] Failed to load config:', err);
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const hero = config?.hero || {};
  const heroCards = Array.isArray(hero.cards) ? hero.cards : [];
  const coreInitiatives = config?.coreInitiatives || {};
  const allInitCards = useMemo(
    () =>
      Array.isArray(coreInitiatives.cards)
        ? coreInitiatives.cards.filter((c) => c && c.visible !== false)
        : [],
    [coreInitiatives.cards]
  );

  const uniqueCategories = useMemo(() => {
    const cats = [];
    allInitCards.forEach((c) => {
      const cat = String(c.category || '').trim();
      if (cat && !cats.includes(cat)) cats.push(cat);
    });
    return cats;
  }, [allInitCards]);

  useEffect(() => {
    const urlTab = searchParams.get('tab') || searchParams.get('cause') || location.hash?.replace('#', '');
    if (urlTab && uniqueCategories.length > 0) {
      const match = uniqueCategories.find((c) =>
        c.toLowerCase().replace(/[^a-z0-9]/g, '').includes(urlTab.toLowerCase().replace(/[^a-z0-9]/g, ''))
      );
      if (match) setActiveCategory(match);
    }
  }, [searchParams, location.hash, uniqueCategories]);

  const displayedInitiatives = useMemo(() => {
    if (activeCategory === 'All') return allInitCards;
    return allInitCards.filter((c) => String(c.category || '').trim() === activeCategory);
  }, [allInitCards, activeCategory]);

  const systemic = config?.systemicDelivery || {};
  const methodologyItems = Array.isArray(systemic.items) ? systemic.items : [];
  const miniStats = Array.isArray(systemic.miniStats) ? systemic.miniStats : [];

  const quoteSec = config?.quoteSection || {};
  const bentoSec = config?.bentoSection || {};
  const bentoCards = Array.isArray(bentoSec.cards) ? bentoSec.cards : [];
  const bottomCta = config?.bottomCta || {};

  const { primary: heroTitlePrimary, accent: heroTitleAccent } = splitHeadlineAccent(
    hero.headline || ''
  );

  const stripThemeMap = {
    orange: {
      bg: 'bg-[#FF9514] text-white',
      tag: 'text-white/85',
      sub: 'text-white/90',
    },
    peach: {
      bg: 'bg-[#FFEAD0] text-[#242424]',
      tag: 'text-[#FB7336]',
      sub: 'text-[#242424]/75',
    },
    sage: {
      bg: 'bg-[#EAF4E2] text-[#242424]',
      tag: 'text-[#2E6B3E]',
      sub: 'text-[#242424]/75',
    },
  };

  const ctaBgClass =
    bottomCta.accentStyle === 'dark'
      ? 'bg-gradient-to-br from-[#242424] via-[#2C2521] to-[#1A1614]'
      : bottomCta.accentStyle === 'orange'
      ? 'bg-[#FB7336]'
      : 'bg-gradient-to-r from-[#FB7336] via-[#FF9514] to-[#FCC241]';

  const scrollToInitiatives = () => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo('#initiatives-list', { offset: -70 });
    } else {
      document.getElementById('initiatives-list')?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#242424] font-['Inter',_sans-serif] overflow-x-clip">
      <Navbar />

      <main className="flex-1 overflow-x-clip">
        {/* ================================================================
            1. FULL-BLEED EDITORIAL HERO BANNER
           ================================================================ */}
        <section className="relative w-full min-h-[75vh] flex items-center overflow-hidden bg-[#1A1614] pb-14">
          {hero.bannerImageUrl && (
            <div className="absolute inset-0 w-full h-full pointer-events-none">
              <BannerImage
                src={hero.bannerImageUrl}
                alt={hero.headline || 'ZINMATT Foundation Initiatives'}
                skeletonClassName="bg-[#1A1614]"
                className="w-full h-full object-cover object-[center_22%] select-none"
              />
            </div>
          )}

          <div
            className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#1A1614]/92 via-[#1A1614]/68 to-[#1A1614]/20"
            aria-hidden="true"
          />

          <Container className="relative z-10 py-20 sm:py-24">
            {isLoading ? (
              <div className="max-w-2xl space-y-4 animate-pulse">
                <div className="h-7 w-40 rounded-full bg-white/15" />
                <div className="h-12 w-full rounded-xl bg-white/15" />
                <div className="h-5 w-5/6 rounded bg-white/15" />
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
                {hero.pillTag && (
                  <motion.div
                    variants={{
                      hidden: { opacity: 0, y: 18 },
                      visible: { opacity: 1, y: 0, transition: { duration: 0.55, ease: SMOOTH_EASE } },
                    }}
                  >
                    <span className="inline-flex items-center px-4 py-1.5 rounded-full bg-[#FB7336] text-white text-xs font-bold uppercase tracking-wider shadow-md">
                      <span>{hero.pillTag}</span>
                    </span>
                  </motion.div>
                )}

                {hero.headline && (
                  <motion.h1
                    variants={{
                      hidden: { opacity: 0, y: 24 },
                      visible: { opacity: 1, y: 0, transition: { duration: 0.65, ease: SMOOTH_EASE } },
                    }}
                    className="font-['Arial',_Helvetica,_sans-serif] text-3xl sm:text-5xl lg:text-[56px] font-bold leading-[1.12] tracking-tight text-white"
                  >
                    {heroTitlePrimary}
                    {heroTitleAccent && (
                      <>
                        {' '}
                        <span className="text-[#FF9514] italic font-bold">{heroTitleAccent}</span>
                      </>
                    )}
                  </motion.h1>
                )}

                {hero.subheadline && (
                  <motion.p
                    variants={{
                      hidden: { opacity: 0, y: 20 },
                      visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: SMOOTH_EASE } },
                    }}
                    className="text-base sm:text-lg text-gray-200 max-w-2xl leading-relaxed"
                  >
                    {hero.subheadline}
                  </motion.p>
                )}

                <motion.div
                  variants={{
                    hidden: { opacity: 0, y: 18 },
                    visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: SMOOTH_EASE } },
                  }}
                  className="pt-2 flex flex-wrap items-center gap-3.5"
                >
                  {hero.primaryBtnLabel && (
                    <button
                      type="button"
                      onClick={scrollToInitiatives}
                      className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-gradient-to-r from-[#FB7336] to-[#FCC241] text-[#242424] font-bold text-sm shadow-lg hover:brightness-105 cursor-pointer"
                    >
                      <span>{hero.primaryBtnLabel}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  )}

                  {hero.secondaryBtnLabel && (
                    <Link
                      to="/get-involved"
                      className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-white/10 backdrop-blur-md border border-white/35 text-white font-semibold text-sm hover:bg-white/20 transition-colors"
                    >
                      <span>{hero.secondaryBtnLabel}</span>
                    </Link>
                  )}
                </motion.div>
              </motion.div>
            )}
          </Container>
        </section>

        {/* ================================================================
            2. OVERLAPPING HERO METRIC CARDS
           ================================================================ */}
        {heroCards.length > 0 && (
          <section className="relative z-20 -mt-16 pb-4">
            <Container>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6">
                {heroCards.map((item, idx) => {
                  const theme =
                    stripThemeMap[item.colorTheme] || Object.values(stripThemeMap)[idx % 3];
                  const IconComp = resolveIcon(item.icon, Users);
                  return (
                    <motion.div
                      key={item.id || idx}
                      initial={{ opacity: 0, y: 28 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.25 }}
                      transition={{ duration: 0.55, delay: idx * 0.08, ease: SMOOTH_EASE }}
                      whileHover={{ y: -4 }}
                      className={`rounded-2xl shadow-lg p-7 sm:p-8 flex items-center gap-4 transition-shadow hover:shadow-xl ${theme.bg}`}
                    >
                      <div className="w-12 h-12 rounded-2xl bg-black/10 flex items-center justify-center shrink-0">
                        <IconComp className="w-6 h-6" />
                      </div>
                      <div className="min-w-0">
                        <div className="font-['Arial',_Helvetica,_sans-serif] text-2xl sm:text-3xl font-bold tracking-tight leading-none">
                          <AnimatedCount value={item.metric} />
                        </div>
                        <div className={`text-sm font-bold mt-1.5 ${theme.tag}`}>
                          {item.title}
                        </div>
                        {item.subtitle && (
                          <p className={`text-xs mt-0.5 line-clamp-1 ${theme.sub}`}>
                            {item.subtitle}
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

        {/* ================================================================
            3. CORE INITIATIVES HEADER, FILTER PILLS & STICKY STACKING CARDS
           ================================================================ */}
        <section id="initiatives-list" className="pt-6 pb-8 bg-white">
          <Container className="space-y-7">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.6, ease: SMOOTH_EASE }}
              className="text-center max-w-3xl mx-auto space-y-3"
            >
              {coreInitiatives.pillTag && (
                <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#FFEAD0] text-[#FB7336] text-xs font-bold uppercase tracking-wider">
                  <Layers className="w-3.5 h-3.5" />
                  <span>{coreInitiatives.pillTag}</span>
                </span>
              )}
              {coreInitiatives.heading && (
                <h2 className="font-['Arial',_Helvetica,_sans-serif] text-2xl sm:text-3xl lg:text-4xl font-bold text-[#242424]">
                  {coreInitiatives.heading}
                </h2>
              )}
              {coreInitiatives.subheading && (
                <p className="text-sm sm:text-base text-[#242424]/75">
                  {coreInitiatives.subheading}
                </p>
              )}
            </motion.div>

            {/* Filter Pills derived strictly from existing categories */}
            {uniqueCategories.length > 0 && (
              <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setActiveCategory('All');
                    setSearchParams({}, { replace: true });
                  }}
                  className={`px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                    activeCategory === 'All'
                      ? 'bg-[#242424] text-white shadow-md'
                      : 'bg-[#FFF9F5] text-[#242424] border border-[#FFEAD0] hover:border-[#FB7336]'
                  }`}
                >
                  All Core Pillars
                </button>
                {uniqueCategories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      setActiveCategory(cat);
                      setSearchParams({ tab: cat }, { replace: true });
                    }}
                    className={`px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                      activeCategory === cat
                        ? 'bg-gradient-to-r from-[#FB7336] to-[#FF9514] text-white shadow-md'
                        : 'bg-[#FFF9F5] text-[#242424] border border-[#FFEAD0] hover:border-[#FB7336] hover:text-[#FB7336]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            )}

            {/* Sticky Stacking Cards */}
            {displayedInitiatives.length > 0 ? (
              <div className="space-y-8 sm:space-y-12 pt-2">
                {displayedInitiatives.map((card, idx) => (
                  <StickyInitiativeCard
                    key={card.id || `${card.title}-${idx}`}
                    card={card}
                    index={idx}
                    totalCards={displayedInitiatives.length}
                  />
                ))}
              </div>
            ) : (
              !isLoading && (
                <div className="rounded-3xl bg-[#FFF9F5] border border-[#FFEAD0] p-10 text-center text-sm text-[#242424]/70">
                  No active initiatives match this filter.
                </div>
              )
            )}
          </Container>
        </section>

        {/* ================================================================
            4. SYSTEMIC DELIVERY SPOTLIGHT + 6-STAT MINI GRID
           ================================================================ */}
        {(systemic.heading || systemic.description || miniStats.length > 0) && (
          <section className="bg-[#FFF8EE] py-6 md:py-10 border-y border-[#FFEAD0]/70">
            <Container className="space-y-8">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
                <motion.div
                  initial={{ opacity: 0, x: -24 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.65, ease: SMOOTH_EASE }}
                  className="lg:col-span-6 space-y-5"
                >
                  {systemic.pillTag && (
                    <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#FFEAD0] text-[#FB7336] text-xs font-bold uppercase tracking-wider">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      <span>{systemic.pillTag}</span>
                    </span>
                  )}

                  {(systemic.heading || systemic.accentHighlight) && (
                    <h2 className="font-['Arial',_Helvetica,_sans-serif] text-3xl sm:text-4xl font-bold text-[#242424] leading-tight">
                      {systemic.heading}{' '}
                      {systemic.accentHighlight && (
                        <span className="text-[#FB7336] italic">{systemic.accentHighlight}</span>
                      )}
                    </h2>
                  )}

                  {systemic.description && (
                    <p className="text-base text-[#242424]/75 leading-relaxed">
                      {systemic.description}
                    </p>
                  )}

                  {methodologyItems.length > 0 && (
                    <ul className="space-y-3 pt-1">
                      {methodologyItems.map((step, sIdx) => (
                        <li key={step.id || sIdx} className="flex items-start gap-3">
                          <CheckCircle2 className="w-5 h-5 text-[#FB7336] shrink-0 mt-0.5" />
                          <div className="text-sm leading-snug">
                            <span className="font-bold text-[#242424]">{step.title}</span>
                            {step.highlightStat && (
                              <span className="text-[#242424]/65"> — {step.highlightStat}</span>
                            )}
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}

                  {systemic.ctaLabel && (
                    <div className="pt-2">
                      <Link
                        to={systemic.ctaLink || '/impact'}
                        className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-gradient-to-r from-[#FB7336] to-[#FF9514] text-white text-sm font-bold shadow-md hover:shadow-lg transition-all group"
                      >
                        <span>{systemic.ctaLabel}</span>
                        <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                      </Link>
                    </div>
                  )}
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, x: 24 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.65, ease: SMOOTH_EASE }}
                  className="lg:col-span-6"
                >
                  <div className="rounded-3xl overflow-hidden shadow-lg aspect-[4/3] bg-white">
                    {systemic.featureImageUrl && (
                      <img
                        src={systemic.featureImageUrl}
                        alt={systemic.heading || 'ZINMATT field operations'}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover transition-transform duration-700 hover:scale-[1.03]"
                      />
                    )}
                  </div>
                </motion.div>
              </div>

              {/* 6-Stat Mini Grid */}
              {miniStats.length > 0 && (
                <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
                  {miniStats.map((stat, idx) => {
                    const isSage = idx % 2 === 1;
                    const StatIcon = resolveIcon(stat.icon, Users);
                    return (
                      <motion.div
                        key={stat.id || idx}
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 0.2 }}
                        transition={{ duration: 0.5, delay: idx * 0.06, ease: SMOOTH_EASE }}
                        whileHover={{ y: -4 }}
                        className={`rounded-2xl p-6 sm:p-7 border border-black/5 shadow-xs transition-shadow hover:shadow-md ${
                          isSage ? 'bg-[#E6F3E6]' : 'bg-[#FFF4D6]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 mb-2">
                          <div className="font-['Arial',_Helvetica,_sans-serif] text-2xl sm:text-3xl lg:text-4xl font-bold text-[#242424]">
                            <AnimatedCount value={stat.value} />
                          </div>
                          <StatIcon className="w-5 h-5 text-[#FB7336] shrink-0" />
                        </div>
                        <p className="text-xs sm:text-sm font-bold text-[#242424] leading-snug">
                          {stat.label}
                        </p>
                        {stat.subtext && (
                          <p className="text-[11px] text-[#242424]/70 mt-0.5">{stat.subtext}</p>
                        )}
                      </motion.div>
                    );
                  })}
                </div>
              )}
            </Container>
          </section>
        )}

        {/* ================================================================
            5. QUOTE + BENTO PHOTO & DONATION GRID
           ================================================================ */}
        {(quoteSec.quote || bentoCards.length > 0 || bentoSec.donateHeading) && (
          <section className="bg-white py-8 md:py-10">
            <Container className="space-y-8">
              {quoteSec.quote && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ duration: 0.6, ease: SMOOTH_EASE }}
                  className="max-w-3xl mx-auto text-center space-y-2"
                >
                  <Quote className="w-8 h-8 text-[#FB7336]/40 mx-auto mb-2" />
                  <p className="font-['Arial',_Helvetica,_sans-serif] text-2xl sm:text-3xl lg:text-[34px] font-bold italic leading-snug text-[#242424]">
                    &ldquo;{quoteSec.quote}&rdquo;
                  </p>
                  {(quoteSec.authorName || quoteSec.authorRole) && (
                    <p className="font-['Arial',_Helvetica,_sans-serif] text-lg sm:text-xl font-bold italic text-[#FB7336]">
                      &mdash; {quoteSec.authorName}
                      {quoteSec.authorRole && (
                        <span className="font-normal text-[#666666] text-base">
                          , {quoteSec.authorRole}
                        </span>
                      )}
                    </p>
                  )}
                </motion.div>
              )}

              {(bentoCards.length > 0 || bentoSec.donateHeading) && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
                  {/* Left Tall Feature Card from bentoCards[0] */}
                  {bentoCards[0] && (
                    <motion.div
                      initial={{ opacity: 0, y: 24 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.2 }}
                      transition={{ duration: 0.65, ease: SMOOTH_EASE }}
                      whileHover={{ y: -4 }}
                      className="lg:col-span-6 relative rounded-3xl overflow-hidden min-h-[420px] lg:min-h-[540px] shadow-xl group bg-[#242424]"
                    >
                      {bentoCards[0].imageUrl && (
                        <img
                          src={bentoCards[0].imageUrl}
                          alt={bentoCards[0].title || 'ZINMATT Foundation'}
                          loading="lazy"
                          decoding="async"
                          className="w-full h-full object-cover absolute inset-0 transition-transform duration-700 group-hover:scale-105"
                        />
                      )}
                      <div
                        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent"
                        aria-hidden="true"
                      />
                      <div className="absolute inset-x-0 bottom-0 p-8 sm:p-10 text-left space-y-2">
                        {bentoCards[0].tag && (
                          <span className="inline-block px-3 py-1 rounded-full bg-white/15 backdrop-blur-md text-[#FCC241] text-xs font-bold uppercase tracking-wider">
                            {bentoCards[0].tag}
                          </span>
                        )}
                        <h3 className="font-['Arial',_Helvetica,_sans-serif] text-2xl sm:text-4xl font-bold text-white leading-tight">
                          {bentoCards[0].title}
                        </h3>
                        {bentoCards[0].metricLabel && (
                          <p className="text-sm font-semibold text-[#FFEAD0]">
                            {bentoCards[0].metricLabel}
                          </p>
                        )}
                      </div>
                    </motion.div>
                  )}

                  {/* Right Column: Additional Bento Square Photos + Donate Card */}
                  <div className="lg:col-span-6 flex flex-col gap-6">
                    {bentoCards.slice(1).length > 0 && (
                      <div className="grid grid-cols-2 gap-5 sm:gap-6">
                        {bentoCards.slice(1).map((photo, pIdx) => (
                          <motion.div
                            key={photo.id || pIdx}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true, amount: 0.2 }}
                            transition={{ duration: 0.55, delay: pIdx * 0.08, ease: SMOOTH_EASE }}
                            whileHover={{ y: -4 }}
                            className="relative aspect-square rounded-3xl overflow-hidden shadow-md group bg-[#FFF9F5]"
                          >
                            {photo.imageUrl && (
                              <img
                                src={photo.imageUrl}
                                alt={photo.title}
                                loading="lazy"
                                decoding="async"
                                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                              />
                            )}
                            <div
                              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent"
                              aria-hidden="true"
                            />
                            <div className="absolute bottom-4 left-4 right-4 text-left space-y-1">
                              {photo.tag && (
                                <span className="inline-block text-[10px] font-bold uppercase tracking-wider text-[#FCC241]">
                                  {photo.tag}
                                </span>
                              )}
                              <div className="text-xs sm:text-sm font-bold text-white leading-tight">
                                {photo.title}
                              </div>
                            </div>
                          </motion.div>
                        ))}
                      </div>
                    )}

                    {bentoSec.donateHeading && (
                      <motion.div
                        initial={{ opacity: 0, y: 24 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 0.2 }}
                        transition={{ duration: 0.6, delay: 0.12, ease: SMOOTH_EASE }}
                        whileHover={{ y: -4 }}
                        className="flex-1 rounded-3xl bg-[#FB7336] p-7 sm:p-9 text-white shadow-xl flex flex-col justify-between gap-6"
                      >
                        <div className="space-y-2">
                          <span className="inline-block text-xs font-bold uppercase tracking-wider text-[#FFEAD0]">
                            DIRECT FIELD SUPPORT
                          </span>
                          <h3 className="font-['Arial',_Helvetica,_sans-serif] text-2xl sm:text-3xl font-bold leading-tight">
                            {bentoSec.donateHeading}
                          </h3>
                          {bentoSec.donateMetricText && (
                            <p className="text-base sm:text-lg font-bold text-[#FCC241]">
                              {bentoSec.donateMetricText}
                            </p>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() => openDonateModal()}
                          className="w-full inline-flex items-center justify-center gap-2 px-6 py-4 rounded-full bg-white text-[#242424] hover:bg-[#FFF9F5] text-sm font-bold shadow-md hover:shadow-lg transition-all group cursor-pointer"
                        >
                          <span>{bentoSec.donateButtonLabel || 'Donate Now'}</span>
                          <ArrowRight className="w-4 h-4 text-[#FB7336] transition-transform group-hover:translate-x-1" />
                        </button>
                      </motion.div>
                    )}
                  </div>
                </div>
              )}
            </Container>
          </section>
        )}

        {/* ================================================================
            6. FULL-WIDTH BOTTOM MOVEMENT BANNER
           ================================================================ */}
        {bottomCta.headline && (
          <section className={`relative overflow-hidden ${ctaBgClass} py-10 sm:py-14 text-white`}>
            <Container className="relative z-10 text-center space-y-6">
              <motion.div
                initial={{ opacity: 0, y: 22 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.65, ease: SMOOTH_EASE }}
                className="max-w-3xl mx-auto space-y-4"
              >
                {bottomCta.pillTag && (
                  <span className="inline-flex items-center px-4 py-1.5 rounded-full bg-[#242424] text-white text-xs font-bold uppercase tracking-wider shadow-md">
                    <span>{bottomCta.pillTag}</span>
                  </span>
                )}

                <h2 className="font-['Arial',_Helvetica,_sans-serif] text-3xl sm:text-4xl lg:text-[46px] font-bold leading-tight text-white">
                  {bottomCta.headline}
                </h2>

                {bottomCta.description && (
                  <p className="text-base sm:text-lg text-white/95 max-w-2xl mx-auto leading-relaxed">
                    {bottomCta.description}
                  </p>
                )}

                <div className="flex flex-wrap items-center justify-center gap-4 pt-3">
                  {bottomCta.primaryBtnLabel && (
                    <Link
                      to={bottomCta.primaryBtnLink || '/get-involved'}
                      className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#242424] text-white hover:bg-black text-sm font-bold shadow-lg hover:shadow-xl transition-all"
                    >
                      <span>{bottomCta.primaryBtnLabel}</span>
                    </Link>
                  )}

                  {bottomCta.secondaryBtnLabel && (
                    bottomCta.secondaryBtnLink === '#donate' || !bottomCta.secondaryBtnLink ? (
                      <button
                        type="button"
                        onClick={() => openDonateModal()}
                        className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-white text-[#242424] hover:bg-[#FFF9F5] text-sm font-bold shadow-lg hover:shadow-xl transition-all group cursor-pointer"
                      >
                        <span>{bottomCta.secondaryBtnLabel}</span>
                        <ArrowRight className="w-4 h-4 text-[#FB7336] transition-transform group-hover:translate-x-1" />
                      </button>
                    ) : (
                      <Link
                        to={bottomCta.secondaryBtnLink}
                        className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-white text-[#242424] hover:bg-[#FFF9F5] text-sm font-bold shadow-lg hover:shadow-xl transition-all group"
                      >
                        <span>{bottomCta.secondaryBtnLabel}</span>
                        <ArrowRight className="w-4 h-4 text-[#FB7336] transition-transform group-hover:translate-x-1" />
                      </Link>
                    )
                  )}
                </div>
              </motion.div>
            </Container>
          </section>
        )}
      </main>

      <Footer />
    </div>
  );
}
