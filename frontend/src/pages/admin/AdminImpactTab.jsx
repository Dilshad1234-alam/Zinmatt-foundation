import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import api from '../../lib/api';
import {
  ChevronRight,
  TrendingUp,
  GraduationCap,
  BookOpen,
  Heart,
  HeartHandshake,
  HeartPulse,
  Sparkles,
  Leaf,
  Eye,
  Award,
  Users,
  Plus,
  Trash2,
  Check,
  RefreshCw,
  CheckCircle2,
  Quote,
  SlidersHorizontal,
  Image as ImageIcon,
  Layout,
  ShieldCheck,
  Megaphone,
  RotateCcw,
  X,
} from 'lucide-react';
import GradientIconBox from '../../components/ui/GradientIconBox';
import { useDeleteConfirm } from '../../components/ui/DeleteConfirmModal';

const DEFAULT_IMPACT_BANNER =
  'https://ik.imagekit.io/Dilshad/Zinmatt-Foundation/bnnar3.png';

const ICON_OPTIONS = [
  'TrendingUp',
  'GraduationCap',
  'BookOpen',
  'Eye',
  'Heart',
  'HeartHandshake',
  'HeartPulse',
  'Leaf',
  'Sparkles',
  'Award',
  'Users',
];

const ICON_COMPONENTS = {
  TrendingUp,
  GraduationCap,
  BookOpen,
  Eye,
  Heart,
  HeartHandshake,
  HeartPulse,
  Leaf,
  Sparkles,
  Award,
  Users,
};

