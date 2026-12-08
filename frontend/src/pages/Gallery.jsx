import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import Lenis from 'lenis';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import Container from '../components/ui/Container';
import BannerImage from '../components/ui/BannerImage';
import api from '../lib/api';
import {
  ArrowRight,
  Maximize2,
  X,
  MapPin,
  Camera,
  ChevronLeft,
  ChevronRight,
  Sparkles,
} from 'lucide-react';

const SMOOTH_EASE = [0.22, 1, 0.36, 1];

// Curated asymmetric 12-column bento rhythm per item index on desktop
function getBentoSpanClass(idx) {
  const mod = idx % 6;
  if (mod === 0) return 'sm:col-span-2 lg:col-span-6 lg:row-span-2 min-h-[340px] lg:min-h-[520px]';
  if (mod === 1 || mod === 2) return 'sm:col-span-1 lg:col-span-3 min-h-[250px]';
  if (mod === 3 || mod === 4) return 'sm:col-span-1 lg:col-span-3 min-h-[250px]';
  return 'sm:col-span-2 lg:col-span-6 min-h-[280px]';
}

function splitHeadlineAccent(headline = '') {
  const clean = String(headline || '').trim();
  if (!clean) return { primary: '', accent: '' };
  const words = clean.split(/\s+/);
  if (words.length <= 3) return { primary: clean, accent: '' };
  const mid = Math.ceil(words.length / 2);
  return {
    primary: words.slice(0, mid).join(' '),
    accent: words.slice(mid).join(' '),
  };
}

