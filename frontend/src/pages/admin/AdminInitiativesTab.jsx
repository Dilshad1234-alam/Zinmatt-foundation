import React, { useState, useEffect } from 'react';
import api from '../../lib/api';
import {
  ChevronRight,
  Clock,
  BookOpen,
  Eye,
  HeartHandshake,
  Heart,
  Leaf,
  Users,
  Trash2,
  Plus,
  RefreshCw,
  CheckCircle2,
  Sparkles,
  Layers,
  Award,
  ShieldCheck,
  Building2,
  ExternalLink,
  Save,
  ArrowUp,
  ArrowDown,
  X,
  Quote,
  Layout,
  Megaphone,
} from 'lucide-react';
import GradientIconBox from '../../components/ui/GradientIconBox';
import { useDeleteConfirm } from '../../components/ui/DeleteConfirmModal';

const ICON_OPTIONS = [
  'Users',
  'Eye',
  'HeartHandshake',
  'Leaf',
  'BookOpen',
  'Heart',
  'Building2',
  'ShieldCheck',
  'Sparkles',
  'Award',
  'Layers',
];

const METRIC_THEMES = [
  { value: 'orange', label: 'Orange (#FF9514)' },
  { value: 'peach', label: 'Peach (#FFEAD0)' },
  { value: 'sage', label: 'Sage (#EAF4E2)' },
];

const CARD_THEMES = [
  { value: 'orange', label: 'Orange (#FF9514)' },
  { value: 'cream', label: 'Cream (#FFF2D6)' },
  { value: 'peach', label: 'Peach (#FFE4C4)' },
  { value: 'sage', label: 'Sage (#EAF4E2)' },
];

const CTA_STYLES = [
  { value: 'gradient', label: 'Brand Sunset Gradient' },
  { value: 'dark', label: 'Dark Charcoal (#242424)' },
  { value: 'orange', label: 'Solid Orange (#FB7336)' },
];

