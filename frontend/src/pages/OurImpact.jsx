import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import Lenis from 'lenis';
import {
  motion,
  AnimatePresence,
  useInView,
} from 'framer-motion';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import Container from '../components/ui/Container';
import BannerImage from '../components/ui/BannerImage';
import api from '../lib/api';
import {
  Heart,
  GraduationCap,
  Eye,
  HeartHandshake,
  Leaf,
  Sparkles,
  HeartPulse,
  Award,
  ArrowRight,
  CheckCircle2,
  Quote,
  TrendingUp,
  BookOpen,
  Users,
  ShieldCheck,
  ChevronLeft,
  ChevronRight,
  BarChart3,
} from 'lucide-react';

const SMOOTH_EASE = [0.22, 1, 0.36, 1];

const IMPACT_ICON_MAP = {
  GraduationCap,
  Eye,
  HeartHandshake,
  Leaf,
  Heart,
  Sparkles,
  HeartPulse,
  Award,
  CheckCircle2,
  TrendingUp,
  BookOpen,
  Users,
  ShieldCheck,
};

function parseMetricDisplay(raw) {
  const text = String(raw || '').trim();
  if (!text) return { countToken: '', remainder: '' };
  const match = text.match(/^([^\d]*[\d,]+\+?)\s*(.*)$/);
  if (match) {
    return {
      countToken: match[1].trim(),
      remainder: match[2].trim(),
    };
  }
  return { countToken: text, remainder: '' };
}

function getInitials(name = '') {
  return String(name || 'ZM')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

function AnimatedCount({ value, animate = true }) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, amount: 0.35 });
  const raw = String(value || '0');
  const match = raw.match(/^([^\d]*)([\d,]+)(.*)$/);
  const prefix = match ? match[1] : '';
  const targetNum = match ? parseInt(match[2].replace(/,/g, ''), 10) : 0;
  const suffix = match ? match[3] : '';
  const [displayNum, setDisplayNum] = useState(animate ? 0 : targetNum);

  useEffect(() => {
    if (!animate) {
      setDisplayNum(targetNum);
      return;
    }
    if (!isInView || !targetNum) return;
    let rafId;
    const duration = 1150;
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
  }, [isInView, targetNum, animate]);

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

function VoiceAvatar({ src, name, sizeClass = 'w-14 h-14' }) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (src && !failed) {
    return (
      <img
        src={src}
        alt={name}
        loading="lazy"
        decoding="async"
        onError={() => setFailed(true)}
        className={`${sizeClass} rounded-2xl object-cover border border-[#FB7336]/25 shrink-0`}
      />
    );
  }

  return (
    <div
      className={`${sizeClass} rounded-2xl bg-[#FFEAD0] text-[#FB7336] font-bold text-sm flex items-center justify-center shrink-0`}
    >
      {getInitials(name)}
    </div>
  );
}

