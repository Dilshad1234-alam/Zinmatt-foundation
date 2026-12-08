import React, { useState } from 'react';
import api from '../../lib/api';
import {
  ChevronRight,
  Clock,
  History,
  Layout,
  Heart,
  Users,
  Check,
  Sparkles,
  RefreshCw,
  CheckCircle2,
  BookOpen,
  Eye,
  HeartHandshake,
  Award,
  Plus,
  Trash2,
} from 'lucide-react';
import GradientIconBox from '../../components/ui/GradientIconBox';
import { useDeleteConfirm } from '../../components/ui/DeleteConfirmModal';

export default function AdminHomeTab({
  setActiveNav,
  autoSavedTime,
  showToast,
  homeData = {},
  setHomeData,
  sectionVisibility = [],
  toggleSection,
  resetSectionsDefault,
  lastPublishedTime,
  discardUnsavedChanges,
  handleSaveAndPublishHome,
}) {
  const { confirmDelete } = useDeleteConfirm();
  // Quick navigation pill filter (defaults to Section 1: Hero)
  const [activeSectionFilter, setActiveSectionFilter] = useState('hero');

  // Per-section saving state
  const [savingSection, setSavingSection] = useState(null);
  const [savedSection, setSavedSection] = useState(null);

  // Safe fallback getters
  const hero = homeData.hero || {};
  const about = homeData.aboutPreview || {};
  const initiatives = homeData.initiativesShowcase || {};
  const initCards = initiatives.cards || initiatives.items || [];
  const photoStrip = Array.isArray(initiatives.photoStrip) ? initiatives.photoStrip : [];
  const coreValues = homeData.coreValues || {};
  const valueCards = coreValues.cards || coreValues.items || [];
  const getInvolved = homeData.getInvolvedSection || {};
  const helpCards = getInvolved.cards || getInvolved.items || [];
  const trustStrip = homeData.trustStrip || {};
  const stories = homeData.storiesSection || {};
  const storyCards = stories.cards || stories.stories || [];

  // =========================================================================
  // DEDICATED PER-SECTION SAVE HANDLER (Direct Live Persistence to MongoDB)
  // =========================================================================
  const handleSaveSection = async (sectionKey, sectionLabel) => {
    try {
      setSavingSection(sectionKey);
      const payload = {
        ...homeData,
        sectionOrder: sectionVisibility,
      };

      // Ensure dual alias sync so Home.jsx reads updated cards immediately
      if (payload.initiativesShowcase?.cards) {
        payload.initiativesShowcase.items = payload.initiativesShowcase.cards;
      }
      if (payload.initiativesShowcase && Array.isArray(payload.initiativesShowcase.photoStrip)) {
        const cleanStrip = payload.initiativesShowcase.photoStrip
          .map((u) => (typeof u === 'string' ? u.trim() : ''))
          .filter(Boolean);
        payload.initiativesShowcase = {
          ...payload.initiativesShowcase,
          photoStrip: cleanStrip,
        };
        setHomeData((prev) => ({
          ...prev,
          initiativesShowcase: {
            ...(prev.initiativesShowcase || {}),
            photoStrip: cleanStrip,
          },
        }));
      }
      if (payload.coreValues?.cards) {
        payload.coreValues.items = payload.coreValues.cards;
      }
      if (payload.getInvolvedSection?.cards) {
        payload.getInvolvedSection.items = payload.getInvolvedSection.cards;
      }
      if (payload.storiesSection?.cards) {
        payload.storiesSection.stories = payload.storiesSection.cards;
      }

      await api.put('/api/admin/home-config', payload);

      setSavedSection(sectionKey);
      setTimeout(() => {
        setSavedSection((prev) => (prev === sectionKey ? null : prev));
      }, 3500);

      if (showToast) {
        showToast(`${sectionLabel} saved to MongoDB & live on public website!`);
      }
    } catch (err) {
      console.error(`[Save ${sectionKey} error]`, err);
      if (showToast) {
        showToast(`Failed to save ${sectionLabel} to MongoDB: ${err.message || 'Server error'}`);
      }
    } finally {
      setSavingSection(null);
    }
  };

  // Reusable Save Button Component
  const renderSaveButton = (secKey, secLabel) => {
    const isSaved = savedSection === secKey;
    const isSaving = savingSection === secKey;

    if (isSaved) {
      return (
        <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-50 text-emerald-700 text-xs font-bold border border-emerald-200 shadow-xs animate-fade-in select-none">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>Saved & Live on Website</span>
        </span>
      );
    }

    return (
      <button
        type="button"
        disabled={isSaving}
        onClick={() => handleSaveSection(secKey, secLabel)}
        className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#FB7336] to-[#FCC241] text-[#242424] font-bold text-xs shadow-xs hover:shadow-md hover:brightness-105 active:scale-95 inline-flex items-center gap-1.5 transition-all cursor-pointer disabled:opacity-60"
      >
        {isSaving ? (
          <>
            <RefreshCw className="w-3.5 h-3.5 animate-spin" />
            <span>Saving...</span>
          </>
        ) : (
          <>
            <Check className="w-3.5 h-3.5 stroke-[2.5]" />
            <span>Save Section</span>
          </>
        )}
      </button>
    );
  };

  // =========================================================================
  // UPDATERS & DYNAMIC CARD HANDLERS
  // =========================================================================

  // Hero Updaters
  const updateHero = (field, val) => {
    setHomeData((prev) => ({
      ...prev,
      hero: { ...(prev.hero || {}), [field]: val },
    }));
  };

  const updateHeroBadge = (index, val) => {
    setHomeData((prev) => {
      const badges = [...(prev.hero?.trustBadges || ['80G Compliant', 'Transparent Reporting', 'Community-First'])];
      badges[index] = val;
      return {
        ...prev,
        hero: { ...(prev.hero || {}), trustBadges: badges },
      };
    });
  };

  // About Updaters
  const updateAbout = (field, val) => {
    setHomeData((prev) => ({
      ...prev,
      aboutPreview: { ...(prev.aboutPreview || {}), [field]: val },
    }));
  };

  const updateAboutArchImage = (index, val) => {
    setHomeData((prev) => {
      const archImages = [...(prev.aboutPreview?.archImages || [])];
      archImages[index] = val;
      return {
        ...prev,
        aboutPreview: { ...(prev.aboutPreview || {}), archImages },
      };
    });
  };

  // Section 3: Initiatives Updaters & Dynamic Add/Remove
  const updateInitiatives = (field, val) => {
    setHomeData((prev) => ({
      ...prev,
      initiativesShowcase: { ...(prev.initiativesShowcase || {}), [field]: val },
    }));
  };

  const updateInitiativeCard = (index, field, val) => {
    setHomeData((prev) => {
      const cards = [...(prev.initiativesShowcase?.cards || prev.initiativesShowcase?.items || [])];
      if (cards[index]) {
        cards[index] = { ...cards[index], [field]: val };
      }
      return {
        ...prev,
        initiativesShowcase: {
          ...(prev.initiativesShowcase || {}),
          cards,
          items: cards,
        },
      };
    });
  };

  const updateInitiativeCardBullet = (cardIndex, bulletIndex, val) => {
    setHomeData((prev) => {
      const cards = [...(prev.initiativesShowcase?.cards || prev.initiativesShowcase?.items || [])];
      if (cards[cardIndex]) {
        const bullets = [...(cards[cardIndex].bullets || [])];
        bullets[bulletIndex] = val;
        cards[cardIndex] = { ...cards[cardIndex], bullets };
      }
      return {
        ...prev,
        initiativesShowcase: {
          ...(prev.initiativesShowcase || {}),
          cards,
          items: cards,
        },
      };
    });
  };

  const addInitiativeCard = () => {
    setHomeData((prev) => {
      const prevCards = prev.initiativesShowcase?.cards || prev.initiativesShowcase?.items || [];
      const newCard = {
        id: `init-${Date.now()}`,
        badge: 'Active Program',
        title: 'New Grassroots Initiative',
        imageUrl: '',
        image: '',
        bullets: ['Targeted field intervention', 'Direct community support', 'Measurable monthly impact'],
        linkLabel: 'Learn More',
        link: '/initiatives',
      };
      const updated = [...prevCards, newCard];
      return {
        ...prev,
        initiativesShowcase: {
          ...(prev.initiativesShowcase || {}),
          cards: updated,
          items: updated,
        },
      };
    });
    if (showToast) showToast('New initiative card added');
  };

  const removeInitiativeCard = (index) => {
    const cardTitle = homeData.initiativesShowcase?.cards?.[index]?.title || `Initiative Card ${index + 1}`;
    confirmDelete({
      title: 'Delete Initiative Card',
      itemName: cardTitle,
      confirmText: 'Yes, Delete',
      cancelText: 'No, Cancel',
      onConfirm: () => {
        setHomeData((prev) => {
          const cards = [...(prev.initiativesShowcase?.cards || prev.initiativesShowcase?.items || [])];
          cards.splice(index, 1);
          return {
            ...prev,
            initiativesShowcase: {
              ...(prev.initiativesShowcase || {}),
              cards,
              items: cards,
            },
          };
        });
        if (showToast) showToast('Initiative card removed');
      },
    });
  };

  // Section 3: Field Photo Strip CRUD Helpers
  const addPhotoStripItem = () => {
    setHomeData((prev) => {
      const currentStrip = Array.isArray(prev.initiativesShowcase?.photoStrip)
        ? prev.initiativesShowcase.photoStrip
        : [];
      return {
        ...prev,
        initiativesShowcase: {
          ...(prev.initiativesShowcase || {}),
          photoStrip: [...currentStrip, ''],
        },
      };
    });
    if (showToast) showToast('Photo slot added to strip');
  };

  const updatePhotoStripItem = (index, val) => {
    setHomeData((prev) => {
      const currentStrip = Array.isArray(prev.initiativesShowcase?.photoStrip)
        ? [...prev.initiativesShowcase.photoStrip]
        : [];
      currentStrip[index] = val;
      return {
        ...prev,
        initiativesShowcase: {
          ...(prev.initiativesShowcase || {}),
          photoStrip: currentStrip,
        },
      };
    });
  };

  const removePhotoStripItem = (index) => {
    setHomeData((prev) => {
      const currentStrip = Array.isArray(prev.initiativesShowcase?.photoStrip)
        ? [...prev.initiativesShowcase.photoStrip]
        : [];
      currentStrip.splice(index, 1);
      return {
        ...prev,
        initiativesShowcase: {
          ...(prev.initiativesShowcase || {}),
          photoStrip: currentStrip,
        },
      };
    });
    if (showToast) showToast('Photo removed from strip');
  };

  // Section 4: Core Values Updaters & Dynamic Add/Remove
  const updateCoreValues = (field, val) => {
    setHomeData((prev) => ({
      ...prev,
      coreValues: { ...(prev.coreValues || {}), [field]: val },
    }));
  };

  const updateCoreValueCard = (index, field, val) => {
    setHomeData((prev) => {
      const cards = [...(prev.coreValues?.cards || prev.coreValues?.items || [])];
      if (cards[index]) {
        cards[index] = { ...cards[index], [field]: val };
      }
      return {
        ...prev,
        coreValues: {
          ...(prev.coreValues || {}),
          cards,
          items: cards,
        },
      };
    });
  };

  const addCoreValueCard = () => {
    setHomeData((prev) => {
      const prevCards = prev.coreValues?.cards || prev.coreValues?.items || [];
      const newCard = {
        id: `val-${Date.now()}`,
        title: 'New Core Commitment',
        description: 'Empowering marginalized communities with dedicated grassroots interventions and transparent impact.',
        linkLabel: 'Learn commitment',
        icon: 'Sparkles',
        link: '/initiatives',
      };
      const updated = [...prevCards, newCard];
      return {
        ...prev,
        coreValues: {
          ...(prev.coreValues || {}),
          cards: updated,
          items: updated,
        },
      };
    });
    if (showToast) showToast('New core value card added');
  };

  const removeCoreValueCard = (index) => {
    const cardTitle = homeData.coreValues?.cards?.[index]?.title || `Core Value Card ${index + 1}`;
    confirmDelete({
      title: 'Delete Core Value Card',
      itemName: cardTitle,
      confirmText: 'Yes, Delete',
      cancelText: 'No, Cancel',
      onConfirm: () => {
        setHomeData((prev) => {
          const cards = [...(prev.coreValues?.cards || prev.coreValues?.items || [])];
          cards.splice(index, 1);
          return {
            ...prev,
            coreValues: {
              ...(prev.coreValues || {}),
              cards,
              items: cards,
            },
          };
        });
        if (showToast) showToast('Core value card removed');
      },
    });
  };

  // Section 5: Get Involved Updaters & Dynamic Add/Remove
  const updateGetInvolved = (field, val) => {
    setHomeData((prev) => ({
      ...prev,
      getInvolvedSection: { ...(prev.getInvolvedSection || {}), [field]: val },
    }));
  };

  const updateGetInvolvedCard = (index, field, val) => {
    setHomeData((prev) => {
      const cards = [...(prev.getInvolvedSection?.cards || prev.getInvolvedSection?.items || [])];
      if (cards[index]) {
        cards[index] = { ...cards[index], [field]: val };
      }
      return {
        ...prev,
        getInvolvedSection: {
          ...(prev.getInvolvedSection || {}),
          cards,
          items: cards,
        },
      };
    });
  };

  const addGetInvolvedCard = () => {
    setHomeData((prev) => {
      const prevCards = prev.getInvolvedSection?.cards || prev.getInvolvedSection?.items || [];
      const newCard = {
        id: `help-${Date.now()}`,
        title: 'New Community Pathway',
        description: 'Join hands with our grassroots volunteers to deliver measurable aid directly to vulnerable families.',
        imageUrl: '',
        image: '',
        linkLabel: 'LEARN MORE',
        icon: 'Users',
        link: '/get-involved',
      };
      const updated = [...prevCards, newCard];
      return {
        ...prev,
        getInvolvedSection: {
          ...(prev.getInvolvedSection || {}),
          cards: updated,
          items: updated,
        },
      };
    });
    if (showToast) showToast('New pathway card added');
  };

  const removeGetInvolvedCard = (index) => {
    const cardTitle = homeData.getInvolvedSection?.cards?.[index]?.title || `Pathway Card ${index + 1}`;
    confirmDelete({
      title: 'Delete Pathway Card',
      itemName: cardTitle,
      confirmText: 'Yes, Delete',
      cancelText: 'No, Cancel',
      onConfirm: () => {
        setHomeData((prev) => {
          const cards = [...(prev.getInvolvedSection?.cards || prev.getInvolvedSection?.items || [])];
          cards.splice(index, 1);
          return {
            ...prev,
            getInvolvedSection: {
              ...(prev.getInvolvedSection || {}),
              cards,
              items: cards,
            },
          };
        });
        if (showToast) showToast('Pathway card removed');
      },
    });
  };

  // Section 6: Trust Strip Updaters
  const updateTrustStrip = (field, val) => {
    setHomeData((prev) => ({
      ...prev,
      trustStrip: { ...(prev.trustStrip || {}), [field]: val },
      ...(field === 'headline' ? { ctaHeadline: val } : {}),
      ...(field === 'buttonText' ? { ctaButtonText: val } : {}),
    }));
  };

  const updateTrustStripHighlight = (index, val) => {
    setHomeData((prev) => {
      const highlights = [
        ...(prev.trustStrip?.trustStripHighlights || [
          '80G Tax Exemption Available',
          '100% Direct Grassroots Impact',
          'Transparent Audited Reporting',
        ]),
      ];
      highlights[index] = val;
      return {
        ...prev,
        trustStrip: { ...(prev.trustStrip || {}), trustStripHighlights: highlights },
      };
    });
  };

  // Section 7: Stories Updaters & Dynamic Add/Remove
  const updateStories = (field, val) => {
    setHomeData((prev) => ({
      ...prev,
      storiesSection: { ...(prev.storiesSection || {}), [field]: val },
    }));
  };

  const updateStoryCard = (index, field, val) => {
    setHomeData((prev) => {
      const cards = [...(prev.storiesSection?.cards || prev.storiesSection?.stories || [])];
      if (cards[index]) {
        cards[index] = { ...cards[index], [field]: val };
      }
      return {
        ...prev,
        storiesSection: {
          ...(prev.storiesSection || {}),
          cards,
          stories: cards,
        },
      };
    });
  };

  const addStoryCard = () => {
    setHomeData((prev) => {
      const prevCards = prev.storiesSection?.cards || prev.storiesSection?.stories || [];
      const newCard = {
        id: `story-${Date.now()}`,
        tag: 'Field Highlight',
        category: 'Education',
        title: 'New Grassroots Community Story',
        description: 'Empowering local communities with verified grassroots interventions and sustainable outcomes.',
        imageUrl: '',
        image: '',
        linkLabel: 'View Story',
      };
      const updated = [...prevCards, newCard];
      return {
        ...prev,
        storiesSection: {
          ...(prev.storiesSection || {}),
          cards: updated,
          stories: updated,
        },
      };
    });
    if (showToast) showToast('New community story card added');
  };

  const removeStoryCard = (index) => {
    const cardTitle = homeData.storiesSection?.cards?.[index]?.title || homeData.storiesSection?.cards?.[index]?.quote || `Story Card ${index + 1}`;
    confirmDelete({
      title: 'Delete Community Story',
      itemName: cardTitle,
      confirmText: 'Yes, Delete',
      cancelText: 'No, Cancel',
      onConfirm: () => {
        setHomeData((prev) => {
          const cards = [...(prev.storiesSection?.cards || prev.storiesSection?.stories || [])];
          cards.splice(index, 1);
          return {
            ...prev,
            storiesSection: {
              ...(prev.storiesSection || {}),
              cards,
              stories: cards,
            },
          };
        });
        if (showToast) showToast('Community story card removed');
      },
    });
  };

  const filterTabs = [
    { id: 'hero', label: '1. Hero' },
    { id: 'about', label: '2. About' },
    { id: 'initiatives', label: '3. Initiatives' },
    { id: 'pillars', label: '4. Core Values' },
    { id: 'get_involved', label: '5. Make a Difference' },
    { id: 'trust_strip', label: '6. Orange Trust Strip' },
    { id: 'stories', label: '7. Stories & Community' },
  ];

  return (
    <div className="space-y-6 animate-fade-in w-full">
      {/* Top Sub-bar: Breadcrumb & Status */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#EEEEEE]">
        <div className="flex items-center gap-2 text-xs text-[#666666] flex-wrap font-medium">
          <span
            className="hover:text-[#242424] cursor-pointer"
            onClick={() => setActiveNav('dashboard')}
          >
            Site Management
          </span>
          <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
          <span className="text-[#242424]">Home Page</span>
          <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
          <span className="font-semibold text-[#FB7336]">
            All 7 Home Sections CMS & Builder
          </span>
        </div>

        <div className="flex items-center gap-3 text-xs text-[#666666]">
          <div className="flex items-center gap-1.5 text-gray-500">
            <Clock className="w-3.5 h-3.5 text-emerald-600" />
            <span>{autoSavedTime}</span>
          </div>
          <span className="text-gray-300">•</span>
          <button
            type="button"
            onClick={() => showToast('Revision Log: v2.5 (Saved in MongoDB) by Lead Admin')}
            className="font-medium text-[#242424] hover:text-[#FB7336] flex items-center gap-1 transition-colors cursor-pointer"
          >
            <History className="w-3.5 h-3.5 text-[#666666]" />
            View Revision Log
          </button>
        </div>
      </div>

      {/* Section Quick Jump Filter Strip */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        {filterTabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveSectionFilter(tab.id)}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
              activeSectionFilter === tab.id
                ? 'bg-[#242424] text-white shadow-sm'
                : 'bg-white text-[#666666] border border-[#EEEEEE] hover:bg-[#FFF9F5] hover:text-[#FB7336]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* ===================================================================
          FULL-WIDTH EXPANDED CONTENT BUILDER (Single column, 100% width)
      =================================================================== */}
      <div className="w-full space-y-6">
        {/* ===============================================================
            SECTION 1: HERO BANNER (image_f26e06.jpg)
        =============================================================== */}
        {activeSectionFilter === 'hero' && (
          <div className="bg-white rounded-2xl border border-[#EEEEEE] p-6 sm:p-7 shadow-sm space-y-5">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-3">
                <GradientIconBox icon={Layout} size="sm" />
                <div>
                  <h2 className="font-['Arial',_Helvetica,_sans-serif] font-bold text-lg text-[#242424]">
                    Section 1: Hero Banner
                  </h2>
                  <p className="text-xs text-[#666666]">
                    Primary above-the-fold engagement unit on root URL (image_f26e06.jpg)
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {renderSaveButton('hero', 'Section 1: Hero Banner')}
              </div>
            </div>

            {/* Accent Tag */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#666666]">Small Accent Tag</label>
              <input
                type="text"
                value={hero.accentTag || ''}
                onChange={(e) => updateHero('accentTag', e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs font-semibold tracking-wider text-[#242424] uppercase focus:outline-none focus:border-[#FB7336] focus:ring-1 focus:ring-[#FB7336]/20 transition-all"
              />
            </div>

            {/* Headline & Highlight text */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#666666]">Main Headline</label>
                <input
                  type="text"
                  value={hero.headline || ''}
                  onChange={(e) => updateHero('headline', e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs font-bold text-[#242424] focus:outline-none focus:border-[#FB7336] focus:ring-1 focus:ring-[#FB7336]/20 transition-all"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#666666]">
                  Highlight Text (Gradient Accent)
                </label>
                <input
                  type="text"
                  value={hero.highlightText || ''}
                  onChange={(e) => updateHero('highlightText', e.target.value)}
                  placeholder="e.g. One Life at a Time."
                  className="w-full px-4 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs font-bold text-[#FB7336] focus:outline-none focus:border-[#FB7336] focus:ring-1 focus:ring-[#FB7336]/20 transition-all"
                />
              </div>
            </div>

            {/* Hero Description */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#666666]">Hero Description</label>
              <textarea
                rows={3}
                value={hero.description || hero.subheadline || ''}
                onChange={(e) => {
                  updateHero('description', e.target.value);
                  updateHero('subheadline', e.target.value);
                }}
                className="w-full px-4 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs leading-relaxed text-[#444444] focus:outline-none focus:border-[#FB7336] focus:ring-1 focus:ring-[#FB7336]/20 transition-all resize-none"
              />
            </div>

            {/* Buttons & Image */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#666666]">
                  Primary Button Label
                </label>
                <input
                  type="text"
                  value={hero.primaryBtnLabel || hero.primaryCtaLabel || ''}
                  onChange={(e) => {
                    updateHero('primaryBtnLabel', e.target.value);
                    updateHero('primaryCtaLabel', e.target.value);
                  }}
                  className="w-full px-4 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs font-semibold text-[#242424] focus:outline-none focus:border-[#FB7336] transition-all"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#666666]">
                  Secondary Button Label
                </label>
                <input
                  type="text"
                  value={hero.secondaryBtnLabel || ''}
                  onChange={(e) => updateHero('secondaryBtnLabel', e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs font-semibold text-[#242424] focus:outline-none focus:border-[#FB7336] transition-all"
                />
              </div>
            </div>

            {/* Hero Image URL */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#666666]">Hero Image URL</label>
              <input
                type="text"
                value={hero.heroImage || hero.imageUrl || ''}
                onChange={(e) => {
                  updateHero('heroImage', e.target.value);
                  updateHero('imageUrl', e.target.value);
                }}
                className="w-full px-4 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs font-mono text-[#242424] focus:outline-none focus:border-[#FB7336] transition-all"
              />
            </div>

            {/* Supporters Text & Trust Badges */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-[#EEEEEE]">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#666666]">Supporters Title</label>
                <input
                  type="text"
                  value={hero.supportersTitle || ''}
                  onChange={(e) => updateHero('supportersTitle', e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs font-bold text-[#242424] focus:outline-none focus:border-[#FB7336] transition-all"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#666666]">
                  Supporters Subtitle
                </label>
                <input
                  type="text"
                  value={hero.supportersSubtitle || ''}
                  onChange={(e) => updateHero('supportersSubtitle', e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs text-[#666666] focus:outline-none focus:border-[#FB7336] transition-all"
                />
              </div>
            </div>

            {/* 3 Trust Badges */}
            <div className="space-y-2 pt-2 border-t border-[#EEEEEE]">
              <label className="text-xs font-semibold text-[#666666]">
                3 Hero Trust Badges (Screenshot 1)
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {[0, 1, 2].map((idx) => (
                  <input
                    key={idx}
                    type="text"
                    value={
                      hero.trustBadges?.[idx] ||
                      ['80G Tax Exempt', '100% Verified Field Programs', 'Transparent Allocation'][idx]
                    }
                    onChange={(e) => updateHeroBadge(idx, e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs font-medium text-[#242424] focus:outline-none focus:border-[#FB7336]"
                  />
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ===============================================================
            SECTION 2: ABOUT ZINMATT PREVIEW (image_f26e1c.jpg)
        =============================================================== */}
        {activeSectionFilter === 'about' && (
          <div className="bg-white rounded-2xl border border-[#EEEEEE] p-6 sm:p-7 shadow-sm space-y-5">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-3">
                <GradientIconBox icon={Heart} size="sm" />
                <div>
                  <h2 className="font-['Arial',_Helvetica,_sans-serif] font-bold text-lg text-[#242424]">
                    Section 2: About ZINMATT Preview
                  </h2>
                  <p className="text-xs text-[#666666]">
                    Mission intro, 2 narrative paragraphs, 3 arch images & hotline (image_f26e1c.jpg)
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {renderSaveButton('about', 'Section 2: About ZINMATT Preview')}
              </div>
            </div>

            {/* Accent & Heading */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#666666]">Pill Accent Tag</label>
                <input
                  type="text"
                  value={about.accentTag || 'ABOUT ZINMATT FOUNDATION'}
                  onChange={(e) => updateAbout('accentTag', e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs font-semibold tracking-wider uppercase text-[#FB7336] focus:outline-none focus:border-[#FB7336] transition-all"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#666666]">Section Heading</label>
                <input
                  type="text"
                  value={about.heading || ''}
                  onChange={(e) => updateAbout('heading', e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs font-bold text-[#242424] focus:outline-none focus:border-[#FB7336] transition-all"
                />
              </div>
            </div>

            {/* Paragraph 1 */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#666666]">
                Description Paragraph 1 (Grassroots Mission)
              </label>
              <textarea
                rows={3}
                value={about.paragraph1 || about.descriptionParagraph1 || ''}
                onChange={(e) => {
                  updateAbout('paragraph1', e.target.value);
                  updateAbout('descriptionParagraph1', e.target.value);
                }}
                className="w-full px-4 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs leading-relaxed text-[#444444] focus:outline-none focus:border-[#FB7336] transition-all resize-none"
              />
            </div>

            {/* Paragraph 2 */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#666666]">
                Description Paragraph 2 (Radical Transparency)
              </label>
              <textarea
                rows={2}
                value={about.paragraph2 || about.descriptionParagraph2 || ''}
                onChange={(e) => {
                  updateAbout('paragraph2', e.target.value);
                  updateAbout('descriptionParagraph2', e.target.value);
                }}
                className="w-full px-4 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs leading-relaxed text-[#444444] focus:outline-none focus:border-[#FB7336] transition-all resize-none"
              />
            </div>

            {/* CTA & Inquiries */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#666666]">Button CTA Label</label>
                <input
                  type="text"
                  value={about.ctaLabel || 'Discover Our Story'}
                  onChange={(e) => updateAbout('ctaLabel', e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs font-bold text-[#242424] focus:outline-none focus:border-[#FB7336] transition-all"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#666666]">Phone Callout Label</label>
                <input
                  type="text"
                  value={about.phoneLabel || 'Direct Inquiries'}
                  onChange={(e) => updateAbout('phoneLabel', e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs font-semibold text-[#242424] focus:outline-none focus:border-[#FB7336] transition-all"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#666666]">Official Phone Number</label>
                <input
                  type="text"
                  value={about.phoneNumber || ''}
                  onChange={(e) => updateAbout('phoneNumber', e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs font-bold text-[#FB7336] focus:outline-none focus:border-[#FB7336] transition-all"
                />
              </div>
            </div>

            {/* Badge & Arch Images */}
            <div className="space-y-3 pt-2 border-t border-[#EEEEEE]">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#666666]">
                  Bottom Operations Badge Label
                </label>
                <input
                  type="text"
                  value={about.operationsBadge || ''}
                  onChange={(e) => updateAbout('operationsBadge', e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs font-medium text-[#242424] focus:outline-none focus:border-[#FB7336] transition-all"
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-semibold text-[#666666]">
                  3 Arch Capsule Photo URLs
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {(about.archImages || []).map((img, idx) => (
                    <div key={idx} className="space-y-1">
                      <div className="flex items-center gap-2">
                        <img
                          src={img}
                          alt={`Arch ${idx + 1}`}
                          className="w-9 h-9 rounded-full object-cover border border-[#EEEEEE] shrink-0"
                          onError={(e) => {
                            e.currentTarget.style.display = 'none';
                          }}
                        />
                        <input
                          type="text"
                          value={img}
                          onChange={(e) => updateAboutArchImage(idx, e.target.value)}
                          placeholder={`Arch Image ${idx + 1}`}
                          className="w-full px-3 py-1.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-[11px] font-mono text-[#242424] focus:outline-none focus:border-[#FB7336]"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ===============================================================
            SECTION 3: WHAT WE DO / INITIATIVES SHOWCASE (image_f26e25.jpg)
        =============================================================== */}
        {activeSectionFilter === 'initiatives' && (
          <div className="bg-white rounded-2xl border border-[#EEEEEE] p-6 sm:p-7 shadow-sm space-y-5">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-3">
                <GradientIconBox icon={BookOpen} size="sm" />
                <div>
                  <h2 className="font-['Arial',_Helvetica,_sans-serif] font-bold text-lg text-[#242424]">
                    Section 3: What We Do (Initiatives Showcase)
                  </h2>
                  <p className="text-xs text-[#666666]">
                    Pill tag, header copy, dynamic program cards with 3 bullets & photo strip
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={addInitiativeCard}
                  className="px-3 py-1.5 rounded-xl bg-[#FFF0E8] text-[#FB7336] hover:bg-[#FFE5D6] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                  <span>+ Add Card</span>
                </button>
                {renderSaveButton('initiatives', 'Section 3: What We Do (Initiatives)')}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#666666]">Pill Tag</label>
                <input
                  type="text"
                  value={initiatives.pillTag || ''}
                  onChange={(e) => updateInitiatives('pillTag', e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs font-semibold uppercase text-[#FB7336] focus:outline-none focus:border-[#FB7336] transition-all"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#666666]">Section Heading</label>
                <input
                  type="text"
                  value={initiatives.heading || ''}
                  onChange={(e) => updateInitiatives('heading', e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs font-bold text-[#242424] focus:outline-none focus:border-[#FB7336] transition-all"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#666666]">Subheading</label>
              <input
                type="text"
                value={initiatives.subheading || ''}
                onChange={(e) => updateInitiatives('subheading', e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs text-[#444444] focus:outline-none focus:border-[#FB7336] transition-all"
              />
            </div>

            {/* Dynamic Initiative Cards Editor */}
            <div className="space-y-4 pt-2 border-t border-[#EEEEEE]">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold text-[#242424] uppercase tracking-wider">
                  Initiative Cards & Bullet Points ({initCards.length})
                </h3>
                <button
                  type="button"
                  onClick={addInitiativeCard}
                  className="text-xs font-semibold text-[#FB7336] hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Initiative</span>
                </button>
              </div>

              <div className="space-y-4">
                {initCards.map((card, cIdx) => (
                  <div
                    key={card.id || cIdx}
                    className="p-4 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] space-y-3 relative group"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
                      <div className="sm:col-span-3">
                        <label className="text-[11px] font-semibold text-[#666666]">Badge</label>
                        <input
                          type="text"
                          value={card.badge || ''}
                          onChange={(e) => updateInitiativeCard(cIdx, 'badge', e.target.value)}
                          className="w-full px-3 py-1.5 rounded-lg border border-[#EEEEEE] text-xs font-semibold"
                        />
                      </div>
                      <div className="sm:col-span-4">
                        <label className="text-[11px] font-semibold text-[#666666]">Title</label>
                        <input
                          type="text"
                          value={card.title || ''}
                          onChange={(e) => updateInitiativeCard(cIdx, 'title', e.target.value)}
                          className="w-full px-3 py-1.5 rounded-lg border border-[#EEEEEE] text-xs font-bold text-[#242424]"
                        />
                      </div>
                      <div className="sm:col-span-4">
                        <label className="text-[11px] font-semibold text-[#666666]">Image URL</label>
                        <div className="flex items-center gap-2">
                          <img
                            src={card.imageUrl || card.image}
                            alt={card.title}
                            className="w-7 h-7 rounded object-cover shrink-0 border border-[#EEEEEE]"
                            onError={(e) => {
                              e.currentTarget.style.display = 'none';
                            }}
                          />
                          <input
                            type="text"
                            value={card.imageUrl || card.image || ''}
                            onChange={(e) => {
                              updateInitiativeCard(cIdx, 'imageUrl', e.target.value);
                              updateInitiativeCard(cIdx, 'image', e.target.value);
                            }}
                            className="w-full px-3 py-1.5 rounded-lg border border-[#EEEEEE] text-[11px] font-mono"
                          />
                        </div>
                      </div>
                      <div className="sm:col-span-1 flex justify-end">
                        <button
                          type="button"
                          onClick={() => removeInitiativeCard(cIdx)}
                          className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors cursor-pointer shrink-0"
                          title="Delete Initiative Card"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {/* 3 Bullets */}
                    <div className="space-y-1.5 pt-2 border-t border-[#F0F0F0]">
                      <label className="text-[11px] font-semibold text-[#666666]">
                        Bullet Points (3 items)
                      </label>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        {(card.bullets || ['', '', '']).slice(0, 3).map((b, bIdx) => (
                          <input
                            key={bIdx}
                            type="text"
                            value={b}
                            onChange={(e) =>
                              updateInitiativeCardBullet(cIdx, bIdx, e.target.value)
                            }
                            placeholder={`Bullet ${bIdx + 1}`}
                            className="px-3 py-1.5 rounded-lg border border-[#EEEEEE] bg-white text-xs"
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Field Photo Strip (5 Photos) Editor */}
            <div className="space-y-3 pt-4 border-t border-[#EEEEEE]">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <h3 className="text-xs font-bold text-[#242424] uppercase tracking-wider">
                    FIELD PHOTO STRIP (5 PHOTOS)
                  </h3>
                  <span className="px-2 py-0.5 rounded-full bg-[#FFF0E8] text-[#FB7336] text-[10px] font-bold">
                    {photoStrip.length} {photoStrip.length === 1 ? 'photo' : 'photos'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={addPhotoStripItem}
                  className="text-xs font-semibold text-[#FB7336] hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <span>+ Add Photo</span>
                </button>
              </div>

              {photoStrip.length === 0 ? (
                <div className="p-4 rounded-xl border border-dashed border-[#EEEEEE] bg-[#FFFDFB] text-center text-xs text-[#666666]">
                  No field strip photos added yet. Click &ldquo;+ Add Photo&rdquo; to add highlight images.
                </div>
              ) : (
                <div className="space-y-2.5">
                  {photoStrip.map((photoUrl, pIdx) => (
                    <div
                      key={`strip-row-${pIdx}`}
                      className="p-3 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] flex items-center gap-3"
                    >
                      <div className="w-14 h-10 rounded-lg border border-[#EEEEEE] bg-[#FFF9F5] overflow-hidden shrink-0 flex items-center justify-center">
                        {photoUrl && photoUrl.trim() ? (
                          <img
                            src={photoUrl.trim()}
                            alt={`Field strip preview ${pIdx + 1}`}
                            className="w-14 h-10 rounded-lg object-cover border border-[#EEEEEE]"
                            onError={(e) => {
                              e.currentTarget.style.display = 'none';
                            }}
                          />
                        ) : (
                          <BookOpen className="w-4 h-4 text-[#FB7336]/50" />
                        )}
                      </div>

                      <input
                        type="text"
                        value={photoUrl || ''}
                        onChange={(e) => updatePhotoStripItem(pIdx, e.target.value)}
                        placeholder="https://ik.imagekit.io/..."
                        className="flex-1 min-w-0 px-3 py-2 rounded-lg border border-[#EEEEEE] bg-white text-xs font-mono text-[#242424] focus:outline-none focus:border-[#FB7336]"
                      />

                      <button
                        type="button"
                        onClick={() => removePhotoStripItem(pIdx)}
                        className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors cursor-pointer shrink-0"
                        title="Delete Strip Photo"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ===============================================================
            SECTION 4: 4 CORE VALUES GRID (image_f26e3f.jpg top)
        =============================================================== */}
        {activeSectionFilter === 'pillars' && (
          <div className="bg-white rounded-2xl border border-[#EEEEEE] p-6 sm:p-7 shadow-sm space-y-5">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-3">
                <GradientIconBox icon={Sparkles} size="sm" />
                <div>
                  <h2 className="font-['Arial',_Helvetica,_sans-serif] font-bold text-lg text-[#242424]">
                    Section 4: Core Values / Commitments Grid
                  </h2>
                  <p className="text-xs text-[#666666]">
                    Dynamic commitments grid with icons, descriptions & learn commitment links
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={addCoreValueCard}
                  className="px-3 py-1.5 rounded-xl bg-[#FFF0E8] text-[#FB7336] hover:bg-[#FFE5D6] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                  <span>+ Add Card</span>
                </button>
                {renderSaveButton('pillars', 'Section 4: Core Values')}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#666666]">Section Tag</label>
                <input
                  type="text"
                  value={coreValues.sectionTag || 'OUR CORE VALUES'}
                  onChange={(e) => updateCoreValues('sectionTag', e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs font-semibold uppercase text-[#FB7336] focus:outline-none focus:border-[#FB7336] transition-all"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#666666]">Section Heading</label>
                <input
                  type="text"
                  value={coreValues.heading || 'Guided by Compassion, Driven by Impact.'}
                  onChange={(e) => updateCoreValues('heading', e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs font-bold text-[#242424] focus:outline-none focus:border-[#FB7336] transition-all"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#666666]">Subheading</label>
              <input
                type="text"
                value={coreValues.subheading || ''}
                onChange={(e) => updateCoreValues('subheading', e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs text-[#444444] focus:outline-none focus:border-[#FB7336] transition-all"
              />
            </div>

            <div className="space-y-3 pt-2 border-t border-[#EEEEEE]">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold text-[#242424] uppercase tracking-wider">
                  Core Values Cards ({valueCards.length})
                </h3>
                <button
                  type="button"
                  onClick={addCoreValueCard}
                  className="text-xs font-semibold text-[#FB7336] hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Value</span>
                </button>
              </div>

              {valueCards.map((card, idx) => (
                <div
                  key={card.id || idx}
                  className="p-4 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] space-y-2.5 relative group"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
                    <div className="sm:col-span-5">
                      <label className="text-[11px] font-semibold text-[#666666]">Title</label>
                      <input
                        type="text"
                        value={card.title || ''}
                        onChange={(e) => updateCoreValueCard(idx, 'title', e.target.value)}
                        className="w-full px-3 py-1.5 rounded-lg border border-[#EEEEEE] text-xs font-bold text-[#242424]"
                      />
                    </div>
                    <div className="sm:col-span-3">
                      <label className="text-[11px] font-semibold text-[#666666]">
                        Link Label
                      </label>
                      <input
                        type="text"
                        value={card.linkLabel || 'Learn commitment'}
                        onChange={(e) => updateCoreValueCard(idx, 'linkLabel', e.target.value)}
                        className="w-full px-3 py-1.5 rounded-lg border border-[#EEEEEE] text-xs font-semibold text-[#FB7336]"
                      />
                    </div>
                    <div className="sm:col-span-3">
                      <label className="text-[11px] font-semibold text-[#666666]">Icon</label>
                      <input
                        type="text"
                        value={card.icon || ''}
                        onChange={(e) => updateCoreValueCard(idx, 'icon', e.target.value)}
                        className="w-full px-3 py-1.5 rounded-lg border border-[#EEEEEE] text-xs font-mono"
                      />
                    </div>
                    <div className="sm:col-span-1 flex justify-end">
                      <button
                        type="button"
                        onClick={() => removeCoreValueCard(idx)}
                        className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors cursor-pointer shrink-0"
                        title="Delete Core Value Card"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-[#666666]">Description</label>
                    <textarea
                      rows={2}
                      value={card.description || ''}
                      onChange={(e) => updateCoreValueCard(idx, 'description', e.target.value)}
                      className="w-full px-3 py-1.5 rounded-lg border border-[#EEEEEE] text-xs text-[#444444] resize-none"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ===============================================================
            SECTION 5: BE A PART OF THE CHANGE / GET INVOLVED (image_f26e3f.jpg bottom)
        =============================================================== */}
        {activeSectionFilter === 'get_involved' && (
          <div className="bg-white rounded-2xl border border-[#EEEEEE] p-6 sm:p-7 shadow-sm space-y-5">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-3">
                <GradientIconBox icon={HeartHandshake} size="sm" />
                <div>
                  <h2 className="font-['Arial',_Helvetica,_sans-serif] font-bold text-lg text-[#242424]">
                    Section 5: Make a Difference Today (Pathways)
                  </h2>
                  <p className="text-xs text-[#666666]">
                    Visual overlay pathway cards with icons & direct participation links
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={addGetInvolvedCard}
                  className="px-3 py-1.5 rounded-xl bg-[#FFF0E8] text-[#FB7336] hover:bg-[#FFE5D6] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                  <span>+ Add Card</span>
                </button>
                {renderSaveButton('get_involved', 'Section 5: Make a Difference')}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#666666]">Pill Tag</label>
                <input
                  type="text"
                  value={getInvolved.pillTag || ''}
                  onChange={(e) => updateGetInvolved('pillTag', e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs font-semibold uppercase text-[#FB7336] focus:outline-none focus:border-[#FB7336] transition-all"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#666666]">Section Heading</label>
                <input
                  type="text"
                  value={getInvolved.heading || 'Make a Difference Today'}
                  onChange={(e) => updateGetInvolved('heading', e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs font-bold text-[#242424] focus:outline-none focus:border-[#FB7336] transition-all"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#666666]">Subheading</label>
              <input
                type="text"
                value={getInvolved.subheading || ''}
                onChange={(e) => updateGetInvolved('subheading', e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs text-[#444444] focus:outline-none focus:border-[#FB7336] transition-all"
              />
            </div>

            <div className="space-y-3 pt-2 border-t border-[#EEEEEE]">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold text-[#242424] uppercase tracking-wider">
                  Participation Pathway Cards ({helpCards.length})
                </h3>
                <button
                  type="button"
                  onClick={addGetInvolvedCard}
                  className="text-xs font-semibold text-[#FB7336] hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Pathway</span>
                </button>
              </div>

              {helpCards.map((card, idx) => (
                <div
                  key={card.id || idx}
                  className="p-4 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] space-y-2.5 relative group"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
                    <div className="sm:col-span-4">
                      <label className="text-[11px] font-semibold text-[#666666]">Title</label>
                      <input
                        type="text"
                        value={card.title || ''}
                        onChange={(e) => updateGetInvolvedCard(idx, 'title', e.target.value)}
                        className="w-full px-3 py-1.5 rounded-lg border border-[#EEEEEE] text-xs font-bold text-[#242424]"
                      />
                    </div>
                    <div className="sm:col-span-4">
                      <label className="text-[11px] font-semibold text-[#666666]">Image URL</label>
                      <div className="flex items-center gap-2">
                        <img
                          src={card.imageUrl || card.image}
                          alt={card.title}
                          className="w-7 h-7 rounded object-cover shrink-0 border border-[#EEEEEE]"
                          onError={(e) => {
                            e.currentTarget.style.display = 'none';
                          }}
                        />
                        <input
                          type="text"
                          value={card.imageUrl || card.image || ''}
                          onChange={(e) => {
                            updateGetInvolvedCard(idx, 'imageUrl', e.target.value);
                            updateGetInvolvedCard(idx, 'image', e.target.value);
                          }}
                          className="w-full px-3 py-1.5 rounded-lg border border-[#EEEEEE] text-[11px] font-mono"
                        />
                      </div>
                    </div>
                    <div className="sm:col-span-3">
                      <label className="text-[11px] font-semibold text-[#666666]">Link Label</label>
                      <input
                        type="text"
                        value={card.linkLabel || 'LEARN MORE'}
                        onChange={(e) => updateGetInvolvedCard(idx, 'linkLabel', e.target.value)}
                        className="w-full px-3 py-1.5 rounded-lg border border-[#EEEEEE] text-xs font-semibold text-[#FB7336]"
                      />
                    </div>
                    <div className="sm:col-span-1 flex justify-end">
                      <button
                        type="button"
                        onClick={() => removeGetInvolvedCard(idx)}
                        className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors cursor-pointer shrink-0"
                        title="Delete Pathway Card"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="text-[11px] font-semibold text-[#666666]">Description</label>
                    <textarea
                      rows={2}
                      value={card.description || ''}
                      onChange={(e) => updateGetInvolvedCard(idx, 'description', e.target.value)}
                      className="w-full px-3 py-1.5 rounded-lg border border-[#EEEEEE] text-xs text-[#444444] resize-none"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ===============================================================
            SECTION 6: ORANGE GRADIENT TRUST STRIP (image_f26e5b.jpg top)
        =============================================================== */}
        {activeSectionFilter === 'trust_strip' && (
          <div className="bg-white rounded-2xl border border-[#EEEEEE] p-6 sm:p-7 shadow-sm space-y-5">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-3">
                <GradientIconBox icon={Award} size="sm" />
                <div>
                  <h2 className="font-['Arial',_Helvetica,_sans-serif] font-bold text-lg text-[#242424]">
                    Section 6: Orange Gradient Trust Strip
                  </h2>
                  <p className="text-xs text-[#666666]">
                    Full-width gradient callout with 3 trust highlights between sections 5 & 7
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {renderSaveButton('trust_strip', 'Section 6: Orange Trust Strip')}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#666666]">Main Headline</label>
                <input
                  type="text"
                  value={trustStrip.headline || homeData.ctaHeadline || ''}
                  onChange={(e) => updateTrustStrip('headline', e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs font-bold text-[#242424] focus:outline-none focus:border-[#FB7336] transition-all"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#666666]">CTA Button Text</label>
                <input
                  type="text"
                  value={trustStrip.buttonText || homeData.ctaButtonText || 'Start Donate'}
                  onChange={(e) => updateTrustStrip('buttonText', e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs font-bold text-[#FB7336] focus:outline-none focus:border-[#FB7336] transition-all"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#666666]">
                Subheadline (Donation Impact Statement)
              </label>
              <textarea
                rows={3}
                value={trustStrip.subheadline || ''}
                onChange={(e) => updateTrustStrip('subheadline', e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs leading-relaxed text-[#444444] focus:outline-none focus:border-[#FB7336] transition-all resize-none"
              />
            </div>

            {/* 3 Highlights */}
            <div className="space-y-2 pt-2 border-t border-[#EEEEEE]">
              <label className="text-xs font-semibold text-[#666666]">
                3 Trust Strip Badges
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {(
                  trustStrip.trustStripHighlights || [
                    '80G Tax Exemption Available',
                    '100% Direct Grassroots Impact',
                    'Transparent Audited Reporting',
                  ]
                ).map((hl, hIdx) => (
                  <input
                    key={hIdx}
                    type="text"
                    value={hl}
                    onChange={(e) => updateTrustStripHighlight(hIdx, e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs font-medium text-[#242424] focus:outline-none focus:border-[#FB7336]"
                  />
                ))}
              </div>
            </div>

            {/* Preview Banner */}
            <div className="p-4 rounded-xl bg-gradient-to-r from-[#FB7336] to-[#FCC241] text-white text-center space-y-2">
              <span className="text-[10px] font-bold uppercase tracking-wider bg-white/20 px-2 py-0.5 rounded-full">
                Live Public Banner Preview
              </span>
              <p className="font-['Arial',_Helvetica,_sans-serif] font-bold text-base sm:text-lg">
                {trustStrip.headline || 'Every Contribution Can Change a Life Today.'}
              </p>
              <p className="text-xs text-white/90 max-w-xl mx-auto line-clamp-2">
                {trustStrip.subheadline ||
                  'Your generous donation directly funds free schooling, Braille books, elder care, and civic cleanups.'}
              </p>
              <div className="pt-1">
                <span className="inline-block px-4 py-1 rounded-xl bg-white text-[#242424] font-bold text-xs shadow-md">
                  {trustStrip.buttonText || 'Start Donate'}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* ===============================================================
            SECTION 7: STORIES & COMMUNITY (image_f26e5b.jpg)
        =============================================================== */}
        {activeSectionFilter === 'stories' && (
          <div className="bg-white rounded-2xl border border-[#EEEEEE] p-6 sm:p-7 shadow-sm space-y-5">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-3">
                <GradientIconBox icon={Eye} size="sm" />
                <div>
                  <h2 className="font-['Arial',_Helvetica,_sans-serif] font-bold text-lg text-[#242424]">
                    Section 7: Moments of Impact & Community
                  </h2>
                  <p className="text-xs text-[#666666]">
                    Pill tag, header, category filters, and dynamic community story cards
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={addStoryCard}
                  className="px-3 py-1.5 rounded-xl bg-[#FFF0E8] text-[#FB7336] hover:bg-[#FFE5D6] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                  <span>+ Add Card</span>
                </button>
                {renderSaveButton('stories', 'Section 7: Moments of Impact & Community')}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#666666]">Pill Tag</label>
                <input
                  type="text"
                  value={stories.pillTag || 'STORIES & COMMUNITY'}
                  onChange={(e) => updateStories('pillTag', e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs font-semibold uppercase text-[#FB7336] focus:outline-none focus:border-[#FB7336] transition-all"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#666666]">Section Heading</label>
                <input
                  type="text"
                  value={stories.heading || 'Moments of Impact & Community'}
                  onChange={(e) => updateStories('heading', e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs font-bold text-[#242424] focus:outline-none focus:border-[#FB7336] transition-all"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#666666]">Subheading</label>
              <input
                type="text"
                value={stories.subheading || ''}
                onChange={(e) => updateStories('subheading', e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs text-[#444444] focus:outline-none focus:border-[#FB7336] transition-all"
              />
            </div>

            {/* Category Filter Pills Input */}
            <div className="space-y-1.5 pt-2 border-t border-[#EEEEEE]">
              <label className="text-xs font-semibold text-[#666666]">
                Filter Categories (Comma-separated)
              </label>
              <input
                type="text"
                value={(
                  stories.filterCategories || [
                    'All',
                    'Education',
                    'Inclusive Learning',
                    'Elderly Care',
                    'Cleanliness',
                  ]
                ).join(', ')}
                onChange={(e) => {
                  const arr = e.target.value.split(',').map((s) => s.trim()).filter(Boolean);
                  updateStories('filterCategories', arr);
                }}
                className="w-full px-4 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs text-[#242424] focus:outline-none focus:border-[#FB7336] transition-all"
              />
            </div>

            {/* Dynamic Story Cards Editor */}
            <div className="space-y-3 pt-2 border-t border-[#EEEEEE]">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold text-[#242424] uppercase tracking-wider">
                  Community Story Cards ({storyCards.length})
                </h3>
                <button
                  type="button"
                  onClick={addStoryCard}
                  className="text-xs font-semibold text-[#FB7336] hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Story</span>
                </button>
              </div>

              {storyCards.map((card, idx) => (
                <div
                  key={card.id || idx}
                  className="p-4 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] space-y-2.5 relative group"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
                    <div className="sm:col-span-3">
                      <label className="text-[11px] font-semibold text-[#666666]">Tag</label>
                      <input
                        type="text"
                        value={card.tag || ''}
                        onChange={(e) => updateStoryCard(idx, 'tag', e.target.value)}
                        className="w-full px-3 py-1.5 rounded-lg border border-[#EEEEEE] text-xs font-semibold text-[#FB7336]"
                      />
                    </div>
                    <div className="sm:col-span-3">
                      <label className="text-[11px] font-semibold text-[#666666]">Category</label>
                      <input
                        type="text"
                        value={card.category || ''}
                        onChange={(e) => updateStoryCard(idx, 'category', e.target.value)}
                        className="w-full px-3 py-1.5 rounded-lg border border-[#EEEEEE] text-xs"
                      />
                    </div>
                    <div className="sm:col-span-5">
                      <label className="text-[11px] font-semibold text-[#666666]">Title</label>
                      <input
                        type="text"
                        value={card.title || ''}
                        onChange={(e) => updateStoryCard(idx, 'title', e.target.value)}
                        className="w-full px-3 py-1.5 rounded-lg border border-[#EEEEEE] text-xs font-bold text-[#242424]"
                      />
                    </div>
                    <div className="sm:col-span-1 flex justify-end">
                      <button
                        type="button"
                        onClick={() => removeStoryCard(idx)}
                        className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors cursor-pointer shrink-0"
                        title="Delete Story Card"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
                    <div className="sm:col-span-8">
                      <label className="text-[11px] font-semibold text-[#666666]">Image URL</label>
                      <div className="flex items-center gap-2">
                        <img
                          src={card.imageUrl || card.image}
                          alt={card.title}
                          className="w-7 h-7 rounded object-cover shrink-0 border border-[#EEEEEE]"
                          onError={(e) => {
                            e.currentTarget.style.display = 'none';
                          }}
                        />
                        <input
                          type="text"
                          value={card.imageUrl || card.image || ''}
                          onChange={(e) => {
                            updateStoryCard(idx, 'imageUrl', e.target.value);
                            updateStoryCard(idx, 'image', e.target.value);
                          }}
                          className="w-full px-3 py-1.5 rounded-lg border border-[#EEEEEE] text-[11px] font-mono"
                        />
                      </div>
                    </div>
                    <div className="sm:col-span-4">
                      <label className="text-[11px] font-semibold text-[#666666]">Link Label</label>
                      <input
                        type="text"
                        value={card.linkLabel || 'View Story'}
                        onChange={(e) => updateStoryCard(idx, 'linkLabel', e.target.value)}
                        className="w-full px-3 py-1.5 rounded-lg border border-[#EEEEEE] text-xs font-semibold text-[#FB7336]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-[11px] font-semibold text-[#666666]">Description</label>
                    <textarea
                      rows={2}
                      value={card.description || ''}
                      onChange={(e) => updateStoryCard(idx, 'description', e.target.value)}
                      className="w-full px-3 py-1.5 rounded-lg border border-[#EEEEEE] text-xs text-[#444444] resize-none"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
