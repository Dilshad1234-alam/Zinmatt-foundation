import React, { useState, useEffect, useMemo } from 'react';
import Lenis from 'lenis';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import Container from '../components/ui/Container';
import api from '../lib/api';
import {
  Heart,
  GraduationCap,
  Eye,
  HeartHandshake,
  Leaf,
  Users,
  Volume2,
  Sparkles,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  CheckCircle2,
  Lock,
  Quote,
  Compass,
  Clock,
  Award,
} from 'lucide-react';

const SMOOTH_EASE = [0.22, 1, 0.36, 1];

const ICON_MAP = {
  Users,
  Heart,
  HeartHandshake,
  Volume2,
  Sparkles,
  GraduationCap,
  Eye,
  Leaf,
  Compass,
  Clock,
  Award,
};

function renderAccentFirstThreeWords(text = '') {
  const words = String(text || '').trim().split(/\s+/).filter(Boolean);
  if (words.length <= 3) return text;
  return (
    <>
      <span className="text-[#FB7336]">{words.slice(0, 3).join(' ')}</span>{' '}
      {words.slice(3).join(' ')}
    </>
  );
}

function renderAccentLastWord(text = '', italic = false) {
  const words = String(text || '').trim().split(/\s+/).filter(Boolean);
  if (words.length <= 1) return text;
  const last = words[words.length - 1];
  const prefix = words.slice(0, -1).join(' ');
  return (
    <>
      {prefix}{' '}
      <span className={`text-[#FB7336] ${italic ? 'italic' : ''}`}>{last}</span>
    </>
  );
}

function isCleanPhotoUrl(url) {
  if (typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (!trimmed) return false;
  return !trimmed.includes('unsplash.com') && !trimmed.includes('pexels.com');
}

function getInitials(name = '') {
  return String(name || 'Z')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('');
}

function splitHeadlineHalf(headline = '') {
  const clean = String(headline || '').trim();
  if (!clean) return { first: '', second: '' };
  const words = clean.split(/\s+/);
  if (words.length <= 2) return { first: clean, second: '' };
  const mid = Math.ceil(words.length / 2);
  return {
    first: words.slice(0, mid).join(' '),
    second: words.slice(mid).join(' '),
  };
}

class GetInvolvedErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    console.error('[GetInvolved ErrorBoundary]:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#FFF9F5] flex flex-col items-center justify-center p-6 text-center font-['Inter',_sans-serif]">
          <div className="w-16 h-16 rounded-2xl bg-[#FFF0E8] border border-[#FB7336]/30 flex items-center justify-center text-[#FB7336] mb-4 shadow-sm">
            <Heart className="w-8 h-8" />
          </div>
          <h2 className="font-['Arial',_Helvetica,_sans-serif] text-2xl font-bold text-[#242424] mb-2">
            Something went wrong loading this page
          </h2>
          <p className="text-sm text-[#666666] max-w-md mb-6 leading-relaxed">
            We are working to restore the volunteer page. Please try refreshing or return to Home.
          </p>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => this.setState({ hasError: false })}
              className="px-5 py-2.5 rounded-full bg-gradient-to-r from-[#FB7336] to-[#FF9514] text-white font-bold text-sm shadow-sm cursor-pointer"
            >
              Retry Loading
            </button>
            <a
              href="/"
              className="px-5 py-2.5 rounded-full border border-[#EEEEEE] bg-white text-[#242424] font-bold text-sm"
            >
              Back to Home
            </a>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function TestimonialCard({ item, idx }) {
  const [avatarFailed, setAvatarFailed] = useState(false);
  const avatarSrc = isCleanPhotoUrl(item?.avatar) ? item.avatar : '';
  const showAvatar = Boolean(avatarSrc) && !avatarFailed;

  return (
    <motion.article
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.55, delay: idx * 0.07, ease: SMOOTH_EASE }}
      whileHover={{ y: -4 }}
      className={`rounded-2xl bg-white border border-[#FFEAD0] p-7 sm:p-8 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between gap-6 ${
        idx % 2 === 1 ? 'md:mt-8' : ''
      }`}
    >
      <div className="space-y-4">
        <div className="w-10 h-10 rounded-xl bg-[#FFEAD0]/80 text-[#FB7336] flex items-center justify-center">
          <Quote className="w-5 h-5" />
        </div>
        <p className="text-sm sm:text-base text-[#242424]/85 leading-relaxed">
          {item.quote}
        </p>
      </div>

      <div className="flex items-center justify-between gap-4 pt-4 border-t border-[#FFF2E2]">
        <div className="min-w-0">
          <h3 className="font-['Arial',_Helvetica,_sans-serif] text-base font-bold text-[#242424] truncate">
            {item.name}
          </h3>
          {item.role && (
            <p className="text-xs font-semibold text-[#FB7336] truncate mt-0.5">
              {item.role}
            </p>
          )}
        </div>

        {showAvatar ? (
          <img
            src={avatarSrc}
            alt={item.name}
            loading="lazy"
            decoding="async"
            onError={() => setAvatarFailed(true)}
            className="w-12 h-12 rounded-xl object-cover shrink-0 border border-[#FFEAD0]"
          />
        ) : (
          <div className="w-12 h-12 rounded-xl bg-[#FFEAD0] text-[#FB7336] font-bold text-sm flex items-center justify-center shrink-0">
            {getInitials(item.name)}
          </div>
        )}
      </div>
    </motion.article>
  );
}