export default function Gallery() {
  const [activeFilter, setActiveFilter] = useState('all');
  const [visibleCount, setVisibleCount] = useState(12);
  const [lightboxIndex, setLightboxIndex] = useState(null);

  const [galleryItems, setGalleryItems] = useState([]);
  const [galleryConfig, setGalleryConfig] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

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
    Promise.allSettled([api.get('/api/gallery'), api.get('/api/gallery-config')])
      .then(([itemsRes, cfgRes]) => {
        if (!isMounted) return;
        if (itemsRes.status === 'fulfilled' && Array.isArray(itemsRes.value?.items)) {
          const mapped = itemsRes.value.items.map((item) => ({
            id: item._id,
            rawCategory: (item.category || '').trim().toLowerCase(),
            badge: (item.badge || item.category || 'COMMUNITY').toUpperCase(),
            title: item.title || '',
            description: item.description || '',
            image: item.imageUrl || '',
            location: item.location || '',
            alt: item.alt || item.title || 'ZINMATT Gallery Moment',
          }));
          setGalleryItems(mapped);
        }
        if (cfgRes.status === 'fulfilled') {
          const cfg = cfgRes.value?.config || cfgRes.value?.data?.config;
          if (cfg) setGalleryConfig(cfg);
        }
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const hero = galleryConfig?.hero || {};
  const snapshotsSection = galleryConfig?.snapshotsSection || {};
  const bottomCta = galleryConfig?.bottomCta || {};

  const configuredCategories = Array.isArray(galleryConfig?.categories)
    ? galleryConfig.categories.filter(Boolean)
    : [];

  const filterPills = [
    { id: 'all', label: 'All Moments' },
    ...configuredCategories.map((cat) => ({
      id: cat.trim().toLowerCase(),
      label: cat.trim(),
    })),
  ];

  const rawSnapshots = Array.isArray(snapshotsSection.cards)
    ? snapshotsSection.cards
    : [];

  const dynamicSnapshots = rawSnapshots.map((snap, i) => ({
    id: snap.id || `snap-${i}`,
    badge: (snap.category || 'MOMENT').toUpperCase(),
    locationTag: (snap.badge || 'FIELD OUTREACH').toUpperCase(),
    locationPin: snap.location || 'Verified Activity Outpost',
    title: snap.title || '',
    description: snap.description || '',
    image: snap.image || snap.imageUrl || '',
  }));

  const filteredItems =
    activeFilter === 'all'
      ? galleryItems
      : galleryItems.filter(
          (item) =>
            item.rawCategory === activeFilter ||
            item.rawCategory.includes(activeFilter) ||
            activeFilter.includes(item.rawCategory)
        );

  const displayedItems = filteredItems.slice(0, visibleCount);
  const activeModalItem =
    lightboxIndex !== null && displayedItems[lightboxIndex]
      ? displayedItems[lightboxIndex]
      : null;

  const handleNextLightbox = useCallback(() => {
    if (!displayedItems.length) return;
    setLightboxIndex((prev) => (prev === null ? 0 : (prev + 1) % displayedItems.length));
  }, [displayedItems.length]);

  const handlePrevLightbox = useCallback(() => {
    if (!displayedItems.length) return;
    setLightboxIndex((prev) =>
      prev === null ? 0 : (prev - 1 + displayedItems.length) % displayedItems.length
    );
  }, [displayedItems.length]);

  // Keyboard navigation for Lightbox
  useEffect(() => {
    if (lightboxIndex === null) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setLightboxIndex(null);
      if (e.key === 'ArrowRight') handleNextLightbox();
      if (e.key === 'ArrowLeft') handlePrevLightbox();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxIndex, handleNextLightbox, handlePrevLightbox]);

  const { primary: heroPrimary, accent: heroAccent } = splitHeadlineAccent(
    hero.headline || ''
  );

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#242424] font-['Inter',_sans-serif] overflow-x-clip">
      <Navbar />

      <main className="flex-1 overflow-x-clip">
        {/* ================================================================
            1. DEEP OBSIDIAN PHOTOJOURNALISM EXHIBITION HERO (#1A1614)
           ================================================================ */}
        <section className="bg-[#1A1614] text-white py-14 sm:py-20 lg:py-24 overflow-hidden">
          <Container>
            {isLoading ? (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center animate-pulse">
                <div className="lg:col-span-6 space-y-4">
                  <div className="h-7 w-48 rounded-full bg-white/10" />
                  <div className="h-12 w-full rounded-xl bg-white/10" />
                  <div className="h-20 w-5/6 rounded-xl bg-white/10" />
                </div>
                <div className="lg:col-span-6 h-[360px] rounded-3xl bg-white/10" />
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
                {/* Left Exhibition Title & Stats */}
                <motion.div
                  initial="hidden"
                  animate="visible"
                  variants={{
                    hidden: {},
                    visible: { transition: { staggerChildren: 0.09 } },
                  }}
                  className="lg:col-span-6 space-y-6 text-left"
                >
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
                    <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#FB7336] text-white text-xs font-bold uppercase tracking-wider shadow-md">
                      <Camera className="w-3.5 h-3.5" />
                      <span>{hero.tag || 'PHOTO GALLERY & COMMUNITY MOMENTS'}</span>
                    </span>
                  </motion.div>

                  {hero.headline && (
                    <motion.h1
                      variants={{
                        hidden: { opacity: 0, y: 22 },
                        visible: {
                          opacity: 1,
                          y: 0,
                          transition: { duration: 0.65, ease: SMOOTH_EASE },
                        },
                      }}
                      className="font-['Arial',_Helvetica,_sans-serif] text-3xl sm:text-5xl lg:text-[52px] font-bold leading-[1.12] tracking-tight text-white"
                    >
                      {heroPrimary}
                      {heroAccent && (
                        <>
                          {' '}
                          <span className="text-[#FF9514] italic">{heroAccent}</span>
                        </>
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
                      className="text-base sm:text-lg text-gray-300 max-w-xl leading-relaxed"
                    >
                      {hero.subheadline}
                    </motion.p>
                  )}

                  {/* Quick Exhibition Summary & Jump CTA */}
                  <motion.div
                    variants={{
                      hidden: { opacity: 0, y: 16 },
                      visible: {
                        opacity: 1,
                        y: 0,
                        transition: { duration: 0.5, ease: SMOOTH_EASE },
                      },
                    }}
                    className="flex flex-wrap items-center gap-4 pt-2"
                  >
                    <a
                      href="#exhibition-grid"
                      onClick={(e) => {
                        e.preventDefault();
                        document
                          .getElementById('exhibition-grid')
                          ?.scrollIntoView({ behavior: 'smooth' });
                      }}
                      className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white text-[#242424] hover:bg-[#FFF9F5] text-xs sm:text-sm font-bold shadow-lg transition-all group"
                    >
                      <span>Browse Exhibition ({galleryItems.length})</span>
                      <ArrowRight className="w-4 h-4 text-[#FB7336] transition-transform group-hover:translate-x-1" />
                    </a>

                    <span className="text-xs font-semibold uppercase tracking-wider text-[#FCC241]">
                      {configuredCategories.length} Impact Themes
                    </span>
                  </motion.div>
                </motion.div>

                {/* Right Layered Exhibition Frame */}
                <motion.div
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.7, ease: SMOOTH_EASE }}
                  className="lg:col-span-6 relative"
                >
                  <div className="relative rounded-3xl overflow-hidden aspect-[4/3] shadow-2xl border border-white/15 bg-[#2A221E] group">
                    {hero.bannerImageUrl && (
                      <BannerImage
                        src={hero.bannerImageUrl}
                        alt={hero.headline || 'ZINMATT Foundation visual archive'}
                        skeletonClassName="bg-[#2A221E]"
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                      />
                    )}
                    <div
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent"
                      aria-hidden="true"
                    />
                    <div className="absolute bottom-5 left-5 right-5 flex items-center justify-between gap-3">
                      <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/15 backdrop-blur-md border border-white/20 text-xs font-semibold text-white">
                        <span className="w-2 h-2 rounded-full bg-[#FF9514]" />
                        <span>Direct Field Archives</span>
                      </span>
                      {galleryItems[0]?.location && (
                        <span className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold text-[#FCC241]">
                          <MapPin className="w-3.5 h-3.5" />
                          <span>{galleryItems[0].location}</span>
                        </span>
                      )}
                    </div>
                  </div>
                </motion.div>
              </div>
            )}
          </Container>
        </section>

        {/* ================================================================
            2. INTERACTIVE EXHIBITION FILTER BAR & ASYMMETRIC BENTO GALLERY
           ================================================================ */}
        <section id="exhibition-grid" className="bg-white pt-12 sm:pt-16 pb-8 sm:pb-10 scroll-mt-16">
          <Container className="space-y-10">
            {/* Filter Pills Bar with Animated Active Pill */}
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-[#EEEEEE] pb-6">
              <div>
                <h2 className="font-['Arial',_Helvetica,_sans-serif] text-2xl sm:text-3xl font-bold text-[#242424]">
                  Field Archive{' '}
                  <span className="text-[#FB7336] italic">
                    ({filteredItems.length})
                  </span>
                </h2>
                <p className="text-xs sm:text-sm text-[#666666] mt-1">
                  Select a theme to filter or click any photograph to inspect full story details.
                </p>
              </div>

              <div className="overflow-x-auto no-scrollbar pb-1">
                <div className="flex items-center gap-2 min-w-max">
                  {filterPills.map((pill) => {
                    const isActive = activeFilter === pill.id;
                    return (
                      <button
                        key={pill.id}
                        type="button"
                        onClick={() => {
                          setActiveFilter(pill.id);
                          setVisibleCount(12);
                          setLightboxIndex(null);
                        }}
                        className={`relative px-4 py-2 rounded-full text-xs sm:text-sm font-bold whitespace-nowrap transition-colors cursor-pointer ${
                          isActive
                            ? 'text-white'
                            : 'text-[#666666] bg-[#FFF9F5] border border-[#FFEAD0] hover:border-[#FB7336] hover:text-[#242424]'
                        }`}
                      >
                        {isActive && (
                          <motion.span
                            layoutId="galleryActiveFilter"
                            transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                            className="absolute inset-0 rounded-full bg-gradient-to-r from-[#FB7336] to-[#FF9514] shadow-sm"
                          />
                        )}
                        <span className="relative z-10">{pill.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Asymmetric Bento Photo Essay Grid */}
            {isLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-5 animate-pulse">
                <div className="lg:col-span-6 h-[420px] rounded-3xl bg-gray-100" />
                <div className="lg:col-span-3 h-[260px] rounded-3xl bg-gray-100" />
                <div className="lg:col-span-3 h-[260px] rounded-3xl bg-gray-100" />
              </div>
            ) : displayedItems.length === 0 ? (
              <div className="rounded-3xl bg-[#FFF9F5] border border-dashed border-[#FFEAD0] p-12 text-center">
                <p className="text-sm font-bold text-[#242424]">
                  No gallery moments found for this theme yet.
                </p>
                <p className="text-xs text-[#666666] mt-1">
                  New field photographs added in Admin Gallery Manager appear here automatically.
                </p>
              </div>
            ) : (
              <motion.div
                layout
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-5"
              >
                {displayedItems.map((item, idx) => (
                  <motion.article
                    layout
                    key={item.id}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{ duration: 0.45, delay: (idx % 4) * 0.05, ease: SMOOTH_EASE }}
                    onClick={() => setLightboxIndex(idx)}
                    className={`group relative rounded-3xl overflow-hidden bg-[#1A1614] shadow-md hover:shadow-xl cursor-pointer transition-shadow ${getBentoSpanClass(
                      idx
                    )}`}
                  >
                    {item.image && (
                      <img
                        src={item.image}
                        alt={item.alt}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover absolute inset-0 transition-transform duration-700 group-hover:scale-105"
                      />
                    )}

                    <div
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent opacity-90 group-hover:opacity-100 transition-opacity"
                      aria-hidden="true"
                    />

                    {/* Top Bar: Category Pill + Expand Icon */}
                    <div className="absolute top-4 inset-x-4 flex items-center justify-between gap-2">
                      <span className="px-3 py-1 rounded-full bg-[#FB7336] text-white text-[10px] font-bold uppercase tracking-wider shadow-sm">
                        {item.badge}
                      </span>
                      <span className="w-8 h-8 rounded-full bg-white/20 backdrop-blur-md text-white flex items-center justify-center opacity-80 group-hover:opacity-100 group-hover:bg-[#FF9514] transition-all">
                        <Maximize2 className="w-3.5 h-3.5" />
                      </span>
                    </div>

                    {/* Bottom Story Caption */}
                    <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6 text-left">
                      {item.location && (
                        <div className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#FCC241] mb-1">
                          <MapPin className="w-3 h-3" />
                          <span>{item.location}</span>
                        </div>
                      )}
                      <h3 className="font-['Arial',_Helvetica,_sans-serif] text-white font-bold text-lg sm:text-xl leading-snug">
                        {item.title}
                      </h3>
                      {item.description && (
                        <p className="text-xs sm:text-sm text-gray-200/90 mt-1 line-clamp-2 leading-relaxed">
                          {item.description}
                        </p>
                      )}
                    </div>
                  </motion.article>
                ))}
              </motion.div>
            )}

            {visibleCount < filteredItems.length && (
              <div className="flex justify-center pt-2">
                <button
                  type="button"
                  onClick={() => setVisibleCount((prev) => prev + 6)}
                  className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#242424] hover:bg-black text-white text-xs sm:text-sm font-bold shadow-md transition-all cursor-pointer"
                >
                  <span>Load More Moments ({filteredItems.length - visibleCount} remaining)</span>
                  <ArrowRight className="w-4 h-4 text-[#FCC241]" />
                </button>
              </div>
            )}
          </Container>
        </section>

        {/* ================================================================
            3. "SNAPSHOTS FROM THE FIELD" — EDITORIAL POSTCARD FRAMES (#FFF9F5)
           ================================================================ */}
        {(isLoading || dynamicSnapshots.length > 0) && (
          <section className="bg-[#FFF9F5] py-10 md:py-14 border-y border-[#FFEAD0]/80">
            <Container className="space-y-8 md:space-y-10">
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.6, ease: SMOOTH_EASE }}
                className="max-w-2xl mx-auto text-center space-y-2.5"
              >
                <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#FFEAD0] text-[#FB7336] text-xs font-bold uppercase tracking-wider">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{snapshotsSection.pillTag || 'COMMUNITY HIGHLIGHTS'}</span>
                </span>
                <h2 className="font-['Arial',_Helvetica,_sans-serif] text-3xl sm:text-4xl lg:text-[42px] font-bold text-[#242424]">
                  {snapshotsSection.heading || 'Snapshots From the Field'}
                </h2>
                {snapshotsSection.subheading && (
                  <p className="text-sm sm:text-base text-[#666666] leading-relaxed">
                    {snapshotsSection.subheading}
                  </p>
                )}
              </motion.div>

              {isLoading ? (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-7 animate-pulse">
                  {[1, 2, 3].map((n) => (
                    <div key={n} className="h-[380px] rounded-3xl bg-white border border-[#FFEAD0]" />
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-7 lg:gap-8">
                  {dynamicSnapshots.map((card, idx) => {
                    const tiltClass =
                      idx % 3 === 0
                        ? 'md:-rotate-1'
                        : idx % 3 === 2
                        ? 'md:rotate-1'
                        : '';
                    return (
                      <motion.article
                        key={card.id}
                        initial={{ opacity: 0, y: 24 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 0.2 }}
                        transition={{ duration: 0.55, delay: idx * 0.08, ease: SMOOTH_EASE }}
                        className={`group rounded-3xl bg-white p-4 pb-6 border border-[#FFEAD0] shadow-md hover:shadow-xl transition-all duration-300 hover:rotate-0 hover:-translate-y-1.5 flex flex-col justify-between gap-4 ${tiltClass}`}
                      >
                        <div>
                          <div className="relative rounded-2xl overflow-hidden aspect-[4/3] bg-[#FFF9F5]">
                            {card.image && (
                              <img
                                src={card.image}
                                alt={card.title}
                                loading="lazy"
                                decoding="async"
                                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                              />
                            )}
                            <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-white/95 text-[#FB7336] text-[10px] font-bold uppercase tracking-wider shadow-xs">
                              {card.badge}
                            </span>
                          </div>

                          <div className="pt-4 px-2 space-y-2 text-left">
                            <span className="text-[11px] font-bold uppercase tracking-wider text-[#FF9514]">
                              {card.locationTag}
                            </span>
                            <h3 className="font-['Arial',_Helvetica,_sans-serif] text-xl font-bold text-[#242424] leading-snug">
                              {card.title}
                            </h3>
                            {card.description && (
                              <p className="text-xs sm:text-sm text-[#666666] leading-relaxed line-clamp-3">
                                {card.description}
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="px-2 pt-3 border-t border-[#FFF2E2] flex items-center gap-1.5 text-xs font-semibold text-[#242424]/75">
                          <MapPin className="w-3.5 h-3.5 text-[#FB7336] shrink-0" />
                          <span>{card.locationPin}</span>
                        </div>
                      </motion.article>
                    );
                  })}
                </div>
              )}
            </Container>
          </section>
        )}

        {/* ================================================================
            4. FULL-WIDTH BOTTOM CTA BANNER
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

      {/* Exhibition Lightbox Modal with Prev/Next */}
      <AnimatePresence>
        {activeModalItem && (
          <motion.div
            role="dialog"
            aria-modal="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4 sm:p-6"
            onClick={() => setLightboxIndex(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 12 }}
              transition={{ duration: 0.25, ease: SMOOTH_EASE }}
              className="relative bg-white rounded-3xl overflow-hidden max-w-3xl w-full shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="relative w-full h-[300px] sm:h-[430px] bg-[#1A1614]">
                {activeModalItem.image && (
                  <img
                    src={activeModalItem.image}
                    alt={activeModalItem.alt}
                    className="w-full h-full object-cover"
                  />
                )}

                <button
                  type="button"
                  onClick={() => setLightboxIndex(null)}
                  aria-label="Close modal"
                  className="absolute top-4 right-4 w-10 h-10 rounded-full bg-black/60 text-white hover:bg-black/85 flex items-center justify-center transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>

                {displayedItems.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={handlePrevLightbox}
                      aria-label="Previous photo"
                      className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 hover:bg-white text-[#242424] flex items-center justify-center shadow-lg transition-transform hover:scale-105 cursor-pointer"
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </button>
                    <button
                      type="button"
                      onClick={handleNextLightbox}
                      aria-label="Next photo"
                      className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 hover:bg-white text-[#242424] flex items-center justify-center shadow-lg transition-transform hover:scale-105 cursor-pointer"
                    >
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  </>
                )}
              </div>

              <div className="p-6 sm:p-8 text-left space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="px-3 py-1 rounded-full bg-[#FFEAD0] text-[#FB7336] text-xs font-bold uppercase tracking-wider">
                      {activeModalItem.badge}
                    </span>
                    {activeModalItem.location && (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#666666]">
                        <MapPin className="w-3.5 h-3.5 text-[#FB7336]" />
                        <span>{activeModalItem.location}</span>
                      </span>
                    )}
                  </div>
                  <span className="text-xs font-bold text-[#242424]/45 tabular-nums">
                    {lightboxIndex + 1} / {displayedItems.length}
                  </span>
                </div>

                <h3 className="font-['Arial',_Helvetica,_sans-serif] text-xl sm:text-2xl font-bold text-[#242424] leading-snug">
                  {activeModalItem.title}
                </h3>

                {activeModalItem.description && (
                  <p className="text-sm sm:text-base text-[#666666] leading-relaxed">
                    {activeModalItem.description}
                  </p>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <Footer />
    </div>
  );
}
