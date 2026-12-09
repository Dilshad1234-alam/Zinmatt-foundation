import React, { useState } from 'react';
import api from '../../lib/api';
import {
  ChevronRight,
  Clock,
  Heart,
  Users,
  Check,
  RefreshCw,
  CheckCircle2,
  BookOpen,
  Eye,
  HeartHandshake,
  Award,
  Leaf,
  GraduationCap,
  Plus,
  Trash2,
  ExternalLink,
  Save,
  Quote,
  X,
} from 'lucide-react';
import GradientIconBox from '../../components/ui/GradientIconBox';
import { useDeleteConfirm } from '../../components/ui/DeleteConfirmModal';

const ICON_OPTIONS = [
  { value: 'Users', label: 'Users' },
  { value: 'GraduationCap', label: 'Education (Cap)' },
  { value: 'Eye', label: 'Visually Impaired (Eye)' },
  { value: 'HeartHandshake', label: 'Elderly Care (Handshake)' },
  { value: 'Leaf', label: 'Environment (Leaf)' },
  { value: 'Heart', label: 'Heart' },
  { value: 'BookOpen', label: 'Book' },
  { value: 'Award', label: 'Award' },
];

const STAT_THEMES = [
  { value: 'orange', label: 'Orange (#FB7336)' },
  { value: 'peach', label: 'Peach (#FFEAD0)' },
  { value: 'sage', label: 'Sage (#EAF4E2)' },
];

const PROGRAM_THEMES = [
  { value: 'orange', label: 'Warm Orange (#FB7336)' },
  { value: 'cream', label: 'Soft Cream (#FFF9F5)' },
  { value: 'peach', label: 'Peach Glow (#FFEAD0)' },
  { value: 'sand', label: 'Warm Sand (#FDF2E3)' },
];

const getIconComp = (name) => {
  switch (name) {
    case 'Users':
      return Users;
    case 'Eye':
      return Eye;
    case 'HeartHandshake':
      return HeartHandshake;
    case 'Leaf':
      return Leaf;
    case 'GraduationCap':
      return GraduationCap;
    case 'BookOpen':
      return BookOpen;
    case 'Award':
      return Award;
    default:
      return Heart;
  }
};