function GetInvolvedContent() {
  const [getInvolvedConfig, setGetInvolvedConfig] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [carouselIdx, setCarouselIdx] = useState(0);
  const [toastMessage, setToastMessage] = useState('');

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage('');
    }, 4500);
  };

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

  // Fetch all Get Involved page content strictly from MongoDB
  useEffect(() => {
    let isMounted = true;
    api
      .get('/api/get-involved-config')
      .then((cfgRes) => {
        if (!isMounted) return;
        const configData = cfgRes?.config || cfgRes?.data?.config;
        if (configData) {
          setGetInvolvedConfig(configData);
          const availList = configData?.registrationSection?.availabilityOptions;
          if (Array.isArray(availList) && availList.length > 0) {
            setFormData((prev) => ({
              ...prev,
              availability: availList.includes(prev.availability) ? prev.availability : availList[0],
            }));
          }
        }
      })
      .catch((err) => {
        console.warn('[GetInvolved] Failed to load get-involved-config:', err.message);
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  // Volunteer Form State (100% compatible with POST /api/volunteers)
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    city: '',
    pinCode: '',
    initiative: '',
    availability: 'Flexible / Weekends',
    message: '',
    agreeConsent: true,
  });

  const [formSubmitted, setFormSubmitted] = useState(false);
  const [submittedName, setSubmittedName] = useState('');
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const regCfg = getInvolvedConfig?.registrationSection || {};
  const initiativeOptions = useMemo(() => {
    const opts = Array.isArray(regCfg.preferredInitiatives)
      ? regCfg.preferredInitiatives.map((o) => String(o || '').trim()).filter(Boolean)
      : [];
    return opts;
  }, [regCfg.preferredInitiatives]);

  const availabilityOptions = useMemo(() => {
    const opts = Array.isArray(regCfg.availabilityOptions)
      ? regCfg.availabilityOptions.map((o) => String(o || '').trim()).filter(Boolean)
      : [];
    return opts;
  }, [regCfg.availabilityOptions]);

  const scrollToForm = () => {
    document.getElementById('volunteer-form')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
    if (formError) setFormError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.fullName.trim() || !formData.email.trim() || !formData.phone.trim()) {
      setFormError('Please enter your full name, email address, and mobile number.');
      return;
    }
    if (!formData.initiative) {
      setFormError('Please choose a preferred initiative.');
      return;
    }
    if (!formData.agreeConsent) {
      setFormError('Please confirm permission for our volunteer coordinator to contact you.');
      return;
    }

    setIsSubmitting(true);
    setFormError('');

    try {
      const applicantName = formData.fullName.trim();
      await api.post('/api/volunteers', {
        fullName: applicantName,
        email: formData.email.trim(),
        mobile: formData.phone.trim(),
        phone: formData.phone.trim(),
        city: formData.city.trim(),
        pinCode: formData.pinCode.trim(),
        preferredCause: formData.initiative,
        preferredInitiative: formData.initiative,
        initiative: formData.initiative,
        availability: formData.availability || availabilityOptions[0] || 'Flexible / Weekends',
        note: formData.message.trim(),
        message: formData.message.trim(),
        consent: Boolean(formData.agreeConsent),
      });

      setSubmittedName(applicantName);
      setFormSubmitted(true);
      setFormData({
        fullName: '',
        email: '',
        phone: '',
        city: '',
        pinCode: '',
        initiative: '',
        availability: availabilityOptions[0] || 'Flexible / Weekends',
        message: '',
        agreeConsent: true,
      });
      showToast('Volunteer application submitted! Thank you for joining ZINMATT Foundation.');
    } catch (err) {
      const msg = err.data?.message || err.message || 'Unable to submit volunteer application. Please try again.';
      setFormError(msg);
      showToast(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const hero = getInvolvedConfig?.hero || {};
  const carouselPhotos = useMemo(() => {
    const raw = Array.isArray(hero.carouselPhotos) ? hero.carouselPhotos : [];
    const cleaned = raw.filter(isCleanPhotoUrl);
    if (cleaned.length > 0) return cleaned;
    return isCleanPhotoUrl(hero.bannerImage) ? [hero.bannerImage] : [];
  }, [hero.carouselPhotos, hero.bannerImage]);

  const currentHeroPhoto = carouselPhotos[carouselIdx % Math.max(carouselPhotos.length, 1)] || '';

  // Auto-advance hero photo carousel smoothly
  useEffect(() => {
    if (carouselPhotos.length <= 1) return;
    const timer = setInterval(() => {
      setCarouselIdx((prev) => (prev + 1) % carouselPhotos.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [carouselPhotos.length]);

  const heroHeadlineText = hero.headline || '';
  const { first: heroHeadFirst, second: heroHeadSecond } = splitHeadlineHalf(heroHeadlineText);

  const storyCollage = getInvolvedConfig?.storyCollage || {};
  const quoteSection = getInvolvedConfig?.quoteSection || {};
  const whyChooseSection = getInvolvedConfig?.whyChooseSection || {};
  const chooseUsCards = Array.isArray(getInvolvedConfig?.participationCards)
    ? getInvolvedConfig.participationCards
    : [];

  const processSection = getInvolvedConfig?.processSection || {};
  const processSteps = Array.isArray(processSection.steps) ? processSection.steps : [];

  const testimonialsSection = getInvolvedConfig?.testimonialsSection || {};
  const testimonials = Array.isArray(testimonialsSection.items) ? testimonialsSection.items : [];

  const acceptApplications = getInvolvedConfig?.settings?.acceptApplications !== false;

  const collageMainPhoto = storyCollage.primaryPhotoUrl || '';
  const collageOverlapPhoto = storyCollage.overlapPhotoUrl || '';
  const chooseUsBannerPhoto = whyChooseSection.bannerImageUrl || '';
  const marqueeSection = getInvolvedConfig?.marqueeSection || {};
  const marqueePhotos = Array.isArray(marqueeSection.photos)
    ? marqueeSection.photos.filter(isCleanPhotoUrl)
    : [];

  const marqueeBasePhotos = useMemo(() => {
    if (marqueePhotos.length === 0) return [];
    const list = [...marqueePhotos];
    while (list.length < 8) {
      list.push(...marqueePhotos);
    }
    if (list.length % 2 === 1) {
      list.push(...marqueePhotos);
    }
    return list;
  }, [marqueePhotos]);

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#242424] font-['Inter',_sans-serif] overflow-x-clip">
      <Navbar />

      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-[9999] bg-[#242424] text-white px-5 py-3.5 rounded-2xl shadow-xl border border-[#FB7336]/40 flex items-center gap-3 text-xs sm:text-sm font-medium animate-fade-in">
          <CheckCircle2 className="w-4 h-4 text-[#FB7336] shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      <main className="flex-1 overflow-x-clip">
        {/* ================================================================
            1. ROUNDED VIBRANT ORANGE HERO CARD (SPLIT 2-COLUMN)
           ================================================================ */}
        <section className="bg-white pt-4 sm:pt-6 pb-5 sm:pb-6">
          <Container>
            <div className="rounded-3xl bg-gradient-to-br from-[#FF9514] to-[#FB7336] p-6 sm:p-10 lg:p-12 shadow-xl overflow-hidden">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
                {/* Left Content */}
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
                      <span className="inline-flex items-center px-3.5 py-1.5 rounded-full bg-white/20 backdrop-blur-sm text-white text-xs font-bold uppercase tracking-wider">
                        <span>{hero.accentTag}</span>
                      </span>
                    </motion.div>
                  )}

                  <motion.h1
                    variants={{
                      hidden: { opacity: 0, y: 22 },
                      visible: {
                        opacity: 1,
                        y: 0,
                        transition: { duration: 0.6, ease: SMOOTH_EASE },
                      },
                    }}
                    className="font-['Arial',_Helvetica,_sans-serif] text-3xl sm:text-4xl lg:text-[48px] font-bold leading-[1.12] tracking-tight"
                  >
                    <span className="text-[#242424]">{heroHeadFirst} </span>
                    <span className="text-white">{heroHeadSecond}</span>
                  </motion.h1>

                  {hero.description && (
                    <motion.p
                      variants={{
                        hidden: { opacity: 0, y: 18 },
                        visible: {
                          opacity: 1,
                          y: 0,
                          transition: { duration: 0.55, ease: SMOOTH_EASE },
                        },
                      }}
                      className="text-base sm:text-lg text-white/95 max-w-xl leading-relaxed font-medium"
                    >
                      {hero.description}
                    </motion.p>
                  )}

                  <motion.div
                    variants={{
                      hidden: { opacity: 0, y: 16 },
                      visible: {
                        opacity: 1,
                        y: 0,
                        transition: { duration: 0.5, ease: SMOOTH_EASE },
                      },
                    }}
                    className="pt-1"
                  >
                    <button
                      type="button"
                      onClick={scrollToForm}
                      className="inline-flex items-center gap-3 pl-6 pr-2.5 py-2.5 rounded-full bg-white text-[#242424] hover:bg-[#FFF9F5] text-sm font-bold shadow-lg hover:shadow-xl transition-all group cursor-pointer"
                    >
                      <span>{hero.ctaLabel || 'Sign Up to Volunteer'}</span>
                      <span className="w-8 h-8 rounded-full bg-[#242424] text-white flex items-center justify-center transition-transform group-hover:translate-x-0.5">
                        <ArrowRight className="w-4 h-4" />
                      </span>
                    </button>
                  </motion.div>
                </motion.div>

                {/* Right Photo Carousel */}
                <div className="lg:col-span-6">
                  <div className="relative rounded-2xl overflow-hidden aspect-[4/3] lg:aspect-[5/4] shadow-lg bg-[#242424]/15">
                    {currentHeroPhoto && (
                      <AnimatePresence mode="wait">
                        <motion.img
                          key={currentHeroPhoto}
                          src={currentHeroPhoto}
                          alt={hero.alt || 'ZINMATT Foundation volunteers'}
                          initial={{ opacity: 0.35, scale: 1.03 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0.35 }}
                          transition={{ duration: 0.45, ease: SMOOTH_EASE }}
                          className="w-full h-full object-cover absolute inset-0"
                        />
                      </AnimatePresence>
                    )}

                    {carouselPhotos.length > 1 && (
                      <>
                        <button
                          type="button"
                          onClick={() =>
                            setCarouselIdx(
                              (prev) => (prev - 1 + carouselPhotos.length) % carouselPhotos.length
                            )
                          }
                          aria-label="Previous volunteer photo"
                          className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 hover:bg-white text-[#242424] flex items-center justify-center shadow-md transition-transform hover:scale-105 cursor-pointer"
                        >
                          <ChevronLeft className="w-5 h-5" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setCarouselIdx((prev) => (prev + 1) % carouselPhotos.length)
                          }
                          aria-label="Next volunteer photo"
                          className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 hover:bg-white text-[#242424] flex items-center justify-center shadow-md transition-transform hover:scale-105 cursor-pointer"
                        >
                          <ChevronRight className="w-5 h-5" />
                        </button>

                        <div className="absolute bottom-3 inset-x-0 flex justify-center gap-1.5">
                          {carouselPhotos.map((_, idx) => (
                            <button
                              key={idx}
                              type="button"
                              aria-label={`Slide ${idx + 1}`}
                              onClick={() => setCarouselIdx(idx)}
                              className={`h-1.5 rounded-full transition-all cursor-pointer ${
                                carouselIdx === idx ? 'w-6 bg-white' : 'w-2 bg-white/50'
                              }`}
                            />
                          ))}
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </Container>
        </section>

        {/* ================================================================
            2. "WHY VOLUNTEER WITH US" — OVERLAPPING 2-PHOTO COLLAGE + STORY
           ================================================================ */}
        <section className="bg-[#FFF9F5] py-6 md:py-8 border-y border-[#FFEAD0]/70">
          <Container className="space-y-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.6, ease: SMOOTH_EASE }}
              className="max-w-3xl mx-auto text-center space-y-3"
            >
              {storyCollage.pillTag && (
                <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#FFEAD0] text-[#FB7336] text-xs font-bold uppercase tracking-wider">
                  <Users className="w-3.5 h-3.5" />
                  <span>{storyCollage.pillTag}</span>
                </span>
              )}
              <h2 className="font-['Arial',_Helvetica,_sans-serif] text-3xl sm:text-4xl lg:text-[42px] font-bold text-[#242424] leading-tight">
                {storyCollage.heading}
                {storyCollage.accentHeading && (
                  <span className="block text-[#FB7336] italic">
                    {storyCollage.accentHeading}
                  </span>
                )}
              </h2>
            </motion.div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
              {/* Left: Overlapping 2-Photo Collage */}
              <div className="lg:col-span-6 relative pb-4 pr-6 sm:pr-12">
                <motion.div
                  initial={{ opacity: 0, y: 26 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.65, ease: SMOOTH_EASE }}
                  className="w-[84%] aspect-[4/4.2] rounded-3xl overflow-hidden shadow-lg bg-white"
                >
                  {collageMainPhoto && (
                    <img
                      src={collageMainPhoto}
                      alt="ZINMATT community teaching and fieldwork"
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover"
                    />
                  )}
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 36, scale: 0.96 }}
                  whileInView={{ opacity: 1, y: 0, scale: 1 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.7, delay: 0.12, ease: SMOOTH_EASE }}
                  className="absolute right-0 bottom-0 w-[52%] aspect-square rounded-2xl overflow-hidden border-8 border-white shadow-xl bg-white"
                >
                  {collageOverlapPhoto && (
                    <img
                      src={collageOverlapPhoto}
                      alt="ZINMATT Foundation volunteer engagement"
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover"
                    />
                  )}
                </motion.div>
              </div>

              {/* Right: Narrative with Highlighted Accent Phrase */}
              <motion.div
                initial={{ opacity: 0, x: 24 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.65, ease: SMOOTH_EASE }}
                className="lg:col-span-6 space-y-5 text-left"
              >
                {storyCollage.rightHeading && (
                  <h3 className="font-['Arial',_Helvetica,_sans-serif] text-2xl sm:text-3xl font-bold leading-snug text-[#242424]">
                    {renderAccentFirstThreeWords(storyCollage.rightHeading)}
                  </h3>
                )}

                <p className="text-base sm:text-lg text-[#242424]/80 leading-relaxed">
                  {storyCollage.narrativeText}{' '}
                  {storyCollage.highlightedPhrase && (
                    <span className="bg-[#FFEAD0] px-2 py-0.5 rounded font-semibold text-[#242424]">
                      {storyCollage.highlightedPhrase}
                    </span>
                  )}{' '}
                  {storyCollage.narrativeSuffix}
                </p>

                {storyCollage.footerNote && (
                  <p className="text-sm sm:text-base text-[#242424]/70 leading-relaxed">
                    {storyCollage.footerNote}
                  </p>
                )}
              </motion.div>
            </div>
          </Container>
        </section>

        {/* ================================================================
            3. CENTERED VOLUNTEER QUOTE + "WHY CHOOSE US?" OVERLAPPING CARDS
           ================================================================ */}
        <section className="bg-white py-6 md:py-8">
          <Container>
            {/* Centered Quote + CTA */}
            {(quoteSection.quoteText || !isLoading) && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.6, ease: SMOOTH_EASE }}
                className="max-w-3xl mx-auto text-center space-y-5 pb-8 sm:pb-10"
              >
                {quoteSection.quoteText && (
                  <p className="font-['Arial',_Helvetica,_sans-serif] text-2xl sm:text-3xl font-bold italic leading-snug text-[#242424]">
                    “{quoteSection.quoteText}”
                    {quoteSection.quoteAuthor && (
                      <span className="block text-[#FB7336] mt-1">
                        — {quoteSection.quoteAuthor}
                      </span>
                    )}
                  </p>
                )}

                <button
                  type="button"
                  onClick={scrollToForm}
                  className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-gradient-to-r from-[#FB7336] to-[#FF9514] text-white text-sm font-bold shadow-md hover:shadow-lg transition-all group cursor-pointer"
                >
                  <span>{quoteSection.ctaLabel || 'Start Your Journey'}</span>
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </button>
              </motion.div>
            )}

            {/* Why Choose Us Heading + Wide Editorial Banner */}
            <div className="space-y-8">
              {whyChooseSection.heading && (
                <div className="text-center">
                  <h2 className="font-['Arial',_Helvetica,_sans-serif] text-3xl sm:text-4xl lg:text-[42px] font-bold text-[#242424]">
                    {renderAccentLastWord(whyChooseSection.heading)}
                  </h2>
                </div>
              )}

              <div className="relative rounded-3xl overflow-hidden aspect-[16/9] md:aspect-[21/9] shadow-lg bg-[#242424]">
                {chooseUsBannerPhoto && (
                  <img
                    src={chooseUsBannerPhoto}
                    alt="Volunteers working together at ZINMATT Foundation"
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover"
                  />
                )}
                <div
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent"
                  aria-hidden="true"
                />
                <div className="absolute bottom-14 sm:bottom-18 inset-x-0 flex justify-center">
                  <span className="w-10 h-10 rounded-full bg-white text-[#FB7336] flex items-center justify-center shadow-lg">
                    <ChevronDown className="w-5 h-5" />
                  </span>
                </div>
              </div>

              {/* Overlapping Numbered Cards Soft Peach Container (-mt-12) */}
              {!isLoading && chooseUsCards.length > 0 && (
                <div className="-mt-12 relative z-10 mx-1 sm:mx-6 rounded-3xl bg-[#FDEBD3] p-6 md:p-10 shadow-lg">
                  {/* Top Row: First 3 Cards */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                    {chooseUsCards.slice(0, 3).map((card, idx) => {
                      const CardIcon = ICON_MAP[card.icon] || Sparkles;
                      return (
                        <motion.div
                          key={card.id || card.title || idx}
                          initial={{ opacity: 0, y: 22 }}
                          whileInView={{ opacity: 1, y: 0 }}
                          viewport={{ once: true, amount: 0.2 }}
                          transition={{ duration: 0.5, delay: idx * 0.08, ease: SMOOTH_EASE }}
                          whileHover={{ y: -4 }}
                          className="rounded-2xl bg-white p-6 shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between gap-4"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <h3 className="font-['Arial',_Helvetica,_sans-serif] text-lg font-bold text-[#242424] leading-snug">
                              {card.title}
                            </h3>
                            <span className="w-9 h-9 rounded-full bg-[#FCC241] text-[#242424] font-bold text-xs flex items-center justify-center shrink-0 tabular-nums">
                              0{idx + 1}
                            </span>
                          </div>
                          <div className="space-y-3">
                            <CardIcon className="w-6 h-6 text-[#FB7336] stroke-[1.75]" />
                            <p className="text-sm text-[#242424]/75 leading-relaxed">
                              {card.subtitle || card.description}
                            </p>
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>

                  {/* Remaining Cards Row */}
                  {chooseUsCards.slice(3).length > 0 && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mt-5">
                      {chooseUsCards.slice(3).map((card, idx) => {
                        const CardIcon = ICON_MAP[card.icon] || HeartHandshake;
                        const num = idx + 4;
                        return (
                          <motion.div
                            key={card.id || card.title || num}
                            initial={{ opacity: 0, y: 22 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true, amount: 0.2 }}
                            transition={{
                              duration: 0.5,
                              delay: (idx + 3) * 0.08,
                              ease: SMOOTH_EASE,
                            }}
                            whileHover={{ y: -4 }}
                            className="rounded-2xl bg-white p-6 sm:p-7 shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between gap-4"
                          >
                            <div className="flex items-start justify-between gap-3">
                              <h3 className="font-['Arial',_Helvetica,_sans-serif] text-lg sm:text-xl font-bold text-[#242424] leading-snug">
                                {card.title}
                              </h3>
                              <span className="w-9 h-9 rounded-full bg-[#FCC241] text-[#242424] font-bold text-xs flex items-center justify-center shrink-0 tabular-nums">
                                {num < 10 ? `0${num}` : num}
                              </span>
                            </div>
                            <div className="space-y-3">
                              <CardIcon className="w-6 h-6 text-[#FB7336] stroke-[1.75]" />
                              <p className="text-sm text-[#242424]/75 leading-relaxed">
                                {card.subtitle || card.description}
                              </p>
                            </div>
                          </motion.div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>
          </Container>
        </section>

        {/* ================================================================
            4. 4-STEP VOLUNTEER PROCESS BAND (FULL-WIDTH VIBRANT ORANGE #FF9514)
           ================================================================ */}
        <section className="bg-[#FF9514] py-8 md:py-10 text-white">
          <Container>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
              {/* Left Sticky Column */}
              <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-6">
                <h2 className="font-['Arial',_Helvetica,_sans-serif] text-3xl sm:text-4xl lg:text-[42px] font-bold leading-tight text-white">
                  {processSection.headline}
                </h2>

                {processSection.description && (
                  <p className="text-base text-white/95 leading-relaxed">
                    {processSection.description}
                  </p>
                )}

                <button
                  type="button"
                  onClick={scrollToForm}
                  className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-white text-[#242424] hover:bg-[#FFF9F5] text-sm font-bold shadow-lg hover:shadow-xl transition-all group cursor-pointer"
                >
                  <span>{processSection.ctaLabel || 'Sign Up to Volunteer'}</span>
                  <ArrowRight className="w-4 h-4 text-[#FB7336] transition-transform group-hover:translate-x-1" />
                </button>
              </div>

              {/* Right Stacked Step Cards */}
              <div className="lg:col-span-7 space-y-4">
                {processSteps.map((step, idx) => (
                  <motion.div
                    key={step.id || idx}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.5, delay: idx * 0.08, ease: SMOOTH_EASE }}
                    className="rounded-2xl bg-white p-6 sm:p-7 shadow-md text-[#242424] flex items-start gap-5"
                  >
                    <span className="w-11 h-11 rounded-full bg-[#FF9514] text-white font-['Arial',_Helvetica,_sans-serif] font-bold text-base flex items-center justify-center shrink-0 shadow-xs">
                      {idx + 1}
                    </span>
                    <div className="space-y-1.5">
                      <h3 className="font-['Arial',_Helvetica,_sans-serif] text-lg sm:text-xl font-bold text-[#242424]">
                        {step.title}
                      </h3>
                      <p className="text-sm text-[#242424]/75 leading-relaxed">
                        {step.description}
                      </p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </Container>
        </section>

        {/* ================================================================
            5. 2-COLUMN STAGGERED VOLUNTEER TESTIMONIALS (#FAF8F4)
           ================================================================ */}
        {!isLoading && testimonials.length > 0 && (
          <section className="bg-[#FAF8F4] py-6 md:py-8 border-y border-[#FFEAD0]/70">
            <Container className="space-y-7">
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.6, ease: SMOOTH_EASE }}
                className="max-w-2xl mx-auto text-center space-y-3"
              >
                {testimonialsSection.pillTag && (
                  <span className="inline-flex items-center gap-2 px-4 py-1 rounded-full bg-[#FFEAD0] text-[#FB7336] text-xs font-bold uppercase tracking-wider">
                    <Heart className="w-3.5 h-3.5" />
                    <span>{testimonialsSection.pillTag}</span>
                  </span>
                )}
                {testimonialsSection.heading && (
                  <h2 className="font-['Arial',_Helvetica,_sans-serif] text-3xl sm:text-4xl font-bold text-[#242424]">
                    {renderAccentLastWord(testimonialsSection.heading, true)}
                  </h2>
                )}
              </motion.div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 items-start">
                {testimonials.map((item, idx) => (
                  <TestimonialCard key={item.id || idx} item={item} idx={idx} />
                ))}
              </div>
            </Container>
          </section>
        )}

        {/* ================================================================
            6. SPLIT VOLUNTEER REGISTRATION FORM (#volunteer-form)
           ================================================================ */}
        <section id="volunteer-form" className="bg-white py-6 md:py-8 scroll-mt-20">
          <Container>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
              {/* Left Editorial Illustration Card */}
              <motion.div
                initial={{ opacity: 0, x: -24 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.65, ease: SMOOTH_EASE }}
                className="lg:col-span-5 rounded-2xl border border-[#FFEAD0] bg-[#FFF9F5] p-8 sm:p-10 flex flex-col justify-between gap-8 shadow-xs"
              >
                <div className="space-y-4 text-left">
                  {regCfg.pillTag && (
                    <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#FFEAD0] text-[#FB7336] text-xs font-bold uppercase tracking-wider">
                      <span>{regCfg.pillTag}</span>
                    </span>
                  )}

                  {regCfg.heading && (
                    <h2 className="font-['Arial',_Helvetica,_sans-serif] text-3xl sm:text-4xl font-bold text-[#242424] leading-tight">
                      {renderAccentLastWord(regCfg.heading, true)}
                    </h2>
                  )}

                  <p className="text-sm sm:text-base text-[#242424]/80 leading-relaxed">
                    {regCfg.highlightedPhrase && (
                      <span className="bg-[#FFEAD0] px-1.5 py-0.5 rounded font-semibold text-[#242424]">
                        {regCfg.highlightedPhrase}
                      </span>
                    )}{' '}
                    {regCfg.description}
                  </p>
                </div>

                {/* Clean Minimalist Line Illustration */}
                <div className="pt-4">
                  <svg
                    viewBox="0 0 320 140"
                    fill="none"
                    className="w-full max-w-[280px] h-auto"
                    aria-hidden="true"
                  >
                    <circle cx="52" cy="70" r="30" stroke="#FB7336" strokeWidth="2.5" strokeDasharray="6 4" />
                    <circle cx="160" cy="52" r="36" fill="#FFEAD0" stroke="#FF9514" strokeWidth="2.5" />
                    <circle cx="268" cy="76" r="28" stroke="#242424" strokeWidth="2" strokeOpacity="0.25" />
                    <path
                      d="M82 70 C105 70, 108 52, 124 52 M196 52 C218 52, 224 76, 240 76"
                      stroke="#FB7336"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                    />
                    <path
                      d="M148 52 L156 60 L174 42"
                      stroke="#FB7336"
                      strokeWidth="3.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
              </motion.div>

              {/* Right Volunteer Registration Form */}
              <motion.div
                initial={{ opacity: 0, x: 24 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.65, ease: SMOOTH_EASE }}
                className="lg:col-span-7 rounded-2xl bg-white border border-[#EEEEEE] border-t-4 border-t-[#FB7336] p-7 sm:p-10 shadow-lg"
              >
                <div className="mb-6">
                  <h3 className="font-['Arial',_Helvetica,_sans-serif] text-2xl font-bold text-[#242424]">
                    {regCfg.formTitle || 'Volunteer Registration'}
                  </h3>
                  {regCfg.formSubtitle && (
                    <p className="text-xs sm:text-sm text-[#666666] mt-1">
                      {regCfg.formSubtitle}
                    </p>
                  )}
                </div>

                {!acceptApplications ? (
                  <div className="rounded-xl bg-[#FFF9F5] border border-[#FFEAD0] p-6 text-center text-sm text-[#242424]/80">
                    Volunteer intake is temporarily paused. Please check back soon or reach out via our Contact page.
                  </div>
                ) : formSubmitted ? (
                  <div className="rounded-2xl bg-[#FFF9F5] border border-[#FB7336]/30 p-8 text-center space-y-4">
                    <div className="w-14 h-14 rounded-full bg-[#FFEAD0] flex items-center justify-center mx-auto text-[#FB7336]">
                      <CheckCircle2 className="w-7 h-7" />
                    </div>
                    <h4 className="font-['Arial',_Helvetica,_sans-serif] text-xl font-bold text-[#242424]">
                      Registration Received!
                    </h4>
                    <p className="text-sm text-[#242424]/75 max-w-md mx-auto leading-relaxed">
                      Thank you, <strong>{submittedName}</strong>. Your volunteer application has been saved and our coordinator will reach out within 24–48 hours.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setFormSubmitted(false);
                        setFormData({
                          fullName: '',
                          email: '',
                          phone: '',
                          city: '',
                          pinCode: '',
                          initiative: '',
                          availability: availabilityOptions[0] || 'Flexible / Weekends',
                          message: '',
                          agreeConsent: true,
                        });
                      }}
                      className="inline-flex items-center px-5 py-2.5 rounded-full border border-[#FB7336] text-[#FB7336] text-xs font-bold hover:bg-[#FFEAD0]/50 transition-colors cursor-pointer"
                    >
                      Submit Another Application
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-4">
                    {formError && (
                      <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold">
                        {formError}
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-[#242424] uppercase tracking-wider mb-1.5">
                          Full Name *
                        </label>
                        <input
                          type="text"
                          name="fullName"
                          value={formData.fullName}
                          onChange={handleChange}
                          placeholder="e.g. Aarav Sharma"
                          className="w-full px-4 py-3 rounded-xl border border-[#EEEEEE] focus:border-[#FB7336] focus:ring-2 focus:ring-[#FB7336]/20 text-sm outline-none transition-all"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-[#242424] uppercase tracking-wider mb-1.5">
                          Mobile Number *
                        </label>
                        <input
                          type="tel"
                          name="phone"
                          value={formData.phone}
                          onChange={handleChange}
                          placeholder="+91 98765 43210"
                          className="w-full px-4 py-3 rounded-xl border border-[#EEEEEE] focus:border-[#FB7336] focus:ring-2 focus:ring-[#FB7336]/20 text-sm outline-none transition-all"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-[#242424] uppercase tracking-wider mb-1.5">
                          Email Address *
                        </label>
                        <input
                          type="email"
                          name="email"
                          value={formData.email}
                          onChange={handleChange}
                          placeholder="aarav@example.com"
                          className="w-full px-4 py-3 rounded-xl border border-[#EEEEEE] focus:border-[#FB7336] focus:ring-2 focus:ring-[#FB7336]/20 text-sm outline-none transition-all"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-[#242424] uppercase tracking-wider mb-1.5">
                          City / Location
                        </label>
                        <input
                          type="text"
                          name="city"
                          value={formData.city}
                          onChange={handleChange}
                          placeholder="e.g. New Delhi"
                          className="w-full px-4 py-3 rounded-xl border border-[#EEEEEE] focus:border-[#FB7336] focus:ring-2 focus:ring-[#FB7336]/20 text-sm outline-none transition-all"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-[#242424] uppercase tracking-wider mb-1.5">
                          PIN Code
                        </label>
                        <input
                          type="text"
                          name="pinCode"
                          value={formData.pinCode}
                          onChange={handleChange}
                          placeholder="e.g. 110001"
                          className="w-full px-4 py-3 rounded-xl border border-[#EEEEEE] focus:border-[#FB7336] focus:ring-2 focus:ring-[#FB7336]/20 text-sm outline-none transition-all"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-[#242424] uppercase tracking-wider mb-1.5">
                          Availability
                        </label>
                        <select
                          name="availability"
                          value={formData.availability}
                          onChange={handleChange}
                          className="w-full px-4 py-3 rounded-xl border border-[#EEEEEE] focus:border-[#FB7336] focus:ring-2 focus:ring-[#FB7336]/20 text-sm outline-none transition-all bg-white text-[#242424]"
                        >
                          {availabilityOptions.length > 0 ? (
                            availabilityOptions.map((opt) => (
                              <option key={opt} value={opt}>
                                {opt}
                              </option>
                            ))
                          ) : (
                            <option value="Flexible / Weekends">Flexible / Weekends</option>
                          )}
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-[#242424] uppercase tracking-wider mb-1.5">
                        Preferred Initiative *
                      </label>
                      <select
                        name="initiative"
                        value={formData.initiative}
                        onChange={handleChange}
                        className="w-full px-4 py-3 rounded-xl border border-[#EEEEEE] focus:border-[#FB7336] focus:ring-2 focus:ring-[#FB7336]/20 text-sm outline-none transition-all bg-white text-[#242424]"
                      >
                        <option value="">Select a cause to support...</option>
                        {initiativeOptions.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-[#242424] uppercase tracking-wider mb-1.5">
                        Skills or Note (Optional)
                      </label>
                      <textarea
                        name="message"
                        rows="3"
                        value={formData.message}
                        onChange={handleChange}
                        placeholder="Share teaching skills, transport comfort, or questions for our team..."
                        className="w-full px-4 py-3 rounded-xl border border-[#EEEEEE] focus:border-[#FB7336] focus:ring-2 focus:ring-[#FB7336]/20 text-sm outline-none transition-all resize-none"
                      />
                    </div>

                    <label className="flex items-start gap-2.5 text-xs text-[#242424]/75 cursor-pointer pt-1">
                      <input
                        type="checkbox"
                        name="agreeConsent"
                        checked={formData.agreeConsent}
                        onChange={handleChange}
                        className="mt-0.5 rounded border-gray-300 text-[#FB7336] focus:ring-[#FB7336]"
                      />
                      <span>
                        I agree to receive volunteer onboarding updates and orientation schedules from ZINMATT Foundation.
                      </span>
                    </label>

                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full inline-flex items-center justify-center gap-2 px-6 py-4 rounded-full bg-gradient-to-r from-[#FB7336] to-[#FF9514] text-white text-sm sm:text-base font-bold shadow-md hover:shadow-lg transition-all disabled:opacity-60 cursor-pointer"
                    >
                      <span>{isSubmitting ? 'Submitting Application...' : 'Become a Volunteer'}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>

                    <div className="flex items-center justify-center gap-1.5 text-[11px] text-[#666666] pt-1">
                      <Lock className="w-3.5 h-3.5" />
                      <span>Your information is strictly used for volunteer coordination.</span>
                    </div>
                  </form>
                )}
              </motion.div>
            </div>
          </Container>
        </section>

        {/* ================================================================
            7. BOTTOM INFINITE-SCROLL PHOTO STRIP (MARQUEE)
           ================================================================ */}
        {marqueeBasePhotos.length > 0 && (
          <section className="bg-[#FAF8F4] py-7 border-t border-[#FFEAD0]/70 overflow-hidden">
            {marqueeSection.sectionLabel && (
              <Container className="mb-5 text-center">
                <p className="text-xs font-bold uppercase tracking-widest text-[#FB7336]">
                  {marqueeSection.sectionLabel}
                </p>
              </Container>
            )}

            <div className="group relative flex overflow-hidden select-none">
              <div className="flex w-max animate-marquee group-hover:[animation-play-state:paused]">
                {[0, 1].map((trackIdx) => (
                  <div
                    key={trackIdx}
                    aria-hidden={trackIdx === 1}
                    className="flex items-center shrink-0 gap-5 pr-5"
                  >
                    {marqueeBasePhotos.map((src, idx) => {
                      const isTall = idx % 2 === 1;
                      return (
                        <div
                          key={`${trackIdx}-${idx}-${src}`}
                          className={`shrink-0 w-64 sm:w-72 rounded-2xl overflow-hidden shadow-sm bg-white ${
                            isTall ? 'h-56 sm:h-64' : 'h-48 sm:h-52'
                          }`}
                        >
                          <img
                            src={src}
                            alt="ZINMATT Foundation volunteer action"
                            loading="eager"
                            decoding="async"
                            className="w-full h-full object-cover"
                          />
                        </div>
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}
      </main>

      <Footer />

      <style>{`
        @keyframes zinmatt-marquee {
          0% { transform: translate3d(0, 0, 0); }
          100% { transform: translate3d(-50%, 0, 0); }
        }
        .animate-marquee {
          display: flex;
          width: max-content;
          will-change: transform;
          animation: zinmatt-marquee 42s linear infinite;
        }
      `}</style>
    </div>
  );
}

export default function GetInvolved() {
  return (
    <GetInvolvedErrorBoundary>
      <GetInvolvedContent />
    </GetInvolvedErrorBoundary>
  );
}