export default function OurImpact() {
  const [impactConfig, setImpactConfig] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedActionIdx, setSelectedActionIdx] = useState(0);
  const [activeVoiceIdx, setActiveVoiceIdx] = useState(0);

  // Smooth scrolling via Lenis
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

  useEffect(() => {
    let isMounted = true;
    api
      .get('/api/impact-config')
      .then((res) => {
        if (isMounted && (res?.config || res?.data?.config)) {
          setImpactConfig(res.config || res.data.config);
        }
      })
      .catch((err) => {
        console.warn('[OurImpact] Failed to load impact-config:', err.message);
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });
    return () => {
      isMounted = false;
    };
  }, []);

  const isCommitmentsMode =
    impactConfig?.displayMode === 'goals' ||
    impactConfig?.displayMode === 'commitments' ||
    impactConfig?.reportingControls?.showCommitments === true ||
    impactConfig?.reportingControls?.showCommitmentsInstead === true;

  const enableCountUp = impactConfig?.reportingControls?.countUpAnimation !== false;

  const countersList = Array.isArray(impactConfig?.counters)
    ? impactConfig.counters
        .filter((c) => c.visible !== false && c.enabled !== false)
        .map((item, idx) => {
          const metricString = isCommitmentsMode
            ? item.goal || item.goalLabel || item.value || ''
            : item.value || '';
          const parsed = parseMetricDisplay(metricString);
          return {
            id: item.id || `counter-${idx}`,
            icon: IMPACT_ICON_MAP[item.icon] || GraduationCap,
            title: item.title || item.label || 'Impact Metric',
            countToken: parsed.countToken || metricString,
            unitText: parsed.remainder,
            subtitle: item.subtitle || '',
            goalLabel: item.goalLabel || (item.goal ? `Goal: ${item.goal}` : ''),
            progress: Math.min(Math.max(Number(item.progress ?? item.percent ?? 0), 0), 100),
          };
        })
    : [];

  const missionAction = impactConfig?.missionAction || {};
  const rawActionCards =
    missionAction?.cards !== undefined
      ? missionAction.cards
      : Array.isArray(impactConfig?.actionCards)
      ? impactConfig.actionCards
      : [];

  const actionCards = Array.isArray(rawActionCards)
    ? rawActionCards.map((card, idx) => ({
        id: card.id || `action-${idx}`,
        title: card.title || '',
        description: card.description || '',
        icon: IMPACT_ICON_MAP[card.icon] || GraduationCap,
        image: card.image || card.imageUrl || '',
        linkLabel: card.linkLabel || 'Learn More',
        link: card.link || '/initiatives',
      }))
    : [];

  const voicesSection = impactConfig?.voicesSection || {};
  const rawQuotes =
    voicesSection?.quotes !== undefined
      ? voicesSection.quotes
      : Array.isArray(impactConfig?.quotes)
      ? impactConfig.quotes
      : [];

  const testimonials = Array.isArray(rawQuotes)
    ? rawQuotes.map((q, idx) => ({
        id: q.id || `quote-${idx}`,
        quote: String(q.quote || '').replace(/^"|"$/g, ''),
        name: q.name || '',
        role: q.role || '',
        image: q.avatar || q.avatarUrl || '',
      }))
    : [];

  const hero = impactConfig?.hero || {};
  const transparencySection = impactConfig?.transparencySection || {};
  const transparencyBullets = Array.isArray(transparencySection?.bullets)
    ? transparencySection.bullets.filter(Boolean)
    : [];
  const bottomCta = impactConfig?.bottomCta || {};
  const resolvedHeroBanner = hero.bannerImage || '';

  const activeActionCard = actionCards[selectedActionIdx] || actionCards[0] || null;
  const activeVoice = testimonials[activeVoiceIdx] || testimonials[0] || null;

  // Auto-rotate Community Voice spotlight cleanly every 6 seconds
  useEffect(() => {
    if (testimonials.length <= 1) return;
    const timer = setInterval(() => {
      setActiveVoiceIdx((prev) => (prev + 1) % testimonials.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [testimonials.length]);

  const headlineParts = String(hero.headline || '').split(',');

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#242424] font-['Inter',_sans-serif] overflow-x-clip">
      <Navbar />

      <main className="flex-1 overflow-x-clip">
        {/* ================================================================
            1. BRIGHT EDITORIAL REPORT SPLIT HERO (#FFF9F5)
           ================================================================ */}
        <section className="bg-[#FFF9F5] py-14 sm:py-18 lg:py-22 border-b border-[#FFEAD0]">
          <Container>
            {isLoading ? (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center animate-pulse">
                <div className="lg:col-span-6 space-y-4">
                  <div className="h-7 w-44 rounded-full bg-[#FFEAD0]" />
                  <div className="h-12 w-full rounded-xl bg-[#FFEAD0]/70" />
                  <div className="h-20 w-5/6 rounded-xl bg-[#FFEAD0]/50" />
                </div>
                <div className="lg:col-span-6 h-[360px] rounded-3xl bg-[#FFEAD0]/70" />
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
                {/* Left Report Narrative */}
                <motion.div
                  initial="hidden"
                  animate="visible"
                  variants={{
                    hidden: {},
                    visible: { transition: { staggerChildren: 0.09 } },
                  }}
                  className="lg:col-span-6 space-y-6 text-left"
                >
                  {hero.accentTag && (
                    <motion.div
                      variants={{
                        hidden: { opacity: 0, y: 16 },
                        visible: {
                          opacity: 1,
                          y: 0,
                          transition: { duration: 0.5, ease: SMOOTH_EASE },
                        },
                      }}
                    >
                      <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#FFEAD0] border border-[#FB7336]/20 text-[#FB7336] text-xs font-bold uppercase tracking-wider">
                        <BarChart3 className="w-3.5 h-3.5" />
                        <span>{hero.accentTag}</span>
                      </span>
                    </motion.div>
                  )}

                  {hero.headline && (
                    <motion.h1
                      variants={{
                        hidden: { opacity: 0, y: 20 },
                        visible: {
                          opacity: 1,
                          y: 0,
                          transition: { duration: 0.6, ease: SMOOTH_EASE },
                        },
                      }}
                      className="font-['Arial',_Helvetica,_sans-serif] text-3xl sm:text-5xl lg:text-[50px] font-bold leading-[1.12] tracking-tight text-[#242424]"
                    >
                      {headlineParts.length > 1 ? (
                        <>
                          {headlineParts[0]},
                          <span className="block text-[#FB7336] italic mt-1">
                            {headlineParts.slice(1).join(',')}
                          </span>
                        </>
                      ) : (
                        hero.headline
                      )}
                    </motion.h1>
                  )}

                  {hero.subheadline && (
                    <motion.p
                      variants={{
                        hidden: { opacity: 0, y: 18 },
                        visible: {
                          opacity: 1,
                          y: 0,
                          transition: { duration: 0.55, ease: SMOOTH_EASE },
                        },
                      }}
                      className="text-base sm:text-lg text-[#242424]/75 leading-relaxed max-w-xl"
                    >
                      {hero.subheadline}
                    </motion.p>
                  )}

                  {/* Quick Report Summary Chips */}
                  <motion.div
                    variants={{
                      hidden: { opacity: 0, y: 16 },
                      visible: {
                        opacity: 1,
                        y: 0,
                        transition: { duration: 0.5, ease: SMOOTH_EASE },
                      },
                    }}
                    className="flex flex-wrap items-center gap-3 pt-1"
                  >
                    <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-[#FFEAD0] text-xs font-bold text-[#242424] shadow-xs">
                      <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                      <span>
                        {isCommitmentsMode ? 'Annual Target Mode' : 'Verified Ground Data'}
                      </span>
                    </span>

                    <a
                      href="#impact-ledger"
                      onClick={(e) => {
                        e.preventDefault();
                        document.getElementById('impact-ledger')?.scrollIntoView({ behavior: 'smooth' });
                      }}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#242424] hover:bg-black text-white text-xs font-bold transition-colors group"
                    >
                      <span>View Impact Ledger</span>
                      <ArrowRight className="w-3.5 h-3.5 text-[#FCC241] transition-transform group-hover:translate-x-1" />
                    </a>
                  </motion.div>
                </motion.div>

                {/* Right Editorial Photograph Frame */}
                <motion.div
                  initial={{ opacity: 0, scale: 0.97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.7, ease: SMOOTH_EASE }}
                  className="lg:col-span-6 relative"
                >
                  <div className="relative rounded-3xl overflow-hidden aspect-[4/3] shadow-2xl border-4 border-white bg-[#242424]">
                    {resolvedHeroBanner && (
                      <BannerImage
                        src={resolvedHeroBanner}
                        alt={hero.alt || 'ZINMATT Foundation Impact'}
                        skeletonClassName="bg-[#242424]"
                        className="w-full h-full object-cover object-center"
                      />
                    )}
                    <div
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent"
                      aria-hidden="true"
                    />
                    {transparencySection.imageBadge && (
                      <div className="absolute bottom-5 left-5 right-5 flex items-center justify-between gap-3">
                        <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/95 backdrop-blur-md text-xs font-bold uppercase tracking-wider text-[#242424] shadow-md">
                          <ShieldCheck className="w-4 h-4 text-[#FB7336]" />
                          <span>{transparencySection.imageBadge}</span>
                        </span>
                      </div>
                    )}
                  </div>
                </motion.div>
              </div>
            )}
          </Container>
        </section>

        {/* ================================================================
            2. DEEP CHARCOAL IMPACT LEDGER SCORECARDS (#242424)
           ================================================================ */}
        <section id="impact-ledger" className="bg-[#242424] py-16 md:py-20 text-white scroll-mt-16">
          <Container className="space-y-10">
            <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 border-b border-white/10 pb-6">
              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-[#FCC241]">
                  LIVE PROGRESS TRACKER
                </span>
                <h2 className="font-['Arial',_Helvetica,_sans-serif] text-2xl sm:text-3xl font-bold text-white mt-1">
                  Verified Impact Metrics &amp; Goal Progress
                </h2>
              </div>
              <span className="text-xs text-gray-400 font-medium">
                {isCommitmentsMode ? 'Displaying Commitment Targets' : 'Synced directly with MongoDB'}
              </span>
            </div>

            {isLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {[1, 2, 3, 4].map((n) => (
                  <div key={n} className="h-44 rounded-2xl bg-white/5 animate-pulse" />
                ))}
              </div>
            ) : countersList.length === 0 ? (
              <p className="text-center text-sm text-gray-400 py-8">
                No impact counters configured yet.
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {countersList.map((item, idx) => {
                  const IconComp = item.icon;
                  return (
                    <motion.div
                      key={item.id}
                      initial={{ opacity: 0, y: 22 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.2 }}
                      transition={{ duration: 0.5, delay: idx * 0.08, ease: SMOOTH_EASE }}
                      whileHover={{ y: -4 }}
                      className="rounded-2xl bg-[#2F2B28] border border-white/10 hover:border-[#FF9514]/50 p-6 flex flex-col justify-between gap-5 transition-colors"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <span className="text-xs font-bold uppercase tracking-wider text-gray-300 leading-snug">
                          {item.title}
                        </span>
                        <span className="w-9 h-9 rounded-xl bg-[#FB7336]/20 text-[#FF9514] flex items-center justify-center shrink-0">
                          <IconComp className="w-4 h-4" />
                        </span>
                      </div>

                      <div>
                        <div className="font-['Arial',_Helvetica,_sans-serif] text-3xl font-bold text-white">
                          <AnimatedCount value={item.countToken} animate={enableCountUp} />
                          {item.unitText && (
                            <span className="block text-sm font-semibold text-[#FCC241] mt-0.5">
                              {item.unitText}
                            </span>
                          )}
                        </div>
                        {item.subtitle && (
                          <p className="text-xs text-gray-400 mt-2 leading-snug">
                            {item.subtitle}
                          </p>
                        )}
                      </div>

                      {item.progress > 0 && (
                        <div className="space-y-2 pt-2 border-t border-white/10">
                          <div className="flex items-center justify-between text-[11px] font-semibold">
                            <span className="text-gray-400">{item.goalLabel}</span>
                            <span className="text-[#FF9514]">{Math.round(item.progress)}%</span>
                          </div>
                          <div className="h-2 w-full rounded-full bg-white/10 overflow-hidden">
                            <motion.div
                              initial={{ width: 0 }}
                              whileInView={{ width: `${item.progress}%` }}
                              viewport={{ once: true, amount: 0.25 }}
                              transition={{ duration: 0.9, delay: 0.15 + idx * 0.07, ease: SMOOTH_EASE }}
                              className="h-full rounded-full bg-gradient-to-r from-[#FB7336] to-[#FCC241]"
                            />
                          </div>
                        </div>
                      )}
                    </motion.div>
                  );
                })}
              </div>
            )}
          </Container>
        </section>

        {/* ================================================================
            3. MISSION INTO ACTION — INTERACTIVE SPOTLIGHT + BENTO GRID (#FFFFFF)
           ================================================================ */}
        <section className="bg-white py-16 md:py-24">
          <Container className="space-y-12">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.6, ease: SMOOTH_EASE }}
              className="max-w-3xl mx-auto text-center space-y-3"
            >
              <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#FFEAD0] text-[#FB7336] text-xs font-bold uppercase tracking-wider">
                <Sparkles className="w-3.5 h-3.5" />
                <span>{missionAction.pillTag || 'WORKING ON THE GROUND'}</span>
              </span>
              <h2 className="font-['Arial',_Helvetica,_sans-serif] text-3xl sm:text-4xl lg:text-[42px] font-bold text-[#242424] leading-tight">
                {missionAction.heading || 'How Our Mission Translates Into Action'}
              </h2>
              {missionAction.subheading && (
                <p className="text-sm sm:text-base text-[#666666] leading-relaxed">
                  {missionAction.subheading}
                </p>
              )}
            </motion.div>

            {isLoading ? (
              <div className="space-y-6 animate-pulse">
                <div className="h-80 rounded-3xl bg-[#FFF9F5]" />
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                  {[1, 2, 3, 4].map((n) => (
                    <div key={n} className="h-52 rounded-2xl bg-[#FFF9F5]" />
                  ))}
                </div>
              </div>
            ) : actionCards.length === 0 ? (
              <div className="rounded-3xl bg-[#FFF9F5] border border-[#FFEAD0] p-10 text-center text-sm text-[#666666]">
                No impact action cards added yet.
              </div>
            ) : (
              <div className="space-y-8">
                {/* Featured Interactive Program Spotlight */}
                {activeActionCard && (
                  <div className="rounded-3xl bg-[#FFF9F5] border border-[#FFEAD0] overflow-hidden shadow-md">
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={activeActionCard.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.35, ease: SMOOTH_EASE }}
                        className="grid grid-cols-1 lg:grid-cols-12 items-stretch"
                      >
                        <div className="lg:col-span-6 relative min-h-[260px] sm:min-h-[340px] bg-[#242424]">
                          {activeActionCard.image && (
                            <img
                              src={activeActionCard.image}
                              alt={activeActionCard.title}
                              className="w-full h-full object-cover absolute inset-0"
                            />
                          )}
                        </div>

                        <div className="lg:col-span-6 p-7 sm:p-10 lg:p-12 flex flex-col justify-between gap-6 text-left">
                          <div className="space-y-4">
                            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-[#FFEAD0] text-[#FB7336] text-[11px] font-bold uppercase tracking-wider">
                              <activeActionCard.icon className="w-3.5 h-3.5" />
                              <span>
                                SPOTLIGHT PROGRAM {String(selectedActionIdx + 1).padStart(2, '0')} OF{' '}
                                {String(actionCards.length).padStart(2, '0')}
                              </span>
                            </span>

                            <h3 className="font-['Arial',_Helvetica,_sans-serif] text-2xl sm:text-3xl font-bold text-[#242424] leading-snug">
                              {activeActionCard.title}
                            </h3>

                            <p className="text-sm sm:text-base text-[#242424]/80 leading-relaxed">
                              {activeActionCard.description}
                            </p>
                          </div>

                          <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-[#FFEAD0]">
                            <Link
                              to={activeActionCard.link || '/initiatives'}
                              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-[#FB7336] to-[#FF9514] text-white text-xs sm:text-sm font-bold shadow-sm hover:shadow-md transition-all group"
                            >
                              <span>{activeActionCard.linkLabel || 'Learn More'}</span>
                              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                            </Link>

                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                aria-label="Previous program"
                                onClick={() =>
                                  setSelectedActionIdx(
                                    (prev) => (prev - 1 + actionCards.length) % actionCards.length
                                  )
                                }
                                className="w-9 h-9 rounded-full bg-white border border-[#FFEAD0] text-[#242424] hover:border-[#FB7336] flex items-center justify-center transition-colors cursor-pointer"
                              >
                                <ChevronLeft className="w-4 h-4" />
                              </button>
                              <button
                                type="button"
                                aria-label="Next program"
                                onClick={() =>
                                  setSelectedActionIdx((prev) => (prev + 1) % actionCards.length)
                                }
                                className="w-9 h-9 rounded-full bg-white border border-[#FFEAD0] text-[#242424] hover:border-[#FB7336] flex items-center justify-center transition-colors cursor-pointer"
                              >
                                <ChevronRight className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    </AnimatePresence>
                  </div>
                )}

                {/* All Ground Actions Selector Grid (Click to Preview in Spotlight) */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                  {actionCards.map((card, idx) => {
                    const isSelected = idx === selectedActionIdx;
                    const CardIcon = card.icon;
                    return (
                      <motion.div
                        key={card.id}
                        initial={{ opacity: 0, y: 18 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 0.15 }}
                        transition={{ duration: 0.45, delay: (idx % 4) * 0.06, ease: SMOOTH_EASE }}
                        whileHover={{ y: -4 }}
                        onClick={() => setSelectedActionIdx(idx)}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            setSelectedActionIdx(idx);
                          }
                        }}
                        className={`group rounded-2xl overflow-hidden border transition-all cursor-pointer flex flex-col justify-between ${
                          isSelected
                            ? 'border-[#FB7336] bg-[#FFF9F5] shadow-md ring-2 ring-[#FB7336]/20'
                            : 'border-[#EEEEEE] bg-white hover:border-[#FB7336]/40 shadow-xs hover:shadow-md'
                        }`}
                      >
                        <div>
                          <div className="relative aspect-[16/10] overflow-hidden bg-[#FFF9F5]">
                            {card.image && (
                              <img
                                src={card.image}
                                alt={card.title}
                                loading="lazy"
                                decoding="async"
                                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                              />
                            )}
                            <span
                              className={`absolute top-3 left-3 w-8 h-8 rounded-xl flex items-center justify-center shadow-sm ${
                                isSelected
                                  ? 'bg-[#FB7336] text-white'
                                  : 'bg-white/95 text-[#FB7336]'
                              }`}
                            >
                              <CardIcon className="w-4 h-4" />
                            </span>
                          </div>

                          <div className="p-4 sm:p-5 space-y-2 text-left">
                            <h3 className="font-['Arial',_Helvetica,_sans-serif] text-base font-bold text-[#242424] leading-snug line-clamp-2">
                              {card.title}
                            </h3>
                            <p className="text-xs text-[#666666] leading-relaxed line-clamp-2">
                              {card.description}
                            </p>
                          </div>
                        </div>

                        <div className="px-4 sm:px-5 pb-4 pt-2 border-t border-[#F4F4F4] flex items-center justify-between text-xs font-bold text-[#FB7336]">
                          <Link
                            to={card.link || '/initiatives'}
                            onClick={(e) => e.stopPropagation()}
                            className="inline-flex items-center gap-1 hover:text-[#242424] transition-colors"
                          >
                            <span>{card.linkLabel || 'Learn More'}</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </Link>
                          <span className="text-[11px] text-[#242424]/40 tabular-nums">
                            0{idx + 1}
                          </span>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              </div>
            )}
          </Container>
        </section>

        {/* ================================================================
            4. "VOICES FROM THE FIELD" — FEATURED STORY STAGE (#FFEAD0/45)
           ================================================================ */}
        {impactConfig?.reportingControls?.showCommunityVoices !== false && (
          <section className="bg-[#FFEAD0]/45 py-16 md:py-24 border-y border-[#FFEAD0]">
            <Container className="space-y-12">
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.6, ease: SMOOTH_EASE }}
                className="max-w-3xl mx-auto text-center space-y-3"
              >
                <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white text-[#FB7336] text-xs font-bold uppercase tracking-wider shadow-xs">
                  <Quote className="w-3.5 h-3.5" />
                  <span>{voicesSection.pillTag || 'VOICES FROM THE FIELD'}</span>
                </span>
                <h2 className="font-['Arial',_Helvetica,_sans-serif] text-3xl sm:text-4xl lg:text-[42px] font-bold text-[#242424]">
                  {voicesSection.heading || 'Why This Mission Matters'}
                </h2>
                {voicesSection.subheading && (
                  <p className="text-sm sm:text-base text-[#242424]/75 leading-relaxed">
                    {voicesSection.subheading}
                  </p>
                )}
              </motion.div>

              {isLoading ? (
                <div className="h-64 rounded-3xl bg-white/70 animate-pulse" />
              ) : testimonials.length === 0 ? (
                <div className="rounded-2xl bg-white p-8 text-center text-sm text-[#666666]">
                  No community stories added yet.
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
                  {/* Featured Active Quote Stage */}
                  <div className="lg:col-span-7 rounded-3xl bg-white p-8 sm:p-10 shadow-lg border border-[#FFEAD0] flex flex-col justify-between gap-8">
                    <AnimatePresence mode="wait">
                      {activeVoice && (
                        <motion.div
                          key={activeVoice.id}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -10 }}
                          transition={{ duration: 0.35, ease: SMOOTH_EASE }}
                          className="space-y-6 flex-1 flex flex-col justify-between"
                        >
                          <div className="space-y-5">
                            <div className="w-11 h-11 rounded-2xl bg-[#FFEAD0] text-[#FB7336] flex items-center justify-center">
                              <Quote className="w-5 h-5 fill-[#FB7336]" />
                            </div>
                            <blockquote className="font-['Arial',_Helvetica,_sans-serif] text-xl sm:text-2xl lg:text-[26px] font-bold text-[#242424] leading-snug italic">
                              “{activeVoice.quote}”
                            </blockquote>
                          </div>

                          <div className="flex items-center justify-between gap-4 pt-6 border-t border-[#FFF2E2]">
                            <div className="flex items-center gap-4 min-w-0">
                              <VoiceAvatar src={activeVoice.image} name={activeVoice.name} />
                              <div className="min-w-0">
                                <h3 className="font-['Arial',_Helvetica,_sans-serif] text-base sm:text-lg font-bold text-[#242424] truncate">
                                  {activeVoice.name}
                                </h3>
                                <p className="text-xs sm:text-sm font-semibold text-[#FB7336] truncate">
                                  {activeVoice.role}
                                </p>
                              </div>
                            </div>

                            {testimonials.length > 1 && (
                              <div className="flex items-center gap-2 shrink-0">
                                <button
                                  type="button"
                                  aria-label="Previous quote"
                                  onClick={() =>
                                    setActiveVoiceIdx(
                                      (prev) => (prev - 1 + testimonials.length) % testimonials.length
                                    )
                                  }
                                  className="w-9 h-9 rounded-full border border-[#FFEAD0] hover:border-[#FB7336] flex items-center justify-center text-[#242424] cursor-pointer transition-colors"
                                >
                                  <ChevronLeft className="w-4 h-4" />
                                </button>
                                <button
                                  type="button"
                                  aria-label="Next quote"
                                  onClick={() =>
                                    setActiveVoiceIdx((prev) => (prev + 1) % testimonials.length)
                                  }
                                  className="w-9 h-9 rounded-full border border-[#FFEAD0] hover:border-[#FB7336] flex items-center justify-center text-[#242424] cursor-pointer transition-colors"
                                >
                                  <ChevronRight className="w-4 h-4" />
                                </button>
                              </div>
                            )}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  {/* Interactive Story Selector Stack */}
                  <div className="lg:col-span-5 flex flex-col gap-3 justify-between">
                    {testimonials.map((t, idx) => {
                      const isActive = idx === activeVoiceIdx;
                      return (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => setActiveVoiceIdx(idx)}
                          className={`w-full text-left rounded-2xl p-4 border transition-all flex items-center gap-4 cursor-pointer ${
                            isActive
                              ? 'bg-[#242424] border-[#242424] text-white shadow-md'
                              : 'bg-white border-[#FFEAD0] text-[#242424] hover:border-[#FB7336]/50'
                          }`}
                        >
                          <VoiceAvatar
                            src={t.image}
                            name={t.name}
                            sizeClass="w-11 h-11"
                          />
                          <div className="min-w-0 flex-1">
                            <span className="block font-['Arial',_Helvetica,_sans-serif] text-sm font-bold truncate">
                              {t.name}
                            </span>
                            <span
                              className={`block text-xs truncate ${
                                isActive ? 'text-[#FCC241]' : 'text-[#666666]'
                              }`}
                            >
                              {t.role}
                            </span>
                          </div>
                          <ArrowRight
                            className={`w-4 h-4 shrink-0 transition-transform ${
                              isActive ? 'text-[#FCC241] translate-x-0.5' : 'text-[#FB7336]/50'
                            }`}
                          />
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </Container>
          </section>
        )}

        {/* ================================================================
            5. TRANSPARENCY & VERIFIED GROUND AUDITS SPLIT (#FFFFFF)
           ================================================================ */}
        <section className="bg-white py-16 md:py-24">
          <Container>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
              {/* Left Audit Content & Numbered Checkpoints */}
              <motion.div
                initial={{ opacity: 0, x: -24 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.65, ease: SMOOTH_EASE }}
                className="lg:col-span-6 space-y-6 order-2 lg:order-1"
              >
                {transparencySection.pillTag && (
                  <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#FFEAD0] text-[#FB7336] text-xs font-bold uppercase tracking-wider">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>{transparencySection.pillTag}</span>
                  </span>
                )}

                {transparencySection.heading && (
                  <h2 className="font-['Arial',_Helvetica,_sans-serif] text-3xl sm:text-4xl font-bold text-[#242424] leading-tight">
                    {transparencySection.heading}
                  </h2>
                )}

                {transparencySection.description && (
                  <p className="text-base text-[#666666] leading-relaxed">
                    {transparencySection.description}
                  </p>
                )}

                {transparencyBullets.length > 0 && (
                  <div className="space-y-3 pt-1">
                    {transparencyBullets.map((bullet, bIdx) => (
                      <div
                        key={bIdx}
                        className="rounded-2xl bg-[#FFF9F5] border border-[#FFEAD0] p-4 flex items-center gap-3.5"
                      >
                        <span className="w-8 h-8 rounded-full bg-[#FB7336] text-white font-bold text-xs flex items-center justify-center shrink-0 tabular-nums">
                          0{bIdx + 1}
                        </span>
                        <span className="text-sm font-semibold text-[#242424] leading-snug">
                          {bullet}
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                {transparencySection.ctaLabel && (
                  <div className="pt-2">
                    <Link
                      to={transparencySection.ctaRoute || '/initiatives'}
                      className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-[#242424] hover:bg-black text-white text-sm font-bold shadow-md transition-all group"
                    >
                      <span>{transparencySection.ctaLabel}</span>
                      <ArrowRight className="w-4 h-4 text-[#FCC241] transition-transform group-hover:translate-x-1" />
                    </Link>
                  </div>
                )}
              </motion.div>

              {/* Right Audit Photograph */}
              <motion.div
                initial={{ opacity: 0, x: 24 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.65, ease: SMOOTH_EASE }}
                className="lg:col-span-6 order-1 lg:order-2"
              >
                <div className="relative rounded-3xl overflow-hidden shadow-xl border border-[#EEEEEE] bg-[#FFF9F5] aspect-[4/3] group">
                  {(transparencySection.imageUrl || resolvedHeroBanner) && (
                    <img
                      src={transparencySection.imageUrl || resolvedHeroBanner}
                      alt={transparencySection.heading || 'Verified field audits'}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                    />
                  )}
                  {transparencySection.imageBadge && (
                    <div className="absolute bottom-5 left-5 bg-white/95 backdrop-blur-md px-4 py-2 rounded-full border border-black/5 shadow-md flex items-center gap-2 select-none">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#FB7336]" />
                      <span className="text-xs font-bold text-[#242424] tracking-wider uppercase">
                        {transparencySection.imageBadge}
                      </span>
                    </div>
                  )}
                </div>
              </motion.div>
            </div>
          </Container>
        </section>

        {/* ================================================================
            6. FULL-WIDTH WARM GRADIENT BOTTOM BANNER
           ================================================================ */}
        <section className="relative py-16 sm:py-20 overflow-hidden bg-gradient-to-r from-[#FB7336] via-[#FF9514] to-[#FCC241] text-center text-white">
          <Container className="relative z-10">
            {!isLoading && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.65, ease: SMOOTH_EASE }}
                className="max-w-3xl mx-auto space-y-5"
              >
                {bottomCta.heading && (
                  <h2 className="font-['Arial',_Helvetica,_sans-serif] text-white font-bold text-3xl sm:text-4xl lg:text-[42px] leading-tight">
                    {bottomCta.heading}
                  </h2>
                )}
                {bottomCta.description && (
                  <p className="text-base sm:text-lg text-white/95 max-w-2xl mx-auto leading-relaxed">
                    {bottomCta.description}
                  </p>
                )}
                {bottomCta.buttonLabel && (
                  <div className="pt-2">
                    <Link
                      to={bottomCta.buttonRoute || '/get-involved'}
                      className="inline-flex items-center gap-2 px-8 py-4 rounded-full bg-white text-[#242424] hover:bg-[#FFF9F5] text-sm sm:text-base font-bold shadow-lg hover:shadow-xl transition-all group"
                    >
                      <span>{bottomCta.buttonLabel}</span>
                      <ArrowRight className="w-4 h-4 text-[#FB7336] transition-transform group-hover:translate-x-1" />
                    </Link>
                  </div>
                )}
              </motion.div>
            )}
          </Container>
        </section>
      </main>

      <Footer />
    </div>
  );
}
