import React, { useState, useEffect, useMemo } from 'react';
import { Link, useSearchParams, useLocation } from 'react-router-dom';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import Container from '../components/ui/Container';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import GradientIconBox from '../components/ui/GradientIconBox';
import SectionHeader from '../components/ui/SectionHeader';
import MobileCardCarousel from '../components/ui/MobileCardCarousel';
import SmoothImage from '../components/ui/SmoothImage';
import api from '../lib/api';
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
} from 'lucide-react';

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

// Default empty initiative categories; live data fetched from MongoDB
const DEFAULT_INITIATIVE_CATEGORIES = [];

// Safe default page config object ensuring resilient rendering before live API loads
export const DEFAULT_PAGE_CONFIG = {
  hero: {
    pillTag: 'OUR COMMITMENTS',
    headline: 'Four Commitments. One Vision of a Better Society.',
    subheadline: '',
    primaryBtnLabel: 'Explore Initiatives',
    secondaryBtnLabel: 'Get Involved',
    bannerImageUrl: '',
    quickJumpPills: [
      'Education Support',
      'Inclusive Child Support',
      'Elderly Welfare',
      'Clean Environment',
    ],
  },
  categories: DEFAULT_INITIATIVE_CATEGORIES,
  coreInitiatives: {
    categories: DEFAULT_INITIATIVE_CATEGORIES,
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
    primaryBtnLabel: 'Join Our Mission',
    secondaryBtnLabel: 'Explore Ways to Help',
  },
};

const EMPTY_PAGE_CONFIG = DEFAULT_PAGE_CONFIG;

// Helper to extract the 4 category definitions across all schema variants
function extractCategories(cfg) {
  if (!cfg) return DEFAULT_INITIATIVE_CATEGORIES;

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

  return DEFAULT_INITIATIVE_CATEGORIES;
}

// Helper to match a category from URL params or hash fragments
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