export default function AdminHomeTab({
  setActiveNav,
  autoSavedTime,
  showToast,
  homeData = {},
  setHomeData,
  sectionVisibility = [],
  lastPublishedTime,
  handleSaveAndPublishHome,
}) {
  const { confirmDelete } = useDeleteConfirm();
  const [activeTab, setActiveTab] = useState('hero');
  const [savingSection, setSavingSection] = useState(null);
  const [savedSection, setSavedSection] = useState(null);
  const [newCategoryText, setNewCategoryText] = useState('');

  // State accessors matching HomePageConfig schema cleanly
  const hero = homeData.hero || {};
  const impactStrip = homeData.impactStrip || {};
  const statItems = Array.isArray(impactStrip.items) ? impactStrip.items : [];

  const about = homeData.aboutPreview || {};
  const aboutPhoto = about.featurePhotoUrl || (Array.isArray(about.archImages) ? about.archImages[0] : '') || '';

  const initiatives = homeData.initiativesShowcase || {};
  const initCards = Array.isArray(initiatives.cards) ? initiatives.cards : [];

  const coreValues = homeData.coreValues || {};
  const coreMetrics = Array.isArray(coreValues.metrics) ? coreValues.metrics : [];
  const pillarCards = Array.isArray(coreValues.cards) ? coreValues.cards : [];

  const stories = homeData.storiesSection || {};
  const storyCategories = Array.isArray(stories.categories) ? stories.categories : ['All'];
  const storyCards = Array.isArray(stories.cards) ? stories.cards : [];

  const testimonials = homeData.testimonialsSection || {};
  const testimonialItems = Array.isArray(testimonials.items) ? testimonials.items : [];

  const bento = homeData.bentoDonateSection || {};
  const trustStrip = homeData.trustStrip || {};

  // =========================================================================
  // SAVE HANDLER — Saves to MongoDB & refreshes homeData from saved DB doc
  // =========================================================================
  const handleSaveSection = async (sectionKey, sectionLabel) => {
    try {
      setSavingSection(sectionKey);
      const cleanPhotoStrip = Array.isArray(homeData.initiativesShowcase?.photoStrip)
        ? homeData.initiativesShowcase.photoStrip.map((u) => (typeof u === 'string' ? u.trim() : '')).filter(Boolean)
        : [];

      const payload = {
        ...homeData,
        initiativesShowcase: {
          ...(homeData.initiativesShowcase || {}),
          photoStrip: cleanPhotoStrip,
        },
        sectionOrder: sectionVisibility,
      };

      const res = await api.put('/api/admin/home-config', payload);
      if (res && res.config) {
        setHomeData((prev) => ({
          ...prev,
          ...res.config,
        }));
      }

      setSavedSection(sectionKey);
      setTimeout(() => {
        setSavedSection((prev) => (prev === sectionKey ? null : prev));
      }, 3000);

      if (showToast) {
        showToast(`${sectionLabel} saved to MongoDB & synced live!`);
      }
    } catch (err) {
      console.error('[AdminHomeTab Save Error]', err);
      if (showToast) showToast(`Save failed: ${err.message || 'Server error'}`);
    } finally {
      setSavingSection(null);
    }
  };

  const renderSaveButton = (sectionKey, sectionLabel) => {
    const isSaving = savingSection === sectionKey;
    const isSaved = savedSection === sectionKey;
    return (
      <button
        type="button"
        onClick={() => handleSaveSection(sectionKey, sectionLabel)}
        disabled={isSaving}
        className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold shadow-sm transition-all cursor-pointer shrink-0 ${
          isSaved
            ? 'bg-emerald-600 text-white'
            : 'bg-[#FB7336] hover:bg-[#e56329] text-white disabled:opacity-60'
        }`}
      >
        {isSaving ? (
          <>
            <RefreshCw className="w-3.5 h-3.5 animate-spin" />
            Saving...
          </>
        ) : isSaved ? (
          <>
            <CheckCircle2 className="w-3.5 h-3.5" />
            Saved!
          </>
        ) : (
          <>
            <Save className="w-3.5 h-3.5" />
            Save Section
          </>
        )}
      </button>
    );
  };

  // Generic section field updater
  const updateSectionField = (section, field, value) => {
    setHomeData((prev) => ({
      ...prev,
      [section]: { ...(prev[section] || {}), [field]: value },
    }));
  };

  // =========================================================================
  // TAB 1 HELPERS: HERO & OVERLAPPING 3 STAT CARDS
  // =========================================================================
  const updateStatItem = (index, field, value) => {
    setHomeData((prev) => {
      const next = [...(prev.impactStrip?.items || [])];
      if (next[index]) next[index] = { ...next[index], [field]: value };
      return { ...prev, impactStrip: { ...(prev.impactStrip || {}), items: next } };
    });
  };

  const addStatCard = () => {
    setHomeData((prev) => {
      const next = [
        ...(prev.impactStrip?.items || []),
        {
          id: `stat-${Date.now()}`,
          iconName: 'Users',
          metric: '500+',
          title: 'New Impact Metric',
          subtitle: 'Verified field outreach milestone',
          colorTheme: 'orange',
        },
      ];
      return { ...prev, impactStrip: { ...(prev.impactStrip || {}), items: next } };
    });
  };

  const removeStatCard = (index) => {
    const label = statItems[index]?.title || `Stat Card ${index + 1}`;
    confirmDelete({
      title: 'Delete Stat Card',
      itemName: label,
      confirmText: 'Yes, Delete',
      cancelText: 'No, Cancel',
      onConfirm: () => {
        setHomeData((prev) => {
          const next = [...(prev.impactStrip?.items || [])];
          next.splice(index, 1);
          return { ...prev, impactStrip: { ...(prev.impactStrip || {}), items: next } };
        });
        showToast?.('Stat card removed — click Save Section to persist');
      },
    });
  };

  // =========================================================================
  // TAB 3 HELPERS: CORE IMPACT PROGRAMS (WHAT WE DO)
  // =========================================================================
  const updateProgramCard = (index, field, value) => {
    setHomeData((prev) => {
      const next = [...(prev.initiativesShowcase?.cards || [])];
      if (next[index]) next[index] = { ...next[index], [field]: value };
      return { ...prev, initiativesShowcase: { ...(prev.initiativesShowcase || {}), cards: next } };
    });
  };

  const addProgramBullet = (cardIdx) => {
    setHomeData((prev) => {
      const next = [...(prev.initiativesShowcase?.cards || [])];
      if (next[cardIdx]) {
        const bullets = [...(next[cardIdx].bullets || []), 'New program highlight'];
        next[cardIdx] = { ...next[cardIdx], bullets };
      }
      return { ...prev, initiativesShowcase: { ...(prev.initiativesShowcase || {}), cards: next } };
    });
  };

  const updateProgramBullet = (cardIdx, bulletIdx, value) => {
    setHomeData((prev) => {
      const next = [...(prev.initiativesShowcase?.cards || [])];
      if (next[cardIdx]) {
        const bullets = [...(next[cardIdx].bullets || [])];
        bullets[bulletIdx] = value;
        next[cardIdx] = { ...next[cardIdx], bullets };
      }
      return { ...prev, initiativesShowcase: { ...(prev.initiativesShowcase || {}), cards: next } };
    });
  };

  const removeProgramBullet = (cardIdx, bulletIdx) => {
    setHomeData((prev) => {
      const next = [...(prev.initiativesShowcase?.cards || [])];
      if (next[cardIdx]) {
        const bullets = [...(next[cardIdx].bullets || [])];
        bullets.splice(bulletIdx, 1);
        next[cardIdx] = { ...next[cardIdx], bullets };
      }
      return { ...prev, initiativesShowcase: { ...(prev.initiativesShowcase || {}), cards: next } };
    });
  };

  const addProgramCard = () => {
    setHomeData((prev) => {
      const next = [
        ...(prev.initiativesShowcase?.cards || []),
        {
          id: `init-${Date.now()}`,
          badge: 'ACTIVE PROGRAM',
          title: 'New Impact Program',
          subtitle: 'Grassroots support initiative empowering local communities.',
          imageUrl: '',
          bullets: ['Direct community field outreach', 'Monthly impact tracking'],
          linkLabel: 'Learn More',
          link: '/initiatives',
          theme: 'orange',
        },
      ];
      return { ...prev, initiativesShowcase: { ...(prev.initiativesShowcase || {}), cards: next } };
    });
  };

  const removeProgramCard = (index) => {
    const label = initCards[index]?.title || `Program Card ${index + 1}`;
    confirmDelete({
      title: 'Delete Program Card',
      itemName: label,
      confirmText: 'Yes, Delete',
      cancelText: 'No, Cancel',
      onConfirm: () => {
        setHomeData((prev) => {
          const next = [...(prev.initiativesShowcase?.cards || [])];
          next.splice(index, 1);
          return { ...prev, initiativesShowcase: { ...(prev.initiativesShowcase || {}), cards: next } };
        });
        showToast?.('Program card removed — click Save Section to persist');
      },
    });
  };

  // =========================================================================
  // TAB 4 HELPERS: CORE VALUES, 2x2 METRICS & 2x2 MINI PILLARS
  // =========================================================================
  const updateCoreMetric = (index, field, value) => {
    setHomeData((prev) => {
      const next = [...(prev.coreValues?.metrics || [])];
      if (next[index]) next[index] = { ...next[index], [field]: value };
      return { ...prev, coreValues: { ...(prev.coreValues || {}), metrics: next } };
    });
  };

  const addCoreMetric = () => {
    setHomeData((prev) => {
      const next = [
        ...(prev.coreValues?.metrics || []),
        { id: `cm-${Date.now()}`, metric: '100+', title: 'New Field Metric', subtitle: 'Active community hubs' },
      ];
      return { ...prev, coreValues: { ...(prev.coreValues || {}), metrics: next } };
    });
  };

  const removeCoreMetric = (index) => {
    const label = coreMetrics[index]?.title || `Metric ${index + 1}`;
    confirmDelete({
      title: 'Delete Metric Card',
      itemName: label,
      confirmText: 'Yes, Delete',
      cancelText: 'No, Cancel',
      onConfirm: () => {
        setHomeData((prev) => {
          const next = [...(prev.coreValues?.metrics || [])];
          next.splice(index, 1);
          return { ...prev, coreValues: { ...(prev.coreValues || {}), metrics: next } };
        });
      },
    });
  };

  const updatePillarCard = (index, field, value) => {
    setHomeData((prev) => {
      const next = [...(prev.coreValues?.cards || [])];
      if (next[index]) next[index] = { ...next[index], [field]: value };
      return { ...prev, coreValues: { ...(prev.coreValues || {}), cards: next } };
    });
  };

  const addPillarCard = () => {
    setHomeData((prev) => {
      const next = [
        ...(prev.coreValues?.cards || []),
        { id: `cv-${Date.now()}`, iconName: 'Heart', title: 'New Value Pillar', link: '/initiatives' },
      ];
      return { ...prev, coreValues: { ...(prev.coreValues || {}), cards: next } };
    });
  };

  const removePillarCard = (index) => {
    const label = pillarCards[index]?.title || `Pillar ${index + 1}`;
    confirmDelete({
      title: 'Delete Pillar Pill',
      itemName: label,
      confirmText: 'Yes, Delete',
      cancelText: 'No, Cancel',
      onConfirm: () => {
        setHomeData((prev) => {
          const next = [...(prev.coreValues?.cards || [])];
          next.splice(index, 1);
          return { ...prev, coreValues: { ...(prev.coreValues || {}), cards: next } };
        });
      },
    });
  };

  // =========================================================================
  // TAB 5 HELPERS: STORIES & COMMUNITY CAROUSEL
  // =========================================================================
  const addStoryCategory = () => {
    const clean = newCategoryText.trim();
    if (!clean) return;
    if (!storyCategories.includes(clean)) {
      updateSectionField('storiesSection', 'categories', [...storyCategories, clean]);
    }
    setNewCategoryText('');
  };

  const removeStoryCategory = (cat) => {
    if (cat === 'All') return;
    updateSectionField(
      'storiesSection',
      'categories',
      storyCategories.filter((c) => c !== cat)
    );
  };

  const updateStoryCard = (index, field, value) => {
    setHomeData((prev) => {
      const next = [...(prev.storiesSection?.cards || [])];
      if (next[index]) next[index] = { ...next[index], [field]: value };
      return { ...prev, storiesSection: { ...(prev.storiesSection || {}), cards: next } };
    });
  };

  const addStoryCard = () => {
    setHomeData((prev) => {
      const next = [
        ...(prev.storiesSection?.cards || []),
        {
          id: `story-${Date.now()}`,
          tag: 'COMMUNITY DRIVE',
          category: storyCategories[1] || 'Education',
          title: 'New Story Highlight',
          description: 'Transforming lives across grassroots hubs with community empowerment.',
          imageUrl: '',
          linkLabel: 'Read Story',
        },
      ];
      return { ...prev, storiesSection: { ...(prev.storiesSection || {}), cards: next } };
    });
  };

  const removeStoryCard = (index) => {
    const label = storyCards[index]?.title || `Story ${index + 1}`;
    confirmDelete({
      title: 'Delete Story Card',
      itemName: label,
      confirmText: 'Yes, Delete',
      cancelText: 'No, Cancel',
      onConfirm: () => {
        setHomeData((prev) => {
          const next = [...(prev.storiesSection?.cards || [])];
          next.splice(index, 1);
          return { ...prev, storiesSection: { ...(prev.storiesSection || {}), cards: next } };
        });
      },
    });
  };

  // =========================================================================
  // TAB 6 HELPERS: TESTIMONIALS & QUOTES
  // =========================================================================
  const updateTestimonialItem = (index, field, value) => {
    setHomeData((prev) => {
      const next = [...(prev.testimonialsSection?.items || [])];
      if (next[index]) next[index] = { ...next[index], [field]: value };
      return { ...prev, testimonialsSection: { ...(prev.testimonialsSection || {}), items: next } };
    });
  };

  const addTestimonialItem = () => {
    setHomeData((prev) => {
      const next = [
        ...(prev.testimonialsSection?.items || []),
        {
          id: `test-${Date.now()}`,
          quote: '"The community learning center helped our family build confidence and hope for a brighter tomorrow."',
          authorName: 'New Community Voice',
          authorRole: 'Program Beneficiary',
        },
      ];
      return { ...prev, testimonialsSection: { ...(prev.testimonialsSection || {}), items: next } };
    });
  };

  const removeTestimonialItem = (index) => {
    const label = testimonialItems[index]?.authorName || `Testimonial ${index + 1}`;
    confirmDelete({
      title: 'Delete Testimonial',
      itemName: label,
      confirmText: 'Yes, Delete',
      cancelText: 'No, Cancel',
      onConfirm: () => {
        setHomeData((prev) => {
          const next = [...(prev.testimonialsSection?.items || [])];
          next.splice(index, 1);
          return { ...prev, testimonialsSection: { ...(prev.testimonialsSection || {}), items: next } };
        });
      },
    });
  };

  const filterTabs = [
    { id: 'hero', label: '1. Hero & Impact Strip' },
    { id: 'about', label: '2. About & Story Split' },
    { id: 'initiatives', label: '3. Core Impact Programs' },
    { id: 'values', label: '4. Core Values & Field Metrics' },
    { id: 'stories', label: '5. Stories & Community Carousel' },
    { id: 'testimonials', label: '6. Testimonials & Quotes' },
    { id: 'bento', label: '7. Bento Donate Grid & Bottom CTA' },
  ];

  return (
    <div className="space-y-6 animate-fade-in w-full">
      {/* Top Status & Action Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-3 border-b border-[#EEEEEE]">
        <div className="flex items-center gap-2 text-xs text-[#666666] flex-wrap font-medium">
          <span className="hover:text-[#242424] cursor-pointer" onClick={() => setActiveNav?.('dashboard')}>
            Site Management
          </span>
          <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
          <span className="text-[#242424]">Home Page Manager</span>
          <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 font-semibold">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            Synced with MongoDB
          </span>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap text-xs">
          <span className="text-gray-500 flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-emerald-600" />
            {autoSavedTime || lastPublishedTime}
          </span>
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#EEEEEE] bg-white hover:bg-[#FFF9F5] text-[#242424] font-semibold transition-colors"
          >
            <ExternalLink className="w-3.5 h-3.5 text-[#FB7336]" />
            Preview Live Site
          </a>
          <button
            type="button"
            onClick={() => (handleSaveAndPublishHome ? handleSaveAndPublishHome() : handleSaveSection('all', 'Home Page'))}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-[#242424] hover:bg-[#FB7336] text-white font-bold transition-colors cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            Save & Publish
          </button>
        </div>
      </div>

      {/* 7-Tab Pill Bar */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        {filterTabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`px-3.5 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
              activeTab === tab.id
                ? 'bg-[#242424] text-white shadow-sm'
                : 'bg-white text-[#666666] border border-[#EEEEEE] hover:bg-[#FFF9F5] hover:text-[#FB7336]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* ===================================================================
          TAB 1: HERO BANNER & OVERLAPPING 3 STAT CARDS
          =================================================================== */}
      {activeTab === 'hero' && (
        <div className="bg-white rounded-2xl border border-[#EEEEEE] shadow-sm overflow-hidden">
          <div className="px-6 py-4 bg-[#FFF9F5] border-b border-[#EEEEEE] flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <GradientIconBox icon={Heart} className="w-9 h-9 rounded-lg" iconClassName="w-4 h-4" />
              <div>
                <h2 className="text-base font-bold text-[#242424]">1. Hero & Impact Strip</h2>
                <p className="text-xs text-[#666666]">Full-bleed Hero Banner copy, buttons, background photo, and the 3 overlapping stat cards.</p>
              </div>
            </div>
            {renderSaveButton('hero', 'Hero & Impact Strip')}
          </div>

          <div className="p-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#555555] mb-1.5">Small Accent Tag</label>
                <input
                  type="text"
                  value={hero.accentTag || ''}
                  onChange={(e) => updateSectionField('hero', 'accentTag', e.target.value)}
                  placeholder="MAKING A DIFFERENCE TOGETHER"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#EEEEEE] text-xs font-semibold text-[#FB7336] focus:border-[#FB7336] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#555555] mb-1.5">Highlight Text (Gold Accent Portion)</label>
                <input
                  type="text"
                  value={hero.highlightText || ''}
                  onChange={(e) => updateSectionField('hero', 'highlightText', e.target.value)}
                  placeholder="One Life at a Time."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#EEEEEE] text-xs font-semibold text-[#242424] focus:border-[#FB7336] focus:outline-none"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-[#555555] mb-1.5">Main Headline</label>
                <input
                  type="text"
                  value={hero.headline || ''}
                  onChange={(e) => updateSectionField('hero', 'headline', e.target.value)}
                  placeholder="Building a Better Tomorrow, One Life at a Time."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#EEEEEE] text-sm font-bold text-[#242424] focus:border-[#FB7336] focus:outline-none"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-[#555555] mb-1.5">Supporters Line (Italic Gold Line)</label>
                <input
                  type="text"
                  value={hero.supportersTitle || ''}
                  onChange={(e) => updateSectionField('hero', 'supportersTitle', e.target.value)}
                  placeholder="+2,500 Supporters & Volunteers"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#EEEEEE] text-xs text-[#242424] focus:border-[#FB7336] focus:outline-none"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-[#555555] mb-1.5">Hero Description</label>
                <textarea
                  rows={2}
                  value={hero.description || ''}
                  onChange={(e) => updateSectionField('hero', 'description', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#EEEEEE] text-xs text-[#444444] focus:border-[#FB7336] focus:outline-none resize-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#555555] mb-1.5">Primary Button Label</label>
                <input
                  type="text"
                  value={hero.primaryBtnLabel || ''}
                  onChange={(e) => updateSectionField('hero', 'primaryBtnLabel', e.target.value)}
                  placeholder="Support Our Cause"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#EEEEEE] text-xs font-semibold focus:border-[#FB7336] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#555555] mb-1.5">Secondary Button Label</label>
                <input
                  type="text"
                  value={hero.secondaryBtnLabel || ''}
                  onChange={(e) => updateSectionField('hero', 'secondaryBtnLabel', e.target.value)}
                  placeholder="Explore Our Mission"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#EEEEEE] text-xs font-semibold focus:border-[#FB7336] focus:outline-none"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-[#555555] mb-1.5">Hero Background Image URL</label>
                <div className="flex items-center gap-3">
                  {hero.imageUrl && (
                    <img
                      src={hero.imageUrl}
                      alt="Hero Preview"
                      className="w-16 h-11 rounded-lg object-cover border border-[#EEEEEE] shrink-0"
                    />
                  )}
                  <input
                    type="text"
                    value={hero.imageUrl || ''}
                    onChange={(e) => {
                      updateSectionField('hero', 'imageUrl', e.target.value);
                      updateSectionField('hero', 'bannerImages', [e.target.value]);
                    }}
                    placeholder="https://ik.imagekit.io/..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#EEEEEE] text-xs font-mono focus:border-[#FB7336] focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Overlapping 3 Stat Cards CRUD */}
            <div className="pt-5 border-t border-[#EEEEEE] space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-[#242424]">Overlapping Stat Cards ({statItems.length})</h3>
                  <p className="text-xs text-[#666666]">Displayed directly below the Hero Banner (supports 3 cards in the row).</p>
                </div>
                <button
                  type="button"
                  onClick={addStatCard}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#FFF9F5] border border-[#FB7336]/30 text-[#FB7336] text-xs font-bold hover:bg-[#FFEAD0] cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add Stat Card
                </button>
              </div>

              {statItems.length === 0 ? (
                <div className="p-6 rounded-xl bg-[#FAFAFA] border border-dashed border-[#DDDDDD] text-center text-xs text-[#777777]">
                  No overlapping stat cards configured. Click &ldquo;+ Add Stat Card&rdquo; to create one.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {statItems.map((stat, idx) => (
                    <div key={stat.id || idx} className="p-4 rounded-xl bg-[#FAFAFA] border border-[#EEEEEE] space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-[#FB7336]">Stat Card {idx + 1}</span>
                        <button
                          type="button"
                          onClick={() => removeStatCard(idx)}
                          className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg cursor-pointer"
                          title="Delete Stat Card"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-[11px] font-semibold text-[#666666] mb-1">Icon</label>
                          <select
                            value={stat.iconName || 'Users'}
                            onChange={(e) => updateStatItem(idx, 'iconName', e.target.value)}
                            className="w-full px-2.5 py-1.5 rounded-lg border border-[#EEEEEE] bg-white text-xs"
                          >
                            {ICON_OPTIONS.map((opt) => (
                              <option key={opt.value} value={opt.value}>
                                {opt.label}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold text-[#666666] mb-1">Card Theme</label>
                          <select
                            value={stat.colorTheme || 'orange'}
                            onChange={(e) => updateStatItem(idx, 'colorTheme', e.target.value)}
                            className="w-full px-2.5 py-1.5 rounded-lg border border-[#EEEEEE] bg-white text-xs"
                          >
                            {STAT_THEMES.map((t) => (
                              <option key={t.value} value={t.value}>
                                {t.label}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-[#666666] mb-1">Metric Number</label>
                        <input
                          type="text"
                          value={stat.metric || ''}
                          onChange={(e) => updateStatItem(idx, 'metric', e.target.value)}
                          placeholder="15,000+"
                          className="w-full px-3 py-1.5 rounded-lg border border-[#EEEEEE] bg-white text-xs font-bold text-[#242424]"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-[#666666] mb-1">Title</label>
                        <input
                          type="text"
                          value={stat.title || ''}
                          onChange={(e) => updateStatItem(idx, 'title', e.target.value)}
                          placeholder="Children Supported"
                          className="w-full px-3 py-1.5 rounded-lg border border-[#EEEEEE] bg-white text-xs font-semibold text-[#242424]"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-[#666666] mb-1">Subtitle</label>
                        <input
                          type="text"
                          value={stat.subtitle || ''}
                          onChange={(e) => updateStatItem(idx, 'subtitle', e.target.value)}
                          className="w-full px-3 py-1.5 rounded-lg border border-[#EEEEEE] bg-white text-xs text-[#555555]"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================
          TAB 2: ABOUT & STORY SPLIT
          =================================================================== */}
      {activeTab === 'about' && (
        <div className="bg-white rounded-2xl border border-[#EEEEEE] shadow-sm overflow-hidden">
          <div className="px-6 py-4 bg-[#FFF9F5] border-b border-[#EEEEEE] flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <GradientIconBox icon={BookOpen} className="w-9 h-9 rounded-lg" iconClassName="w-4 h-4" />
              <div>
                <h2 className="text-base font-bold text-[#242424]">2. About & Story Split</h2>
                <p className="text-xs text-[#666666]">Top field operations strip, left feature image, story paragraphs, button, and phone inquiry block.</p>
              </div>
            </div>
            {renderSaveButton('about', 'About & Story Split')}
          </div>

          <div className="p-6 space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-[#555555] mb-1.5">Top Strip Text</label>
                <input
                  type="text"
                  value={about.accentTag || ''}
                  onChange={(e) => updateSectionField('aboutPreview', 'accentTag', e.target.value)}
                  placeholder="Direct Grassroots Field Operations • 12+ States"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#EEEEEE] text-xs font-semibold text-[#FB7336] focus:border-[#FB7336] focus:outline-none"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-[#555555] mb-1.5">Left Feature Photo URL</label>
                <div className="flex items-center gap-3">
                  {aboutPhoto && (
                    <img
                      src={aboutPhoto}
                      alt="About Preview"
                      className="w-16 h-12 rounded-lg object-cover border border-[#EEEEEE] shrink-0"
                    />
                  )}
                  <input
                    type="text"
                    value={aboutPhoto}
                    onChange={(e) => {
                      const val = e.target.value;
                      setHomeData((prev) => {
                        const arch = [...(prev.aboutPreview?.archImages || ['', '', ''])];
                        arch[0] = val;
                        return {
                          ...prev,
                          aboutPreview: { ...(prev.aboutPreview || {}), featurePhotoUrl: val, archImages: arch },
                        };
                      });
                    }}
                    placeholder="https://ik.imagekit.io/..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#EEEEEE] text-xs font-mono focus:border-[#FB7336] focus:outline-none"
                  />
                </div>
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-[#555555] mb-1.5">Right Content Heading</label>
                <input
                  type="text"
                  value={about.heading || ''}
                  onChange={(e) => updateSectionField('aboutPreview', 'heading', e.target.value)}
                  placeholder="Creating Opportunities. Spreading Hope."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#EEEEEE] text-sm font-bold text-[#242424] focus:border-[#FB7336] focus:outline-none"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-[#555555] mb-1.5">Paragraph 1</label>
                <textarea
                  rows={3}
                  value={about.paragraph1 || ''}
                  onChange={(e) => updateSectionField('aboutPreview', 'paragraph1', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#EEEEEE] text-xs text-[#444444] focus:border-[#FB7336] focus:outline-none"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-[#555555] mb-1.5">Paragraph 2 (Italic Summary)</label>
                <textarea
                  rows={2}
                  value={about.paragraph2 || ''}
                  onChange={(e) => updateSectionField('aboutPreview', 'paragraph2', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#EEEEEE] text-xs italic text-[#444444] focus:border-[#FB7336] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#555555] mb-1.5">Button Label</label>
                <input
                  type="text"
                  value={about.ctaLabel || ''}
                  onChange={(e) => updateSectionField('aboutPreview', 'ctaLabel', e.target.value)}
                  placeholder="Discover Our Story"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#EEEEEE] text-xs font-semibold"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#555555] mb-1.5">Button Route</label>
                <input
                  type="text"
                  value={about.ctaLink || '/about'}
                  onChange={(e) => updateSectionField('aboutPreview', 'ctaLink', e.target.value)}
                  placeholder="/about"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#EEEEEE] text-xs font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#555555] mb-1.5">Direct Inquiries Label</label>
                <input
                  type="text"
                  value={about.inquiriesLabel || ''}
                  onChange={(e) => updateSectionField('aboutPreview', 'inquiriesLabel', e.target.value)}
                  placeholder="Direct Inquiries"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#EEEEEE] text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#555555] mb-1.5">Phone Number</label>
                <input
                  type="text"
                  value={about.phone || ''}
                  onChange={(e) => updateSectionField('aboutPreview', 'phone', e.target.value)}
                  placeholder="+91 98200 12345"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#EEEEEE] text-xs font-semibold"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================
          TAB 3: CORE IMPACT PROGRAMS (WHAT WE DO)
          =================================================================== */}
      {activeTab === 'initiatives' && (
        <div className="bg-white rounded-2xl border border-[#EEEEEE] shadow-sm overflow-hidden">
          <div className="px-6 py-4 bg-[#FFF9F5] border-b border-[#EEEEEE] flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <GradientIconBox icon={Award} className="w-9 h-9 rounded-lg" iconClassName="w-4 h-4" />
              <div>
                <h2 className="text-base font-bold text-[#242424]">3. Core Impact Programs (What We Do)</h2>
                <p className="text-xs text-[#666666]">Section header and sticky stacking program cards rendered on the Home page.</p>
              </div>
            </div>
            {renderSaveButton('initiatives', 'Core Impact Programs')}
          </div>

          <div className="p-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#555555] mb-1.5">Pill Tag</label>
                <input
                  type="text"
                  value={initiatives.pillTag || ''}
                  onChange={(e) => updateSectionField('initiativesShowcase', 'pillTag', e.target.value)}
                  placeholder="WHAT WE DO"
                  className="w-full px-3.5 py-2 rounded-xl border border-[#EEEEEE] text-xs font-semibold text-[#FB7336]"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-[#555555] mb-1.5">Section Heading</label>
                <input
                  type="text"
                  value={initiatives.heading || ''}
                  onChange={(e) => updateSectionField('initiativesShowcase', 'heading', e.target.value)}
                  placeholder="Our 4 Core Impact Programs"
                  className="w-full px-3.5 py-2 rounded-xl border border-[#EEEEEE] text-sm font-bold text-[#242424]"
                />
              </div>
              <div className="md:col-span-3">
                <label className="block text-xs font-semibold text-[#555555] mb-1.5">Section Subheading</label>
                <input
                  type="text"
                  value={initiatives.subheading || ''}
                  onChange={(e) => updateSectionField('initiativesShowcase', 'subheading', e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-[#EEEEEE] text-xs text-[#555555]"
                />
              </div>
            </div>

            <div className="pt-4 border-t border-[#EEEEEE] space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-[#242424]">Sticky Stacking Program Cards ({initCards.length})</h3>
                <button
                  type="button"
                  onClick={addProgramCard}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#FFF9F5] border border-[#FB7336]/30 text-[#FB7336] text-xs font-bold hover:bg-[#FFEAD0] cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add Program Card
                </button>
              </div>

              {initCards.length === 0 ? (
                <div className="p-6 rounded-xl bg-[#FAFAFA] border border-dashed border-[#DDDDDD] text-center text-xs text-[#777777]">
                  No program cards configured. Click &ldquo;+ Add Program Card&rdquo; to add one.
                </div>
              ) : (
                <div className="space-y-4">
                  {initCards.map((card, idx) => (
                    <div key={card.id || idx} className="p-5 rounded-2xl bg-[#FAFAFA] border border-[#EEEEEE] space-y-4">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-[#FB7336] uppercase tracking-wider">Program Card #{idx + 1}</span>
                        <button
                          type="button"
                          onClick={() => removeProgramCard(idx)}
                          className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg cursor-pointer"
                          title="Delete Program Card"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        <div>
                          <label className="block text-[11px] font-semibold text-[#666666] mb-1">Top Badge</label>
                          <input
                            type="text"
                            value={card.badge || ''}
                            onChange={(e) => updateProgramCard(idx, 'badge', e.target.value)}
                            placeholder="ACTIVE PROGRAM"
                            className="w-full px-3 py-1.5 rounded-lg border border-[#EEEEEE] bg-white text-xs font-semibold text-[#FB7336]"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold text-[#666666] mb-1">Program Title</label>
                          <input
                            type="text"
                            value={card.title || ''}
                            onChange={(e) => updateProgramCard(idx, 'title', e.target.value)}
                            className="w-full px-3 py-1.5 rounded-lg border border-[#EEEEEE] bg-white text-xs font-bold text-[#242424]"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold text-[#666666] mb-1">Card Background Theme</label>
                          <select
                            value={card.theme || 'orange'}
                            onChange={(e) => updateProgramCard(idx, 'theme', e.target.value)}
                            className="w-full px-3 py-1.5 rounded-lg border border-[#EEEEEE] bg-white text-xs"
                          >
                            {PROGRAM_THEMES.map((t) => (
                              <option key={t.value} value={t.value}>
                                {t.label}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="md:col-span-3">
                          <label className="block text-[11px] font-semibold text-[#666666] mb-1">Italic Subtitle</label>
                          <input
                            type="text"
                            value={card.subtitle || ''}
                            onChange={(e) => updateProgramCard(idx, 'subtitle', e.target.value)}
                            placeholder="Evening learning hubs and free study materials."
                            className="w-full px-3 py-1.5 rounded-lg border border-[#EEEEEE] bg-white text-xs italic text-[#444444]"
                          />
                        </div>

                        <div className="md:col-span-2">
                          <label className="block text-[11px] font-semibold text-[#666666] mb-1">Photo URL</label>
                          <div className="flex items-center gap-2">
                            {(card.imageUrl || card.image) && (
                              <img
                                src={card.imageUrl || card.image}
                                alt={card.title}
                                className="w-10 h-8 rounded object-cover border border-[#EEEEEE] shrink-0"
                              />
                            )}
                            <input
                              type="text"
                              value={card.imageUrl || card.image || ''}
                              onChange={(e) => updateProgramCard(idx, 'imageUrl', e.target.value)}
                              className="w-full px-3 py-1.5 rounded-lg border border-[#EEEEEE] bg-white text-xs font-mono"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="block text-[11px] font-semibold text-[#666666] mb-1">Button Label</label>
                            <input
                              type="text"
                              value={card.linkLabel || 'Learn More'}
                              onChange={(e) => updateProgramCard(idx, 'linkLabel', e.target.value)}
                              className="w-full px-2.5 py-1.5 rounded-lg border border-[#EEEEEE] bg-white text-xs font-semibold"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] font-semibold text-[#666666] mb-1">Link Route</label>
                            <input
                              type="text"
                              value={card.link || '/initiatives'}
                              onChange={(e) => updateProgramCard(idx, 'link', e.target.value)}
                              className="w-full px-2.5 py-1.5 rounded-lg border border-[#EEEEEE] bg-white text-xs font-mono"
                            />
                          </div>
                        </div>
                      </div>

                      {/* Bullet Points */}
                      <div className="space-y-2 pt-2 border-t border-[#EEEEEE]">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-bold text-[#555555] uppercase tracking-wider">Bullet Points</span>
                          <button
                            type="button"
                            onClick={() => addProgramBullet(idx)}
                            className="inline-flex items-center gap-1 text-[11px] font-bold text-[#FB7336] hover:underline cursor-pointer"
                          >
                            <Plus className="w-3 h-3" /> Add Bullet
                          </button>
                        </div>
                        {(card.bullets || []).map((b, bIdx) => (
                          <div key={bIdx} className="flex items-center gap-2">
                            <input
                              type="text"
                              value={b}
                              onChange={(e) => updateProgramBullet(idx, bIdx, e.target.value)}
                              className="w-full px-3 py-1.5 rounded-lg border border-[#EEEEEE] bg-white text-xs text-[#333333]"
                            />
                            <button
                              type="button"
                              onClick={() => removeProgramBullet(idx, bIdx)}
                              className="p-1.5 text-gray-400 hover:text-red-500 rounded-lg cursor-pointer"
                              title="Remove Bullet"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================
          TAB 4: CORE VALUES & FIELD METRICS
          =================================================================== */}
      {activeTab === 'values' && (
        <div className="bg-white rounded-2xl border border-[#EEEEEE] shadow-sm overflow-hidden">
          <div className="px-6 py-4 bg-[#FFF9F5] border-b border-[#EEEEEE] flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <GradientIconBox icon={HeartHandshake} className="w-9 h-9 rounded-lg" iconClassName="w-4 h-4" />
              <div>
                <h2 className="text-base font-bold text-[#242424]">4. Core Values & Field Metrics</h2>
                <p className="text-xs text-[#666666]">Left feature photo + overlay pill, 2x2 metrics grid, and 2x2 mini pillar pills.</p>
              </div>
            </div>
            {renderSaveButton('values', 'Core Values & Field Metrics')}
          </div>

          <div className="p-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#555555] mb-1.5">Pill Tag</label>
                <input
                  type="text"
                  value={coreValues.pillTag || ''}
                  onChange={(e) => updateSectionField('coreValues', 'pillTag', e.target.value)}
                  placeholder="OUR CORE VALUES"
                  className="w-full px-3.5 py-2 rounded-xl border border-[#EEEEEE] text-xs font-semibold text-[#FB7336]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#555555] mb-1.5">Accent Highlight</label>
                <input
                  type="text"
                  value={coreValues.accentHighlight || ''}
                  onChange={(e) => updateSectionField('coreValues', 'accentHighlight', e.target.value)}
                  placeholder="Driven by Impact."
                  className="w-full px-3.5 py-2 rounded-xl border border-[#EEEEEE] text-xs font-bold text-[#FB7336]"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-[#555555] mb-1.5">Section Heading</label>
                <input
                  type="text"
                  value={coreValues.heading || ''}
                  onChange={(e) => updateSectionField('coreValues', 'heading', e.target.value)}
                  placeholder="Guided by Compassion,"
                  className="w-full px-3.5 py-2 rounded-xl border border-[#EEEEEE] text-sm font-bold text-[#242424]"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-[#555555] mb-1.5">Subheading</label>
                <textarea
                  rows={2}
                  value={coreValues.subheading || ''}
                  onChange={(e) => updateSectionField('coreValues', 'subheading', e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-[#EEEEEE] text-xs text-[#555555] resize-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#555555] mb-1.5">Left Feature Photo URL</label>
                <div className="flex items-center gap-2">
                  {coreValues.featureImageUrl && (
                    <img
                      src={coreValues.featureImageUrl}
                      alt="Core Values Preview"
                      className="w-12 h-9 rounded-lg object-cover border border-[#EEEEEE] shrink-0"
                    />
                  )}
                  <input
                    type="text"
                    value={coreValues.featureImageUrl || ''}
                    onChange={(e) => updateSectionField('coreValues', 'featureImageUrl', e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-[#EEEEEE] text-xs font-mono"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#555555] mb-1.5">Bottom Image Pill Caption</label>
                <input
                  type="text"
                  value={coreValues.imageBadge || ''}
                  onChange={(e) => updateSectionField('coreValues', 'imageBadge', e.target.value)}
                  placeholder="Real-time verified field metrics across active beneficiary centers"
                  className="w-full px-3.5 py-2 rounded-xl border border-[#EEEEEE] text-xs"
                />
              </div>
            </div>

            {/* 2x2 Metrics Grid CRUD */}
            <div className="pt-5 border-t border-[#EEEEEE] space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-[#242424]">2x2 Field Metrics Grid ({coreMetrics.length})</h3>
                <button
                  type="button"
                  onClick={addCoreMetric}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#FFF9F5] border border-[#FB7336]/30 text-[#FB7336] text-xs font-bold hover:bg-[#FFEAD0] cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Metric
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {coreMetrics.map((m, idx) => (
                  <div key={m.id || idx} className="p-4 rounded-xl bg-[#FAFAFA] border border-[#EEEEEE] space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-[#FB7336]">Metric #{idx + 1}</span>
                      <button
                        type="button"
                        onClick={() => removeCoreMetric(idx)}
                        className="p-1 text-gray-400 hover:text-red-600 rounded cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        value={m.metric || ''}
                        onChange={(e) => updateCoreMetric(idx, 'metric', e.target.value)}
                        placeholder="15,000+"
                        className="px-3 py-1.5 rounded-lg border border-[#EEEEEE] bg-white text-xs font-bold text-[#242424]"
                      />
                      <input
                        type="text"
                        value={m.title || ''}
                        onChange={(e) => updateCoreMetric(idx, 'title', e.target.value)}
                        placeholder="Children Supported"
                        className="px-3 py-1.5 rounded-lg border border-[#EEEEEE] bg-white text-xs font-semibold"
                      />
                    </div>
                    <input
                      type="text"
                      value={m.subtitle || ''}
                      onChange={(e) => updateCoreMetric(idx, 'subtitle', e.target.value)}
                      placeholder="Subtitle..."
                      className="w-full px-3 py-1.5 rounded-lg border border-[#EEEEEE] bg-white text-xs text-[#555555]"
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* 2x2 Mini Pillar Pills CRUD */}
            <div className="pt-5 border-t border-[#EEEEEE] space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-[#242424]">2x2 Mini Pillar Pills ({pillarCards.length})</h3>
                <button
                  type="button"
                  onClick={addPillarCard}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#FFF9F5] border border-[#FB7336]/30 text-[#FB7336] text-xs font-bold hover:bg-[#FFEAD0] cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Pillar Pill
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {pillarCards.map((pill, idx) => {
                  const IconC = getIconComp(pill.iconName);
                  return (
                    <div key={pill.id || idx} className="p-4 rounded-xl bg-[#FAFAFA] border border-[#EEEEEE] flex items-center gap-3">
                      <div className="w-9 h-9 rounded-lg bg-[#FFEAD0] text-[#FB7336] flex items-center justify-center shrink-0">
                        <IconC className="w-4 h-4" />
                      </div>
                      <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <select
                          value={pill.iconName || 'GraduationCap'}
                          onChange={(e) => updatePillarCard(idx, 'iconName', e.target.value)}
                          className="px-2.5 py-1.5 rounded-lg border border-[#EEEEEE] bg-white text-xs"
                        >
                          {ICON_OPTIONS.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                        <input
                          type="text"
                          value={pill.title || ''}
                          onChange={(e) => updatePillarCard(idx, 'title', e.target.value)}
                          placeholder="Free Education for Children"
                          className="px-2.5 py-1.5 rounded-lg border border-[#EEEEEE] bg-white text-xs font-semibold"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => removePillarCard(idx)}
                        className="p-1.5 text-gray-400 hover:text-red-600 rounded-lg cursor-pointer shrink-0"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================
          TAB 5: STORIES & COMMUNITY CAROUSEL
          =================================================================== */}
      {activeTab === 'stories' && (
        <div className="bg-white rounded-2xl border border-[#EEEEEE] shadow-sm overflow-hidden">
          <div className="px-6 py-4 bg-[#FFF9F5] border-b border-[#EEEEEE] flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <GradientIconBox icon={Users} className="w-9 h-9 rounded-lg" iconClassName="w-4 h-4" />
              <div>
                <h2 className="text-base font-bold text-[#242424]">5. Stories & Community Carousel</h2>
                <p className="text-xs text-[#666666]">Carousel header, editable category filter pills, and community highlight story cards.</p>
              </div>
            </div>
            {renderSaveButton('stories', 'Stories & Community Carousel')}
          </div>

          <div className="p-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#555555] mb-1.5">Pill Tag</label>
                <input
                  type="text"
                  value={stories.pillTag || ''}
                  onChange={(e) => updateSectionField('storiesSection', 'pillTag', e.target.value)}
                  placeholder="STORIES & COMMUNITY"
                  className="w-full px-3.5 py-2 rounded-xl border border-[#EEEEEE] text-xs font-semibold text-[#FB7336]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#555555] mb-1.5">Section Heading</label>
                <input
                  type="text"
                  value={stories.heading || ''}
                  onChange={(e) => updateSectionField('storiesSection', 'heading', e.target.value)}
                  placeholder="Moments of Impact & Community"
                  className="w-full px-3.5 py-2 rounded-xl border border-[#EEEEEE] text-sm font-bold text-[#242424]"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-[#555555] mb-1.5">Subheading</label>
                <input
                  type="text"
                  value={stories.subheading || ''}
                  onChange={(e) => updateSectionField('storiesSection', 'subheading', e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-[#EEEEEE] text-xs text-[#555555]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#555555] mb-1.5">CTA Button Label</label>
                <input
                  type="text"
                  value={stories.ctaLabel || ''}
                  onChange={(e) => updateSectionField('storiesSection', 'ctaLabel', e.target.value)}
                  placeholder="Explore All Stories & Gallery"
                  className="w-full px-3.5 py-2 rounded-xl border border-[#EEEEEE] text-xs font-semibold"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#555555] mb-1.5">CTA Button Route</label>
                <input
                  type="text"
                  value={stories.ctaLink || '/gallery'}
                  onChange={(e) => updateSectionField('storiesSection', 'ctaLink', e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-[#EEEEEE] text-xs font-mono"
                />
              </div>
            </div>

            {/* Category Filter Pills */}
            <div className="pt-4 border-t border-[#EEEEEE] space-y-3">
              <label className="block text-xs font-bold text-[#242424]">Editable Category Filter Pills</label>
              <div className="flex flex-wrap items-center gap-2">
                {storyCategories.map((cat) => (
                  <span
                    key={cat}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFF9F5] border border-[#FB7336]/30 text-xs font-semibold text-[#242424]"
                  >
                    {cat}
                    {cat !== 'All' && (
                      <button
                        type="button"
                        onClick={() => removeStoryCategory(cat)}
                        className="text-gray-400 hover:text-red-500 cursor-pointer"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    )}
                  </span>
                ))}
                <div className="flex items-center gap-1.5">
                  <input
                    type="text"
                    value={newCategoryText}
                    onChange={(e) => setNewCategoryText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addStoryCategory();
                      }
                    }}
                    placeholder="Add category..."
                    className="px-3 py-1 rounded-full border border-[#EEEEEE] text-xs focus:border-[#FB7336] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={addStoryCategory}
                    className="px-3 py-1 rounded-full bg-[#242424] text-white text-xs font-bold cursor-pointer"
                  >
                    + Add
                  </button>
                </div>
              </div>
            </div>

            {/* Story Cards CRUD */}
            <div className="pt-4 border-t border-[#EEEEEE] space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-[#242424]">Story Cards ({storyCards.length})</h3>
                <button
                  type="button"
                  onClick={addStoryCard}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#FFF9F5] border border-[#FB7336]/30 text-[#FB7336] text-xs font-bold hover:bg-[#FFEAD0] cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Story Card
                </button>
              </div>

              {storyCards.length === 0 ? (
                <div className="p-6 rounded-xl bg-[#FAFAFA] border border-dashed border-[#DDDDDD] text-center text-xs text-[#777777]">
                  No story cards configured. Click &ldquo;+ Add Story Card&rdquo; to create one.
                </div>
              ) : (
                <div className="space-y-3">
                  {storyCards.map((card, idx) => (
                    <div key={card.id || idx} className="p-4 rounded-xl bg-[#FAFAFA] border border-[#EEEEEE] space-y-3">
                      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
                        <div className="sm:col-span-3">
                          <label className="text-[11px] font-semibold text-[#666666]">Badge</label>
                          <input
                            type="text"
                            value={card.tag || ''}
                            onChange={(e) => updateStoryCard(idx, 'tag', e.target.value)}
                            placeholder="ELDERLY WELFARE"
                            className="w-full px-3 py-1.5 rounded-lg border border-[#EEEEEE] bg-white text-xs font-semibold text-[#FB7336]"
                          />
                        </div>
                        <div className="sm:col-span-3">
                          <label className="text-[11px] font-semibold text-[#666666]">Category</label>
                          <select
                            value={card.category || 'Education'}
                            onChange={(e) => updateStoryCard(idx, 'category', e.target.value)}
                            className="w-full px-3 py-1.5 rounded-lg border border-[#EEEEEE] bg-white text-xs"
                          >
                            {storyCategories.filter((c) => c !== 'All').map((c) => (
                              <option key={c} value={c}>
                                {c}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div className="sm:col-span-5">
                          <label className="text-[11px] font-semibold text-[#666666]">Title</label>
                          <input
                            type="text"
                            value={card.title || ''}
                            onChange={(e) => updateStoryCard(idx, 'title', e.target.value)}
                            className="w-full px-3 py-1.5 rounded-lg border border-[#EEEEEE] bg-white text-xs font-bold text-[#242424]"
                          />
                        </div>
                        <div className="sm:col-span-1 flex justify-end">
                          <button
                            type="button"
                            onClick={() => removeStoryCard(idx)}
                            className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg cursor-pointer"
                            title="Delete Story Card"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      <div>
                        <label className="text-[11px] font-semibold text-[#666666]">Photo URL</label>
                        <div className="flex items-center gap-2 mt-1">
                          {(card.imageUrl || card.image) && (
                            <img
                              src={card.imageUrl || card.image}
                              alt={card.title}
                              className="w-10 h-8 rounded object-cover border border-[#EEEEEE] shrink-0"
                            />
                          )}
                          <input
                            type="text"
                            value={card.imageUrl || card.image || ''}
                            onChange={(e) => updateStoryCard(idx, 'imageUrl', e.target.value)}
                            className="w-full px-3 py-1.5 rounded-lg border border-[#EEEEEE] bg-white text-xs font-mono"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="text-[11px] font-semibold text-[#666666]">Short Description</label>
                        <textarea
                          rows={2}
                          value={card.description || ''}
                          onChange={(e) => updateStoryCard(idx, 'description', e.target.value)}
                          className="w-full px-3 py-1.5 rounded-lg border border-[#EEEEEE] bg-white text-xs text-[#444444] resize-none mt-1"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================
          TAB 6: TESTIMONIALS & QUOTES
          =================================================================== */}
      {activeTab === 'testimonials' && (
        <div className="bg-white rounded-2xl border border-[#EEEEEE] shadow-sm overflow-hidden">
          <div className="px-6 py-4 bg-[#FFF9F5] border-b border-[#EEEEEE] flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <GradientIconBox icon={Quote} className="w-9 h-9 rounded-lg" iconClassName="w-4 h-4" />
              <div>
                <h2 className="text-base font-bold text-[#242424]">6. Testimonials & Quotes</h2>
                <p className="text-xs text-[#666666]">Manage community voices displayed in the quote highlight block.</p>
              </div>
            </div>
            {renderSaveButton('testimonials', 'Testimonials & Quotes')}
          </div>

          <div className="p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#242424]">Community Quotes ({testimonialItems.length})</h3>
              <button
                type="button"
                onClick={addTestimonialItem}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#FFF9F5] border border-[#FB7336]/30 text-[#FB7336] text-xs font-bold hover:bg-[#FFEAD0] cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Add Testimonial
              </button>
            </div>

            {testimonialItems.length === 0 ? (
              <div className="p-6 rounded-xl bg-[#FAFAFA] border border-dashed border-[#DDDDDD] text-center text-xs text-[#777777]">
                No testimonials configured. Click &ldquo;+ Add Testimonial&rdquo; to add one.
              </div>
            ) : (
              <div className="space-y-4">
                {testimonialItems.map((item, idx) => (
                  <div key={item.id || idx} className="p-4 rounded-xl bg-[#FAFAFA] border border-[#EEEEEE] space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-[#FB7336]">Quote #{idx + 1}</span>
                      <button
                        type="button"
                        onClick={() => removeTestimonialItem(idx)}
                        className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-[#666666] mb-1">Quote Text</label>
                      <textarea
                        rows={3}
                        value={item.quote || ''}
                        onChange={(e) => updateTestimonialItem(idx, 'quote', e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border border-[#EEEEEE] bg-white text-xs text-[#242424]"
                      />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-semibold text-[#666666] mb-1">Author Name</label>
                        <input
                          type="text"
                          value={item.authorName || ''}
                          onChange={(e) => updateTestimonialItem(idx, 'authorName', e.target.value)}
                          placeholder="Pooja Devi"
                          className="w-full px-3 py-1.5 rounded-lg border border-[#EEEEEE] bg-white text-xs font-bold"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-[#666666] mb-1">Author Role</label>
                        <input
                          type="text"
                          value={item.authorRole || ''}
                          onChange={(e) => updateTestimonialItem(idx, 'authorRole', e.target.value)}
                          placeholder="Vocational Training Beneficiary"
                          className="w-full px-3 py-1.5 rounded-lg border border-[#EEEEEE] bg-white text-xs text-[#666666]"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ===================================================================
          TAB 7: BENTO DONATE GRID & BOTTOM CTA
          =================================================================== */}
      {activeTab === 'bento' && (
        <div className="bg-white rounded-2xl border border-[#EEEEEE] shadow-sm overflow-hidden">
          <div className="px-6 py-4 bg-[#FFF9F5] border-b border-[#EEEEEE] flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <GradientIconBox icon={CheckCircle2} className="w-9 h-9 rounded-lg" iconClassName="w-4 h-4" />
              <div>
                <h2 className="text-base font-bold text-[#242424]">7. Bento Donate Grid & Bottom CTA</h2>
                <p className="text-xs text-[#666666]">Left tall photo card, right top 2 square photos, orange donate card, and bottom movement banner.</p>
              </div>
            </div>
            {renderSaveButton('bento', 'Bento Donate Grid & Bottom CTA')}
          </div>

          <div className="p-6 space-y-6">
            {/* Left Tall Photo Card */}
            <div className="p-4 rounded-xl bg-[#FAFAFA] border border-[#EEEEEE] space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#FB7336]">Left Tall Photo Card</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="md:col-span-2">
                  <label className="block text-[11px] font-semibold text-[#666666] mb-1">Left Tall Photo URL</label>
                  <div className="flex items-center gap-2">
                    {bento.leftPhotoUrl && (
                      <img src={bento.leftPhotoUrl} alt="Left Bento" className="w-10 h-12 rounded object-cover border border-[#EEEEEE]" />
                    )}
                    <input
                      type="text"
                      value={bento.leftPhotoUrl || ''}
                      onChange={(e) => updateSectionField('bentoDonateSection', 'leftPhotoUrl', e.target.value)}
                      className="w-full px-3 py-1.5 rounded-lg border border-[#EEEEEE] bg-white text-xs font-mono"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-[#666666] mb-1">Headline</label>
                  <input
                    type="text"
                    value={bento.leftHeadline || ''}
                    onChange={(e) => updateSectionField('bentoDonateSection', 'leftHeadline', e.target.value)}
                    placeholder="Be the Reason"
                    className="w-full px-3 py-1.5 rounded-lg border border-[#EEEEEE] bg-white text-xs font-bold"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-[#666666] mb-1">Accent Text</label>
                  <input
                    type="text"
                    value={bento.leftAccentText || ''}
                    onChange={(e) => updateSectionField('bentoDonateSection', 'leftAccentText', e.target.value)}
                    placeholder="Someone Smiles."
                    className="w-full px-3 py-1.5 rounded-lg border border-[#EEEEEE] bg-white text-xs font-bold text-[#FB7336]"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-[11px] font-semibold text-[#666666] mb-1">Subtext</label>
                  <input
                    type="text"
                    value={bento.leftSubtext || ''}
                    onChange={(e) => updateSectionField('bentoDonateSection', 'leftSubtext', e.target.value)}
                    className="w-full px-3 py-1.5 rounded-lg border border-[#EEEEEE] bg-white text-xs"
                  />
                </div>
              </div>
            </div>

            {/* Right Top 2 Square Photos */}
            <div className="p-4 rounded-xl bg-[#FAFAFA] border border-[#EEEEEE] space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#FB7336]">Right Top 2 Square Photos</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-[#666666] mb-1">Photo 1 URL</label>
                  <div className="flex items-center gap-2">
                    {bento.rightPhoto1Url && (
                      <img src={bento.rightPhoto1Url} alt="Square 1" className="w-10 h-10 rounded object-cover border border-[#EEEEEE]" />
                    )}
                    <input
                      type="text"
                      value={bento.rightPhoto1Url || ''}
                      onChange={(e) => updateSectionField('bentoDonateSection', 'rightPhoto1Url', e.target.value)}
                      className="w-full px-3 py-1.5 rounded-lg border border-[#EEEEEE] bg-white text-xs font-mono"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-[#666666] mb-1">Photo 2 URL</label>
                  <div className="flex items-center gap-2">
                    {bento.rightPhoto2Url && (
                      <img src={bento.rightPhoto2Url} alt="Square 2" className="w-10 h-10 rounded object-cover border border-[#EEEEEE]" />
                    )}
                    <input
                      type="text"
                      value={bento.rightPhoto2Url || ''}
                      onChange={(e) => updateSectionField('bentoDonateSection', 'rightPhoto2Url', e.target.value)}
                      className="w-full px-3 py-1.5 rounded-lg border border-[#EEEEEE] bg-white text-xs font-mono"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Right Bottom Orange Donate Card */}
            <div className="p-4 rounded-xl bg-[#FFF9F5] border border-[#FB7336]/25 space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#FB7336]">Right Bottom Orange Donate Card</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-[#666666] mb-1">Metric Number</label>
                  <input
                    type="text"
                    value={bento.donateMetric || ''}
                    onChange={(e) => updateSectionField('bentoDonateSection', 'donateMetric', e.target.value)}
                    placeholder="15,000+"
                    className="w-full px-3 py-1.5 rounded-lg border border-[#EEEEEE] bg-white text-xs font-bold"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-[#666666] mb-1">Metric Label</label>
                  <input
                    type="text"
                    value={bento.donateMetricLabel || ''}
                    onChange={(e) => updateSectionField('bentoDonateSection', 'donateMetricLabel', e.target.value)}
                    placeholder="Children Supported"
                    className="w-full px-3 py-1.5 rounded-lg border border-[#EEEEEE] bg-white text-xs font-semibold"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-[#666666] mb-1">Card Headline</label>
                  <input
                    type="text"
                    value={bento.donateHeadline || ''}
                    onChange={(e) => updateSectionField('bentoDonateSection', 'donateHeadline', e.target.value)}
                    placeholder="Every Contribution Can Change a Life Today."
                    className="w-full px-3 py-1.5 rounded-lg border border-[#EEEEEE] bg-white text-xs font-bold"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-[#666666] mb-1">Button Label</label>
                  <input
                    type="text"
                    value={bento.donateButtonLabel || ''}
                    onChange={(e) => updateSectionField('bentoDonateSection', 'donateButtonLabel', e.target.value)}
                    placeholder="Start Donate"
                    className="w-full px-3 py-1.5 rounded-lg border border-[#EEEEEE] bg-white text-xs font-semibold"
                  />
                </div>
              </div>
            </div>

            {/* Bottom Dark Movement CTA Banner */}
            <div className="p-4 rounded-xl bg-[#FAFAFA] border border-[#EEEEEE] space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#242424]">Bottom Movement CTA Banner</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-[#666666] mb-1">Banner Headline</label>
                  <input
                    type="text"
                    value={trustStrip.headline || ''}
                    onChange={(e) => updateSectionField('trustStrip', 'headline', e.target.value)}
                    className="w-full px-3 py-1.5 rounded-lg border border-[#EEEEEE] bg-white text-xs font-bold"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-[#666666] mb-1">CTA Button Label</label>
                  <input
                    type="text"
                    value={trustStrip.buttonText || ''}
                    onChange={(e) => updateSectionField('trustStrip', 'buttonText', e.target.value)}
                    placeholder="Donate Now"
                    className="w-full px-3 py-1.5 rounded-lg border border-[#EEEEEE] bg-white text-xs font-semibold"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-[11px] font-semibold text-[#666666] mb-1">Banner Subheadline</label>
                  <textarea
                    rows={2}
                    value={trustStrip.subheadline || ''}
                    onChange={(e) => updateSectionField('trustStrip', 'subheadline', e.target.value)}
                    className="w-full px-3 py-1.5 rounded-lg border border-[#EEEEEE] bg-white text-xs resize-none"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
