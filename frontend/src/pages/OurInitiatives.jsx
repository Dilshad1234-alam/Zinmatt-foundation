import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Link, useSearchParams, useLocation } from 'react-router-dom';
import Lenis from 'lenis';
import {
  motion,
  useScroll,
  useTransform,
  useInView,
} from 'framer-motion';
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
  Volume2,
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
  Volume2,
  GraduationCap,
  Building2,
  Compass,
  Layers,
  Sparkles,
  Award,
  ShieldCheck,
};

const CARD_THEMES = [
  {
    bg: 'bg-[#FF9514]',
    titleColor: 'text-white',
    subtitleColor: 'text-[#FFF4D6]',
    bodyColor: 'text-white/95',
    checkColor: 'text-white',
    pillBg: 'bg-white/20 text-white border-white/25',
  },
  {
    bg: 'bg-[#FFF2D6]',
    titleColor: 'text-[#242424]',
    subtitleColor: 'text-[#FB7336]',
    bodyColor: 'text-[#242424]/80',
    checkColor: 'text-[#FB7336]',
    pillBg: 'bg-[#FB7336]/12 text-[#FB7336] border-[#FB7336]/20',
  },
  {
    bg: 'bg-[#F9B208]',
    titleColor: 'text-[#242424]',
    subtitleColor: 'text-[#5A2D0C]',
    bodyColor: 'text-[#242424]/90',
    checkColor: 'text-[#242424]',
    pillBg: 'bg-[#242424]/12 text-[#242424] border-[#242424]/15',
  },
  {
    bg: 'bg-[#FFE4C4]',
    titleColor: 'text-[#242424]',
    subtitleColor: 'text-[#FB7336]',
    bodyColor: 'text-[#242424]/80',
    checkColor: 'text-[#FB7336]',
    pillBg: 'bg-white/80 text-[#FB7336] border-[#FB7336]/20',
  },
];

export const DEFAULT_PAGE_CONFIG = {
  hero: {
    pillTag: 'OUR COMMITMENTS',
    headline: 'Four Commitments. One Vision of a Better Society.',
    subheadline: '',
    primaryBtnLabel: 'Explore Initiatives',
    secondaryBtnLabel: 'Get Involved',
    bannerImageUrl: '',
    quickJumpPills: [],
    cards: [],
  },
  categories: [],
  coreInitiatives: {
    pillTag: 'DEEP-DIVE PROGRAM ARCHITECTURE',
    heading: 'Grassroots Causes & Active Missions',
    subheading: '',
    categories: [],
  },
  systemicDelivery: {
    pillTag: 'SYSTEMIC DELIVERY',
    heading: 'How We Execute Our Field Programs',
    subheading: '',
    items: [],
  },
  methodology: {
    pillTag: 'SYSTEMIC DELIVERY',
    heading: 'How We Execute Our Field Programs',
    subheading: '',
    items: [],
  },
  getInvolved: {
    pillTag: 'GET INVOLVED',
    heading: 'Be a Part of the Change.',
    subheading: '',
    items: [],
  },
  impactHighlights: {
    pillTag: 'GET INVOLVED',
    heading: 'Be a Part of the Change.',
    subheading: '',
    items: [],
  },
  bottomCta: {
    headline: 'Together, We Can Make a Difference.',
    description: '',
    primaryBtnLabel: 'Volunteer with ZINMATT',
    secondaryBtnLabel: 'Donate Now',
  },
};