export default function AdminImpactTab({
  setActiveNav,
  impactConfig: externalImpactConfig,
  setImpactConfig: externalSetImpactConfig,
  setImpactDisplayMode,
  impactDisplayMode = 'numbers',
  impactMetrics = [],
  setImpactMetrics,
  toggleMetricEnabled,
  handleMetricChange,
  impactQuotes = [],
  setImpactQuotes,
  impactReportingControls = {
    countUpAnimation: true,
    showCommitments: false,
    showCommunityVoices: true,
  },
  toggleReportingControl,
  showToast,
}) {
  const { confirmDelete } = useDeleteConfirm();
  const [activeSectionFilter, setActiveSectionFilter] = useState('hero');
  const [internalConfig, setInternalConfig] = useState({});
  const [syncStatus, setSyncStatus] = useState('Synced with MongoDB');
  const [savingSection, setSavingSection] = useState(null);
  const [savedSection, setSavedSection] = useState(null);
  const [isAddCounterModalOpen, setIsAddCounterModalOpen] = useState(false);
  const [newCounter, setNewCounter] = useState({
    title: '',
    value: '',
    subtitle: '',
    goal: '',
    progress: 80,
    icon: 'TrendingUp',
    enabled: true,
    visible: true,
  });

  const impactConfig = externalImpactConfig || internalConfig;
  const setImpactConfig = externalSetImpactConfig || setInternalConfig;

  const safeMetrics = Array.isArray(impactMetrics) ? impactMetrics : [];
  const safeControls = impactReportingControls || {
    countUpAnimation: true,
    showCommitments: false,
    showCommunityVoices: true,
  };

  const hero = impactConfig.hero || {};
  const missionAction = impactConfig.missionAction || {};
  const actionCards = Array.isArray(missionAction.cards)
    ? missionAction.cards
    : Array.isArray(impactConfig.actionCards)
    ? impactConfig.actionCards
    : [];
  const voicesSection = impactConfig.voicesSection || {};
  const voicesList = Array.isArray(voicesSection.quotes)
    ? voicesSection.quotes
    : Array.isArray(impactQuotes)
    ? impactQuotes
    : [];
  const transparencySection = impactConfig.transparencySection || {};
  const transparencyBullets = Array.isArray(transparencySection.bullets)
    ? transparencySection.bullets
    : [];
  const bottomCta = impactConfig.bottomCta || {};

  // Hydrate fresh config from MongoDB when mounted
  useEffect(() => {
    let isMounted = true;
    api
      .get('/api/admin/impact-config')
      .then((res) => {
        if (isMounted && res?.config) {
          const c = res.config;
          const resolvedCards =
            c.missionAction?.cards !== undefined
              ? c.missionAction.cards
              : Array.isArray(c.actionCards)
              ? c.actionCards
              : [];
          const resolvedQuotes =
            c.voicesSection?.quotes !== undefined
              ? c.voicesSection.quotes
              : Array.isArray(c.quotes)
              ? c.quotes
              : [];

          setImpactConfig({
            ...c,
            missionAction: {
              ...(c.missionAction || {}),
              cards: resolvedCards,
            },
            voicesSection: {
              ...(c.voicesSection || {}),
              quotes: resolvedQuotes,
            },
          });
          if (Array.isArray(c.counters) && setImpactMetrics) {
            setImpactMetrics(c.counters);
          }
          if (setImpactQuotes) {
            setImpactQuotes(resolvedQuotes);
          }
          if (c.displayMode && setImpactDisplayMode) {
            setImpactDisplayMode(c.displayMode);
          }
          setSyncStatus('Synced with MongoDB');
        }
      })
      .catch(() => null);
    return () => {
      isMounted = false;
    };
  }, []);

  // Lock body scroll & Escape key when Add Counter modal is open
  useEffect(() => {
    if (!isAddCounterModalOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setIsAddCounterModalOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isAddCounterModalOpen]);

  const filterTabs = [
    { id: 'hero', label: '1. Hero Banner' },
    { id: 'counters', label: '2. Impact Counters' },
    { id: 'mission', label: '3. Mission Into Action' },
    { id: 'voices', label: '4. Voices & Stories' },
    { id: 'transparency', label: '5. Transparency' },
    { id: 'cta', label: '6. Bottom CTA' },
  ];

  // Updaters
  const updateHero = (field, val) => {
    setSyncStatus('Unsaved changes');
    setImpactConfig((prev) => ({
      ...prev,
      hero: { ...(prev.hero || {}), [field]: val },
    }));
  };

  const updateMissionHeader = (field, val) => {
    setSyncStatus('Unsaved changes');
    setImpactConfig((prev) => ({
      ...prev,
      missionAction: {
        ...(prev.missionAction || {}),
        cards: actionCards,
        [field]: val,
      },
    }));
  };

  const addActionCard = () => {
    setSyncStatus('Unsaved changes');
    const newCard = {
      id: `action-${Date.now()}`,
      title: 'New Impact Program',
      description: '',
      icon: 'GraduationCap',
      imageUrl: '',
      image: '',
      linkLabel: 'Learn More',
      link: '/initiatives',
    };
    const nextCards = [...actionCards, newCard];
    setImpactConfig((prev) => ({
      ...prev,
      actionCards: nextCards,
      missionAction: {
        ...(prev.missionAction || {}),
        cards: nextCards,
      },
    }));
    if (showToast) showToast('New Action Card added (Save to persist)');
  };

  const updateActionCard = (index, field, val) => {
    setSyncStatus('Unsaved changes');
    const nextCards = actionCards.map((card, i) => {
      if (i !== index) return card;
      if (field === 'imageUrl' || field === 'image') {
        return { ...card, imageUrl: val, image: val };
      }
      return { ...card, [field]: val };
    });
    setImpactConfig((prev) => ({
      ...prev,
      actionCards: nextCards,
      missionAction: {
        ...(prev.missionAction || {}),
        cards: nextCards,
      },
    }));
  };

  const removeActionCard = (index) => {
    const title = actionCards[index]?.title || `Action Card ${index + 1}`;
    confirmDelete({
      title: 'Delete Action Card',
      itemName: title,
      confirmText: 'Yes, Delete',
      cancelText: 'No, Cancel',
      onConfirm: () => {
        setSyncStatus('Unsaved changes');
        const nextCards = actionCards.filter((_, i) => i !== index);
        setImpactConfig((prev) => ({
          ...prev,
          actionCards: nextCards,
          missionAction: {
            ...(prev.missionAction || {}),
            cards: nextCards,
          },
        }));
        if (showToast) showToast('Action card removed (Save to persist)');
      },
    });
  };

  const updateVoicesHeader = (field, val) => {
    setSyncStatus('Unsaved changes');
    setImpactConfig((prev) => ({
      ...prev,
      voicesSection: {
        ...(prev.voicesSection || {}),
        quotes: voicesList,
        [field]: val,
      },
    }));
  };

  const addVoiceCard = () => {
    setSyncStatus('Unsaved changes');
    const newVoice = {
      id: `quote-${Date.now()}`,
      name: '',
      role: 'Community Volunteer',
      quote: '',
      avatar: '',
      avatarUrl: '',
    };
    const nextVoices = [newVoice, ...voicesList];
    if (setImpactQuotes) setImpactQuotes(nextVoices);
    setImpactConfig((prev) => ({
      ...prev,
      quotes: nextVoices,
      voicesSection: {
        ...(prev.voicesSection || {}),
        quotes: nextVoices,
      },
    }));
    if (showToast) showToast('New Voice card added (Save to persist)');
  };

  const updateVoiceCard = (index, field, val) => {
    setSyncStatus('Unsaved changes');
    const nextVoices = voicesList.map((v, i) => {
      if (i !== index) return v;
      if (field === 'avatar' || field === 'avatarUrl') {
        return { ...v, avatar: val, avatarUrl: val };
      }
      return { ...v, [field]: val };
    });
    if (setImpactQuotes) setImpactQuotes(nextVoices);
    setImpactConfig((prev) => ({
      ...prev,
      quotes: nextVoices,
      voicesSection: {
        ...(prev.voicesSection || {}),
        quotes: nextVoices,
      },
    }));
  };

  const removeVoiceCard = (index) => {
    const person = voicesList[index]?.name || `Voice ${index + 1}`;
    confirmDelete({
      title: 'Delete Community Voice',
      itemName: person,
      confirmText: 'Yes, Delete',
      cancelText: 'No, Cancel',
      onConfirm: () => {
        setSyncStatus('Unsaved changes');
        const nextVoices = voicesList.filter((_, i) => i !== index);
        if (setImpactQuotes) setImpactQuotes(nextVoices);
        setImpactConfig((prev) => ({
          ...prev,
          quotes: nextVoices,
          voicesSection: {
            ...(prev.voicesSection || {}),
            quotes: nextVoices,
          },
        }));
        if (showToast) showToast('Voice removed (Save to persist)');
      },
    });
  };

  const updateTransparency = (field, val) => {
    setSyncStatus('Unsaved changes');
    setImpactConfig((prev) => ({
      ...prev,
      transparencySection: {
        ...(prev.transparencySection || {}),
        bullets: transparencyBullets,
        [field]: val,
      },
    }));
  };

  const addTransparencyBullet = () => {
    setSyncStatus('Unsaved changes');
    updateTransparency('bullets', [...transparencyBullets, '']);
  };

  const updateTransparencyBullet = (index, val) => {
    const next = transparencyBullets.map((b, i) => (i === index ? val : b));
    updateTransparency('bullets', next);
  };

  const removeTransparencyBullet = (index) => {
    const next = transparencyBullets.filter((_, i) => i !== index);
    updateTransparency('bullets', next);
    if (showToast) showToast('Bullet removed (Save to persist)');
  };

  const updateBottomCta = (field, val) => {
    setSyncStatus('Unsaved changes');
    setImpactConfig((prev) => ({
      ...prev,
      bottomCta: {
        ...(prev.bottomCta || {}),
        [field]: val,
      },
    }));
  };

  const handleAddCounter = (e) => {
    e.preventDefault();
    if (!newCounter.title.trim() || !newCounter.value.trim()) return;
    const item = {
      ...newCounter,
      id: `c-${Date.now()}`,
      percent: Number(newCounter.progress) || 0,
    };
    if (setImpactMetrics) {
      setImpactMetrics((prev) => [...prev, item]);
    }
    setSyncStatus('Unsaved changes');
    setIsAddCounterModalOpen(false);
    setNewCounter({
      title: '',
      value: '',
      subtitle: '',
      goal: '',
      progress: 80,
      icon: 'TrendingUp',
      enabled: true,
      visible: true,
    });
    if (showToast) showToast('New Impact Counter added (Save to persist)');
  };

  const handleDeleteMetric = (id) => {
    const targetMetric = safeMetrics.find((m) => m.id === id);
    confirmDelete({
      title: 'Delete Impact Counter',
      itemName: targetMetric?.title || 'this impact counter',
      confirmText: 'Yes, Delete',
      cancelText: 'No, Cancel',
      onConfirm: () => {
        if (setImpactMetrics) {
          setImpactMetrics((prev) => prev.filter((m) => m.id !== id));
        }
        setSyncStatus('Unsaved changes');
        if (showToast) showToast('Impact counter removed (Save to persist)');
      },
    });
  };

  const handleSaveSection = async (secKey, secLabel) => {
    try {
      setSavingSection(secKey);
      const cleanBullets = transparencyBullets.map((b) => String(b || '').trim()).filter(Boolean);
      const payload = {
        hero,
        displayMode: impactDisplayMode || 'verified',
        counters: safeMetrics,
        actionCards,
        missionAction: {
          ...missionAction,
          cards: actionCards,
        },
        quotes: voicesList,
        voicesSection: {
          ...voicesSection,
          quotes: voicesList,
        },
        transparencySection: {
          ...transparencySection,
          bullets: cleanBullets,
        },
        bottomCta,
        reportingControls: safeControls,
      };

      const res = await api.put('/api/admin/impact-config', payload);
      if (res?.config) {
        setImpactConfig(res.config);
      }

      setSyncStatus('Saved to MongoDB');
      setSavedSection(secKey);
      setTimeout(() => {
        setSavedSection((prev) => (prev === secKey ? null : prev));
      }, 3500);

      if (showToast) {
        showToast(`${secLabel} saved to MongoDB & live on /impact!`);
      }
    } catch (err) {
      console.error('[Save impact error]', err);
      if (showToast) {
        showToast(`Failed to save ${secLabel} to MongoDB: ${err.message || 'Server error'}`);
      }
    } finally {
      setSavingSection(null);
    }
  };

  const renderSaveButton = (secKey, secLabel) => {
    const isSaved = savedSection === secKey;
    const isSaving = savingSection === secKey;

    if (isSaved) {
      return (
        <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-50 text-emerald-700 text-xs font-bold border border-emerald-200 shadow-xs animate-fade-in select-none">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>Saved &amp; Live on Website</span>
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

  return (
    <div className="space-y-6 animate-fade-in w-full">
      {/* Top Breadcrumb & Sync Status */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#EEEEEE]">
        <div className="flex items-center gap-2 text-xs text-[#666666] flex-wrap font-medium">
          <span
            className="hover:text-[#242424] cursor-pointer"
            onClick={() => setActiveNav && setActiveNav('dashboard')}
          >
            Site Management
          </span>
          <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
          <span className="text-[#242424]">Our Impact</span>
          <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
          <span className="font-semibold text-[#FB7336]">All 6 Impact Sections CMS &amp; Builder</span>
        </div>

        <div className="flex items-center gap-3 text-xs text-[#666666]">
          <div className="flex items-center gap-1.5 text-gray-600">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>{syncStatus}</span>
          </div>
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-semibold border border-emerald-200">
            100% Live DB
          </span>
        </div>
      </div>

      {/* Top Section Navigation Filter Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
        {filterTabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveSectionFilter(tab.id)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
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
          TAB 1: 1. HERO BANNER
      =================================================================== */}
      {activeSectionFilter === 'hero' && (
        <div className="bg-white rounded-2xl border border-[#EEEEEE] p-6 sm:p-7 shadow-sm space-y-5">
          <div className="flex items-center justify-between flex-wrap gap-3 pb-3 border-b border-[#EEEEEE]">
            <div className="flex items-center gap-3">
              <GradientIconBox icon={Layout} size="sm" />
              <div>
                <h2 className="font-['Arial',_Helvetica,_sans-serif] font-bold text-lg text-[#242424]">
                  Section 1: Hero Banner
                </h2>
                <p className="text-xs text-[#666666]">
                  Main headline, supporting copy, and full-width banner photo on /impact
                </p>
              </div>
            </div>
            {renderSaveButton('hero', 'Section 1: Hero Banner')}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#666666]">Small Accent Tag</label>
              <input
                type="text"
                value={hero.accentTag || ''}
                onChange={(e) => updateHero('accentTag', e.target.value)}
                placeholder="MEASURABLE OUTCOMES"
                className="w-full px-4 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs font-semibold uppercase text-[#FB7336] focus:outline-none focus:border-[#FB7336]"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#666666]">Image Alt Text</label>
              <input
                type="text"
                value={hero.alt || ''}
                onChange={(e) => updateHero('alt', e.target.value)}
                placeholder="Indian community social impact and volunteer fieldwork"
                className="w-full px-4 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs text-[#242424] focus:outline-none focus:border-[#FB7336]"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#666666]">Main Headline</label>
            <input
              type="text"
              value={hero.headline || ''}
              onChange={(e) => updateHero('headline', e.target.value)}
              placeholder="Transparent Accountability, Verified Transformation."
              className="w-full px-4 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs font-bold text-[#242424] focus:outline-none focus:border-[#FB7336]"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#666666]">Subheadline / Description</label>
            <textarea
              rows={3}
              value={hero.subheadline || ''}
              onChange={(e) => updateHero('subheadline', e.target.value)}
              placeholder="Every rupee, volunteer hour, and initiative tracked with radical clarity..."
              className="w-full px-4 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs leading-relaxed text-[#444444] focus:outline-none focus:border-[#FB7336] resize-none"
            />
          </div>

          <div className="space-y-2 pt-2 border-t border-[#EEEEEE]">
            <div className="flex items-center justify-between gap-2">
              <label className="text-xs font-semibold text-[#666666]">Hero Banner Image URL</label>
              <button
                type="button"
                onClick={() => updateHero('bannerImage', DEFAULT_IMPACT_BANNER)}
                className="text-xs font-semibold text-[#FB7336] hover:underline inline-flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset to Default Banner</span>
              </button>
            </div>

            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
              <div className="w-32 h-20 rounded-xl border border-[#EEEEEE] bg-[#FFF9F5] overflow-hidden shrink-0 flex items-center justify-center">
                {hero.bannerImage ? (
                  <img
                    src={hero.bannerImage}
                    alt={hero.alt || 'Hero banner preview'}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                    }}
                  />
                ) : (
                  <ImageIcon className="w-6 h-6 text-[#FB7336]/50" />
                )}
              </div>

              <input
                type="text"
                value={hero.bannerImage || ''}
                onChange={(e) => updateHero('bannerImage', e.target.value)}
                placeholder="https://ik.imagekit.io/..."
                className="w-full px-4 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs font-mono text-[#242424] focus:outline-none focus:border-[#FB7336]"
              />
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================
          TAB 2: 2. IMPACT COUNTERS
      =================================================================== */}
      {activeSectionFilter === 'counters' && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-[#EEEEEE] p-6 sm:p-7 shadow-sm space-y-5">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between pb-4 border-b border-[#EEEEEE] gap-4">
              <div className="flex items-center gap-3">
                <GradientIconBox icon={TrendingUp} size="sm" />
                <div>
                  <h2 className="font-['Arial',_Helvetica,_sans-serif] font-bold text-lg text-[#242424]">
                    Verified Impact Counters ({safeMetrics.length})
                  </h2>
                  <p className="text-xs text-[#666666]">
                    Manage the 4-item strip indicators, display mode, and visibility toggles
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 flex-wrap">
                <div className="inline-flex rounded-xl bg-[#FFF9F5] border border-[#EEEEEE] p-1 shadow-xs">
                  <button
                    type="button"
                    onClick={() => setImpactDisplayMode && setImpactDisplayMode('numbers')}
                    className={`px-3 py-1 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                      impactDisplayMode === 'numbers' || impactDisplayMode === 'verified'
                        ? 'bg-gradient-to-r from-[#FB7336] to-[#FCC241] text-[#242424] shadow-xs'
                        : 'text-[#666666] hover:text-[#242424]'
                    }`}
                  >
                    Verified Numbers
                  </button>
                  <button
                    type="button"
                    onClick={() => setImpactDisplayMode && setImpactDisplayMode('goals')}
                    className={`px-3 py-1 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                      impactDisplayMode === 'goals' || impactDisplayMode === 'commitments'
                        ? 'bg-gradient-to-r from-[#FB7336] to-[#FCC241] text-[#242424] shadow-xs'
                        : 'text-[#666666] hover:text-[#242424]'
                    }`}
                  >
                    Commitment Goals
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setIsAddCounterModalOpen(true)}
                  className="px-3.5 py-2 rounded-xl bg-[#FFF0E8] text-[#FB7336] text-xs font-bold border border-[#FB7336]/20 hover:bg-[#FB7336] hover:text-white transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>+ Add Counter Card</span>
                </button>

                {renderSaveButton('counters', 'Section 2: Impact Counters')}
              </div>
            </div>

            {safeMetrics.length === 0 ? (
              <div className="p-8 rounded-xl border border-dashed border-[#EEEEEE] bg-[#FFFDFB] text-center text-xs text-[#666666]">
                No impact counters added yet. Click &ldquo;+ Add Counter Card&rdquo; to create one.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {safeMetrics.map((metric) => {
                  const Icon = ICON_COMPONENTS[metric.icon] || TrendingUp;
                  const isEnabled = metric.enabled !== false && metric.visible !== false;
                  const progressVal = Number(metric.progress ?? metric.percent ?? 0);

                  return (
                    <div
                      key={metric.id}
                      className={`p-4 sm:p-5 rounded-2xl border transition-all space-y-3.5 ${
                        isEnabled
                          ? 'bg-[#FFF9F5] border-[#EEEEEE] hover:border-[#FB7336]/40 shadow-xs'
                          : 'bg-[#FAFAFA] border-gray-200 opacity-65'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5 min-w-0 flex-1">
                          <div className="w-8 h-8 rounded-full bg-gradient-to-r from-[#FB7336] to-[#FCC241] flex items-center justify-center text-[#242424] shadow-xs shrink-0">
                            <Icon className="w-4 h-4 stroke-[2.2]" />
                          </div>
                          <input
                            type="text"
                            value={metric.title || ''}
                            onChange={(e) => handleMetricChange(metric.id, 'title', e.target.value)}
                            placeholder="Counter Title"
                            className="w-full px-2.5 py-1 rounded-lg border border-transparent hover:border-[#EEEEEE] focus:border-[#FB7336] bg-transparent focus:bg-white font-['Arial',_Helvetica,_sans-serif] font-bold text-sm text-[#242424] focus:outline-none"
                          />
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => toggleMetricEnabled(metric.id)}
                            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out ${
                              isEnabled
                                ? 'bg-gradient-to-r from-[#FB7336] to-[#FCC241]'
                                : 'bg-gray-200'
                            }`}
                            role="switch"
                            aria-checked={isEnabled}
                          >
                            <span
                              className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow transition duration-200 ${
                                isEnabled ? 'translate-x-5' : 'translate-x-0'
                              }`}
                            />
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDeleteMetric(metric.id)}
                            className="p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-white transition-colors cursor-pointer"
                            title="Delete Counter"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="space-y-1">
                          <label className="block text-[11px] font-semibold text-[#888888]">
                            Editable Value (Verified / Goal)
                          </label>
                          <input
                            type="text"
                            value={metric.value || ''}
                            onChange={(e) => handleMetricChange(metric.id, 'value', e.target.value)}
                            className="w-full px-3 py-2 rounded-xl border border-[#EEEEEE] bg-white font-bold text-sm text-[#242424] focus:outline-none focus:border-[#FB7336]"
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="block text-[11px] font-semibold text-[#888888]">
                            Icon Selector
                          </label>
                          <select
                            value={metric.icon || 'TrendingUp'}
                            onChange={(e) => handleMetricChange(metric.id, 'icon', e.target.value)}
                            className="w-full px-3 py-2 rounded-xl border border-[#EEEEEE] bg-white text-xs font-semibold text-[#242424] focus:outline-none focus:border-[#FB7336]"
                          >
                            {ICON_OPTIONS.map((ic) => (
                              <option key={ic} value={ic}>
                                {ic}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div className="space-y-1">
                        <label className="block text-[11px] font-semibold text-[#888888]">
                          Short Subtitle
                        </label>
                        <input
                          type="text"
                          value={metric.subtitle || ''}
                          onChange={(e) => handleMetricChange(metric.id, 'subtitle', e.target.value)}
                          className="w-full px-3 py-2 rounded-xl border border-[#EEEEEE] bg-white text-xs text-[#242424] focus:outline-none focus:border-[#FB7336]"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-3 pt-2 border-t border-[#EEEEEE]/80">
                        <div className="space-y-1">
                          <label className="block text-[11px] font-semibold text-[#888888]">
                            Goal Label
                          </label>
                          <input
                            type="text"
                            value={metric.goal || ''}
                            onChange={(e) => handleMetricChange(metric.id, 'goal', e.target.value)}
                            placeholder="1,800 by Q4"
                            className="w-full px-3 py-1.5 rounded-lg border border-[#EEEEEE] bg-white text-xs text-[#242424] focus:outline-none focus:border-[#FB7336]"
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="block text-[11px] font-semibold text-[#888888]">
                            Progress %
                          </label>
                          <input
                            type="number"
                            min={0}
                            max={100}
                            value={progressVal}
                            onChange={(e) =>
                              handleMetricChange(metric.id, 'progress', Number(e.target.value))
                            }
                            className="w-full px-3 py-1.5 rounded-lg border border-[#EEEEEE] bg-white text-xs font-bold text-[#FB7336] focus:outline-none focus:border-[#FB7336]"
                          />
                        </div>
                      </div>

                      <div className="w-full bg-[#EEEEEE] h-1.5 rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[#FB7336] to-[#FCC241] transition-all duration-300"
                          style={{ width: `${Math.min(progressVal, 100)}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Reporting Controls Card */}
          <div className="bg-white rounded-2xl border border-[#EEEEEE] p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#EEEEEE] flex-wrap gap-2">
              <div className="flex items-center gap-3">
                <GradientIconBox icon={SlidersHorizontal} size="sm" />
                <div>
                  <h3 className="font-['Arial',_Helvetica,_sans-serif] font-bold text-base text-[#242424]">
                    Reporting Controls &amp; Display Settings
                  </h3>
                  <p className="text-xs text-[#666666]">
                    Configure presentation and section visibility on public /impact
                  </p>
                </div>
              </div>
              {renderSaveButton('reporting', 'Reporting Controls')}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {[
                {
                  key: 'countUpAnimation',
                  label: 'Count-Up Animation',
                  desc: 'Smooth numeric odometer on load',
                },
                {
                  key: 'showCommitments',
                  label: 'Show Commitments Instead',
                  desc: 'Display qualitative goals by default',
                },
                {
                  key: 'showCommunityVoices',
                  label: 'Show Community Voices',
                  desc: 'Display testimonial section on /impact',
                },
              ].map((ctrl) => (
                <div
                  key={ctrl.key}
                  className="p-4 rounded-xl bg-[#FFF9F5] border border-[#EEEEEE] flex items-center justify-between gap-3"
                >
                  <div>
                    <p className="font-bold text-xs text-[#242424]">{ctrl.label}</p>
                    <p className="text-[11px] text-[#888888]">{ctrl.desc}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleReportingControl && toggleReportingControl(ctrl.key)}
                    className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ${
                      safeControls[ctrl.key]
                        ? 'bg-gradient-to-r from-[#FB7336] to-[#FCC241]'
                        : 'bg-gray-200'
                    }`}
                  >
                    <span
                      className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow transition duration-200 ${
                        safeControls[ctrl.key] ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================
          TAB 3: 3. MISSION INTO ACTION
      =================================================================== */}
      {activeSectionFilter === 'mission' && (
        <div className="bg-white rounded-2xl border border-[#EEEEEE] p-6 sm:p-7 shadow-sm space-y-5">
          <div className="flex items-center justify-between flex-wrap gap-3 pb-3 border-b border-[#EEEEEE]">
            <div className="flex items-center gap-3">
              <GradientIconBox icon={BookOpen} size="sm" />
              <div>
                <h2 className="font-['Arial',_Helvetica,_sans-serif] font-bold text-lg text-[#242424]">
                  Section 3: How Our Mission Translates Into Action
                </h2>
                <p className="text-xs text-[#666666]">
                  Section header copy and dynamic field action cards ({actionCards.length})
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={addActionCard}
                className="px-3.5 py-2 rounded-xl bg-[#FFF0E8] text-[#FB7336] hover:bg-[#FB7336] hover:text-white text-xs font-bold border border-[#FB7336]/20 inline-flex items-center gap-1.5 transition-all cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>+ Add Action Card</span>
              </button>
              {renderSaveButton('mission', 'Section 3: Mission Into Action')}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#666666]">Pill Tag</label>
              <input
                type="text"
                value={missionAction.pillTag || ''}
                onChange={(e) => updateMissionHeader('pillTag', e.target.value)}
                placeholder="WORKING ON THE GROUND"
                className="w-full px-4 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs font-semibold uppercase text-[#FB7336] focus:outline-none focus:border-[#FB7336]"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#666666]">Section Heading</label>
              <input
                type="text"
                value={missionAction.heading || ''}
                onChange={(e) => updateMissionHeader('heading', e.target.value)}
                placeholder="How Our Mission Translates Into Action"
                className="w-full px-4 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs font-bold text-[#242424] focus:outline-none focus:border-[#FB7336]"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#666666]">Subheading</label>
            <input
              type="text"
              value={missionAction.subheading || ''}
              onChange={(e) => updateMissionHeader('subheading', e.target.value)}
              placeholder="Our foundational, grassroots actions dedicated to making immediate positive impacts on society."
              className="w-full px-4 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs text-[#444444] focus:outline-none focus:border-[#FB7336]"
            />
          </div>

          <div className="space-y-4 pt-3 border-t border-[#EEEEEE]">
            <h3 className="text-xs font-bold text-[#242424] uppercase tracking-wider">
              Action Cards ({actionCards.length})
            </h3>

            {actionCards.length === 0 ? (
              <div className="p-8 rounded-xl border border-dashed border-[#EEEEEE] bg-[#FFFDFB] text-center text-xs text-[#666666]">
                No action cards added yet. Click &ldquo;+ Add Action Card&rdquo; to create one.
              </div>
            ) : (
              <div className="space-y-4">
                {actionCards.map((card, cIdx) => (
                  <div
                    key={card.id || cIdx}
                    className="p-4 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] space-y-3"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="flex items-center gap-3 flex-1 min-w-0">
                        <div className="w-16 h-12 rounded-lg border border-[#EEEEEE] bg-[#FFF9F5] overflow-hidden shrink-0 flex items-center justify-center">
                          {card.imageUrl || card.image ? (
                            <img
                              src={card.imageUrl || card.image}
                              alt={card.title || `Action card ${cIdx + 1}`}
                              className="w-16 h-12 object-cover"
                              onError={(e) => {
                                e.currentTarget.style.display = 'none';
                              }}
                            />
                          ) : (
                            <ImageIcon className="w-4 h-4 text-[#FB7336]/50" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <label className="text-[11px] font-semibold text-[#666666]">Card Title</label>
                          <input
                            type="text"
                            value={card.title || ''}
                            onChange={(e) => updateActionCard(cIdx, 'title', e.target.value)}
                            className="w-full px-3 py-1.5 rounded-lg border border-[#EEEEEE] bg-white text-xs font-bold text-[#242424] focus:outline-none focus:border-[#FB7336]"
                          />
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeActionCard(cIdx)}
                        className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors cursor-pointer self-end sm:self-center shrink-0"
                        title="Delete Action Card"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[11px] font-semibold text-[#666666]">Description</label>
                      <textarea
                        rows={2}
                        value={card.description || ''}
                        onChange={(e) => updateActionCard(cIdx, 'description', e.target.value)}
                        className="w-full px-3 py-1.5 rounded-lg border border-[#EEEEEE] bg-white text-xs text-[#444444] focus:outline-none focus:border-[#FB7336] resize-none"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                      <div className="sm:col-span-5">
                        <label className="text-[11px] font-semibold text-[#666666]">Image URL</label>
                        <input
                          type="text"
                          value={card.imageUrl || card.image || ''}
                          onChange={(e) => updateActionCard(cIdx, 'imageUrl', e.target.value)}
                          placeholder="https://ik.imagekit.io/..."
                          className="w-full px-3 py-1.5 rounded-lg border border-[#EEEEEE] bg-white text-[11px] font-mono text-[#242424] focus:outline-none focus:border-[#FB7336]"
                        />
                      </div>
                      <div className="sm:col-span-3">
                        <label className="text-[11px] font-semibold text-[#666666]">Icon</label>
                        <select
                          value={card.icon || 'GraduationCap'}
                          onChange={(e) => updateActionCard(cIdx, 'icon', e.target.value)}
                          className="w-full px-3 py-1.5 rounded-lg border border-[#EEEEEE] bg-white text-xs font-semibold text-[#242424] focus:outline-none focus:border-[#FB7336]"
                        >
                          {ICON_OPTIONS.map((ic) => (
                            <option key={ic} value={ic}>
                              {ic}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="sm:col-span-2">
                        <label className="text-[11px] font-semibold text-[#666666]">Link Label</label>
                        <input
                          type="text"
                          value={card.linkLabel || 'Learn More'}
                          onChange={(e) => updateActionCard(cIdx, 'linkLabel', e.target.value)}
                          className="w-full px-3 py-1.5 rounded-lg border border-[#EEEEEE] bg-white text-xs text-[#242424] focus:outline-none focus:border-[#FB7336]"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="text-[11px] font-semibold text-[#666666]">Link Route</label>
                        <input
                          type="text"
                          value={card.link || '/initiatives'}
                          onChange={(e) => updateActionCard(cIdx, 'link', e.target.value)}
                          className="w-full px-3 py-1.5 rounded-lg border border-[#EEEEEE] bg-white text-xs font-mono text-[#242424] focus:outline-none focus:border-[#FB7336]"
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
          TAB 4: 4. VOICES & STORIES
      =================================================================== */}
      {activeSectionFilter === 'voices' && (
        <div className="bg-white rounded-2xl border border-[#EEEEEE] p-6 sm:p-7 shadow-sm space-y-5">
          <div className="flex items-center justify-between flex-wrap gap-3 pb-3 border-b border-[#EEEEEE]">
            <div className="flex items-center gap-3">
              <GradientIconBox icon={Quote} size="sm" />
              <div>
                <h2 className="font-['Arial',_Helvetica,_sans-serif] font-bold text-lg text-[#242424]">
                  Section 4: Voices &amp; Community Stories
                </h2>
                <p className="text-xs text-[#666666]">
                  Section header copy and beneficiary / volunteer testimonial cards ({voicesList.length})
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={addVoiceCard}
                className="px-3.5 py-2 rounded-xl bg-[#FFF0E8] text-[#FB7336] hover:bg-[#FB7336] hover:text-white text-xs font-bold border border-[#FB7336]/20 inline-flex items-center gap-1.5 transition-all cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>+ Add Voice</span>
              </button>
              {renderSaveButton('voices', 'Section 4: Voices & Stories')}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#666666]">Pill Tag</label>
              <input
                type="text"
                value={voicesSection.pillTag || ''}
                onChange={(e) => updateVoicesHeader('pillTag', e.target.value)}
                placeholder="VOICES FROM THE FIELD"
                className="w-full px-4 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs font-semibold uppercase text-[#FB7336] focus:outline-none focus:border-[#FB7336]"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#666666]">Section Heading</label>
              <input
                type="text"
                value={voicesSection.heading || ''}
                onChange={(e) => updateVoicesHeader('heading', e.target.value)}
                placeholder="Why This Mission Matters"
                className="w-full px-4 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs font-bold text-[#242424] focus:outline-none focus:border-[#FB7336]"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#666666]">Subheading</label>
            <input
              type="text"
              value={voicesSection.subheading || ''}
              onChange={(e) => updateVoicesHeader('subheading', e.target.value)}
              placeholder="Real perspectives from grassroots educators, volunteers, and the families whose lives are touched every day."
              className="w-full px-4 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs text-[#444444] focus:outline-none focus:border-[#FB7336]"
            />
          </div>

          <div className="space-y-4 pt-3 border-t border-[#EEEEEE]">
            <h3 className="text-xs font-bold text-[#242424] uppercase tracking-wider">
              Testimonial / Voice Cards ({voicesList.length})
            </h3>

            {voicesList.length === 0 ? (
              <div className="p-8 rounded-xl border border-dashed border-[#EEEEEE] bg-[#FFFDFB] text-center text-xs text-[#666666]">
                No voices added yet. Click &ldquo;+ Add Voice&rdquo; to add a testimonial card.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {voicesList.map((voice, vIdx) => {
                  const avatarSrc = voice.avatar || voice.avatarUrl || '';
                  return (
                    <div
                      key={voice.id || vIdx}
                      className="p-4 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] space-y-3"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3 flex-1 min-w-0">
                          <div className="w-11 h-11 rounded-full border border-[#FB7336]/30 bg-[#FFF0E8] overflow-hidden shrink-0 flex items-center justify-center">
                            {avatarSrc ? (
                              <img
                                src={avatarSrc}
                                alt={voice.name || `Voice ${vIdx + 1}`}
                                className="w-full h-full object-cover"
                                onError={(e) => {
                                  e.currentTarget.style.display = 'none';
                                }}
                              />
                            ) : (
                              <span className="text-xs font-bold text-[#FB7336]">
                                {(voice.name || 'ZM')
                                  .split(' ')
                                  .filter(Boolean)
                                  .map((n) => n[0])
                                  .join('')
                                  .slice(0, 2)
                                  .toUpperCase()}
                              </span>
                            )}
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 flex-1 min-w-0">
                            <input
                              type="text"
                              value={voice.name || ''}
                              onChange={(e) => updateVoiceCard(vIdx, 'name', e.target.value)}
                              placeholder="Person Name (e.g. Sunita Sharma)"
                              className="w-full px-3 py-1.5 rounded-lg border border-[#EEEEEE] bg-white text-xs font-bold text-[#242424] focus:outline-none focus:border-[#FB7336]"
                            />
                            <input
                              type="text"
                              value={voice.role || ''}
                              onChange={(e) => updateVoiceCard(vIdx, 'role', e.target.value)}
                              placeholder="Role / Designation"
                              className="w-full px-3 py-1.5 rounded-lg border border-[#EEEEEE] bg-white text-xs text-[#666666] focus:outline-none focus:border-[#FB7336]"
                            />
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => removeVoiceCard(vIdx)}
                          className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors cursor-pointer shrink-0"
                          title="Delete Voice"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="space-y-1">
                        <label className="text-[11px] font-semibold text-[#666666]">Quote Text</label>
                        <textarea
                          rows={3}
                          value={voice.quote || ''}
                          onChange={(e) => updateVoiceCard(vIdx, 'quote', e.target.value)}
                          placeholder="Share quote text..."
                          className="w-full px-3 py-2 rounded-lg border border-[#EEEEEE] bg-white text-xs italic text-[#242424] focus:outline-none focus:border-[#FB7336] resize-none"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[11px] font-semibold text-[#666666]">Avatar Image URL</label>
                        <input
                          type="text"
                          value={avatarSrc}
                          onChange={(e) => updateVoiceCard(vIdx, 'avatar', e.target.value)}
                          placeholder="https://ik.imagekit.io/..."
                          className="w-full px-3 py-1.5 rounded-lg border border-[#EEEEEE] bg-white text-[11px] font-mono text-[#242424] focus:outline-none focus:border-[#FB7336]"
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ===================================================================
          TAB 5: 5. TRANSPARENCY
      =================================================================== */}
      {activeSectionFilter === 'transparency' && (
        <div className="bg-white rounded-2xl border border-[#EEEEEE] p-6 sm:p-7 shadow-sm space-y-5">
          <div className="flex items-center justify-between flex-wrap gap-3 pb-3 border-b border-[#EEEEEE]">
            <div className="flex items-center gap-3">
              <GradientIconBox icon={ShieldCheck} size="sm" />
              <div>
                <h2 className="font-['Arial',_Helvetica,_sans-serif] font-bold text-lg text-[#242424]">
                  Section 5: Transparency &amp; Ground Audits
                </h2>
                <p className="text-xs text-[#666666]">
                  Honest reporting copy, feature image, badge, verification bullets, and CTA link
                </p>
              </div>
            </div>
            {renderSaveButton('transparency', 'Section 5: Transparency')}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#666666]">Pill Tag</label>
              <input
                type="text"
                value={transparencySection.pillTag || ''}
                onChange={(e) => updateTransparency('pillTag', e.target.value)}
                placeholder="OUR COMMITMENT TO TRANSPARENCY"
                className="w-full px-4 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs font-semibold uppercase text-[#FB7336] focus:outline-none focus:border-[#FB7336]"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#666666]">Image Badge Text</label>
              <input
                type="text"
                value={transparencySection.imageBadge || ''}
                onChange={(e) => updateTransparency('imageBadge', e.target.value)}
                placeholder="VERIFIED GROUND AUDITS"
                className="w-full px-4 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs font-bold uppercase text-[#242424] focus:outline-none focus:border-[#FB7336]"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#666666]">Section Heading</label>
            <input
              type="text"
              value={transparencySection.heading || ''}
              onChange={(e) => updateTransparency('heading', e.target.value)}
              placeholder="Honest Reporting. Real Community Participation."
              className="w-full px-4 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs font-bold text-[#242424] focus:outline-none focus:border-[#FB7336]"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#666666]">Description Paragraph</label>
            <textarea
              rows={3}
              value={transparencySection.description || ''}
              onChange={(e) => updateTransparency('description', e.target.value)}
              placeholder="We believe public trust is earned through complete honesty..."
              className="w-full px-4 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs leading-relaxed text-[#444444] focus:outline-none focus:border-[#FB7336] resize-none"
            />
          </div>

          <div className="space-y-2 pt-2 border-t border-[#EEEEEE]">
            <label className="text-xs font-semibold text-[#666666]">Feature Image URL</label>
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
              <div className="w-28 h-20 rounded-xl border border-[#EEEEEE] bg-[#FFF9F5] overflow-hidden shrink-0 flex items-center justify-center">
                {transparencySection.imageUrl ? (
                  <img
                    src={transparencySection.imageUrl}
                    alt="Transparency preview"
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                    }}
                  />
                ) : (
                  <ImageIcon className="w-6 h-6 text-[#FB7336]/50" />
                )}
              </div>
              <input
                type="text"
                value={transparencySection.imageUrl || ''}
                onChange={(e) => updateTransparency('imageUrl', e.target.value)}
                placeholder="https://ik.imagekit.io/..."
                className="w-full px-4 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs font-mono text-[#242424] focus:outline-none focus:border-[#FB7336]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#666666]">CTA Link Label</label>
              <input
                type="text"
                value={transparencySection.ctaLabel || ''}
                onChange={(e) => updateTransparency('ctaLabel', e.target.value)}
                placeholder="Explore Our Initiatives"
                className="w-full px-4 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs font-bold text-[#FB7336] focus:outline-none focus:border-[#FB7336]"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#666666]">CTA Route</label>
              <input
                type="text"
                value={transparencySection.ctaRoute || ''}
                onChange={(e) => updateTransparency('ctaRoute', e.target.value)}
                placeholder="/initiatives"
                className="w-full px-4 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs font-mono text-[#242424] focus:outline-none focus:border-[#FB7336]"
              />
            </div>
          </div>

          {/* Bullet Points CRUD */}
          <div className="space-y-3 pt-3 border-t border-[#EEEEEE]">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-xs font-bold text-[#242424] uppercase tracking-wider">
                Bullet Points ({transparencyBullets.length})
              </h3>
              <button
                type="button"
                onClick={addTransparencyBullet}
                className="text-xs font-semibold text-[#FB7336] hover:underline flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>+ Add Bullet</span>
              </button>
            </div>

            {transparencyBullets.length === 0 ? (
              <div className="p-4 rounded-xl border border-dashed border-[#EEEEEE] bg-[#FFFDFB] text-center text-xs text-[#666666]">
                No bullet points added yet. Click &ldquo;+ Add Bullet&rdquo; to add verification highlights.
              </div>
            ) : (
              <div className="space-y-2.5">
                {transparencyBullets.map((bullet, bIdx) => (
                  <div
                    key={`trans-bullet-${bIdx}`}
                    className="flex items-center gap-2.5 p-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB]"
                  >
                    <CheckCircle2 className="w-4 h-4 text-[#FB7336] shrink-0" />
                    <input
                      type="text"
                      value={bullet || ''}
                      onChange={(e) => updateTransparencyBullet(bIdx, e.target.value)}
                      placeholder="Verified program reporting — Every progress milestone is verified with ground evidence"
                      className="flex-1 min-w-0 px-3 py-1.5 rounded-lg border border-[#EEEEEE] bg-white text-xs text-[#242424] focus:outline-none focus:border-[#FB7336]"
                    />
                    <button
                      type="button"
                      onClick={() => removeTransparencyBullet(bIdx)}
                      className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors cursor-pointer shrink-0"
                      title="Delete Bullet"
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

      {/* ===================================================================
          TAB 6: 6. BOTTOM CTA
      =================================================================== */}
      {activeSectionFilter === 'cta' && (
        <div className="bg-white rounded-2xl border border-[#EEEEEE] p-6 sm:p-7 shadow-sm space-y-5">
          <div className="flex items-center justify-between flex-wrap gap-3 pb-3 border-b border-[#EEEEEE]">
            <div className="flex items-center gap-3">
              <GradientIconBox icon={Megaphone} size="sm" />
              <div>
                <h2 className="font-['Arial',_Helvetica,_sans-serif] font-bold text-lg text-[#242424]">
                  Section 6: Bottom Call-to-Action Banner
                </h2>
                <p className="text-xs text-[#666666]">
                  Full-width gradient footer callout above the site footer on /impact
                </p>
              </div>
            </div>
            {renderSaveButton('cta', 'Section 6: Bottom CTA')}
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#666666]">Heading</label>
            <input
              type="text"
              value={bottomCta.heading || ''}
              onChange={(e) => updateBottomCta('heading', e.target.value)}
              placeholder="Together, We Can Make a Difference."
              className="w-full px-4 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs font-bold text-[#242424] focus:outline-none focus:border-[#FB7336]"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#666666]">Subheading / Description</label>
            <textarea
              rows={3}
              value={bottomCta.description || ''}
              onChange={(e) => updateBottomCta('description', e.target.value)}
              placeholder="Small actions can create meaningful change..."
              className="w-full px-4 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs leading-relaxed text-[#444444] focus:outline-none focus:border-[#FB7336] resize-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#666666]">Primary Button Label</label>
              <input
                type="text"
                value={bottomCta.buttonLabel || ''}
                onChange={(e) => updateBottomCta('buttonLabel', e.target.value)}
                placeholder="Join Our Mission"
                className="w-full px-4 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs font-bold text-[#242424] focus:outline-none focus:border-[#FB7336]"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#666666]">Button Action / Route</label>
              <input
                type="text"
                value={bottomCta.buttonRoute || ''}
                onChange={(e) => updateBottomCta('buttonRoute', e.target.value)}
                placeholder="/get-involved"
                className="w-full px-4 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs font-mono text-[#242424] focus:outline-none focus:border-[#FB7336]"
              />
            </div>
          </div>
        </div>
      )}

      {/* Add Counter Modal */}
      {isAddCounterModalOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 sm:p-6 overflow-hidden">
            <div
              className="fixed inset-0 z-[9998] bg-[#242424]/45 backdrop-blur-md transition-all duration-200"
              onClick={() => setIsAddCounterModalOpen(false)}
              aria-hidden="true"
            />

            <div
              role="dialog"
              aria-modal="true"
              onClick={(e) => e.stopPropagation()}
              className="relative z-[9999] bg-white rounded-2xl max-w-md w-full p-6 space-y-4 border border-[#EEEEEE] shadow-2xl animate-scale-in my-auto max-h-[88vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between border-b border-[#EEEEEE] pb-3">
                <h3 className="font-['Arial',_Helvetica,_sans-serif] font-bold text-base text-[#242424]">
                  Add Verified Impact Counter
                </h3>
                <button
                  type="button"
                  onClick={() => setIsAddCounterModalOpen(false)}
                  className="p-1 rounded-lg text-gray-400 hover:text-[#242424] hover:bg-gray-100 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleAddCounter} className="space-y-3.5 text-xs">
                <div>
                  <label className="font-bold text-[#666666] uppercase text-[11px] block mb-1">
                    Counter Title
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Free Eye Screening Camps"
                    value={newCounter.title}
                    onChange={(e) => setNewCounter((p) => ({ ...p, title: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-[#242424] focus:outline-none focus:border-[#FB7336]"
                  />
                </div>

                <div>
                  <label className="font-bold text-[#666666] uppercase text-[11px] block mb-1">
                    Metric Value (e.g. 5,200+ Beneficiaries)
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 5,200+ Beneficiaries"
                    value={newCounter.value}
                    onChange={(e) => setNewCounter((p) => ({ ...p, value: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] font-bold text-[#242424] focus:outline-none focus:border-[#FB7336]"
                  />
                </div>

                <div>
                  <label className="font-bold text-[#666666] uppercase text-[11px] block mb-1">
                    Short Subtitle
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Accessible Vision Diagnostics"
                    value={newCounter.subtitle}
                    onChange={(e) => setNewCounter((p) => ({ ...p, subtitle: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-[#666666] focus:outline-none focus:border-[#FB7336]"
                  />
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="font-bold text-[#666666] uppercase text-[11px] block mb-1">
                      Goal Target
                    </label>
                    <input
                      type="text"
                      value={newCounter.goal}
                      onChange={(e) => setNewCounter((p) => ({ ...p, goal: e.target.value }))}
                      className="w-full px-3 py-2 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] focus:outline-none focus:border-[#FB7336]"
                    />
                  </div>
                  <div>
                    <label className="font-bold text-[#666666] uppercase text-[11px] block mb-1">
                      Progress %
                    </label>
                    <input
                      type="number"
                      value={newCounter.progress}
                      onChange={(e) =>
                        setNewCounter((p) => ({ ...p, progress: Number(e.target.value) }))
                      }
                      className="w-full px-3 py-2 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] focus:outline-none focus:border-[#FB7336]"
                    />
                  </div>
                  <div>
                    <label className="font-bold text-[#666666] uppercase text-[11px] block mb-1">
                      Icon
                    </label>
                    <select
                      value={newCounter.icon}
                      onChange={(e) => setNewCounter((p) => ({ ...p, icon: e.target.value }))}
                      className="w-full px-2 py-2 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] focus:outline-none focus:border-[#FB7336]"
                    >
                      {ICON_OPTIONS.map((ic) => (
                        <option key={ic} value={ic}>
                          {ic}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="pt-3 flex items-center justify-end gap-2 border-t border-[#EEEEEE]">
                  <button
                    type="button"
                    onClick={() => setIsAddCounterModalOpen(false)}
                    className="px-4 py-2 rounded-xl border border-[#EEEEEE] text-[#666666] hover:bg-gray-50 font-bold text-xs cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl bg-gradient-to-r from-[#FB7336] to-[#FCC241] text-[#242424] font-bold text-xs shadow-xs hover:brightness-105 active:scale-95 cursor-pointer"
                  >
                    Add Counter
                  </button>
                </div>
              </form>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