export default function AdminInitiativesTab({ setActiveNav, showToast }) {
  const { confirmDelete } = useDeleteConfirm();
  const [config, setConfig] = useState({});
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('hero');
  const [savingSection, setSavingSection] = useState(null);
  const [savedSection, setSavedSection] = useState(null);

  useEffect(() => {
    let isMounted = true;
    setIsLoading(true);
    api
      .get('/api/admin/initiatives-config')
      .then((res) => {
        if (isMounted && res?.config) {
          setConfig(res.config);
        }
      })
      .catch((err) => {
        console.error('[AdminInitiativesTab] Load failed:', err);
        showToast?.('Failed to load Initiatives config from MongoDB');
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });
    return () => {
      isMounted = false;
    };
  }, [showToast]);

  const hero = config.hero || {};
  const heroCards = Array.isArray(hero.cards) ? hero.cards : [];
  const coreInitiatives = config.coreInitiatives || {};
  const initCards = Array.isArray(coreInitiatives.cards) ? coreInitiatives.cards : [];
  const systemic = config.systemicDelivery || {};
  const methodologyItems = Array.isArray(systemic.items) ? systemic.items : [];
  const miniStats = Array.isArray(systemic.miniStats) ? systemic.miniStats : [];
  const quoteSection = config.quoteSection || {};
  const bentoSection = config.bentoSection || {};
  const bentoCards = Array.isArray(bentoSection.cards) ? bentoSection.cards : [];
  const bottomCta = config.bottomCta || {};

  // Save & refresh from MongoDB response
  const handleSaveSection = async (secKey, secLabel) => {
    try {
      setSavingSection(secKey);
      const res = await api.put('/api/admin/initiatives-config', { ...config });
      if (res && res.config) {
        setConfig(res.config);
      }
      setSavedSection(secKey);
      setTimeout(() => {
        setSavedSection((prev) => (prev === secKey ? null : prev));
      }, 3000);
      showToast?.(`${secLabel} saved to MongoDB & synced live!`);
    } catch (err) {
      console.error('[AdminInitiativesTab Save Error]', err);
      showToast?.(`Failed to save ${secLabel}: ${err.message || 'Server error'}`);
    } finally {
      setSavingSection(null);
    }
  };

  const renderSaveButton = (secKey, secLabel) => {
    const isSaving = savingSection === secKey;
    const isSaved = savedSection === secKey;
    return (
      <button
        type="button"
        disabled={isSaving}
        onClick={() => handleSaveSection(secKey, secLabel)}
        className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold shadow-sm transition-all cursor-pointer shrink-0 ${
          isSaved
            ? 'bg-emerald-600 text-white'
            : 'bg-[#FB7336] hover:bg-[#e56329] text-white disabled:opacity-60'
        }`}
      >
        {isSaving ? (
          <>
            <RefreshCw className="w-3.5 h-3.5 animate-spin" /> Saving...
          </>
        ) : isSaved ? (
          <>
            <CheckCircle2 className="w-3.5 h-3.5" /> Saved!
          </>
        ) : (
          <>
            <Save className="w-3.5 h-3.5" /> Save Section
          </>
        )}
      </button>
    );
  };

  const updateSectionField = (section, field, value) => {
    setConfig((prev) => ({
      ...prev,
      [section]: { ...(prev[section] || {}), [field]: value },
    }));
  };

  // =========================================================================
  // TAB 1: HERO METRIC CARDS CRUD
  // =========================================================================
  const addHeroMetricCard = () => {
    setConfig((prev) => ({
      ...prev,
      hero: {
        ...(prev.hero || {}),
        cards: [
          ...(prev.hero?.cards || []),
          {
            id: `hm-${Date.now()}`,
            icon: 'Users',
            metric: '500+',
            title: 'New Impact Metric',
            subtitle: 'Verified field outreach milestone',
            colorTheme: 'orange',
          },
        ],
      },
    }));
  };

  const updateHeroMetricCard = (idx, field, val) => {
    setConfig((prev) => {
      const next = [...(prev.hero?.cards || [])];
      if (next[idx]) next[idx] = { ...next[idx], [field]: val };
      return { ...prev, hero: { ...(prev.hero || {}), cards: next } };
    });
  };

  const removeHeroMetricCard = (idx) => {
    const label = heroCards[idx]?.title || `Metric Card #${idx + 1}`;
    confirmDelete({
      title: 'Delete Metric Card',
      itemName: label,
      confirmText: 'Yes, Delete',
      cancelText: 'No, Cancel',
      onConfirm: () => {
        setConfig((prev) => {
          const next = [...(prev.hero?.cards || [])];
          next.splice(idx, 1);
          return { ...prev, hero: { ...(prev.hero || {}), cards: next } };
        });
        showToast?.('Metric card removed — click Save Section to persist');
      },
    });
  };

  // =========================================================================
  // TAB 2: CORE INITIATIVES (STICKY CARDS) CRUD + REORDER
  // =========================================================================
  const addInitiativeCard = () => {
    setConfig((prev) => ({
      ...prev,
      coreInitiatives: {
        ...(prev.coreInitiatives || {}),
        cards: [
          ...(prev.coreInitiatives?.cards || []),
          {
            id: `init-${Date.now()}`,
            badge: 'NEW PROGRAM',
            category: 'Community Outreach',
            title: 'New Grassroots Initiative',
            subtitle: 'Empowering underserved communities directly',
            description: 'Describe the mission, beneficiaries, and grassroots execution of this initiative.',
            bullets: ['Direct field distribution & kits', 'Monthly verified progress tracking'],
            ctaLabel: 'Support Cause',
            ctaLink: '/get-involved',
            imageUrl: 'https://ik.imagekit.io/Dilshad/Zinmatt-Foundation/banner3.png',
            theme: 'orange',
            visible: true,
          },
        ],
      },
    }));
    setActiveTab('initiatives');
    showToast?.('New initiative card added at the bottom of Tab 2');
  };

  const updateInitiativeCard = (idx, field, val) => {
    setConfig((prev) => {
      const next = [...(prev.coreInitiatives?.cards || [])];
      if (next[idx]) next[idx] = { ...next[idx], [field]: val };
      return {
        ...prev,
        coreInitiatives: { ...(prev.coreInitiatives || {}), cards: next },
      };
    });
  };

  const moveInitiativeCard = (idx, dir) => {
    setConfig((prev) => {
      const next = [...(prev.coreInitiatives?.cards || [])];
      const target = idx + dir;
      if (target < 0 || target >= next.length) return prev;
      const [moved] = next.splice(idx, 1);
      next.splice(target, 0, moved);
      return {
        ...prev,
        coreInitiatives: { ...(prev.coreInitiatives || {}), cards: next },
      };
    });
  };

  const addInitBullet = (cardIdx) => {
    setConfig((prev) => {
      const next = [...(prev.coreInitiatives?.cards || [])];
      if (next[cardIdx]) {
        const bullets = [...(next[cardIdx].bullets || []), 'New program highlight'];
        next[cardIdx] = { ...next[cardIdx], bullets };
      }
      return { ...prev, coreInitiatives: { ...(prev.coreInitiatives || {}), cards: next } };
    });
  };

  const updateInitBullet = (cardIdx, bIdx, val) => {
    setConfig((prev) => {
      const next = [...(prev.coreInitiatives?.cards || [])];
      if (next[cardIdx]) {
        const bullets = [...(next[cardIdx].bullets || [])];
        bullets[bIdx] = val;
        next[cardIdx] = { ...next[cardIdx], bullets };
      }
      return { ...prev, coreInitiatives: { ...(prev.coreInitiatives || {}), cards: next } };
    });
  };

  const removeInitBullet = (cardIdx, bIdx) => {
    setConfig((prev) => {
      const next = [...(prev.coreInitiatives?.cards || [])];
      if (next[cardIdx]) {
        const bullets = [...(next[cardIdx].bullets || [])];
        bullets.splice(bIdx, 1);
        next[cardIdx] = { ...next[cardIdx], bullets };
      }
      return { ...prev, coreInitiatives: { ...(prev.coreInitiatives || {}), cards: next } };
    });
  };

  const removeInitiativeCard = (idx) => {
    const label = initCards[idx]?.title || `Initiative #${idx + 1}`;
    confirmDelete({
      title: 'Delete Initiative Card',
      itemName: label,
      confirmText: 'Yes, Delete',
      cancelText: 'No, Cancel',
      onConfirm: () => {
        setConfig((prev) => {
          const next = [...(prev.coreInitiatives?.cards || [])];
          next.splice(idx, 1);
          return { ...prev, coreInitiatives: { ...(prev.coreInitiatives || {}), cards: next } };
        });
        showToast?.('Initiative deleted — click Save Section to persist');
      },
    });
  };

  // =========================================================================
  // TAB 3: METHODOLOGY STEPS & 6-STAT MINI GRID CRUD
  // =========================================================================
  const addMethodologyStep = () => {
    setConfig((prev) => ({
      ...prev,
      systemicDelivery: {
        ...(prev.systemicDelivery || {}),
        items: [
          ...(prev.systemicDelivery?.items || []),
          { id: `step-${Date.now()}`, title: 'New Execution Phase', highlightStat: 'Verified Impact' },
        ],
      },
    }));
  };

  const updateMethodologyStep = (idx, field, val) => {
    setConfig((prev) => {
      const next = [...(prev.systemicDelivery?.items || [])];
      if (next[idx]) next[idx] = { ...next[idx], [field]: val };
      return { ...prev, systemicDelivery: { ...(prev.systemicDelivery || {}), items: next } };
    });
  };

  const removeMethodologyStep = (idx) => {
    setConfig((prev) => {
      const next = [...(prev.systemicDelivery?.items || [])];
      next.splice(idx, 1);
      return { ...prev, systemicDelivery: { ...(prev.systemicDelivery || {}), items: next } };
    });
  };

  const addMiniStat = () => {
    setConfig((prev) => ({
      ...prev,
      systemicDelivery: {
        ...(prev.systemicDelivery || {}),
        miniStats: [
          ...(prev.systemicDelivery?.miniStats || []),
          { id: `ms-${Date.now()}`, icon: 'Users', value: '100+', label: 'New Metric', subtext: 'Active outreach' },
        ],
      },
    }));
  };

  const updateMiniStat = (idx, field, val) => {
    setConfig((prev) => {
      const next = [...(prev.systemicDelivery?.miniStats || [])];
      if (next[idx]) next[idx] = { ...next[idx], [field]: val };
      return { ...prev, systemicDelivery: { ...(prev.systemicDelivery || {}), miniStats: next } };
    });
  };

  const removeMiniStat = (idx) => {
    const label = miniStats[idx]?.label || `Stat #${idx + 1}`;
    confirmDelete({
      title: 'Delete Mini Stat',
      itemName: label,
      confirmText: 'Yes, Delete',
      cancelText: 'No, Cancel',
      onConfirm: () => {
        setConfig((prev) => {
          const next = [...(prev.systemicDelivery?.miniStats || [])];
          next.splice(idx, 1);
          return { ...prev, systemicDelivery: { ...(prev.systemicDelivery || {}), miniStats: next } };
        });
      },
    });
  };

  // =========================================================================
  // TAB 4: BENTO PHOTO CARDS CRUD
  // =========================================================================
  const addBentoCard = () => {
    setConfig((prev) => ({
      ...prev,
      bentoSection: {
        ...(prev.bentoSection || {}),
        cards: [
          ...(prev.bentoSection?.cards || []),
          {
            id: `bento-${Date.now()}`,
            imageUrl: 'https://ik.imagekit.io/Dilshad/Zinmatt-Foundation/banner4.png',
            tag: 'FIELD IMPACT',
            title: 'Community Action Highlight',
            metricLabel: 'Verified Impact',
            ctaLabel: 'Learn More',
            ctaLink: '/initiatives',
          },
        ],
      },
    }));
  };

  const updateBentoCard = (idx, field, val) => {
    setConfig((prev) => {
      const next = [...(prev.bentoSection?.cards || [])];
      if (next[idx]) next[idx] = { ...next[idx], [field]: val };
      return { ...prev, bentoSection: { ...(prev.bentoSection || {}), cards: next } };
    });
  };

  const removeBentoCard = (idx) => {
    const label = bentoCards[idx]?.title || `Bento Card #${idx + 1}`;
    confirmDelete({
      title: 'Delete Bento Card',
      itemName: label,
      confirmText: 'Yes, Delete',
      cancelText: 'No, Cancel',
      onConfirm: () => {
        setConfig((prev) => {
          const next = [...(prev.bentoSection?.cards || [])];
          next.splice(idx, 1);
          return { ...prev, bentoSection: { ...(prev.bentoSection || {}), cards: next } };
        });
      },
    });
  };

  const filterTabs = [
    { id: 'hero', label: '1. Hero & Metric Cards' },
    { id: 'initiatives', label: '2. Core Initiatives (Sticky Cards)' },
    { id: 'systemic', label: '3. Systemic Delivery & Mini Stats' },
    { id: 'bento', label: '4. Quote & Bento Photo Grid' },
    { id: 'cta', label: '5. Get Involved & Bottom CTA' },
  ];

  return (
    <div className="space-y-6 animate-fade-in w-full">
      {/* Top Status & Action Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-3 border-b border-[#EEEEEE]">
        <div className="flex items-center gap-2 text-xs text-[#666666] flex-wrap font-medium">
          <span className="hover:text-[#242424] cursor-pointer" onClick={() => setActiveNav?.('dashboard')}>
            Site Management
          </span>
          <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
          <span className="text-[#242424]">Our Initiatives Manager</span>
          <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 font-semibold">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            Synced with MongoDB
          </span>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap text-xs">
          <button
            type="button"
            onClick={addInitiativeCard}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#FFF9F5] border border-[#FB7336]/30 text-[#FB7336] font-bold hover:bg-[#FFEAD0] cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" /> Add Initiative
          </button>
          <a
            href="/initiatives"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#EEEEEE] bg-white hover:bg-[#FFF9F5] text-[#242424] font-semibold"
          >
            <ExternalLink className="w-3.5 h-3.5 text-[#FB7336]" /> Preview Live Site
          </a>
          <button
            type="button"
            onClick={() => handleSaveSection('all', 'Our Initiatives Page')}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-[#242424] hover:bg-[#FB7336] text-white font-bold cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" /> Save & Publish
          </button>
        </div>
      </div>

      {/* 5 Aligned Tabs */}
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

      {isLoading ? (
        <div className="p-10 text-center text-xs text-gray-500 bg-white rounded-2xl border border-[#EEEEEE]">
          Loading Initiatives configuration from MongoDB...
        </div>
      ) : (
        <>
          {/* ===============================================================
              TAB 1: HERO & METRIC CARDS
              =============================================================== */}
          {activeTab === 'hero' && (
            <div className="bg-white rounded-2xl border border-[#EEEEEE] shadow-sm overflow-hidden">
              <div className="px-6 py-4 bg-[#FFF9F5] border-b border-[#EEEEEE] flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <GradientIconBox icon={Layout} className="w-9 h-9 rounded-lg" iconClassName="w-4 h-4" />
                  <div>
                    <h2 className="text-base font-bold text-[#242424]">1. Hero &amp; Metric Cards</h2>
                    <p className="text-xs text-[#666666]">Hero copy, buttons, background image, and the overlapping 3 metric cards strip.</p>
                  </div>
                </div>
                {renderSaveButton('hero', 'Hero & Metric Cards')}
              </div>

              <div className="p-6 space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#555555] mb-1.5">Small Accent Tag</label>
                    <input
                      type="text"
                      value={hero.pillTag || ''}
                      onChange={(e) => updateSectionField('hero', 'pillTag', e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#EEEEEE] text-xs font-semibold text-[#FB7336] uppercase"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#555555] mb-1.5">Main Headline</label>
                    <input
                      type="text"
                      value={hero.headline || ''}
                      onChange={(e) => updateSectionField('hero', 'headline', e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#EEEEEE] text-sm font-bold text-[#242424]"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-xs font-semibold text-[#555555] mb-1.5">Subheadline / Editorial Description</label>
                    <textarea
                      rows={3}
                      value={hero.subheadline || ''}
                      onChange={(e) => updateSectionField('hero', 'subheadline', e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#EEEEEE] text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#555555] mb-1.5">Primary Button Label</label>
                    <input
                      type="text"
                      value={hero.primaryBtnLabel || ''}
                      onChange={(e) => updateSectionField('hero', 'primaryBtnLabel', e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl border border-[#EEEEEE] text-xs font-semibold"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#555555] mb-1.5">Secondary Button Label</label>
                    <input
                      type="text"
                      value={hero.secondaryBtnLabel || ''}
                      onChange={(e) => updateSectionField('hero', 'secondaryBtnLabel', e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl border border-[#EEEEEE] text-xs font-semibold"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-xs font-semibold text-[#555555] mb-1.5">Hero Background Image URL</label>
                    <div className="flex items-center gap-3">
                      {hero.bannerImageUrl && (
                        <img src={hero.bannerImageUrl} alt="Hero Bg" className="w-16 h-11 rounded-lg object-cover border border-[#EEEEEE]" />
                      )}
                      <input
                        type="text"
                        value={hero.bannerImageUrl || ''}
                        onChange={(e) => updateSectionField('hero', 'bannerImageUrl', e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#EEEEEE] text-xs font-mono"
                      />
                    </div>
                  </div>
                </div>

                {/* Overlapping 3 Metric Cards CRUD */}
                <div className="pt-5 border-t border-[#EEEEEE] space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-[#242424]">Hero Highlight Metric Cards ({heroCards.length})</h3>
                    <button
                      type="button"
                      onClick={addHeroMetricCard}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#FFF9F5] border border-[#FB7336]/30 text-[#FB7336] text-xs font-bold hover:bg-[#FFEAD0] cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" /> Add Card
                    </button>
                  </div>

                  {heroCards.length === 0 ? (
                    <div className="p-6 rounded-xl bg-[#FAFAFA] border border-dashed border-[#DDDDDD] text-center text-xs text-[#777777]">
                      No hero metric cards. Click &ldquo;+ Add Card&rdquo; to create one.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {heroCards.map((card, idx) => (
                        <div key={card.id || idx} className="p-4 rounded-xl bg-[#FAFAFA] border border-[#EEEEEE] space-y-2.5">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-[#FB7336]">Metric #{idx + 1}</span>
                            <button type="button" onClick={() => removeHeroMetricCard(idx)} className="text-gray-400 hover:text-red-600 cursor-pointer">
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                          <div className="grid grid-cols-2 gap-2">
                            <select
                              value={card.icon || 'Users'}
                              onChange={(e) => updateHeroMetricCard(idx, 'icon', e.target.value)}
                              className="px-2.5 py-1.5 rounded-lg border border-[#EEEEEE] bg-white text-xs"
                            >
                              {ICON_OPTIONS.map((i) => <option key={i} value={i}>{i}</option>)}
                            </select>
                            <select
                              value={card.colorTheme || 'orange'}
                              onChange={(e) => updateHeroMetricCard(idx, 'colorTheme', e.target.value)}
                              className="px-2.5 py-1.5 rounded-lg border border-[#EEEEEE] bg-white text-xs"
                            >
                              {METRIC_THEMES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
                            </select>
                          </div>
                          <input
                            type="text"
                            value={card.metric || ''}
                            onChange={(e) => updateHeroMetricCard(idx, 'metric', e.target.value)}
                            placeholder="15,000+"
                            className="w-full px-3 py-1.5 rounded-lg border border-[#EEEEEE] bg-white text-xs font-bold"
                          />
                          <input
                            type="text"
                            value={card.title || ''}
                            onChange={(e) => updateHeroMetricCard(idx, 'title', e.target.value)}
                            placeholder="Title"
                            className="w-full px-3 py-1.5 rounded-lg border border-[#EEEEEE] bg-white text-xs font-semibold"
                          />
                          <input
                            type="text"
                            value={card.subtitle || ''}
                            onChange={(e) => updateHeroMetricCard(idx, 'subtitle', e.target.value)}
                            placeholder="Subtitle"
                            className="w-full px-3 py-1.5 rounded-lg border border-[#EEEEEE] bg-white text-xs"
                          />
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ===============================================================
              TAB 2: CORE INITIATIVES (STICKY CARDS)
              =============================================================== */}
          {activeTab === 'initiatives' && (
            <div className="bg-white rounded-2xl border border-[#EEEEEE] shadow-sm overflow-hidden">
              <div className="px-6 py-4 bg-[#FFF9F5] border-b border-[#EEEEEE] flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <GradientIconBox icon={Layers} className="w-9 h-9 rounded-lg" iconClassName="w-4 h-4" />
                  <div>
                    <h2 className="text-base font-bold text-[#242424]">2. Core Initiatives (Sticky Cards)</h2>
                    <p className="text-xs text-[#666666]">Section header and dynamic sticky stacking initiative cards synced directly to /initiatives.</p>
                  </div>
                </div>
                {renderSaveButton('initiatives', 'Core Initiatives')}
              </div>

              <div className="p-6 space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#555555] mb-1.5">Pill Tag</label>
                    <input
                      type="text"
                      value={coreInitiatives.pillTag || ''}
                      onChange={(e) => updateSectionField('coreInitiatives', 'pillTag', e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl border border-[#EEEEEE] text-xs font-semibold text-[#FB7336]"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-xs font-semibold text-[#555555] mb-1.5">Section Heading</label>
                    <input
                      type="text"
                      value={coreInitiatives.heading || ''}
                      onChange={(e) => updateSectionField('coreInitiatives', 'heading', e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl border border-[#EEEEEE] text-sm font-bold"
                    />
                  </div>
                  <div className="md:col-span-3">
                    <label className="block text-xs font-semibold text-[#555555] mb-1.5">Subheading</label>
                    <input
                      type="text"
                      value={coreInitiatives.subheading || ''}
                      onChange={(e) => updateSectionField('coreInitiatives', 'subheading', e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl border border-[#EEEEEE] text-xs"
                    />
                  </div>
                </div>

                <div className="pt-4 border-t border-[#EEEEEE] space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-[#242424]">Dynamic Initiative Cards ({initCards.length})</h3>
                    <button
                      type="button"
                      onClick={addInitiativeCard}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#FFF9F5] border border-[#FB7336]/30 text-[#FB7336] text-xs font-bold hover:bg-[#FFEAD0] cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" /> Add Initiative
                    </button>
                  </div>

                  {initCards.length === 0 ? (
                    <div className="p-6 rounded-xl bg-[#FAFAFA] border border-dashed border-[#DDDDDD] text-center text-xs text-[#777777]">
                      No initiative cards configured. Click &ldquo;+ Add Initiative&rdquo; to create one.
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {initCards.map((card, idx) => (
                        <div key={card.id || idx} className="p-5 rounded-2xl bg-[#FAFAFA] border border-[#EEEEEE] space-y-4">
                          <div className="flex items-center justify-between gap-2 flex-wrap">
                            <div className="flex items-center gap-3">
                              <span className="text-xs font-bold text-[#FB7336]">Initiative #{idx + 1}</span>
                              <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#444444] cursor-pointer">
                                <input
                                  type="checkbox"
                                  checked={card.visible !== false}
                                  onChange={(e) => updateInitiativeCard(idx, 'visible', e.target.checked)}
                                  className="accent-[#FB7336]"
                                />
                                Visible on /initiatives
                              </label>
                            </div>
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => moveInitiativeCard(idx, -1)}
                                disabled={idx === 0}
                                className="p-1.5 rounded-lg text-gray-500 hover:bg-white disabled:opacity-30 cursor-pointer"
                              >
                                <ArrowUp className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => moveInitiativeCard(idx, 1)}
                                disabled={idx === initCards.length - 1}
                                className="p-1.5 rounded-lg text-gray-500 hover:bg-white disabled:opacity-30 cursor-pointer"
                              >
                                <ArrowDown className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => removeInitiativeCard(idx)}
                                className="p-1.5 text-gray-400 hover:text-red-600 rounded-lg cursor-pointer"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                            <div>
                              <label className="block text-[11px] font-semibold text-[#666666] mb-1">Badge Tag</label>
                              <input
                                type="text"
                                value={card.badge || ''}
                                onChange={(e) => updateInitiativeCard(idx, 'badge', e.target.value)}
                                className="w-full px-3 py-1.5 rounded-lg border border-[#EEEEEE] bg-white text-xs font-semibold text-[#FB7336]"
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] font-semibold text-[#666666] mb-1">Category Filter Pill</label>
                              <input
                                type="text"
                                value={card.category || ''}
                                onChange={(e) => updateInitiativeCard(idx, 'category', e.target.value)}
                                className="w-full px-3 py-1.5 rounded-lg border border-[#EEEEEE] bg-white text-xs font-semibold"
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] font-semibold text-[#666666] mb-1">Initiative Title</label>
                              <input
                                type="text"
                                value={card.title || ''}
                                onChange={(e) => updateInitiativeCard(idx, 'title', e.target.value)}
                                className="w-full px-3 py-1.5 rounded-lg border border-[#EEEEEE] bg-white text-xs font-bold"
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] font-semibold text-[#666666] mb-1">Card Theme</label>
                              <select
                                value={card.theme || 'orange'}
                                onChange={(e) => updateInitiativeCard(idx, 'theme', e.target.value)}
                                className="w-full px-3 py-1.5 rounded-lg border border-[#EEEEEE] bg-white text-xs"
                              >
                                {CARD_THEMES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
                              </select>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            <div>
                              <label className="block text-[11px] font-semibold text-[#666666] mb-1">Subtitle</label>
                              <input
                                type="text"
                                value={card.subtitle || ''}
                                onChange={(e) => updateInitiativeCard(idx, 'subtitle', e.target.value)}
                                className="w-full px-3 py-1.5 rounded-lg border border-[#EEEEEE] bg-white text-xs italic"
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] font-semibold text-[#666666] mb-1">Feature Photo URL</label>
                              <div className="flex items-center gap-2">
                                {card.imageUrl && (
                                  <img src={card.imageUrl} alt={card.title} className="w-10 h-8 rounded object-cover border border-[#EEEEEE]" />
                                )}
                                <input
                                  type="text"
                                  value={card.imageUrl || ''}
                                  onChange={(e) => updateInitiativeCard(idx, 'imageUrl', e.target.value)}
                                  className="w-full px-3 py-1.5 rounded-lg border border-[#EEEEEE] bg-white text-xs font-mono"
                                />
                              </div>
                            </div>
                          </div>

                          <div>
                            <label className="block text-[11px] font-semibold text-[#666666] mb-1">Description</label>
                            <textarea
                              rows={2}
                              value={card.description || ''}
                              onChange={(e) => updateInitiativeCard(idx, 'description', e.target.value)}
                              className="w-full px-3 py-1.5 rounded-lg border border-[#EEEEEE] bg-white text-xs resize-none"
                            />
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            <div>
                              <label className="block text-[11px] font-semibold text-[#666666] mb-1">CTA Button Label</label>
                              <input
                                type="text"
                                value={card.ctaLabel || ''}
                                onChange={(e) => updateInitiativeCard(idx, 'ctaLabel', e.target.value)}
                                className="w-full px-3 py-1.5 rounded-lg border border-[#EEEEEE] bg-white text-xs font-semibold"
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] font-semibold text-[#666666] mb-1">CTA Link Route</label>
                              <input
                                type="text"
                                value={card.ctaLink || '/get-involved'}
                                onChange={(e) => updateInitiativeCard(idx, 'ctaLink', e.target.value)}
                                className="w-full px-3 py-1.5 rounded-lg border border-[#EEEEEE] bg-white text-xs font-mono"
                              />
                            </div>
                          </div>

                          {/* Bullet Points CRUD */}
                          <div className="pt-2 border-t border-[#EEEEEE] space-y-2">
                            <div className="flex items-center justify-between">
                              <span className="text-[11px] font-bold text-[#555555]">Bullet Points</span>
                              <button
                                type="button"
                                onClick={() => addInitBullet(idx)}
                                className="text-[11px] font-bold text-[#FB7336] hover:underline cursor-pointer"
                              >
                                + Add Bullet
                              </button>
                            </div>
                            {(card.bullets || []).map((b, bIdx) => (
                              <div key={bIdx} className="flex items-center gap-2">
                                <input
                                  type="text"
                                  value={b}
                                  onChange={(e) => updateInitBullet(idx, bIdx, e.target.value)}
                                  className="w-full px-3 py-1.5 rounded-lg border border-[#EEEEEE] bg-white text-xs"
                                />
                                <button
                                  type="button"
                                  onClick={() => removeInitBullet(idx, bIdx)}
                                  className="p-1 text-gray-400 hover:text-red-500 cursor-pointer"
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

          {/* ===============================================================
              TAB 3: SYSTEMIC DELIVERY & MINI STATS
              =============================================================== */}
          {activeTab === 'systemic' && (
            <div className="bg-white rounded-2xl border border-[#EEEEEE] shadow-sm overflow-hidden">
              <div className="px-6 py-4 bg-[#FFF9F5] border-b border-[#EEEEEE] flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <GradientIconBox icon={ShieldCheck} className="w-9 h-9 rounded-lg" iconClassName="w-4 h-4" />
                  <div>
                    <h2 className="text-base font-bold text-[#242424]">3. Systemic Delivery &amp; Mini Stats</h2>
                    <p className="text-xs text-[#666666]">Community spotlight split narrative, steps, photo, and the 6-stat mini grid.</p>
                  </div>
                </div>
                {renderSaveButton('systemic', 'Systemic Delivery & Mini Stats')}
              </div>

              <div className="p-6 space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#555555] mb-1.5">Pill Tag</label>
                    <input
                      type="text"
                      value={systemic.pillTag || ''}
                      onChange={(e) => updateSectionField('systemicDelivery', 'pillTag', e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl border border-[#EEEEEE] text-xs font-semibold text-[#FB7336]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#555555] mb-1.5">Heading</label>
                    <input
                      type="text"
                      value={systemic.heading || ''}
                      onChange={(e) => updateSectionField('systemicDelivery', 'heading', e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl border border-[#EEEEEE] text-sm font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#555555] mb-1.5">Accent Highlight Text</label>
                    <input
                      type="text"
                      value={systemic.accentHighlight || ''}
                      onChange={(e) => updateSectionField('systemicDelivery', 'accentHighlight', e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl border border-[#EEEEEE] text-sm font-bold italic text-[#FB7336]"
                    />
                  </div>
                  <div className="md:col-span-3">
                    <label className="block text-xs font-semibold text-[#555555] mb-1.5">Description</label>
                    <textarea
                      rows={2}
                      value={systemic.description || ''}
                      onChange={(e) => updateSectionField('systemicDelivery', 'description', e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl border border-[#EEEEEE] text-xs resize-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#555555] mb-1.5">CTA Link Label</label>
                    <input
                      type="text"
                      value={systemic.ctaLabel || ''}
                      onChange={(e) => updateSectionField('systemicDelivery', 'ctaLabel', e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl border border-[#EEEEEE] text-xs font-semibold"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#555555] mb-1.5">CTA URL</label>
                    <input
                      type="text"
                      value={systemic.ctaLink || '/impact'}
                      onChange={(e) => updateSectionField('systemicDelivery', 'ctaLink', e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl border border-[#EEEEEE] text-xs font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#555555] mb-1.5">Feature Photo URL</label>
                    <div className="flex items-center gap-2">
                      {systemic.featureImageUrl && (
                        <img src={systemic.featureImageUrl} alt="Systemic" className="w-10 h-8 rounded object-cover border border-[#EEEEEE]" />
                      )}
                      <input
                        type="text"
                        value={systemic.featureImageUrl || ''}
                        onChange={(e) => updateSectionField('systemicDelivery', 'featureImageUrl', e.target.value)}
                        className="w-full px-3.5 py-2 rounded-xl border border-[#EEEEEE] text-xs font-mono"
                      />
                    </div>
                  </div>
                </div>

                {/* Methodology Checklist Steps */}
                <div className="pt-4 border-t border-[#EEEEEE] space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-[#242424]">Methodology Highlights ({methodologyItems.length})</h3>
                    <button
                      type="button"
                      onClick={addMethodologyStep}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#FFF9F5] border border-[#FB7336]/30 text-[#FB7336] text-xs font-bold cursor-pointer"
                    >
                      <Plus className="w-3 h-3" /> Add Step
                    </button>
                  </div>
                  <div className="space-y-2">
                    {methodologyItems.map((step, idx) => (
                      <div key={step.id || idx} className="grid grid-cols-12 gap-2 items-center">
                        <input
                          type="text"
                          value={step.title || ''}
                          onChange={(e) => updateMethodologyStep(idx, 'title', e.target.value)}
                          placeholder="Step Title"
                          className="col-span-6 px-3 py-1.5 rounded-lg border border-[#EEEEEE] bg-[#FAFAFA] text-xs font-semibold"
                        />
                        <input
                          type="text"
                          value={step.highlightStat || ''}
                          onChange={(e) => updateMethodologyStep(idx, 'highlightStat', e.target.value)}
                          placeholder="Stat / Sublabel"
                          className="col-span-5 px-3 py-1.5 rounded-lg border border-[#EEEEEE] bg-[#FAFAFA] text-xs"
                        />
                        <button
                          type="button"
                          onClick={() => removeMethodologyStep(idx)}
                          className="col-span-1 text-gray-400 hover:text-red-500 flex justify-center cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 6-Stat Mini Grid CRUD */}
                <div className="pt-4 border-t border-[#EEEEEE] space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-[#242424]">6-Stat Mini Grid ({miniStats.length})</h3>
                    <button
                      type="button"
                      onClick={addMiniStat}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#FFF9F5] border border-[#FB7336]/30 text-[#FB7336] text-xs font-bold hover:bg-[#FFEAD0] cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" /> Add Stat
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    {miniStats.map((st, idx) => (
                      <div key={st.id || idx} className="p-4 rounded-xl bg-[#FAFAFA] border border-[#EEEEEE] space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-bold text-[#FB7336]">Stat #{idx + 1}</span>
                          <button type="button" onClick={() => removeMiniStat(idx)} className="text-gray-400 hover:text-red-600 cursor-pointer">
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <select
                          value={st.icon || 'Users'}
                          onChange={(e) => updateMiniStat(idx, 'icon', e.target.value)}
                          className="w-full px-2.5 py-1.5 rounded-lg border border-[#EEEEEE] bg-white text-xs"
                        >
                          {ICON_OPTIONS.map((i) => <option key={i} value={i}>{i}</option>)}
                        </select>
                        <input
                          type="text"
                          value={st.value || ''}
                          onChange={(e) => updateMiniStat(idx, 'value', e.target.value)}
                          placeholder="15,000+"
                          className="w-full px-3 py-1.5 rounded-lg border border-[#EEEEEE] bg-white text-xs font-bold"
                        />
                        <input
                          type="text"
                          value={st.label || ''}
                          onChange={(e) => updateMiniStat(idx, 'label', e.target.value)}
                          placeholder="Label"
                          className="w-full px-3 py-1.5 rounded-lg border border-[#EEEEEE] bg-white text-xs font-semibold"
                        />
                        <input
                          type="text"
                          value={st.subtext || ''}
                          onChange={(e) => updateMiniStat(idx, 'subtext', e.target.value)}
                          placeholder="Subtext"
                          className="w-full px-3 py-1.5 rounded-lg border border-[#EEEEEE] bg-white text-xs text-[#666666]"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ===============================================================
              TAB 4: QUOTE & BENTO PHOTO GRID
              =============================================================== */}
          {activeTab === 'bento' && (
            <div className="bg-white rounded-2xl border border-[#EEEEEE] shadow-sm overflow-hidden">
              <div className="px-6 py-4 bg-[#FFF9F5] border-b border-[#EEEEEE] flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <GradientIconBox icon={Quote} className="w-9 h-9 rounded-lg" iconClassName="w-4 h-4" />
                  <div>
                    <h2 className="text-base font-bold text-[#242424]">4. Quote &amp; Bento Photo Grid</h2>
                    <p className="text-xs text-[#666666]">Community quote section and Bento photo &amp; donate highlight cards.</p>
                  </div>
                </div>
                {renderSaveButton('bento', 'Quote & Bento Photo Grid')}
              </div>

              <div className="p-6 space-y-6">
                {/* Community Quote */}
                <div className="p-4 rounded-xl bg-[#FFF9F5] border border-[#EEEEEE] space-y-3">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#FB7336]">Field / Community Quote</h3>
                  <textarea
                    rows={2}
                    value={quoteSection.quote || ''}
                    onChange={(e) => updateSectionField('quoteSection', 'quote', e.target.value)}
                    placeholder="Quote text..."
                    className="w-full px-3.5 py-2 rounded-xl border border-[#EEEEEE] bg-white text-xs"
                  />
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <input
                      type="text"
                      value={quoteSection.authorName || ''}
                      onChange={(e) => updateSectionField('quoteSection', 'authorName', e.target.value)}
                      placeholder="Author Name"
                      className="px-3.5 py-2 rounded-xl border border-[#EEEEEE] bg-white text-xs font-bold"
                    />
                    <input
                      type="text"
                      value={quoteSection.authorRole || ''}
                      onChange={(e) => updateSectionField('quoteSection', 'authorRole', e.target.value)}
                      placeholder="Role / Designation"
                      className="px-3.5 py-2 rounded-xl border border-[#EEEEEE] bg-white text-xs"
                    />
                  </div>
                </div>

                {/* Donate Orange Box inside Bento Grid */}
                <div className="p-4 rounded-xl bg-[#FAFAFA] border border-[#EEEEEE] space-y-3">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#242424]">Bento Donate Card Copy</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <input
                      type="text"
                      value={bentoSection.donateHeading || ''}
                      onChange={(e) => updateSectionField('bentoSection', 'donateHeading', e.target.value)}
                      placeholder="Be a Part of the Change."
                      className="px-3 py-1.5 rounded-lg border border-[#EEEEEE] bg-white text-xs font-bold"
                    />
                    <input
                      type="text"
                      value={bentoSection.donateMetricText || ''}
                      onChange={(e) => updateSectionField('bentoSection', 'donateMetricText', e.target.value)}
                      placeholder="15,000+ reached across grassroots centers"
                      className="px-3 py-1.5 rounded-lg border border-[#EEEEEE] bg-white text-xs"
                    />
                    <input
                      type="text"
                      value={bentoSection.donateButtonLabel || ''}
                      onChange={(e) => updateSectionField('bentoSection', 'donateButtonLabel', e.target.value)}
                      placeholder="Donate Now"
                      className="px-3 py-1.5 rounded-lg border border-[#EEEEEE] bg-white text-xs font-semibold"
                    />
                  </div>
                </div>

                {/* Bento Cards CRUD */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-[#242424]">Bento Photo &amp; Highlight Cards ({bentoCards.length})</h3>
                    <button
                      type="button"
                      onClick={addBentoCard}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#FFF9F5] border border-[#FB7336]/30 text-[#FB7336] text-xs font-bold hover:bg-[#FFEAD0] cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" /> Add Bento Card
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {bentoCards.map((card, idx) => (
                      <div key={card.id || idx} className="p-4 rounded-xl bg-[#FAFAFA] border border-[#EEEEEE] space-y-2.5">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-[#FB7336]">Bento Card #{idx + 1}</span>
                          <button type="button" onClick={() => removeBentoCard(idx)} className="text-gray-400 hover:text-red-600 cursor-pointer">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                        <div className="flex items-center gap-2">
                          {card.imageUrl && (
                            <img src={card.imageUrl} alt={card.title} className="w-10 h-10 rounded object-cover border border-[#EEEEEE]" />
                          )}
                          <input
                            type="text"
                            value={card.imageUrl || ''}
                            onChange={(e) => updateBentoCard(idx, 'imageUrl', e.target.value)}
                            placeholder="Photo URL"
                            className="w-full px-3 py-1.5 rounded-lg border border-[#EEEEEE] bg-white text-xs font-mono"
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <input
                            type="text"
                            value={card.tag || ''}
                            onChange={(e) => updateBentoCard(idx, 'tag', e.target.value)}
                            placeholder="Tag / Label"
                            className="px-3 py-1.5 rounded-lg border border-[#EEEEEE] bg-white text-xs font-semibold text-[#FB7336]"
                          />
                          <input
                            type="text"
                            value={card.metricLabel || ''}
                            onChange={(e) => updateBentoCard(idx, 'metricLabel', e.target.value)}
                            placeholder="Optional Highlight Metric"
                            className="px-3 py-1.5 rounded-lg border border-[#EEEEEE] bg-white text-xs"
                          />
                        </div>
                        <input
                          type="text"
                          value={card.title || ''}
                          onChange={(e) => updateBentoCard(idx, 'title', e.target.value)}
                          placeholder="Caption / Title"
                          className="w-full px-3 py-1.5 rounded-lg border border-[#EEEEEE] bg-white text-xs font-bold"
                        />
                        <div className="grid grid-cols-2 gap-2">
                          <input
                            type="text"
                            value={card.ctaLabel || ''}
                            onChange={(e) => updateBentoCard(idx, 'ctaLabel', e.target.value)}
                            placeholder="CTA Label (optional)"
                            className="px-3 py-1.5 rounded-lg border border-[#EEEEEE] bg-white text-xs"
                          />
                          <input
                            type="text"
                            value={card.ctaLink || ''}
                            onChange={(e) => updateBentoCard(idx, 'ctaLink', e.target.value)}
                            placeholder="/initiatives"
                            className="px-3 py-1.5 rounded-lg border border-[#EEEEEE] bg-white text-xs font-mono"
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
              TAB 5: GET INVOLVED & BOTTOM CTA
              =============================================================== */}
          {activeTab === 'cta' && (
            <div className="bg-white rounded-2xl border border-[#EEEEEE] shadow-sm overflow-hidden">
              <div className="px-6 py-4 bg-[#FFF9F5] border-b border-[#EEEEEE] flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <GradientIconBox icon={Megaphone} className="w-9 h-9 rounded-lg" iconClassName="w-4 h-4" />
                  <div>
                    <h2 className="text-base font-bold text-[#242424]">5. Get Involved &amp; Bottom CTA</h2>
                    <p className="text-xs text-[#666666]">Full-width movement CTA banner synced directly with /initiatives.</p>
                  </div>
                </div>
                {renderSaveButton('cta', 'Bottom CTA')}
              </div>

              <div className="p-6 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#555555] mb-1.5">Pill Tag</label>
                    <input
                      type="text"
                      value={bottomCta.pillTag || ''}
                      onChange={(e) => updateSectionField('bottomCta', 'pillTag', e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl border border-[#EEEEEE] text-xs font-semibold text-[#FB7336]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#555555] mb-1.5">Main Headline</label>
                    <input
                      type="text"
                      value={bottomCta.headline || ''}
                      onChange={(e) => updateSectionField('bottomCta', 'headline', e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl border border-[#EEEEEE] text-sm font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#555555] mb-1.5">Background / Accent Style</label>
                    <select
                      value={bottomCta.accentStyle || 'gradient'}
                      onChange={(e) => updateSectionField('bottomCta', 'accentStyle', e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl border border-[#EEEEEE] text-xs"
                    >
                      {CTA_STYLES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#555555] mb-1.5">Subheading</label>
                  <textarea
                    rows={3}
                    value={bottomCta.description || ''}
                    onChange={(e) => updateSectionField('bottomCta', 'description', e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-[#EEEEEE] text-xs resize-none"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 rounded-xl bg-[#FAFAFA] border border-[#EEEEEE] space-y-2">
                    <span className="text-xs font-bold text-[#FB7336]">Primary Button</span>
                    <input
                      type="text"
                      value={bottomCta.primaryBtnLabel || ''}
                      onChange={(e) => updateSectionField('bottomCta', 'primaryBtnLabel', e.target.value)}
                      className="w-full px-3 py-1.5 rounded-lg border border-[#EEEEEE] bg-white text-xs font-semibold"
                    />
                    <input
                      type="text"
                      value={bottomCta.primaryBtnLink || '/get-involved'}
                      onChange={(e) => updateSectionField('bottomCta', 'primaryBtnLink', e.target.value)}
                      className="w-full px-3 py-1.5 rounded-lg border border-[#EEEEEE] bg-white text-xs font-mono"
                    />
                  </div>
                  <div className="p-4 rounded-xl bg-[#FAFAFA] border border-[#EEEEEE] space-y-2">
                    <span className="text-xs font-bold text-[#242424]">Secondary Button</span>
                    <input
                      type="text"
                      value={bottomCta.secondaryBtnLabel || ''}
                      onChange={(e) => updateSectionField('bottomCta', 'secondaryBtnLabel', e.target.value)}
                      className="w-full px-3 py-1.5 rounded-lg border border-[#EEEEEE] bg-white text-xs font-semibold"
                    />
                    <input
                      type="text"
                      value={bottomCta.secondaryBtnLink || '#donate'}
                      onChange={(e) => updateSectionField('bottomCta', 'secondaryBtnLink', e.target.value)}
                      placeholder="Route or #donate"
                      className="w-full px-3 py-1.5 rounded-lg border border-[#EEEEEE] bg-white text-xs font-mono"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