function isCleanPhotoUrl(url) {
  if (typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (!trimmed) return false;
  return !trimmed.includes('unsplash.com') && !trimmed.includes('pexels.com');
}

function normalizeBullets(rawBullets) {
  if (Array.isArray(rawBullets)) {
    return rawBullets.map((b) => String(b || '').trim()).filter(Boolean);
  }
  if (typeof rawBullets === 'string' && rawBullets.trim()) {
    return rawBullets
      .split(/\n|•|\u2022/)
      .map((b) => b.trim())
      .filter(Boolean);
  }
  return [];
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

function extractCategories(cfg) {
  if (!cfg) return [];

  if (
    cfg.educationSupport ||
    cfg.inclusiveChildSupport ||
    cfg.elderlyWelfare ||
    cfg.cleanEnvironment
  ) {
    return [
      {
        id: 'education',
        slug: 'education-support',
        name:
          cfg.educationSupport?.heading ||
          cfg.educationSupport?.title ||
          'Education Support',
        subtitle:
          cfg.educationSupport?.subheading ||
          cfg.educationSupport?.subtitle ||
          '',
        tag:
          cfg.educationSupport?.sectionTag ||
          cfg.educationSupport?.tag ||
          'EDUCATION',
        icon: 'BookOpen',
        cards: Array.isArray(cfg.educationSupport?.cards) ? cfg.educationSupport.cards : [],
      },
      {
        id: 'inclusion',
        slug: 'inclusive-child-support',
        name:
          cfg.inclusiveChildSupport?.heading ||
          cfg.inclusiveChildSupport?.title ||
          'Inclusive Child Support',
        subtitle:
          cfg.inclusiveChildSupport?.subheading ||
          cfg.inclusiveChildSupport?.subtitle ||
          '',
        tag:
          cfg.inclusiveChildSupport?.sectionTag ||
          cfg.inclusiveChildSupport?.tag ||
          'INCLUSION',
        icon: 'Eye',
        cards: Array.isArray(cfg.inclusiveChildSupport?.cards) ? cfg.inclusiveChildSupport.cards : [],
      },
      {
        id: 'elderly',
        slug: 'elderly-welfare',
        name:
          cfg.elderlyWelfare?.heading ||
          cfg.elderlyWelfare?.title ||
          'Elderly Welfare',
        subtitle:
          cfg.elderlyWelfare?.subheading ||
          cfg.elderlyWelfare?.subtitle ||
          '',
        tag:
          cfg.elderlyWelfare?.sectionTag ||
          cfg.elderlyWelfare?.tag ||
          'ELDERLY CARE',
        icon: 'HeartHandshake',
        cards: Array.isArray(cfg.elderlyWelfare?.cards) ? cfg.elderlyWelfare.cards : [],
      },
      {
        id: 'environment',
        slug: 'clean-environment',
        name:
          cfg.cleanEnvironment?.heading ||
          cfg.cleanEnvironment?.title ||
          'Clean Environment',
        subtitle:
          cfg.cleanEnvironment?.subheading ||
          cfg.cleanEnvironment?.subtitle ||
          '',
        tag:
          cfg.cleanEnvironment?.sectionTag ||
          cfg.cleanEnvironment?.tag ||
          'ENVIRONMENT',
        icon: 'Leaf',
        cards: Array.isArray(cfg.cleanEnvironment?.cards) ? cfg.cleanEnvironment.cards : [],
      },
    ];
  }

  if (Array.isArray(cfg.categories) && cfg.categories.length > 0) {
    return cfg.categories;
  }

  if (Array.isArray(cfg.coreInitiatives?.categories) && cfg.coreInitiatives.categories.length > 0) {
    return cfg.coreInitiatives.categories;
  }

  return [];
}

function findCategoryMatch(categoriesList, rawKey) {
  if (!rawKey || !Array.isArray(categoriesList) || categoriesList.length === 0) return null;
  const key = rawKey.replace(/^#/, '').toLowerCase().trim();
  const normalizedKey = key.replace(/[-_]/g, ' ');

  return categoriesList.find((cat, idx) => {
    const slug = (cat.slug || '').toLowerCase().trim();
    const id = (cat.id || '').toLowerCase().trim();
    const name = (cat.name || '').toLowerCase().trim();
    const pillarTag = `pillar-0${idx + 1}`;
    const pillarNum = `pillar-${idx + 1}`;

    return (
      slug === key ||
      id === key ||
      pillarTag === key ||
      pillarNum === key ||
      name === normalizedKey ||
      slug.includes(key) ||
      id.includes(key) ||
      name.includes(normalizedKey) ||
      key.includes(id)
    );
  });
}

function parseMetricDisplay(raw) {
  const text = String(raw || '').trim();
  if (!text) return { countToken: '0', labelRemainder: '' };
  const match = text.match(/^([^\d]*[\d,]+\+?)\s*(.*)$/);
  if (match) {
    return {
      countToken: match[1].trim(),
      labelRemainder: match[2].trim(),
    };
  }
  return { countToken: text, labelRemainder: '' };
}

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

function StickyInitiativeCard({ card, index, totalCards, fallbackPhoto }) {
  const cardRef = useRef(null);
  const isLast = index === totalCards - 1;
  const theme = CARD_THEMES[index % CARD_THEMES.length];

  const { scrollYProgress } = useScroll({
    target: cardRef,
    offset: ['start 96px', 'end 96px'],
  });

  const scale = useTransform(scrollYProgress, [0, 1], [1, isLast ? 1 : 0.96]);

  const bullets = normalizeBullets(card.bullets || card.bulletPoints);
  const subtitle = card._categoryName || card.subtitle || card.tag || '';
  const photoSrc = isCleanPhotoUrl(card.imageUrl) ? card.imageUrl : fallbackPhoto;
  const ctaText = card.ctaLabel || 'BECOME A VOLUNTEER';
  const ctaLink = card.ctaLink || '/get-involved';
  const stickyTopOffset = 92 + Math.min(index, 5) * 12;

  return (
    <div
      ref={cardRef}
      style={{ top: `${stickyTopOffset}px` }}
      className="sticky w-full"
    >
      <motion.article
        style={{ scale }}
        className={`origin-top rounded-3xl overflow-hidden shadow-xl border border-black/5 ${theme.bg} transition-shadow duration-300`}
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch min-h-[400px] lg:min-h-[450px]">
          {/* Left Content Column */}
          <div className="lg:col-span-6 p-7 sm:p-10 lg:p-12 flex flex-col justify-between gap-6">
            <div className="space-y-4">
              {subtitle && (
                <div className="flex flex-wrap items-center gap-2.5">
                  <span
                    className={`inline-flex items-center px-3 py-1 rounded-full border text-[11px] font-bold uppercase tracking-wider ${theme.pillBg}`}
                  >
                    {card.tag || `0${index + 1}`}
                  </span>
                  <span className={`text-sm font-semibold italic ${theme.subtitleColor}`}>
                    {subtitle}
                  </span>
                </div>
              )}

              <h3
                className={`font-['Arial',_Helvetica,_sans-serif] text-2xl sm:text-3xl lg:text-[34px] font-bold leading-tight ${theme.titleColor}`}
              >
                {card.title}
              </h3>

              {card.description && (
                <p className={`text-sm sm:text-base leading-relaxed ${theme.bodyColor}`}>
                  {card.description}
                </p>
              )}

              {bullets.length > 0 && (
                <ul className="space-y-2 pt-1">
                  {bullets.slice(0, 3).map((bullet, bIdx) => (
                    <li key={bIdx} className="flex items-start gap-2.5 text-sm leading-snug">
                      <CheckCircle2 className={`w-4 h-4 shrink-0 mt-0.5 ${theme.checkColor}`} />
                      <span className={`font-medium ${theme.bodyColor}`}>{bullet}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {(card.metricBadge || card.metricLabel) && (
              <div className="pt-2">
                <span
                  className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border text-xs font-bold uppercase tracking-wide ${theme.pillBg}`}
                >
                  <Sparkles className="w-3.5 h-3.5 shrink-0" />
                  <span>{card.metricBadge || card.metricLabel}</span>
                </span>
              </div>
            )}
          </div>

          {/* Right Image Column with Floating White Pill CTA */}
          <div className="lg:col-span-6 relative min-h-[280px] sm:min-h-[340px] lg:min-h-full overflow-hidden bg-[#1A1614]/10 group">
            {photoSrc ? (
              <img
                src={photoSrc}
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

            <div className="absolute inset-x-0 bottom-6 flex justify-center px-4">
              <Link
                to={ctaLink}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white text-[#242424] hover:bg-[#FFF9F5] text-xs font-bold uppercase tracking-wider shadow-lg hover:shadow-xl transition-all duration-300 group/btn"
              >
                <span>{ctaText}</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#FB7336] transition-transform group-hover/btn:translate-x-1" />
              </Link>
            </div>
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

  const [pageConfig, setPageConfig] = useState(DEFAULT_PAGE_CONFIG);
  const [impactData, setImpactData] = useState(null);
  const [homeData, setHomeData] = useState(null);
  const [activeCategoryId, setActiveCategoryId] = useState('all');
  const [isLoading, setIsLoading] = useState(true);

  // Smooth scrolling via Lenis (consistent with Home & AboutUs)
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

  // Fetch live MongoDB collections in parallel
  useEffect(() => {
    let isMounted = true;

    const loadAllData = async () => {
      try {
        const initReq = api
          .get('/api/initiatives-config')
          .catch(() => api.get('/api/initiative-config'));

        const [initRes, impactRes, homeRes] = await Promise.allSettled([
          initReq,
          api.get('/api/impact-config'),
          api.get('/api/home-config'),
        ]);

        if (!isMounted) return;

        if (initRes.status === 'fulfilled' && initRes.value?.config) {
          const cfg = initRes.value.config;
          const mergedCats = extractCategories(cfg);

          setPageConfig((prev) => ({
            ...prev,
            ...cfg,
            categories: mergedCats,
            coreInitiatives: {
              ...prev.coreInitiatives,
              ...(cfg.coreInitiatives || {}),
              categories: mergedCats,
            },
            hero: { ...prev.hero, ...(cfg.hero || {}) },
            systemicDelivery: {
              ...prev.systemicDelivery,
              ...(cfg.systemicDelivery || cfg.methodology || {}),
              items:
                cfg.systemicDelivery?.items ||
                cfg.methodology?.items ||
                prev.systemicDelivery.items,
            },
            methodology: {
              ...prev.methodology,
              ...(cfg.systemicDelivery || cfg.methodology || {}),
              items:
                cfg.systemicDelivery?.items ||
                cfg.methodology?.items ||
                prev.methodology.items,
            },
            getInvolved: {
              ...prev.getInvolved,
              ...(cfg.getInvolved || cfg.impactHighlights || {}),
              items:
                cfg.getInvolved?.items ||
                cfg.impactHighlights?.items ||
                prev.getInvolved.items,
            },
            impactHighlights: {
              ...prev.impactHighlights,
              ...(cfg.getInvolved || cfg.impactHighlights || {}),
              items:
                cfg.getInvolved?.items ||
                cfg.impactHighlights?.items ||
                prev.impactHighlights.items,
            },
            bottomCta: {
              ...prev.bottomCta,
              ...(cfg.getInvolved?.bottomCta || cfg.bottomCta || {}),
              headline:
                cfg.getInvolved?.headline ||
                cfg.bottomCta?.headline ||
                prev.bottomCta.headline,
              description:
                cfg.getInvolved?.description ||
                cfg.bottomCta?.description ||
                prev.bottomCta.description,
              primaryBtnLabel:
                cfg.getInvolved?.bottomCtaBtnLabel ||
                cfg.bottomCta?.primaryBtnLabel ||
                prev.bottomCta.primaryBtnLabel,
            },
          }));
        }

        if (impactRes.status === 'fulfilled') {
          setImpactData(impactRes.value?.config || impactRes.value || null);
        }

        if (homeRes.status === 'fulfilled') {
          setHomeData(homeRes.value?.config || homeRes.value || null);
        }
      } catch (err) {
        console.warn('[OurInitiatives] Failed to load live MongoDB config:', err);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };

    loadAllData();
    return () => {
      isMounted = false;
    };
  }, []);

  const categoriesList = useMemo(() => {
    const list =
      pageConfig.categories?.length > 0
        ? pageConfig.categories
        : pageConfig.coreInitiatives?.categories || [];
    return Array.isArray(list) ? list : [];
  }, [pageConfig]);

  // Sync URL ?tab= or ?cause= or hash if present
  useEffect(() => {
    if (!categoriesList.length) return;
    const urlKey = searchParams.get('tab') || searchParams.get('cause') || location.hash;
    if (urlKey) {
      const matched = findCategoryMatch(categoriesList, urlKey);
      if (matched) {
        setActiveCategoryId(matched.id || matched.slug);
      }
    }
  }, [categoriesList, searchParams, location.hash]);

  const handleCategoryTabClick = (targetId, slug) => {
    setActiveCategoryId(targetId);
    if (targetId === 'all') {
      setSearchParams({}, { replace: true });
    } else {
      setSearchParams({ tab: slug || targetId }, { replace: true });
    }
  };

  // Deduplicated ZINMATT ImageKit photo pool gathered strictly from MongoDB payloads
  const zinmattPhotos = useMemo(() => {
    const raw = [];
    categoriesList.forEach((cat) => {
      (cat.cards || []).forEach((c) => {
        if (isCleanPhotoUrl(c?.imageUrl)) raw.push(c.imageUrl);
      });
    });
    if (isCleanPhotoUrl(pageConfig.hero?.bannerImageUrl)) {
      raw.push(pageConfig.hero.bannerImageUrl);
    }
    if (isCleanPhotoUrl(impactData?.hero?.bannerImage)) {
      raw.push(impactData.hero.bannerImage);
    }
    if (isCleanPhotoUrl(impactData?.transparencySection?.imageUrl)) {
      raw.push(impactData.transparencySection.imageUrl);
    }
    (impactData?.missionAction?.cards || []).forEach((c) => {
      if (isCleanPhotoUrl(c?.imageUrl || c?.image)) raw.push(c.imageUrl || c.image);
    });
    if (isCleanPhotoUrl(homeData?.hero?.heroImage)) {
      raw.push(homeData.hero.heroImage);
    }
    (homeData?.initiativesShowcase?.photoStrip || []).forEach((u) => {
      if (isCleanPhotoUrl(u)) raw.push(u);
    });
    (homeData?.aboutPreview?.archImages || []).forEach((u) => {
      if (isCleanPhotoUrl(u)) raw.push(u);
    });
    return [...new Set(raw)];
  }, [categoriesList, pageConfig.hero, impactData, homeData]);

  // Active cards for the Sticky Stacking section
  const displayedInitiatives = useMemo(() => {
    if (!categoriesList.length) return [];

    if (activeCategoryId === 'all') {
      // Feature up to 2 flagship initiatives per category (keeping deck crisp) or every visible card when <= 8
      const featured = [];
      categoriesList.forEach((cat) => {
        const visibleCards = (cat.cards || []).filter((c) => c.visible !== false);
        if (visibleCards.length > 0) {
          featured.push({
            ...visibleCards[0],
            _categoryName: cat.name,
            _categoryTag: cat.tag,
          });
        }
      });
      return featured;
    }

    const match = categoriesList.find((c) => (c.id || c.slug) === activeCategoryId);
    if (!match) return [];
    return (match.cards || [])
      .filter((c) => c.visible !== false)
      .map((card) => ({
        ...card,
        _categoryName: match.name,
        _categoryTag: match.tag,
      }));
  }, [categoriesList, activeCategoryId]);

  const hero = pageConfig.hero || {};
  const heroBannerSrc = isCleanPhotoUrl(hero.bannerImageUrl)
    ? hero.bannerImageUrl
    : isCleanPhotoUrl(impactData?.hero?.bannerImage)
    ? impactData.hero.bannerImage
    : isCleanPhotoUrl(homeData?.hero?.heroImage)
    ? homeData.hero.heroImage
    : zinmattPhotos[0] || '';

  const { primary: heroTitlePrimary, accent: heroTitleAccent } = splitHeadlineAccent(
    hero.headline || ''
  );

  const methodology =
    pageConfig.systemicDelivery?.items?.length > 0
      ? pageConfig.systemicDelivery
      : pageConfig.methodology || {};
  const getInvolved = pageConfig.getInvolved || pageConfig.impactHighlights || {};
  const bottomCta = pageConfig.bottomCta || {};

  // Overlapping 3-Card Impact & Action Strip (hero.cards OR impactConfig counters)
  const impactStripCards = useMemo(() => {
    if (Array.isArray(hero.cards) && hero.cards.length >= 3) {
      return hero.cards.slice(0, 3).map((hc, idx) => ({
        tag: hc.tag || hc.label,
        metric: hc.value || hc.label,
        sublabel: hc.description || hc.label,
        actionType: idx === 1 ? 'donate' : idx === 0 ? 'link' : null,
        href: '/get-involved',
      }));
    }

    const counters = (impactData?.counters || []).filter((c) => c.enabled !== false && c.visible !== false);
    if (counters.length > 0) {
      return counters.slice(0, 3).map((c, idx) => {
        const parsed = parseMetricDisplay(c.value);
        return {
          tag: c.title || c.label,
          metric: parsed.countToken || c.value,
          sublabel: [parsed.labelRemainder, c.subtitle].filter(Boolean).join(' • '),
          actionType: idx === 1 ? 'donate' : idx === 0 ? 'link' : null,
          href: '/get-involved',
        };
      });
    }

    return (homeData?.trustStrip?.items || []).slice(0, 3).map((t, idx) => ({
      tag: t.label,
      metric: t.value,
      sublabel: t.description || t.label,
      actionType: idx === 1 ? 'donate' : idx === 0 ? 'link' : null,
      href: '/get-involved',
    }));
  }, [hero.cards, impactData, homeData]);

  // 6-Stat Mini Grid (from MongoDB counters + category card metrics)
  const sixMiniStats = useMemo(() => {
    const items = [];
    (impactData?.counters || []).forEach((c) => {
      if (c.enabled === false || c.visible === false) return;
      const parsed = parseMetricDisplay(c.value);
      items.push({
        value: parsed.countToken || c.value,
        label: c.title || parsed.labelRemainder || c.subtitle,
      });
    });

    categoriesList.forEach((cat) => {
      (cat.cards || []).forEach((card) => {
        if (items.length >= 6) return;
        const badge = card.metricBadge || card.metricLabel;
        if (!badge) return;
        const parsed = parseMetricDisplay(badge);
        const duplicate = items.some(
          (i) => i.label.toLowerCase() === parsed.labelRemainder.toLowerCase()
        );
        if (!duplicate && /\d/.test(parsed.countToken)) {
          items.push({
            value: parsed.countToken,
            label: parsed.labelRemainder
              ? parsed.labelRemainder
                  .toLowerCase()
                  .replace(/\b\w/g, (ch) => ch.toUpperCase())
              : card.title,
          });
        }
      });
    });

    if (items.length < 6) {
      (homeData?.trustStrip?.items || []).forEach((t) => {
        if (items.length >= 6) return;
        if (!items.some((x) => x.label === t.label)) {
          items.push({ value: t.value, label: t.label });
        }
      });
    }

    return items.slice(0, 6);
  }, [impactData, categoriesList, homeData]);

  // Quote & Bento Grid sources from MongoDB
  const featuredVoice = impactData?.voicesSection?.quotes?.[0];
  const quoteLine1 = featuredVoice?.quote
    ? featuredVoice.quote.replace(/^"|"$/g, '').split('.')[0]
    : hero.headline || 'Every small act of compassion';
  const quoteLine2 = featuredVoice?.name
    ? `— ${featuredVoice.name}, ${featuredVoice.role}`
    : 'creates ripples of lifelong empowerment.';

  const spotlightPhoto = zinmattPhotos[4] || zinmattPhotos[1] || zinmattPhotos[0] || '';
  const bentoPortraitPhoto = zinmattPhotos[8] || zinmattPhotos[2] || zinmattPhotos[0] || '';
  const bentoTopPhoto1 = zinmattPhotos[5] || zinmattPhotos[3] || zinmattPhotos[1] || '';
  const bentoTopPhoto2 = zinmattPhotos[6] || zinmattPhotos[7] || zinmattPhotos[2] || '';

  const bentoImpactFigure =
    impactStripCards[0]?.metric ||
    homeData?.hero?.supportersTitle ||
    impactData?.counters?.[0]?.value ||
    '';

  const stripThemes = [
    {
      bg: 'bg-[#FF9514] text-white',
      tag: 'text-white/85',
      sub: 'text-white/90',
      btn: 'border-white/50 text-white hover:bg-white hover:text-[#FF9514]',
    },
    {
      bg: 'bg-[#FFEAD0] text-[#242424]',
      tag: 'text-[#FB7336]',
      sub: 'text-[#242424]/75',
      btn: 'border-[#242424]/25 text-[#242424] hover:bg-[#242424] hover:text-white',
    },
    {
      bg: 'bg-[#EAF4E2] text-[#242424]',
      tag: 'text-[#2E6B3E]',
      sub: 'text-[#242424]/75',
      btn: 'border-[#2E6B3E]/30 text-[#2E6B3E] hover:bg-[#2E6B3E] hover:text-white',
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#242424] font-['Inter',_sans-serif] overflow-x-clip">
      <Navbar />

      <main className="flex-1 overflow-x-clip">
        {/* ================================================================
            1. FULL-BLEED EDITORIAL HERO BANNER
           ================================================================ */}
        <section className="relative w-full min-h-[75vh] flex items-center overflow-hidden bg-[#1A1614] pb-14">
          {heroBannerSrc && (
            <div className="absolute inset-0 w-full h-full pointer-events-none">
              <BannerImage
                src={heroBannerSrc}
                alt={hero.headline || 'ZINMATT Foundation Initiatives'}
                skeletonClassName="bg-[#1A1614]"
                className="w-full h-full object-cover object-[center_22%] select-none"
              />
            </div>
          )}

          {/* Left-to-right dark editorial scrim */}
          <div
            className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#1A1614]/92 via-[#1A1614]/68 to-[#1A1614]/20"
            aria-hidden="true"
          />

          <Container className="relative z-10 py-20 sm:py-24">
            {isLoading ? (
              <div className="max-w-2xl space-y-4 animate-pulse">
                <div className="h-7 w-40 rounded-full bg-white/15" />
                <div className="h-12 w-full rounded-xl bg-white/15" />
                <div className="h-12 w-3/4 rounded-xl bg-white/15" />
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
                      visible: {
                        opacity: 1,
                        y: 0,
                        transition: { duration: 0.55, ease: SMOOTH_EASE },
                      },
                    }}
                  >
                    <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#FB7336] text-white text-xs font-bold uppercase tracking-wider shadow-md">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>{hero.pillTag}</span>
                    </span>
                  </motion.div>
                )}

                {hero.headline && (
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
                    {heroTitlePrimary}
                    {heroTitleAccent && (
                      <>
                        {' '}
                        <span className="text-[#FF9514] italic font-bold">
                          {heroTitleAccent}
                        </span>
                      </>
                    )}
                  </motion.h1>
                )}

                {hero.subheadline && (
                  <motion.p
                    variants={{
                      hidden: { opacity: 0, y: 20 },
                      visible: {
                        opacity: 1,
                        y: 0,
                        transition: { duration: 0.6, ease: SMOOTH_EASE },
                      },
                    }}
                    className="text-base sm:text-lg text-gray-200 max-w-2xl leading-relaxed"
                  >
                    {hero.subheadline}
                  </motion.p>
                )}
              </motion.div>
            )}
          </Container>
        </section>

        {/* ================================================================
            2. OVERLAPPING 3-CARD IMPACT & ACTION STRIP
           ================================================================ */}
        {impactStripCards.length > 0 && (
          <section className="relative z-20 -mt-16 pb-10">
            <Container>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6">
                {impactStripCards.map((item, idx) => {
                  const theme = stripThemes[idx % stripThemes.length];
                  return (
                    <motion.div
                      key={item.tag || idx}
                      initial={{ opacity: 0, y: 28 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.25 }}
                      transition={{ duration: 0.55, delay: idx * 0.08, ease: SMOOTH_EASE }}
                      whileHover={{ y: -4 }}
                      className={`rounded-2xl shadow-lg p-7 sm:p-8 flex flex-col justify-between gap-5 transition-shadow hover:shadow-xl ${theme.bg}`}
                    >
                      <div className="space-y-2">
                        <span
                          className={`block text-xs font-bold uppercase tracking-wider ${theme.tag}`}
                        >
                          {item.tag}
                        </span>
                        <div className="font-['Arial',_Helvetica,_sans-serif] text-3xl sm:text-4xl font-bold tracking-tight">
                          <AnimatedCount value={item.metric} />
                        </div>
                        {item.sublabel && (
                          <p className={`text-sm font-medium leading-snug ${theme.sub}`}>
                            {item.sublabel}
                          </p>
                        )}
                      </div>

                      {item.actionType && (
                        <div>
                          {item.actionType === 'donate' ? (
                            <button
                              type="button"
                              onClick={() => openDonateModal()}
                              className={`inline-flex items-center gap-2 px-4 py-2 rounded-full border text-xs font-bold uppercase tracking-wider transition-colors ${theme.btn}`}
                            >
                              <span>Support Cause</span>
                              <ArrowRight className="w-3.5 h-3.5" />
                            </button>
                          ) : (
                            <Link
                              to={item.href || '/get-involved'}
                              className={`inline-flex items-center gap-2 px-4 py-2 rounded-full border text-xs font-bold uppercase tracking-wider transition-colors ${theme.btn}`}
                            >
                              <span>Join Action</span>
                              <ArrowRight className="w-3.5 h-3.5" />
                            </Link>
                          )}
                        </div>
                      )}
                    </motion.div>
                  );
                })}
              </div>
            </Container>
          </section>
        )}

        {/* ================================================================
            3. CENTERED CATEGORY PILL, INTRO LINE & FILTER PILLS
           ================================================================ */}
        <section className="pt-10 pb-8 bg-white">
          <Container className="text-center space-y-6">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.6, ease: SMOOTH_EASE }}
              className="max-w-3xl mx-auto space-y-3"
            >
              <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#FFEAD0] text-[#FB7336] text-xs font-bold uppercase tracking-wider">
                <Layers className="w-3.5 h-3.5" />
                <span>
                  {pageConfig.coreInitiatives?.pillTag || hero.pillTag || 'OUR INITIATIVES'}
                </span>
              </span>
              <h2 className="font-['Arial',_Helvetica,_sans-serif] text-2xl sm:text-3xl lg:text-4xl font-bold text-[#242424]">
                {pageConfig.coreInitiatives?.heading ||
                  'Grassroots Causes & Active Missions'}
              </h2>
              {pageConfig.coreInitiatives?.subheading && (
                <p className="text-sm sm:text-base text-[#242424]/75">
                  {pageConfig.coreInitiatives.subheading}
                </p>
              )}
            </motion.div>

            {/* Interactive Category Filter Pills */}
            {categoriesList.length > 0 && (
              <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => handleCategoryTabClick('all', '')}
                  className={`px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                    activeCategoryId === 'all'
                      ? 'bg-[#242424] text-white shadow-md'
                      : 'bg-[#FFF9F5] text-[#242424] border border-[#FFEAD0] hover:border-[#FB7336]'
                  }`}
                >
                  All Core Pillars
                </button>
                {categoriesList.map((cat, idx) => {
                  const targetId = cat.id || cat.slug || String(idx);
                  const isActive = activeCategoryId === targetId;
                  return (
                    <button
                      key={targetId}
                      type="button"
                      onClick={() => handleCategoryTabClick(targetId, cat.slug)}
                      className={`px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                        isActive
                          ? 'bg-gradient-to-r from-[#FB7336] to-[#FF9514] text-white shadow-md'
                          : 'bg-[#FFF9F5] text-[#242424] border border-[#FFEAD0] hover:border-[#FB7336] hover:text-[#FB7336]'
                      }`}
                    >
                      {cat.name}
                    </button>
                  );
                })}
              </div>
            )}
          </Container>
        </section>

        {/* ================================================================
            4. STICKY STACKING INITIATIVE CARDS
           ================================================================ */}
        <section className="pb-20 sm:pb-28 pt-4 bg-white">
          <Container>
            {isLoading ? (
              <div className="space-y-6 animate-pulse">
                {[0, 1].map((i) => (
                  <div
                    key={i}
                    className="h-[380px] rounded-3xl bg-gray-100 border border-gray-200"
                  />
                ))}
              </div>
            ) : displayedInitiatives.length > 0 ? (
              <div className="space-y-8 sm:space-y-12">
                {displayedInitiatives.map((card, idx) => (
                  <StickyInitiativeCard
                    key={card.id || `${card.title}-${idx}`}
                    card={card}
                    index={idx}
                    totalCards={displayedInitiatives.length}
                    fallbackPhoto={zinmattPhotos[idx % Math.max(zinmattPhotos.length, 1)] || heroBannerSrc}
                  />
                ))}
              </div>
            ) : (
              <div className="rounded-3xl bg-[#FFF9F5] border border-[#FFEAD0] p-10 text-center text-sm text-[#242424]/70">
                No initiatives available for this selection yet.
              </div>
            )}
          </Container>
        </section>

        {/* ================================================================
            5. COMMUNITY SPOTLIGHT SPLIT + 6-STAT MINI GRID (#FFF8EE)
           ================================================================ */}
        <section className="bg-[#FFF8EE] py-16 md:py-24 border-y border-[#FFEAD0]/70">
          <Container className="space-y-14">
            {/* Top 2-Column Split */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
              <motion.div
                initial={{ opacity: 0, x: -24 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.65, ease: SMOOTH_EASE }}
                className="lg:col-span-6 space-y-5"
              >
                {methodology.pillTag && (
                  <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#FFEAD0] text-[#FB7336] text-xs font-bold uppercase tracking-wider">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>{methodology.pillTag}</span>
                  </span>
                )}

                <h2 className="font-['Arial',_Helvetica,_sans-serif] text-3xl sm:text-4xl font-bold text-[#242424] leading-tight">
                  {splitHeadlineAccent(methodology.heading || 'How We Execute Our Field Programs').primary}{' '}
                  <span className="text-[#FB7336] italic">
                    {splitHeadlineAccent(methodology.heading || 'How We Execute Our Field Programs').accent}
                  </span>
                </h2>

                {methodology.subheading && (
                  <p className="text-base text-[#242424]/75 leading-relaxed">
                    {methodology.subheading}
                  </p>
                )}

                {Array.isArray(methodology.items) && methodology.items.length > 0 && (
                  <ul className="space-y-3 pt-1">
                    {methodology.items.map((step, sIdx) => (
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

                <div className="pt-2">
                  <Link
                    to="/impact"
                    className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-gradient-to-r from-[#FB7336] to-[#FF9514] text-white text-sm font-bold shadow-md hover:shadow-lg transition-all group"
                  >
                    <span>Explore Verified Impact</span>
                    <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                  </Link>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, x: 24 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.65, ease: SMOOTH_EASE }}
                className="lg:col-span-6"
              >
                <div className="rounded-3xl overflow-hidden shadow-lg aspect-[4/3] bg-white">
                  {spotlightPhoto && (
                    <img
                      src={spotlightPhoto}
                      alt={methodology.heading || 'ZINMATT field operations'}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover transition-transform duration-700 hover:scale-[1.03]"
                    />
                  )}
                </div>
              </motion.div>
            </div>

            {/* Bottom 3x2 Stat Mini Grid */}
            {sixMiniStats.length > 0 && (
              <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
                {sixMiniStats.map((stat, idx) => {
                  const isSage = idx % 2 === 1;
                  return (
                    <motion.div
                      key={`${stat.label}-${idx}`}
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.2 }}
                      transition={{ duration: 0.5, delay: idx * 0.06, ease: SMOOTH_EASE }}
                      whileHover={{ y: -4 }}
                      className={`rounded-2xl p-6 sm:p-7 border border-black/5 shadow-xs transition-shadow hover:shadow-md ${
                        isSage ? 'bg-[#E6F3E6]' : 'bg-[#FFF4D6]'
                      }`}
                    >
                      <div className="font-['Arial',_Helvetica,_sans-serif] text-2xl sm:text-3xl lg:text-4xl font-bold text-[#242424]">
                        <AnimatedCount value={stat.value} />
                      </div>
                      <p className="text-xs sm:text-sm font-semibold text-[#242424]/75 mt-1.5 leading-snug">
                        {stat.label}
                      </p>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </Container>
        </section>

        {/* ================================================================
            6. CENTERED QUOTE + ASYMMETRIC BENTO PHOTO & DONATION GRID
           ================================================================ */}
        <section className="bg-white py-16 md:py-24">
          <Container className="space-y-12">
            {/* Centered 2-Line Quote */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.6, ease: SMOOTH_EASE }}
              className="max-w-3xl mx-auto text-center space-y-2"
            >
              <Quote className="w-8 h-8 text-[#FB7336]/40 mx-auto mb-2" />
              <p className="font-['Arial',_Helvetica,_sans-serif] text-2xl sm:text-3xl lg:text-[34px] font-bold italic leading-snug text-[#242424]">
                “{quoteLine1}”
              </p>
              <p className="font-['Arial',_Helvetica,_sans-serif] text-xl sm:text-2xl font-bold italic text-[#FB7336]">
                {quoteLine2}
              </p>
            </motion.div>

            {/* 2-Column Asymmetric Bento Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              {/* Left Tall Portrait Card */}
              <motion.div
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.65, ease: SMOOTH_EASE }}
                whileHover={{ y: -4 }}
                className="lg:col-span-6 relative rounded-3xl overflow-hidden min-h-[420px] lg:min-h-[540px] shadow-xl group bg-[#242424]"
              >
                {bentoPortraitPhoto && (
                  <img
                    src={bentoPortraitPhoto}
                    alt="Be the reason someone smiles"
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover absolute inset-0 transition-transform duration-700 group-hover:scale-105"
                  />
                )}
                <div
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent"
                  aria-hidden="true"
                />
                <div className="absolute inset-x-0 bottom-0 p-8 sm:p-10 text-left">
                  <span className="inline-block mb-3 px-3 py-1 rounded-full bg-white/15 backdrop-blur-md text-[#FCC241] text-xs font-bold uppercase tracking-wider">
                    {getInvolved.pillTag || 'COMMUNITY ACTION'}
                  </span>
                  <h3 className="font-['Arial',_Helvetica,_sans-serif] text-2xl sm:text-4xl font-bold text-white leading-tight">
                    Be the Reason{' '}
                    <span className="text-[#FF9514] italic block sm:inline">
                      Someone Smiles.
                    </span>
                  </h3>
                </div>
              </motion.div>

              {/* Right Column: 2 Photo Squares + Orange Donation Card */}
              <div className="lg:col-span-6 flex flex-col gap-6">
                <div className="grid grid-cols-2 gap-5 sm:gap-6">
                  {[
                    {
                      src: bentoTopPhoto1,
                      label: getInvolved.items?.[0]?.label || categoriesList[0]?.name || 'Education Support',
                    },
                    {
                      src: bentoTopPhoto2,
                      label: getInvolved.items?.[1]?.label || categoriesList[1]?.name || 'Inclusive Care',
                    },
                  ].map((photo, pIdx) => (
                    <motion.div
                      key={pIdx}
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.2 }}
                      transition={{ duration: 0.55, delay: pIdx * 0.08, ease: SMOOTH_EASE }}
                      whileHover={{ y: -4 }}
                      className="relative aspect-square rounded-3xl overflow-hidden shadow-md group bg-[#FFF9F5]"
                    >
                      {photo.src && (
                        <img
                          src={photo.src}
                          alt={photo.label}
                          loading="lazy"
                          decoding="async"
                          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                        />
                      )}
                      <div
                        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent"
                        aria-hidden="true"
                      />
                      <span className="absolute bottom-4 left-4 right-4 text-xs sm:text-sm font-bold text-white leading-tight">
                        {photo.label}
                      </span>
                    </motion.div>
                  ))}
                </div>

                {/* Bottom Vibrant Orange Donation CTA Card */}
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
                      {getInvolved.heading || 'Be a Part of the Change.'}
                    </h3>
                    {bentoImpactFigure && (
                      <p className="text-lg sm:text-xl font-bold text-[#FCC241]">
                        {bentoImpactFigure}{' '}
                        <span className="text-sm font-medium text-white/90">
                          reached across grassroots centers
                        </span>
                      </p>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => openDonateModal()}
                    className="w-full inline-flex items-center justify-center gap-2 px-6 py-4 rounded-full bg-white text-[#242424] hover:bg-[#FFF9F5] text-sm font-bold shadow-md hover:shadow-lg transition-all group cursor-pointer"
                  >
                    <span>Donate Now</span>
                    <ArrowRight className="w-4 h-4 text-[#FB7336] transition-transform group-hover:translate-x-1" />
                  </button>
                </motion.div>
              </div>
            </div>
          </Container>
        </section>

        {/* ================================================================
            7. FULL-WIDTH BOTTOM MOVEMENT BANNER
           ================================================================ */}
        <section className="relative overflow-hidden bg-gradient-to-r from-[#FB7336] via-[#FF9514] to-[#FCC241] py-16 sm:py-20 text-white">
          {/* Subtle decorative white corner brush/arc accents */}
          <svg
            className="pointer-events-none absolute -top-16 -left-16 w-64 h-64 text-white/10"
            viewBox="0 0 200 200"
            fill="none"
            aria-hidden="true"
          >
            <circle cx="100" cy="100" r="88" stroke="currentColor" strokeWidth="18" strokeDasharray="160 60" />
          </svg>
          <svg
            className="pointer-events-none absolute -bottom-20 -right-16 w-72 h-72 text-white/10"
            viewBox="0 0 200 200"
            fill="none"
            aria-hidden="true"
          >
            <circle cx="100" cy="100" r="84" stroke="currentColor" strokeWidth="20" strokeDasharray="180 50" />
          </svg>

          <Container className="relative z-10 text-center space-y-6">
            <motion.div
              initial={{ opacity: 0, y: 22 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.65, ease: SMOOTH_EASE }}
              className="max-w-3xl mx-auto space-y-4"
            >
              <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#242424] text-white text-xs font-bold uppercase tracking-wider shadow-md">
                <Sparkles className="w-3.5 h-3.5 text-[#FCC241]" />
                <span>JOIN THE MOVEMENT</span>
              </span>

              <h2 className="font-['Arial',_Helvetica,_sans-serif] text-3xl sm:text-4xl lg:text-[46px] font-bold leading-tight text-white">
                {bottomCta.headline || 'Together, We Can Make a Difference.'}
              </h2>

              {bottomCta.description && (
                <p className="text-base sm:text-lg text-white/95 max-w-2xl mx-auto leading-relaxed">
                  {bottomCta.description}
                </p>
              )}

              <div className="flex flex-wrap items-center justify-center gap-4 pt-3">
                <Link
                  to="/get-involved"
                  className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#242424] text-white hover:bg-black text-sm font-bold shadow-lg hover:shadow-xl transition-all"
                >
                  <span>{bottomCta.primaryBtnLabel || 'Volunteer with ZINMATT'}</span>
                </Link>

                <button
                  type="button"
                  onClick={() => openDonateModal()}
                  className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-white text-[#242424] hover:bg-[#FFF9F5] text-sm font-bold shadow-lg hover:shadow-xl transition-all group cursor-pointer"
                >
                  <span>Donate Now</span>
                  <ArrowRight className="w-4 h-4 text-[#FB7336] transition-transform group-hover:translate-x-1" />
                </button>
              </div>
            </motion.div>
          </Container>
        </section>
      </main>

      <Footer />
    </div>
  );
}
