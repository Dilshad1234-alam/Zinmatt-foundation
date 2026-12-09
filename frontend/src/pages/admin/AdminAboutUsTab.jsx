import React, { useState, useEffect } from 'react';
import api from '../../lib/api';
import {
  ChevronRight,
  Clock,
  Layout,
  Target,
  Sparkles,
  Award,
  Users,
  Megaphone,
  RefreshCw,
  CheckCircle2,
  Trash2,
  Plus,
  Image as ImageIcon,
  Eye,
  HeartHandshake,
  ShieldCheck,
  TrendingUp,
  BookOpen,
  Compass,
  Calendar,
  ExternalLink,
  Save,
  ArrowUp,
  ArrowDown,
  X,
  Download,
} from 'lucide-react';
import GradientIconBox from '../../components/ui/GradientIconBox';
import { useDeleteConfirm } from '../../components/ui/DeleteConfirmModal';

const ICON_OPTIONS = [
  'Target',
  'Eye',
  'HeartHandshake',
  'Compass',
  'ShieldCheck',
  'Sparkles',
  'BookOpen',
  'TrendingUp',
  'Award',
  'Calendar',
  'Users',
];

function getInitials(name = '') {
  return String(name || 'Z')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('');
}

export default function AdminAboutUsTab({
  setActiveNav,
  aboutAutoSavedTime = 'Synced with MongoDB',
  aboutLastPublishedTime,
  showToast,
  aboutConfig: externalAboutConfig,
  setAboutConfig: externalSetAboutConfig,
  handleSaveAndPublishAbout,
}) {
  const { confirmDelete } = useDeleteConfirm();
  const [activeTab, setActiveTab] = useState('hero');
  const [savingSection, setSavingSection] = useState(null);
  const [savedSection, setSavedSection] = useState(null);
  const [internalAboutConfig, setInternalAboutConfig] = useState({});

  const aboutConfig = externalAboutConfig || internalAboutConfig;
  const setAboutConfig = externalSetAboutConfig || setInternalAboutConfig;

  useEffect(() => {
    let isMounted = true;
    api
      .get('/api/admin/about-config')
      .then((res) => {
        if (isMounted && res?.config) {
          setAboutConfig(res.config);
        }
      })
      .catch((err) => {
        console.warn('[AdminAboutUsTab] Could not load live about-config:', err);
      });
    return () => {
      isMounted = false;
    };
  }, [setAboutConfig]);

  // Direct MongoDB section accessors (no stale fallback array injection)
  const hero = aboutConfig.hero || {};
  const philosophy = aboutConfig.philosophy || {};
  const philosophyCards = Array.isArray(philosophy.cards) ? philosophy.cards : [];
  const milestonesSection = aboutConfig.milestonesSection || {};
  const milestones = Array.isArray(milestonesSection.milestones) ? milestonesSection.milestones : [];
  const actionPillarsSection = aboutConfig.actionPillarsSection || {};
  const pillars = Array.isArray(actionPillarsSection.pillars) ? actionPillarsSection.pillars : [];
  const governance = aboutConfig.governance || {};
  const segments = Array.isArray(governance.segments) ? governance.segments : [];
  const complianceCards = Array.isArray(governance.complianceCards) ? governance.complianceCards : [];
  const teamSection = aboutConfig.teamSection || {};
  const teamMembers = Array.isArray(teamSection.teamMembers) ? teamSection.teamMembers : [];
  const bottomCta = aboutConfig.bottomCta || {};

  // Save directly to MongoDB and refresh Admin state from saved DB response
  const handleSaveSection = async (secKey, secLabel) => {
    try {
      setSavingSection(secKey);
      const res = await api.put('/api/admin/about-config', { ...aboutConfig });
      if (res && res.config) {
        setAboutConfig(res.config);
      }
      setSavedSection(secKey);
      setTimeout(() => {
        setSavedSection((prev) => (prev === secKey ? null : prev));
      }, 3000);
      showToast?.(`${secLabel} saved to MongoDB & synced live!`);
    } catch (err) {
      console.error(`[Save ${secKey} error]`, err);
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
    setAboutConfig((prev) => ({
      ...prev,
      [section]: { ...(prev[section] || {}), [field]: value },
    }));
  };

  // =========================================================================
  // TAB 2: PHILOSOPHY CARDS CRUD + REORDER
  // =========================================================================
  const addPhilosophyCard = () => {
    setAboutConfig((prev) => ({
      ...prev,
      philosophy: {
        ...(prev.philosophy || {}),
        cards: [
          ...(prev.philosophy?.cards || []),
          {
            id: `phil-${Date.now()}`,
            tag: 'CORE PILLAR',
            title: 'New Pillar',
            highlightWord: 'Pillar',
            description: 'Enter pillar narrative description.',
            linkLabel: 'Explore Our Initiatives',
            linkTo: '/initiatives',
            icon: 'Compass',
            imageUrl: '',
          },
        ],
      },
    }));
  };

  const updatePhilosophyCard = (idx, field, val) => {
    setAboutConfig((prev) => {
      const next = [...(prev.philosophy?.cards || [])];
      if (next[idx]) next[idx] = { ...next[idx], [field]: val };
      return { ...prev, philosophy: { ...(prev.philosophy || {}), cards: next } };
    });
  };

  const movePhilosophyCard = (idx, dir) => {
    setAboutConfig((prev) => {
      const next = [...(prev.philosophy?.cards || [])];
      const target = idx + dir;
      if (target < 0 || target >= next.length) return prev;
      const [moved] = next.splice(idx, 1);
      next.splice(target, 0, moved);
      return { ...prev, philosophy: { ...(prev.philosophy || {}), cards: next } };
    });
  };

  const removePhilosophyCard = (idx) => {
    const label = philosophyCards[idx]?.title || `Card #${idx + 1}`;
    confirmDelete({
      title: 'Delete Philosophy Card',
      itemName: label,
      confirmText: 'Yes, Delete',
      cancelText: 'No, Cancel',
      onConfirm: () => {
        setAboutConfig((prev) => {
          const next = [...(prev.philosophy?.cards || [])];
          next.splice(idx, 1);
          return { ...prev, philosophy: { ...(prev.philosophy || {}), cards: next } };
        });
        showToast?.('Card removed — click Save Section to persist');
      },
    });
  };

  // =========================================================================
  // TAB 3: MILESTONES CRUD
  // =========================================================================
  const addMilestone = () => {
    setAboutConfig((prev) => ({
      ...prev,
      milestonesSection: {
        ...(prev.milestonesSection || {}),
        milestones: [
          ...(prev.milestonesSection?.milestones || []),
          {
            id: `mile-${Date.now()}`,
            year: '2026',
            title: 'New Milestone',
            description: 'Describe this journey milestone.',
            footerStat: 'Active Impact',
            icon: 'Sparkles',
          },
        ],
      },
    }));
  };

  const updateMilestone = (idx, field, val) => {
    setAboutConfig((prev) => {
      const next = [...(prev.milestonesSection?.milestones || [])];
      if (next[idx]) next[idx] = { ...next[idx], [field]: val };
      return { ...prev, milestonesSection: { ...(prev.milestonesSection || {}), milestones: next } };
    });
  };

  const removeMilestone = (idx) => {
    const label = milestones[idx]?.title || `Milestone #${idx + 1}`;
    confirmDelete({
      title: 'Delete Milestone',
      itemName: label,
      confirmText: 'Yes, Delete',
      cancelText: 'No, Cancel',
      onConfirm: () => {
        setAboutConfig((prev) => {
          const next = [...(prev.milestonesSection?.milestones || [])];
          next.splice(idx, 1);
          return { ...prev, milestonesSection: { ...(prev.milestonesSection || {}), milestones: next } };
        });
        showToast?.('Milestone removed — click Save Section to persist');
      },
    });
  };

  // =========================================================================
  // TAB 4: ACTION PILLARS ACCORDION TRACKS CRUD
  // =========================================================================
  const addTrack = () => {
    setAboutConfig((prev) => ({
      ...prev,
      actionPillarsSection: {
        ...(prev.actionPillarsSection || {}),
        pillars: [
          ...(prev.actionPillarsSection?.pillars || []),
          {
            id: `track-${Date.now()}`,
            badge: `Pillar ${String((prev.actionPillarsSection?.pillars?.length || 0) + 1).padStart(2, '0')}`,
            title: 'New Intervention Track',
            description: 'Describe the community impact of this intervention track.',
            bullets: ['Direct community field outreach', 'Verified monthly tracking'],
            imageUrl: '',
          },
        ],
      },
    }));
  };

  const updateTrack = (idx, field, val) => {
    setAboutConfig((prev) => {
      const next = [...(prev.actionPillarsSection?.pillars || [])];
      if (next[idx]) next[idx] = { ...next[idx], [field]: val };
      return { ...prev, actionPillarsSection: { ...(prev.actionPillarsSection || {}), pillars: next } };
    });
  };

  const addTrackBullet = (trackIdx) => {
    setAboutConfig((prev) => {
      const next = [...(prev.actionPillarsSection?.pillars || [])];
      if (next[trackIdx]) {
        const bullets = [...(next[trackIdx].bullets || []), 'New impact highlight'];
        next[trackIdx] = { ...next[trackIdx], bullets };
      }
      return { ...prev, actionPillarsSection: { ...(prev.actionPillarsSection || {}), pillars: next } };
    });
  };

  const updateTrackBullet = (trackIdx, bulletIdx, val) => {
    setAboutConfig((prev) => {
      const next = [...(prev.actionPillarsSection?.pillars || [])];
      if (next[trackIdx]) {
        const bullets = [...(next[trackIdx].bullets || [])];
        bullets[bulletIdx] = val;
        next[trackIdx] = { ...next[trackIdx], bullets };
      }
      return { ...prev, actionPillarsSection: { ...(prev.actionPillarsSection || {}), pillars: next } };
    });
  };

  const removeTrackBullet = (trackIdx, bulletIdx) => {
    setAboutConfig((prev) => {
      const next = [...(prev.actionPillarsSection?.pillars || [])];
      if (next[trackIdx]) {
        const bullets = [...(next[trackIdx].bullets || [])];
        bullets.splice(bulletIdx, 1);
        next[trackIdx] = { ...next[trackIdx], bullets };
      }
      return { ...prev, actionPillarsSection: { ...(prev.actionPillarsSection || {}), pillars: next } };
    });
  };

  const removeTrack = (idx) => {
    const label = pillars[idx]?.title || `Track #${idx + 1}`;
    confirmDelete({
      title: 'Delete Intervention Track',
      itemName: label,
      confirmText: 'Yes, Delete',
      cancelText: 'No, Cancel',
      onConfirm: () => {
        setAboutConfig((prev) => {
          const next = [...(prev.actionPillarsSection?.pillars || [])];
          next.splice(idx, 1);
          return { ...prev, actionPillarsSection: { ...(prev.actionPillarsSection || {}), pillars: next } };
        });
        showToast?.('Track removed — click Save Section to persist');
      },
    });
  };

  // =========================================================================
  // TAB 5: GOVERNANCE SEGMENTS & COMPLIANCE CARDS CRUD
  // =========================================================================
  const addSegment = () => {
    setAboutConfig((prev) => ({
      ...prev,
      governance: {
        ...(prev.governance || {}),
        segments: [
          ...(prev.governance?.segments || []),
          { id: `seg-${Date.now()}`, label: 'New Allocation', percent: 5, color: '#FB7336' },
        ],
      },
    }));
  };

  const updateSegment = (idx, field, val) => {
    setAboutConfig((prev) => {
      const next = [...(prev.governance?.segments || [])];
      if (next[idx]) next[idx] = { ...next[idx], [field]: field === 'percent' ? Number(val) : val };
      return { ...prev, governance: { ...(prev.governance || {}), segments: next } };
    });
  };

  const removeSegment = (idx) => {
    setAboutConfig((prev) => {
      const next = [...(prev.governance?.segments || [])];
      next.splice(idx, 1);
      return { ...prev, governance: { ...(prev.governance || {}), segments: next } };
    });
  };

  const updateComplianceCard = (idx, field, val) => {
    setAboutConfig((prev) => {
      const next = [...(prev.governance?.complianceCards || [])];
      if (next[idx]) next[idx] = { ...next[idx], [field]: val };
      return { ...prev, governance: { ...(prev.governance || {}), complianceCards: next } };
    });
  };

  const addComplianceCard = () => {
    setAboutConfig((prev) => ({
      ...prev,
      governance: {
        ...(prev.governance || {}),
        complianceCards: [
          ...(prev.governance?.complianceCards || []),
          {
            id: `comp-${Date.now()}`,
            title: 'New Compliance Record',
            description: 'Audited statutory registration.',
            badge: 'Verified',
            code: 'Govt. Certified',
            icon: 'ShieldCheck',
          },
        ],
      },
    }));
  };

  const removeComplianceCard = (idx) => {
    setAboutConfig((prev) => {
      const next = [...(prev.governance?.complianceCards || [])];
      next.splice(idx, 1);
      return { ...prev, governance: { ...(prev.governance || {}), complianceCards: next } };
    });
  };

  // =========================================================================
  // TAB 6: TEAM MEMBERS CRUD
  // =========================================================================
  const addTeamMember = () => {
    setAboutConfig((prev) => ({
      ...prev,
      teamSection: {
        ...(prev.teamSection || {}),
        teamMembers: [
          ...(prev.teamSection?.teamMembers || []),
          {
            id: `tm-${Date.now()}`,
            name: 'New Team Member',
            role: 'Community Coordinator',
            locationTag: 'Field Hub',
            avatarUrl: '',
          },
        ],
      },
    }));
  };

  const updateTeamMember = (idx, field, val) => {
    setAboutConfig((prev) => {
      const next = [...(prev.teamSection?.teamMembers || [])];
      if (next[idx]) next[idx] = { ...next[idx], [field]: val };
      return { ...prev, teamSection: { ...(prev.teamSection || {}), teamMembers: next } };
    });
  };

  const removeTeamMember = (idx) => {
    const label = teamMembers[idx]?.name || `Member #${idx + 1}`;
    confirmDelete({
      title: 'Delete Team Member',
      itemName: label,
      confirmText: 'Yes, Delete',
      cancelText: 'No, Cancel',
      onConfirm: () => {
        setAboutConfig((prev) => {
          const next = [...(prev.teamSection?.teamMembers || [])];
          next.splice(idx, 1);
          return { ...prev, teamSection: { ...(prev.teamSection || {}), teamMembers: next } };
        });
        showToast?.('Team member removed — click Save Section to persist');
      },
    });
  };

  const filterTabs = [
    { id: 'hero', label: '1. Hero Banner' },
    { id: 'philosophy', label: '2. Philosophy' },
    { id: 'milestones', label: '3. Milestones' },
    { id: 'action_pillars', label: '4. Action Pillars' },
    { id: 'governance', label: '5. Governance' },
    { id: 'team', label: '6. Team & Volunteers' },
    { id: 'bottom_cta', label: '7. Bottom CTA' },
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
          <span className="text-[#242424]">About Us Page Manager</span>
          <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 font-semibold">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            Synced with MongoDB
          </span>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap text-xs">
          <span className="text-gray-500 flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-emerald-600" />
            {aboutAutoSavedTime || aboutLastPublishedTime}
          </span>
          <a
            href="/about"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#EEEEEE] bg-white hover:bg-[#FFF9F5] text-[#242424] font-semibold transition-colors"
          >
            <ExternalLink className="w-3.5 h-3.5 text-[#FB7336]" />
            Preview Live Site
          </a>
          <button
            type="button"
            onClick={() => (handleSaveAndPublishAbout ? handleSaveAndPublishAbout() : handleSaveSection('all', 'About Us Page'))}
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
          TAB 1: HERO BANNER
          =================================================================== */}
      {activeTab === 'hero' && (
        <div className="bg-white rounded-2xl border border-[#EEEEEE] shadow-sm overflow-hidden">
          <div className="px-6 py-4 bg-[#FFF9F5] border-b border-[#EEEEEE] flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <GradientIconBox icon={Layout} className="w-9 h-9 rounded-lg" iconClassName="w-4 h-4" />
              <div>
                <h2 className="text-base font-bold text-[#242424]">1. Hero Banner</h2>
                <p className="text-xs text-[#666666]">Hero copy, background photo, mission narrative, and wide storyboard banner below.</p>
              </div>
            </div>
            {renderSaveButton('hero', 'Hero Banner')}
          </div>

          <div className="p-6 space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#555555] mb-1.5">Small Accent Tag</label>
                <input
                  type="text"
                  value={hero.accentLabel || ''}
                  onChange={(e) => updateSectionField('hero', 'accentLabel', e.target.value)}
                  placeholder="ABOUT ZINMATT FOUNDATION"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#EEEEEE] text-xs font-semibold text-[#FB7336] uppercase"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#555555] mb-1.5">Main Editorial Headline</label>
                <input
                  type="text"
                  value={hero.headline || ''}
                  onChange={(e) => updateSectionField('hero', 'headline', e.target.value)}
                  placeholder="Creating Opportunities."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#EEEEEE] text-sm font-bold text-[#242424]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#555555] mb-1.5">Highlight Text (Orange Italic)</label>
                <input
                  type="text"
                  value={hero.highlightText || ''}
                  onChange={(e) => updateSectionField('hero', 'highlightText', e.target.value)}
                  placeholder="Spreading Hope."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#EEEEEE] text-sm font-bold italic text-[#FB7336]"
                />
              </div>
            </div>

            <div>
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

            <div>
              <label className="block text-xs font-semibold text-[#555555] mb-1.5">Centered Foundation Subheadline / Mission Narrative</label>
              <textarea
                rows={3}
                value={hero.subheadline || ''}
                onChange={(e) => updateSectionField('hero', 'subheadline', e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#EEEEEE] text-xs text-[#444444]"
              />
            </div>

            <div className="p-4 rounded-xl bg-[#FFF9F5] border border-[#EEEEEE] space-y-3">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <label className="text-xs font-bold text-[#242424]">Wide Editorial Storyboard Banner Photo URL</label>
                <button
                  type="button"
                  onClick={() => updateSectionField('hero', 'storyBannerUrl', 'https://ik.imagekit.io/Dilshad/Zinmatt-Foundation/banner3.png')}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-white border border-[#FB7336]/30 text-[#FB7336] text-xs font-bold hover:bg-[#FFEAD0] cursor-pointer"
                >
                  <ImageIcon className="w-3.5 h-3.5" /> Reset Photo
                </button>
              </div>
              <div className="flex items-center gap-3">
                {hero.storyBannerUrl && (
                  <img src={hero.storyBannerUrl} alt="Storyboard" className="w-20 h-12 rounded-lg object-cover border border-[#EEEEEE]" />
                )}
                <input
                  type="text"
                  value={hero.storyBannerUrl || ''}
                  onChange={(e) => updateSectionField('hero', 'storyBannerUrl', e.target.value)}
                  placeholder="https://ik.imagekit.io/..."
                  className="w-full px-3.5 py-2 rounded-xl border border-[#EEEEEE] bg-white text-xs font-mono"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================
          TAB 2: PHILOSOPHY (ALTERNATING SPLIT CARDS)
          =================================================================== */}
      {activeTab === 'philosophy' && (
        <div className="bg-white rounded-2xl border border-[#EEEEEE] shadow-sm overflow-hidden">
          <div className="px-6 py-4 bg-[#FFF9F5] border-b border-[#EEEEEE] flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <GradientIconBox icon={Target} className="w-9 h-9 rounded-lg" iconClassName="w-4 h-4" />
              <div>
                <h2 className="text-base font-bold text-[#242424]">2. Philosophy (Alternating Split Cards)</h2>
                <p className="text-xs text-[#666666]">Add, edit, reorder, or delete Mission, Vision, Values & Approach split cards.</p>
              </div>
            </div>
            {renderSaveButton('philosophy', 'Philosophy')}
          </div>

          <div className="p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#242424]">Split Cards ({philosophyCards.length})</h3>
              <button
                type="button"
                onClick={addPhilosophyCard}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#FFF9F5] border border-[#FB7336]/30 text-[#FB7336] text-xs font-bold hover:bg-[#FFEAD0] cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Add Philosophy Card
              </button>
            </div>

            {philosophyCards.length === 0 ? (
              <div className="p-6 rounded-xl bg-[#FAFAFA] border border-dashed border-[#DDDDDD] text-center text-xs text-[#777777]">
                No philosophy cards configured. Click &ldquo;+ Add Philosophy Card&rdquo; to create one.
              </div>
            ) : (
              <div className="space-y-4">
                {philosophyCards.map((card, idx) => (
                  <div key={card.id || idx} className="p-5 rounded-2xl bg-[#FAFAFA] border border-[#EEEEEE] space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[#FB7336]">Split Card #{idx + 1}</span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => movePhilosophyCard(idx, -1)}
                          disabled={idx === 0}
                          className="p-1.5 rounded-lg text-gray-500 hover:bg-white disabled:opacity-30 cursor-pointer"
                          title="Move Up"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => movePhilosophyCard(idx, 1)}
                          disabled={idx === philosophyCards.length - 1}
                          className="p-1.5 rounded-lg text-gray-500 hover:bg-white disabled:opacity-30 cursor-pointer"
                          title="Move Down"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => removePhilosophyCard(idx)}
                          className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                          title="Delete Card"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                      <div>
                        <label className="block text-[11px] font-semibold text-[#666666] mb-1">Pill Tag</label>
                        <input
                          type="text"
                          value={card.tag || card.badge || ''}
                          onChange={(e) => updatePhilosophyCard(idx, 'tag', e.target.value)}
                          className="w-full px-3 py-1.5 rounded-lg border border-[#EEEEEE] bg-white text-xs font-semibold text-[#FB7336]"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-[#666666] mb-1">Title</label>
                        <input
                          type="text"
                          value={card.title || ''}
                          onChange={(e) => updatePhilosophyCard(idx, 'title', e.target.value)}
                          className="w-full px-3 py-1.5 rounded-lg border border-[#EEEEEE] bg-white text-xs font-bold"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-[#666666] mb-1">Orange Highlight Word</label>
                        <input
                          type="text"
                          value={card.highlightWord || ''}
                          onChange={(e) => updatePhilosophyCard(idx, 'highlightWord', e.target.value)}
                          placeholder="Mission"
                          className="w-full px-3 py-1.5 rounded-lg border border-[#EEEEEE] bg-white text-xs font-bold italic text-[#FB7336]"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-[#666666] mb-1">Icon</label>
                        <select
                          value={card.icon || 'Target'}
                          onChange={(e) => updatePhilosophyCard(idx, 'icon', e.target.value)}
                          className="w-full px-3 py-1.5 rounded-lg border border-[#EEEEEE] bg-white text-xs"
                        >
                          {ICON_OPTIONS.map((i) => (
                            <option key={i} value={i}>{i}</option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-[#666666] mb-1">Description Paragraph</label>
                      <textarea
                        rows={2}
                        value={card.description || ''}
                        onChange={(e) => updatePhilosophyCard(idx, 'description', e.target.value)}
                        className="w-full px-3 py-1.5 rounded-lg border border-[#EEEEEE] bg-white text-xs"
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      <div>
                        <label className="block text-[11px] font-semibold text-[#666666] mb-1">CTA Link Label</label>
                        <input
                          type="text"
                          value={card.linkLabel || card.linkText || ''}
                          onChange={(e) => updatePhilosophyCard(idx, 'linkLabel', e.target.value)}
                          className="w-full px-3 py-1.5 rounded-lg border border-[#EEEEEE] bg-white text-xs font-semibold"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-[#666666] mb-1">Route URL</label>
                        <input
                          type="text"
                          value={card.linkTo || '/initiatives'}
                          onChange={(e) => updatePhilosophyCard(idx, 'linkTo', e.target.value)}
                          className="w-full px-3 py-1.5 rounded-lg border border-[#EEEEEE] bg-white text-xs font-mono"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-[#666666] mb-1">Feature Photo URL</label>
                        <div className="flex items-center gap-2">
                          {card.imageUrl && (
                            <img src={card.imageUrl} alt={card.title} className="w-9 h-8 rounded object-cover border border-[#EEEEEE]" />
                          )}
                          <input
                            type="text"
                            value={card.imageUrl || ''}
                            onChange={(e) => updatePhilosophyCard(idx, 'imageUrl', e.target.value)}
                            className="w-full px-3 py-1.5 rounded-lg border border-[#EEEEEE] bg-white text-xs font-mono"
                          />
                        </div>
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
          TAB 3: MILESTONES (4-COLUMN TIMELINE CARDS)
          =================================================================== */}
      {activeTab === 'milestones' && (
        <div className="bg-white rounded-2xl border border-[#EEEEEE] shadow-sm overflow-hidden">
          <div className="px-6 py-4 bg-[#FFF9F5] border-b border-[#EEEEEE] flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <GradientIconBox icon={Sparkles} className="w-9 h-9 rounded-lg" iconClassName="w-4 h-4" />
              <div>
                <h2 className="text-base font-bold text-[#242424]">3. Milestones (4-Column Journey Timeline)</h2>
                <p className="text-xs text-[#666666]">Timeline cards rendered below the Action Pillars band on /about.</p>
              </div>
            </div>
            {renderSaveButton('milestones', 'Milestones')}
          </div>

          <div className="p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#242424]">Timeline Cards ({milestones.length})</h3>
              <button
                type="button"
                onClick={addMilestone}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#FFF9F5] border border-[#FB7336]/30 text-[#FB7336] text-xs font-bold hover:bg-[#FFEAD0] cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Add Milestone
              </button>
            </div>

            {milestones.length === 0 ? (
              <div className="p-6 rounded-xl bg-[#FAFAFA] border border-dashed border-[#DDDDDD] text-center text-xs text-[#777777]">
                No milestones configured. Click &ldquo;+ Add Milestone&rdquo; to create one.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {milestones.map((m, idx) => (
                  <div key={m.id || idx} className="p-4 rounded-xl bg-[#FAFAFA] border border-[#EEEEEE] space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[#FB7336]">Milestone #{idx + 1}</span>
                      <button
                        type="button"
                        onClick={() => removeMilestone(idx)}
                        className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      <div>
                        <label className="block text-[11px] font-semibold text-[#666666] mb-1">Year Badge</label>
                        <input
                          type="text"
                          value={m.year || ''}
                          onChange={(e) => updateMilestone(idx, 'year', e.target.value)}
                          className="w-full px-3 py-1.5 rounded-lg border border-[#EEEEEE] bg-white text-xs font-bold text-[#FB7336]"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-[#666666] mb-1">Icon</label>
                        <select
                          value={m.icon || 'Sparkles'}
                          onChange={(e) => updateMilestone(idx, 'icon', e.target.value)}
                          className="w-full px-2.5 py-1.5 rounded-lg border border-[#EEEEEE] bg-white text-xs"
                        >
                          {ICON_OPTIONS.map((i) => (
                            <option key={i} value={i}>{i}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-[#666666] mb-1">Title</label>
                        <input
                          type="text"
                          value={m.title || ''}
                          onChange={(e) => updateMilestone(idx, 'title', e.target.value)}
                          className="w-full px-3 py-1.5 rounded-lg border border-[#EEEEEE] bg-white text-xs font-bold"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-[#666666] mb-1">Description</label>
                      <textarea
                        rows={2}
                        value={m.description || ''}
                        onChange={(e) => updateMilestone(idx, 'description', e.target.value)}
                        className="w-full px-3 py-1.5 rounded-lg border border-[#EEEEEE] bg-white text-xs resize-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-[#666666] mb-1">Bottom Metric Footer</label>
                      <input
                        type="text"
                        value={m.footerStat || m.metric || ''}
                        onChange={(e) => updateMilestone(idx, 'footerStat', e.target.value)}
                        className="w-full px-3 py-1.5 rounded-lg border border-[#EEEEEE] bg-white text-xs font-semibold"
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ===================================================================
          TAB 4: ACTION PILLARS (ORANGE ACCORDION + TALL PHOTO)
          =================================================================== */}
      {activeTab === 'action_pillars' && (
        <div className="bg-white rounded-2xl border border-[#EEEEEE] shadow-sm overflow-hidden">
          <div className="px-6 py-4 bg-[#FFF9F5] border-b border-[#EEEEEE] flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <GradientIconBox icon={Award} className="w-9 h-9 rounded-lg" iconClassName="w-4 h-4" />
              <div>
                <h2 className="text-base font-bold text-[#242424]">4. Action Pillars (Orange Accordion &amp; Feature Photo)</h2>
                <p className="text-xs text-[#666666]">Section header, orange accordion intro card, feature photo, and intervention tracks.</p>
              </div>
            </div>
            {renderSaveButton('action_pillars', 'Action Pillars')}
          </div>

          <div className="p-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#555555] mb-1.5">Pill Tag</label>
                <input
                  type="text"
                  value={actionPillarsSection.pillTag || ''}
                  onChange={(e) => updateSectionField('actionPillarsSection', 'pillTag', e.target.value)}
                  placeholder="ACTION PILLARS"
                  className="w-full px-3.5 py-2 rounded-xl border border-[#EEEEEE] text-xs font-semibold text-[#FB7336]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#555555] mb-1.5">Heading</label>
                <input
                  type="text"
                  value={actionPillarsSection.heading || ''}
                  onChange={(e) => updateSectionField('actionPillarsSection', 'heading', e.target.value)}
                  placeholder="Action Pillars Driving"
                  className="w-full px-3.5 py-2 rounded-xl border border-[#EEEEEE] text-sm font-bold"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#555555] mb-1.5">Accent Highlight</label>
                <input
                  type="text"
                  value={actionPillarsSection.accentHighlight || ''}
                  onChange={(e) => updateSectionField('actionPillarsSection', 'accentHighlight', e.target.value)}
                  placeholder="Measurable Change"
                  className="w-full px-3.5 py-2 rounded-xl border border-[#EEEEEE] text-sm font-bold italic text-[#FB7336]"
                />
              </div>
              <div className="md:col-span-3">
                <label className="block text-xs font-semibold text-[#555555] mb-1.5">Section Subheading</label>
                <input
                  type="text"
                  value={actionPillarsSection.subheading || ''}
                  onChange={(e) => updateSectionField('actionPillarsSection', 'subheading', e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-[#EEEEEE] text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#555555] mb-1.5">Orange Card Top Badge</label>
                <input
                  type="text"
                  value={actionPillarsSection.cardBadge || ''}
                  onChange={(e) => updateSectionField('actionPillarsSection', 'cardBadge', e.target.value)}
                  placeholder="7+ YEARS OF CONTINUOUS FIELDWORK"
                  className="w-full px-3.5 py-2 rounded-xl border border-[#EEEEEE] text-xs font-semibold"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-[#555555] mb-1.5">Right Tall Feature Photo URL</label>
                <div className="flex items-center gap-2">
                  {actionPillarsSection.featureImageUrl && (
                    <img src={actionPillarsSection.featureImageUrl} alt="Pillar Feature" className="w-12 h-9 rounded object-cover border border-[#EEEEEE]" />
                  )}
                  <input
                    type="text"
                    value={actionPillarsSection.featureImageUrl || ''}
                    onChange={(e) => updateSectionField('actionPillarsSection', 'featureImageUrl', e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-[#EEEEEE] text-xs font-mono"
                  />
                </div>
              </div>
              <div className="md:col-span-3">
                <label className="block text-xs font-semibold text-[#555555] mb-1.5">Orange Card Intro Paragraph</label>
                <textarea
                  rows={2}
                  value={actionPillarsSection.cardIntro || ''}
                  onChange={(e) => updateSectionField('actionPillarsSection', 'cardIntro', e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-[#EEEEEE] text-xs resize-none"
                />
              </div>
            </div>

            {/* Accordion Tracks CRUD */}
            <div className="pt-4 border-t border-[#EEEEEE] space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-[#242424]">Accordion Intervention Tracks ({pillars.length})</h3>
                <button
                  type="button"
                  onClick={addTrack}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#FFF9F5] border border-[#FB7336]/30 text-[#FB7336] text-xs font-bold hover:bg-[#FFEAD0] cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Track
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {pillars.map((track, idx) => (
                  <div key={track.id || idx} className="p-4 rounded-xl bg-[#FAFAFA] border border-[#EEEEEE] space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-[#FB7336]">Track #{idx + 1}</span>
                      <button
                        type="button"
                        onClick={() => removeTrack(idx)}
                        className="p-1.5 text-gray-400 hover:text-red-600 rounded-lg cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-[#666666] mb-1">Track Title</label>
                      <input
                        type="text"
                        value={track.title || ''}
                        onChange={(e) => updateTrack(idx, 'title', e.target.value)}
                        className="w-full px-3 py-1.5 rounded-lg border border-[#EEEEEE] bg-white text-xs font-bold"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-[#666666] mb-1">Expanded Description</label>
                      <textarea
                        rows={2}
                        value={track.description || ''}
                        onChange={(e) => updateTrack(idx, 'description', e.target.value)}
                        className="w-full px-3 py-1.5 rounded-lg border border-[#EEEEEE] bg-white text-xs resize-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-[#666666] mb-1">Optional Track Photo URL (on click)</label>
                      <input
                        type="text"
                        value={track.imageUrl || track.image || ''}
                        onChange={(e) => updateTrack(idx, 'imageUrl', e.target.value)}
                        placeholder="Uses section Feature Photo if blank"
                        className="w-full px-3 py-1.5 rounded-lg border border-[#EEEEEE] bg-white text-xs font-mono"
                      />
                    </div>
                    <div className="space-y-1.5 pt-1 border-t border-[#EEEEEE]">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-semibold text-[#555555]">Bullet Points</span>
                        <button
                          type="button"
                          onClick={() => addTrackBullet(idx)}
                          className="text-[11px] font-bold text-[#FB7336] hover:underline cursor-pointer"
                        >
                          + Add Bullet
                        </button>
                      </div>
                      {(track.bullets || []).map((b, bIdx) => (
                        <div key={bIdx} className="flex items-center gap-1.5">
                          <input
                            type="text"
                            value={b}
                            onChange={(e) => updateTrackBullet(idx, bIdx, e.target.value)}
                            className="w-full px-2.5 py-1 rounded border border-[#EEEEEE] bg-white text-xs"
                          />
                          <button
                            type="button"
                            onClick={() => removeTrackBullet(idx, bIdx)}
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
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================
          TAB 5: GOVERNANCE & FINANCIAL TRANSPARENCY
          =================================================================== */}
      {activeTab === 'governance' && (
        <div className="bg-white rounded-2xl border border-[#EEEEEE] shadow-sm overflow-hidden">
          <div className="px-6 py-4 bg-[#FFF9F5] border-b border-[#EEEEEE] flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <GradientIconBox icon={ShieldCheck} className="w-9 h-9 rounded-lg" iconClassName="w-4 h-4" />
              <div>
                <h2 className="text-base font-bold text-[#242424]">5. Governance &amp; Financial Transparency</h2>
                <p className="text-xs text-[#666666]">Allocation bar segments, report links, right feature photo, and compliance list.</p>
              </div>
            </div>
            {renderSaveButton('governance', 'Governance')}
          </div>

          <div className="p-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#555555] mb-1.5">Pill Tag</label>
                <input
                  type="text"
                  value={governance.pillTag || ''}
                  onChange={(e) => updateSectionField('governance', 'pillTag', e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-[#EEEEEE] text-xs font-semibold text-[#FB7336]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#555555] mb-1.5">Heading</label>
                <input
                  type="text"
                  value={governance.heading || ''}
                  onChange={(e) => updateSectionField('governance', 'heading', e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-[#EEEEEE] text-sm font-bold"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#555555] mb-1.5">Accent Highlight</label>
                <input
                  type="text"
                  value={governance.accentHighlight || ''}
                  onChange={(e) => updateSectionField('governance', 'accentHighlight', e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-[#EEEEEE] text-sm font-bold italic text-[#FB7336]"
                />
              </div>
              <div className="md:col-span-3">
                <label className="block text-xs font-semibold text-[#555555] mb-1.5">Description</label>
                <textarea
                  rows={2}
                  value={governance.description || ''}
                  onChange={(e) => updateSectionField('governance', 'description', e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-[#EEEEEE] text-xs resize-none"
                />
              </div>
            </div>

            {/* Editable Fund Allocation Bar Segments */}
            <div className="p-4 rounded-xl bg-[#FFF9F5] border border-[#EEEEEE] space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#FB7336]">
                  Fund Allocation Bar Segments ({segments.length})
                </h3>
                <button
                  type="button"
                  onClick={addSegment}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-[#FB7336]/30 text-[#FB7336] text-xs font-bold cursor-pointer"
                >
                  <Plus className="w-3 h-3" /> Add Segment
                </button>
              </div>
              <div className="space-y-2">
                {segments.map((seg, idx) => (
                  <div key={seg.id || idx} className="grid grid-cols-12 gap-2 items-center">
                    <input
                      type="text"
                      value={seg.label || ''}
                      onChange={(e) => updateSegment(idx, 'label', e.target.value)}
                      placeholder="Direct Program Aid"
                      className="col-span-6 px-3 py-1.5 rounded-lg border border-[#EEEEEE] bg-white text-xs font-semibold"
                    />
                    <input
                      type="number"
                      value={seg.percent ?? 0}
                      onChange={(e) => updateSegment(idx, 'percent', e.target.value)}
                      className="col-span-2 px-2.5 py-1.5 rounded-lg border border-[#EEEEEE] bg-white text-xs font-bold"
                    />
                    <input
                      type="text"
                      value={seg.color || '#FB7336'}
                      onChange={(e) => updateSegment(idx, 'color', e.target.value)}
                      className="col-span-3 px-2.5 py-1.5 rounded-lg border border-[#EEEEEE] bg-white text-xs font-mono"
                    />
                    <button
                      type="button"
                      onClick={() => removeSegment(idx)}
                      className="col-span-1 p-1.5 text-gray-400 hover:text-red-500 cursor-pointer flex justify-center"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#555555] mb-1.5">Primary CTA Button Label</label>
                <input
                  type="text"
                  value={governance.primaryBtnLabel || ''}
                  onChange={(e) => updateSectionField('governance', 'primaryBtnLabel', e.target.value)}
                  placeholder="Know more"
                  className="w-full px-3.5 py-2 rounded-xl border border-[#EEEEEE] text-xs font-semibold"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#555555] mb-1.5">Primary CTA Link</label>
                <input
                  type="text"
                  value={governance.primaryBtnLink || '/initiatives'}
                  onChange={(e) => updateSectionField('governance', 'primaryBtnLink', e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-[#EEEEEE] text-xs font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#555555] mb-1.5">Secondary Report Button Label</label>
                <input
                  type="text"
                  value={governance.annualReportLabel || ''}
                  onChange={(e) => updateSectionField('governance', 'annualReportLabel', e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-[#EEEEEE] text-xs font-semibold"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#555555] mb-1.5">Report PDF / Link URL</label>
                <input
                  type="text"
                  value={governance.annualReportUrl || ''}
                  onChange={(e) => updateSectionField('governance', 'annualReportUrl', e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-[#EEEEEE] text-xs font-mono"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-[#555555] mb-1.5">Right Feature Photo URL</label>
                <div className="flex items-center gap-2">
                  {governance.featureImageUrl && (
                    <img src={governance.featureImageUrl} alt="Governance Preview" className="w-12 h-9 rounded object-cover border border-[#EEEEEE]" />
                  )}
                  <input
                    type="text"
                    value={governance.featureImageUrl || ''}
                    onChange={(e) => updateSectionField('governance', 'featureImageUrl', e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-[#EEEEEE] text-xs font-mono"
                  />
                </div>
              </div>
            </div>

            {/* Policies & Compliance Items */}
            <div className="pt-4 border-t border-[#EEEEEE] space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#242424]">Policies &amp; Compliance Items ({complianceCards.length})</h3>
                <button
                  type="button"
                  onClick={addComplianceCard}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#FFF9F5] border border-[#FB7336]/30 text-[#FB7336] text-xs font-bold cursor-pointer"
                >
                  <Plus className="w-3 h-3" /> Add Compliance Item
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {complianceCards.map((c, idx) => (
                  <div key={c.id || idx} className="p-3 rounded-xl bg-[#FAFAFA] border border-[#EEEEEE] space-y-2">
                    <div className="flex items-center justify-between">
                      <input
                        type="text"
                        value={c.title || ''}
                        onChange={(e) => updateComplianceCard(idx, 'title', e.target.value)}
                        className="px-2.5 py-1 rounded border border-[#EEEEEE] bg-white text-xs font-bold w-full mr-2"
                      />
                      <button type="button" onClick={() => removeComplianceCard(idx)} className="text-gray-400 hover:text-red-500 cursor-pointer">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <textarea
                      rows={2}
                      value={c.description || ''}
                      onChange={(e) => updateComplianceCard(idx, 'description', e.target.value)}
                      className="w-full px-2.5 py-1 rounded border border-[#EEEEEE] bg-white text-xs resize-none"
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================
          TAB 6: TEAM & VOLUNTEERS
          =================================================================== */}
      {activeTab === 'team' && (
        <div className="bg-white rounded-2xl border border-[#EEEEEE] shadow-sm overflow-hidden">
          <div className="px-6 py-4 bg-[#FFF9F5] border-b border-[#EEEEEE] flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <GradientIconBox icon={Users} className="w-9 h-9 rounded-lg" iconClassName="w-4 h-4" />
              <div>
                <h2 className="text-base font-bold text-[#242424]">6. Team &amp; Volunteers (&ldquo;Meet the People Driving Change&rdquo;)</h2>
                <p className="text-xs text-[#666666]">Add, edit, or delete leadership &amp; team members; blank photo URL falls back to initials.</p>
              </div>
            </div>
            {renderSaveButton('team', 'Team & Volunteers')}
          </div>

          <div className="p-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#555555] mb-1.5">Pill Tag</label>
                <input
                  type="text"
                  value={teamSection.pillTag || ''}
                  onChange={(e) => updateSectionField('teamSection', 'pillTag', e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-[#EEEEEE] text-xs font-semibold text-[#FB7336]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#555555] mb-1.5">Heading</label>
                <input
                  type="text"
                  value={teamSection.heading || ''}
                  onChange={(e) => updateSectionField('teamSection', 'heading', e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-[#EEEEEE] text-sm font-bold"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#555555] mb-1.5">Accent Highlight</label>
                <input
                  type="text"
                  value={teamSection.accentHighlight || ''}
                  onChange={(e) => updateSectionField('teamSection', 'accentHighlight', e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-[#EEEEEE] text-sm font-bold italic text-[#FB7336]"
                />
              </div>
              <div className="md:col-span-3">
                <label className="block text-xs font-semibold text-[#555555] mb-1.5">Subheading</label>
                <input
                  type="text"
                  value={teamSection.subheading || ''}
                  onChange={(e) => updateSectionField('teamSection', 'subheading', e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-[#EEEEEE] text-xs"
                />
              </div>
            </div>

            <div className="pt-4 border-t border-[#EEEEEE] space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-[#242424]">Team Cards ({teamMembers.length})</h3>
                <button
                  type="button"
                  onClick={addTeamMember}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#FFF9F5] border border-[#FB7336]/30 text-[#FB7336] text-xs font-bold hover:bg-[#FFEAD0] cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Team Member
                </button>
              </div>

              {teamMembers.length === 0 ? (
                <div className="p-6 rounded-xl bg-[#FAFAFA] border border-dashed border-[#DDDDDD] text-center text-xs text-[#777777]">
                  No team members configured. Click &ldquo;+ Add Team Member&rdquo; to add one.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {teamMembers.map((m, idx) => (
                    <div key={m.id || idx} className="p-4 rounded-xl bg-[#FAFAFA] border border-[#EEEEEE] space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          {m.avatarUrl ? (
                            <img src={m.avatarUrl} alt={m.name} className="w-11 h-11 rounded-full object-cover border border-[#FB7336]/30 shrink-0" />
                          ) : (
                            <div className="w-11 h-11 rounded-full bg-[#FFEAD0] text-[#FB7336] font-bold text-xs flex items-center justify-center shrink-0">
                              {getInitials(m.name)}
                            </div>
                          )}
                          <span className="text-xs font-bold text-[#242424]">Member #{idx + 1}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeTeamMember(idx)}
                          className="p-1.5 text-gray-400 hover:text-red-600 rounded-lg cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-[#666666] mb-1">Full Name</label>
                        <input
                          type="text"
                          value={m.name || ''}
                          onChange={(e) => updateTeamMember(idx, 'name', e.target.value)}
                          className="w-full px-3 py-1.5 rounded-lg border border-[#EEEEEE] bg-white text-xs font-bold"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-[#666666] mb-1">Role / Designation</label>
                        <input
                          type="text"
                          value={m.role || ''}
                          onChange={(e) => updateTeamMember(idx, 'role', e.target.value)}
                          className="w-full px-3 py-1.5 rounded-lg border border-[#EEEEEE] bg-white text-xs text-[#FB7336] font-semibold"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-[#666666] mb-1">Photo URL (optional — blank shows initials)</label>
                        <input
                          type="text"
                          value={m.avatarUrl || m.image || ''}
                          onChange={(e) => updateTeamMember(idx, 'avatarUrl', e.target.value)}
                          placeholder="https://ik.imagekit.io/... or leave blank"
                          className="w-full px-3 py-1.5 rounded-lg border border-[#EEEEEE] bg-white text-xs font-mono"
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
          TAB 7: BOTTOM CTA
          =================================================================== */}
      {activeTab === 'bottom_cta' && (
        <div className="bg-white rounded-2xl border border-[#EEEEEE] shadow-sm overflow-hidden">
          <div className="px-6 py-4 bg-[#FFF9F5] border-b border-[#EEEEEE] flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <GradientIconBox icon={Megaphone} className="w-9 h-9 rounded-lg" iconClassName="w-4 h-4" />
              <div>
                <h2 className="text-base font-bold text-[#242424]">7. Bottom CTA Banner</h2>
                <p className="text-xs text-[#666666]">Full-width call-to-action banner displayed above the footer on /about.</p>
              </div>
            </div>
            {renderSaveButton('bottom_cta', 'Bottom CTA')}
          </div>

          <div className="p-6 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#555555] mb-1.5">Badge</label>
                <input
                  type="text"
                  value={bottomCta.badge || ''}
                  onChange={(e) => updateSectionField('bottomCta', 'badge', e.target.value)}
                  placeholder="JOIN OUR MOVEMENT"
                  className="w-full px-3.5 py-2 rounded-xl border border-[#EEEEEE] text-xs font-semibold text-[#FB7336]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#555555] mb-1.5">Headline</label>
                <input
                  type="text"
                  value={bottomCta.headline || ''}
                  onChange={(e) => updateSectionField('bottomCta', 'headline', e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-[#EEEEEE] text-sm font-bold"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#555555] mb-1.5">Subheading / Supporting Copy</label>
              <textarea
                rows={3}
                value={bottomCta.description || ''}
                onChange={(e) => updateSectionField('bottomCta', 'description', e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-[#EEEEEE] text-xs resize-none"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-[#FAFAFA] border border-[#EEEEEE] space-y-2">
                <span className="text-xs font-bold text-[#FB7336]">Primary Action Button</span>
                <input
                  type="text"
                  value={bottomCta.primaryBtnLabel || ''}
                  onChange={(e) => updateSectionField('bottomCta', 'primaryBtnLabel', e.target.value)}
                  placeholder="Join Our Mission"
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
                <span className="text-xs font-bold text-[#242424]">Secondary Action Button</span>
                <input
                  type="text"
                  value={bottomCta.secondaryBtnLabel || ''}
                  onChange={(e) => updateSectionField('bottomCta', 'secondaryBtnLabel', e.target.value)}
                  placeholder="Contact Our Team"
                  className="w-full px-3 py-1.5 rounded-lg border border-[#EEEEEE] bg-white text-xs font-semibold"
                />
                <input
                  type="text"
                  value={bottomCta.secondaryBtnLink || '/contact'}
                  onChange={(e) => updateSectionField('bottomCta', 'secondaryBtnLink', e.target.value)}
                  className="w-full px-3 py-1.5 rounded-lg border border-[#EEEEEE] bg-white text-xs font-mono"
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