export default function OurInitiatives() {
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();
  const [pageConfig, setPageConfig] = useState(DEFAULT_PAGE_CONFIG);
  const [activeCategoryId, setActiveCategoryId] = useState('education');

  // 1. Initial Load: Local Cache & Live Backend Sync
  useEffect(() => {
    let isMounted = true;

    try {
      const cached = localStorage.getItem('zinmatt_initiatives_config');
      // Guard against stale non-Indian stock photo caches
      if (
        cached &&
        !cached.includes('11445244') &&
        !cached.includes('photo-1580582932707') &&
        !cached.includes('photo-1503676260728') &&
        !cached.includes('photo-1576765608535') &&
        !cached.includes('photo-1542601906990')
      ) {
        const parsed = JSON.parse(cached);
        if (parsed && typeof parsed === 'object') {
          const mergedCats = extractCategories(parsed);

          setPageConfig((prev) => ({
            ...prev,
            ...parsed,
            categories: mergedCats,
            coreInitiatives: {
              ...prev.coreInitiatives,
              ...(parsed.coreInitiatives || {}),
              categories: mergedCats,
            },
            hero: { ...(prev?.hero ?? {}), ...(parsed.hero || {}) },
            methodology: {
              ...(prev?.methodology ?? {}),
              ...(parsed.systemicDelivery || parsed.methodology || {}),
              items:
                parsed.systemicDelivery?.items ||
                parsed.methodology?.items ||
                prev?.methodology?.items ||
                [],
            },
            impactHighlights: {
              ...(prev?.impactHighlights ?? {}),
              ...(parsed.getInvolved || parsed.impactHighlights || {}),
              items:
                parsed.getInvolved?.items ||
                parsed.impactHighlights?.items ||
                prev?.impactHighlights?.items ||
                [],
            },
            bottomCta: {
              ...(prev?.bottomCta ?? {}),
              ...(parsed.getInvolved?.bottomCta || parsed.bottomCta || {}),
            },
          }));
        }
      }
    } catch {}

    const fetchConfig = async () => {
      try {
        let res = null;
        try {
          res = await api.get('/api/initiatives-config');
        } catch {
          res = await api.get('/api/initiative-config');
        }

        if (isMounted && res && res.config) {
          const cfg = res.config;
          const mergedCats = extractCategories(cfg);

          setPageConfig((prev) => ({
            ...prev,
            ...cfg,
            categories: mergedCats,
            coreInitiatives: {
              ...(prev?.coreInitiatives ?? {}),
              ...(cfg.coreInitiatives || {}),
              categories: mergedCats,
            },
            hero: { ...(prev?.hero ?? {}), ...(cfg.hero || {}) },
            methodology: {
              ...(prev?.methodology ?? {}),
              ...(cfg.systemicDelivery || cfg.methodology || {}),
              items:
                cfg.systemicDelivery?.items ||
                cfg.methodology?.items ||
                prev?.methodology?.items ||
                [],
            },
            impactHighlights: {
              ...(prev?.impactHighlights ?? {}),
              ...(cfg.getInvolved || cfg.impactHighlights || {}),
              items:
                cfg.getInvolved?.items ||
                cfg.impactHighlights?.items ||
                prev?.impactHighlights?.items ||
                [],
            },
            bottomCta: {
              ...(prev?.bottomCta ?? {}),
              ...(cfg.getInvolved?.bottomCta || cfg.bottomCta || {}),
            },
          }));

          try {
            localStorage.setItem('zinmatt_initiatives_config', JSON.stringify(cfg));
          } catch {}
        }
      } catch (err) {
        console.warn('Live initiatives config load error:', err);
      }
    };

    fetchConfig();

    return () => {
      isMounted = false;
    };
  }, []);

  // 2. Compute Available Categories List
  const categoriesList = useMemo(() => {
    const list =
      pageConfig.categories ||
      pageConfig.coreInitiatives?.categories ||
      DEFAULT_INITIATIVE_CATEGORIES;
    return Array.isArray(list) && list.length > 0 ? list : DEFAULT_INITIATIVE_CATEGORIES;
  }, [pageConfig]);

  // 3. Sync Active Tab with Query Param (?tab= / ?cause=) or Hash (#pillar-01) or Default
  useEffect(() => {
    if (categoriesList.length === 0) return;

    const urlKey =
      searchParams.get('tab') ||
      searchParams.get('cause') ||
      location.hash;

    if (urlKey) {
      const matched = findCategoryMatch(categoriesList, urlKey);
      if (matched) {
        setActiveCategoryId(matched.id || matched.slug);
        return;
      }
    }

    if (
      activeCategoryId &&
      categoriesList.some((c) => (c.id || c.slug) === activeCategoryId)
    ) {
      return;
    }

    const first = categoriesList[0];
    if (first) {
      setActiveCategoryId(first.id || first.slug);
    }
  }, [categoriesList, searchParams, location.hash, activeCategoryId]);

  // 4. Identify Currently Selected Category & its Visible Sub-Cards
  const activeCategory = useMemo(() => {
    const match = categoriesList.find(
      (c) => (c.id || c.slug) === activeCategoryId
    );
    return match || categoriesList[0] || DEFAULT_INITIATIVE_CATEGORIES[0];
  }, [categoriesList, activeCategoryId]);

  const activeCards = useMemo(() => {
    const raw = activeCategory?.cards;
    if (Array.isArray(raw) && raw.length > 0) {
      return raw.filter((card) => card.visible !== false);
    }
    return [];
  }, [activeCategory]);

  // 5. Handle Category Tab Switching (In-place smooth switch without page auto-scrolling)
  const handleCategoryTabClick = (cat) => {
    const targetId = cat.id || cat.slug;
    if (activeCategoryId === targetId) return;
    setActiveCategoryId(targetId);
    setSearchParams({ tab: cat.slug || targetId }, { replace: true });
  };

  // 6. Dynamic Icon Resolvers
  const getCardIcon = (card, index) => {
    if (card?.icon && ICON_MAP[card.icon]) return ICON_MAP[card.icon];
    const cat = (activeCategory?.name || activeCategory?.id || card?.title || '').toLowerCase();
    if (cat.includes('educat') || cat.includes('learn') || cat.includes('school')) return BookOpen;
    if (
      cat.includes('inclus') ||
      cat.includes('child') ||
      cat.includes('vision') ||
      cat.includes('impair') ||
      cat.includes('eye') ||
      cat.includes('braille')
    )
      return Eye;
    if (cat.includes('elder') || cat.includes('senior') || cat.includes('ration') || cat.includes('geriatric'))
      return HeartHandshake;
    if (
      cat.includes('environ') ||
      cat.includes('clean') ||
      cat.includes('green') ||
      cat.includes('tree') ||
      cat.includes('waste')
    )
      return Leaf;
    const defaults = [BookOpen, Eye, HeartHandshake, Leaf];
    return defaults[index % defaults.length];
  };

  const getPartIcon = (item, index) => {
    if (item?.icon && ICON_MAP[item.icon]) return ICON_MAP[item.icon];
    const label = (item?.label || item?.metricValue || '').toLowerCase();
    if (label.includes('volunteer')) return Users;
    if (label.includes('child') || label.includes('sponsor')) return GraduationCap;
    if (label.includes('cause') || label.includes('support')) return Heart;
    if (label.includes('csr') || label.includes('partner')) return Building2;
    if (label.includes('aware') || label.includes('advoc')) return Volume2;
    const defaults = [Users, GraduationCap, Heart, Building2, Volume2];
    return defaults[index % defaults.length];
  };

  const hero = pageConfig?.hero ?? DEFAULT_PAGE_CONFIG.hero;
  const methodology =
    pageConfig?.systemicDelivery ||
    pageConfig?.methodology ||
    DEFAULT_PAGE_CONFIG.methodology;
  const impactHighlights =
    pageConfig?.getInvolved ||
    pageConfig?.impactHighlights ||
    DEFAULT_PAGE_CONFIG.impactHighlights;
  const bottomCta =
    pageConfig?.getInvolved?.bottomCta ||
    pageConfig?.bottomCta ||
    DEFAULT_PAGE_CONFIG.bottomCta;

  return (
    <div className="min-h-screen bg-[#FFFFFF] flex flex-col font-['Inter',_sans-serif] text-[#242424] antialiased overflow-x-hidden w-full">
      {/* 1. Global Navigation */}
      <Navbar />

      <main className="flex-grow overflow-x-hidden w-full">
        {/* =========================================================================
            SECTION 1: Centered Editorial Hero & 4 Category Filter Tab Pills (#FFF9F5)
            ========================================================================= */}
        <section className="bg-[#FFF9F5] pt-6 sm:pt-8 lg:pt-9 pb-5 sm:pb-6 border-b border-[#EEEEEE]/80">
          <Container size="default" className="text-center">
            {/* Optional Small Accent Tag */}
            {hero.pillTag && (
              <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#FFF0E8] text-[#FB7336] text-[11px] sm:text-xs font-bold uppercase tracking-wider mb-3 border border-[#FB7336]/20">
                <Sparkles className="w-3 h-3 text-[#FB7336]" />
                <span>{hero.pillTag}</span>
              </div>
            )}

            {/* Bold Arial H1 with improved line and word spacing */}
            <h1 className="font-['Arial',_Helvetica,_sans-serif] text-[#242424] font-bold text-3xl sm:text-4xl lg:text-[44px] leading-[1.3] sm:leading-[1.28] tracking-wide [word-spacing:0.14em] mb-3 max-w-4xl mx-auto">
              {hero.headline || 'Four Commitments. One Vision of a Better Society.'}
            </h1>

            {/* Concise Inter Subtitle */}
            <p className="font-['Inter',_sans-serif] text-[#666666] text-base sm:text-lg max-w-2xl mx-auto leading-relaxed mb-6 sm:mb-7">
              {hero.subheadline ||
                'Explore how ZINMATT Foundation translates its core values into meaningful, ground-level action across education, inclusive care, elderly welfare, and environmental cleanliness.'}
            </p>

            {/* Optional Hero Highlight Cards */}
            {Array.isArray(hero.cards) && hero.cards.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3.5 max-w-4xl mx-auto mb-6 sm:mb-7">
                {hero.cards.map((hCard, hIdx) => (
                  <div
                    key={hCard.id || hIdx}
                    className="p-3.5 rounded-xl border border-[#EEEEEE] bg-[#FFFFFF] shadow-xs text-left flex flex-col justify-between hover:border-[#FB7336]/40 transition-all"
                  >
                    <div>
                      {hCard.tag && (
                        <span className="text-[10px] font-bold uppercase tracking-wider text-[#FB7336]">
                          {hCard.tag}
                        </span>
                      )}
                      <h4 className="font-['Arial',_Helvetica,_sans-serif] font-bold text-sm text-[#242424] mt-0.5">
                        {hCard.label || hCard.title}
                      </h4>
                      {hCard.description && (
                        <p className="text-xs text-[#666666] mt-1 leading-relaxed">
                          {hCard.description}
                        </p>
                      )}
                    </div>
                    {hCard.value && (
                      <div className="mt-2.5 text-xs font-bold text-emerald-700">
                        {hCard.value}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* 4 Interactive Category Filter Tab Pills */}
            {categoriesList.length > 0 && (
              <div className="flex items-center justify-center gap-2.5 sm:gap-4 max-w-5xl mx-auto overflow-x-auto no-scrollbar py-1.5 px-2">
                {categoriesList.map((cat, idx) => {
                  const targetId = cat.id || cat.slug;
                  const isActive =
                    (activeCategory?.id || activeCategory?.slug) === targetId;

                  return (
                    <button
                      key={targetId || idx}
                      type="button"
                      onClick={() => handleCategoryTabClick(cat)}
                      className={`rounded-xl px-4 py-2.5 sm:px-6 sm:py-3 text-xs sm:text-sm lg:text-base font-bold whitespace-nowrap flex-shrink-0 transition-all duration-300 cursor-pointer select-none ${
                        isActive
                          ? 'bg-gradient-to-r from-[#FB7336] to-[#FCC241] text-[#242424] shadow-[0_4px_16px_0_rgba(251,115,54,0.30)] scale-[1.02]'
                          : 'bg-[#FFFFFF] text-[#242424] border border-[#EEEEEE] hover:border-[#FB7336]/40 hover:text-[#FB7336] hover:bg-[#FFF9F5] shadow-xs'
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

        {/* =========================================================================
            SECTION 2: Dedicated 4 Rich Detailed Showcase Cards per Tab
            Circled layout in reference: Rounded photo with bottom-left metric badge,
            orange gradient icon badge, uppercase accent tag, bold Arial heading,
            Inter description, 3 check-icon bullet points, and soft #FFF0E8 CTA button.
            Alternating left/right image layout across the 4 cards.
            ========================================================================= */}
        <section
          id="category-showcase-section"
          className="w-full"
        >
          {activeCards.length === 0 && (
            <div className="py-10 sm:py-14 bg-[#FFFFFF] border-b border-[#EEEEEE]/70">
              <Container size="default">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-center">
                  <div className="lg:col-span-6">
                    <div className="w-full h-[320px] sm:h-[400px] lg:h-[440px] rounded-2xl bg-[#FFF9F5] border border-[#EEEEEE] animate-pulse" />
                  </div>
                  <div className="lg:col-span-6 space-y-4">
                    <div className="w-32 h-6 rounded-full bg-[#FFF0E8] animate-pulse" />
                    <div className="w-3/4 h-8 rounded-xl bg-[#FFF9F5] animate-pulse" />
                    <div className="w-full h-20 rounded-xl bg-[#FFF9F5] animate-pulse" />
                    <div className="w-40 h-10 rounded-xl bg-[#FFF0E8] animate-pulse" />
                  </div>
                </div>
              </Container>
            </div>
          )}

          {activeCards.map((card, index) => {
            const isEven = index % 2 === 1;
            const bgClass = isEven ? 'bg-[#FFF9F5]' : 'bg-[#FFFFFF]';
            const IconComponent = getCardIcon(card, index);
            const badgeText = card.tag || card.badge || `OUR INITIATIVE 0${index + 1}`;
            const bullets =
              Array.isArray(card.bullets) && card.bullets.length > 0
                ? card.bullets
                : Array.isArray(card.bulletPoints) && card.bulletPoints.length > 0
                ? card.bulletPoints
                : [
                    'Direct grassroots distribution & verifiable field impact',
                    'Transparent reporting & local community engagement',
                    'Sustainable pathways for vulnerable beneficiaries',
                  ];
            const metricText = card.metricBadge || card.metricLabel;
            const ctaText = card.ctaLabel || 'Support This Cause';
            const ctaHref = card.ctaLink || '/get-involved';
            const cardStableKey = `init-card-${activeCategory?.id || 'cat'}-${card._id || card.id || index}`;

            return (
              <div
                key={cardStableKey}
                className={`py-8 sm:py-12 lg:py-14 ${bgClass} border-b border-[#EEEEEE]/70`}
              >
                <Container size="default">
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-center">
                    {/* Photo: Desktop Left on Even (idx 0, 2), Desktop Right on Odd (idx 1, 3) */}
                    <div
                      className={`lg:col-span-6 ${
                        isEven ? 'order-1 lg:order-2' : 'order-1 lg:order-1'
                      }`}
                    >
                      <div className="relative rounded-2xl overflow-hidden shadow-[0_6px_24px_rgba(0,0,0,0.08)] border border-[#EEEEEE] group bg-[#FFF9F5]">
                        <SmoothImage
                          src={card.imageUrl}
                          alt={card.title || 'Initiative photo'}
                          fallbackSrc="https://images.pexels.com/photos/8613089/pexels-photo-8613089.jpeg?auto=compress&cs=tinysrgb&w=1200"
                          containerClassName="w-full h-[320px] sm:h-[400px] lg:h-[440px]"
                          className="transition-transform duration-500 group-hover:scale-105"
                          priority={index === 0}
                        />

                        {/* Floating Metric Badge Pill with pulse accent */}
                        {metricText && (
                          <div className="absolute bottom-4 left-4 bg-white/95 backdrop-blur-md px-3.5 py-2 rounded-xl border border-black/5 shadow-md flex items-center gap-2 select-none z-10">
                            <span className="w-2.5 h-2.5 rounded-full bg-[#FB7336] animate-pulse" />
                            <span className="text-xs font-bold text-[#242424] tracking-wide uppercase">
                              {metricText}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Content: Desktop Right on Even, Desktop Left on Odd */}
                    <div
                      className={`lg:col-span-6 flex flex-col items-start ${
                        isEven ? 'order-2 lg:order-1' : 'order-2 lg:order-2'
                      }`}
                    >
                      <GradientIconBox icon={IconComponent} size="md" className="mb-4" />
                      <div className="text-xs font-bold tracking-wider uppercase text-[#FB7336] mb-2 select-none">
                        {badgeText}
                      </div>
                      <h2 className="font-['Arial',_Helvetica,_sans-serif] text-[#242424] font-bold text-2xl sm:text-3xl lg:text-4xl leading-tight mb-4">
                        {card.title}
                      </h2>
                      <p className="font-['Inter',_sans-serif] text-[#666666] text-base sm:text-lg leading-relaxed mb-6">
                        {card.description}
                      </p>

                      {/* 3 Check-Icon Bullet Points */}
                      <div className="space-y-3.5 mb-8 w-full">
                        {bullets.map((bullet, bIdx) => (
                          <div key={bIdx} className="flex items-start gap-3">
                            <CheckCircle2 className="w-5 h-5 text-[#FB7336] flex-shrink-0 mt-0.5" />
                            <span className="text-sm sm:text-base text-[#242424] font-medium leading-normal">
                              {bullet}
                            </span>
                          </div>
                        ))}
                      </div>

                      {/* Soft #FFF0E8 Primary Action Button */}
                      <Link
                        to={ctaHref}
                        className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#FFF0E8] text-[#FB7336] font-bold text-sm sm:text-base border border-[#FB7336]/25 hover:bg-[#FFE4D6] hover:border-[#FB7336]/50 shadow-sm transition-all duration-200"
                      >
                        <span>{ctaText}</span>
                        <ArrowRight className="w-4 h-4" />
                      </Link>
                    </div>
                  </div>
                </Container>
              </div>
            );
          })}
        </section>

        {/* =========================================================================
            SECTION 3: Program Methodology / Execution Framework (#FFFFFF)
            ========================================================================= */}
        {methodology && methodology.items && methodology.items.length > 0 && (
          <section className="py-8 sm:py-10 lg:py-12 bg-[#FFFFFF] border-b border-[#EEEEEE]/80">
            <Container size="default">
              <SectionHeader
                tag={methodology.pillTag || 'SYSTEMIC DELIVERY'}
                title={methodology.heading || 'How We Execute Our Field Programs'}
                subtitle={
                  methodology.subheading ||
                  'Every initiative follows a 4-stage verification framework to ensure maximum social return on every rupee donated.'
                }
                align="center"
                className="mb-8"
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 max-w-7xl mx-auto">
                {methodology.items.map((phase, pIdx) => (
                  <div
                    key={phase.id || pIdx}
                    className="p-6 rounded-2xl bg-[#FFF9F5] border border-[#EEEEEE] hover:border-[#FB7336]/40 transition-all duration-300 flex flex-col justify-between group shadow-xs hover:shadow-md"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-xs font-bold uppercase tracking-wider text-[#FB7336] px-2.5 py-1 rounded-lg bg-[#FFF0E8] border border-[#FB7336]/20">
                          {phase.stepTag || `PHASE 0${pIdx + 1}`}
                        </span>
                        <span className="text-xs font-bold text-[#666666]">
                          0{pIdx + 1}
                        </span>
                      </div>
                      <h3 className="font-['Arial',_Helvetica,_sans-serif] font-bold text-lg text-[#242424] mb-2 leading-snug">
                        {phase.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-[#666666] leading-relaxed mb-4">
                        {phase.description}
                      </p>
                    </div>

                    {phase.highlightStat && (
                      <div className="pt-3 border-t border-[#EEEEEE] flex items-center gap-1.5 text-xs font-bold text-[#242424]">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                        <span>{phase.highlightStat}</span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </Container>
          </section>
        )}

        {/* =========================================================================
            SECTION 4: Be a Part of the Change (#FFF0E8 Light Orange Band)
            ========================================================================= */}
        <section className="py-6 sm:py-8 lg:py-10 bg-[#FFF0E8] border-b border-[#FB7336]/15">
          <Container size="default">
            {/* Centered Section Header */}
            <SectionHeader
              tag={impactHighlights.pillTag || 'GET INVOLVED'}
              title={impactHighlights.heading || 'Be a Part of the Change.'}
              subtitle={
                impactHighlights.subheading ||
                'Every helping hand can make a meaningful difference across our focus programs.'
              }
              align="center"
              className="mb-5 sm:mb-6"
            />

            {/* 5-Column Grid of Clean, Prominent White Cards on Desktop, Swipeable Carousel on Mobile */}
            <MobileCardCarousel desktopGridClassName="hidden md:grid md:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-5 mb-6 sm:mb-7 max-w-7xl mx-auto w-full">
              {(
                (Array.isArray(impactHighlights?.items) && impactHighlights.items.length > 0)
                  ? impactHighlights.items
                  : (DEFAULT_PAGE_CONFIG.impactHighlights?.items ?? [])
              ).map(
                (item, idx) => {
                  const PartIcon = getPartIcon(item, idx);
                  return (
                    <Card
                      key={item.id || idx}
                      surface="white"
                      className="text-center flex flex-col items-center justify-start p-6 sm:p-7 min-h-[250px] sm:min-h-[270px] border border-[#EEEEEE] hover:border-[#FB7336]/30 shadow-sm hover:shadow-md transition-all duration-300 h-full"
                    >
                      <GradientIconBox icon={PartIcon} size="md" className="mb-4" />
                      <h3 className="font-['Arial',_Helvetica,_sans-serif] text-[#242424] font-bold text-lg sm:text-xl mb-2.5 leading-snug">
                        {item.label || item.metricValue}
                      </h3>
                      <p className="font-['Inter',_sans-serif] text-[#666666] text-xs sm:text-sm leading-relaxed">
                        {item.description}
                      </p>
                    </Card>
                  );
                }
              )}
            </MobileCardCarousel>

            {/* Centered Button Row */}
            <div className="flex flex-wrap items-center justify-center gap-3.5">
              <Button as={Link} to="/get-involved" variant="primary" size="md">
                {impactHighlights.primaryBtnLabel || 'Become a Volunteer'}
              </Button>
              <Button as={Link} to="/contact" variant="secondary" size="md">
                {impactHighlights.secondaryBtnLabel || 'Contact Us'}
              </Button>
            </div>
          </Container>
        </section>

        {/* =========================================================================
            SECTION 5: Final Call to Action Banner (#FB7336 -> #FCC241 Gradient)
            ========================================================================= */}
        <section className="relative py-10 sm:py-12 lg:py-14 overflow-hidden bg-gradient-to-r from-[#FB7336] to-[#FCC241] text-center text-white">
          <Container size="default" className="relative z-10 text-center">
            {/* Bold Arial H2 */}
            <h2 className="font-['Arial',_Helvetica,_sans-serif] text-white font-bold text-3xl sm:text-4xl lg:text-[42px] leading-tight mb-3 max-w-3xl mx-auto">
              {bottomCta.headline || 'Together, We Can Make a Difference.'}
            </h2>

            {/* Concise Supporting Copy */}
            <p className="font-['Inter',_sans-serif] text-white/95 text-base sm:text-lg max-w-2xl mx-auto leading-relaxed mb-8">
              {bottomCta.description ||
                'Small actions can create meaningful change. Join ZINMATT Foundation in building a future where education, care, and civic environment are accessible to everyone.'}
            </p>

            {/* Action Button - Single Clean Row */}
            <div className="inline-flex justify-center">
              <Button
                as={Link}
                to="/get-involved"
                variant="white"
                size="lg"
                icon={ArrowRight}
                iconPosition="right"
                className="rounded-xl shadow-lg hover:shadow-xl font-bold whitespace-nowrap px-8 py-3.5"
              >
                {bottomCta.primaryBtnLabel || 'Join Our Mission'}
              </Button>
            </div>
          </Container>
        </section>
      </main>

      {/* 5. Global Footer */}
      <Footer />
    </div>
  );
}
