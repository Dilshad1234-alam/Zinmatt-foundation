import React, { useState, useEffect } from 'react';
import api from '../../lib/api';
import { defaultAboutConfig } from '../../lib/defaultAboutConfig';
import {
  ChevronRight,
  History,
  Layout,
  Target,
  Sparkles,
  Award,
  Users,
  Megaphone,
  Check,
  RefreshCw,
  CheckCircle2,
  Trash2,
  Plus,
  Image as ImageIcon,
  Eye,
  HeartHandshake,
  ShieldCheck,
  Heart,
  TrendingUp,
  BookOpen,
  MapPin,
  FileText,
  Download,
} from 'lucide-react';
import GradientIconBox from '../../components/ui/GradientIconBox';
import { useDeleteConfirm } from '../../components/ui/DeleteConfirmModal';

export default function AdminAboutUsTab({
  setActiveNav,
  aboutAutoSavedTime = 'Auto-saved just now',
  showToast,
  aboutConfig: externalAboutConfig,
  setAboutConfig: externalSetAboutConfig,
  aboutData: legacyAboutData,
  handleAboutFieldChange: legacyHandleFieldChange,
}) {
  const { confirmDelete } = useDeleteConfirm();
  // Navigation filter tabs (1 to 7 without "All Sections" circle pill)
  const [activeSectionFilter, setActiveSectionFilter] = useState('hero');

  // Per-section saving status
  const [savingSection, setSavingSection] = useState(null);
  const [savedSection, setSavedSection] = useState(null);

  // Local state initialized empty; populated live from MongoDB
  const [internalAboutConfig, setInternalAboutConfig] = useState({});

  const aboutConfig = externalAboutConfig || internalAboutConfig;
  const setAboutConfig = externalSetAboutConfig || setInternalAboutConfig;

  // On mount, fetch fresh config from backend
  useEffect(() => {
    let isMounted = true;
    api
      .get('/api/admin/about-config')
      .then((res) => {
        if (isMounted && res.config) {
          const c = res.config;
          setAboutConfig((prev) => ({
            ...defaultAboutConfig,
            ...prev,
            ...c,
            hero: { ...defaultAboutConfig.hero, ...(prev.hero || {}), ...(c.hero || {}) },
            philosophy: {
              ...defaultAboutConfig.philosophy,
              ...(prev.philosophy || {}),
              ...(c.philosophy || {}),
            },
            milestonesSection: {
              ...defaultAboutConfig.milestonesSection,
              ...(prev.milestonesSection || {}),
              ...(c.milestonesSection || {}),
            },
            actionPillarsSection: {
              ...defaultAboutConfig.actionPillarsSection,
              ...(prev.actionPillarsSection || {}),
              ...(c.actionPillarsSection || {}),
            },
            governance: {
              ...defaultAboutConfig.governance,
              ...(prev.governance || {}),
              ...(c.governance || {}),
            },
            teamSection: {
              ...defaultAboutConfig.teamSection,
              ...(prev.teamSection || {}),
              ...(c.teamSection || {}),
            },
            bottomCta: {
              ...defaultAboutConfig.bottomCta,
              ...(prev.bottomCta || {}),
              ...(c.bottomCta || {}),
            },
          }));
        }
      })
      .catch((err) => {
        console.warn('[AdminAboutUsTab] Could not load live about-config:', err);
      });

    return () => {
      isMounted = false;
    };
  }, [setAboutConfig]);

  // Safe Section Accessors
  const hero = aboutConfig.hero || defaultAboutConfig.hero;
  const philosophy = aboutConfig.philosophy || defaultAboutConfig.philosophy;
  const philosophyCards = philosophy.cards || defaultAboutConfig.philosophy.cards;
  const milestonesSection = aboutConfig.milestonesSection || defaultAboutConfig.milestonesSection;
  const milestones = milestonesSection.milestones || defaultAboutConfig.milestonesSection.milestones;
  const actionPillarsSection =
    aboutConfig.actionPillarsSection || defaultAboutConfig.actionPillarsSection;
  const pillars = actionPillarsSection.pillars || defaultAboutConfig.actionPillarsSection.pillars;
  const governance = aboutConfig.governance || defaultAboutConfig.governance;
  const complianceCards =
    governance.complianceCards || defaultAboutConfig.governance.complianceCards;
  const teamSection = aboutConfig.teamSection || defaultAboutConfig.teamSection;
  const teamMembers = teamSection.teamMembers || defaultAboutConfig.teamSection.teamMembers;
  const bottomCta = aboutConfig.bottomCta || defaultAboutConfig.bottomCta;

  // Filter Tabs definition
  const filterTabs = [
    { id: 'hero', label: '1. Hero Banner' },
    { id: 'philosophy', label: '2. Philosophy' },
    { id: 'milestones', label: '3. Milestones' },
    { id: 'action_pillars', label: '4. Action Pillars' },
    { id: 'governance', label: '5. Governance' },
    { id: 'team', label: '6. Team & Volunteers' },
    { id: 'bottom_cta', label: '7. Bottom CTA' },
  ];

  // =========================================================================
  // DEDICATED PER-SECTION SAVE HANDLER (Direct Live Persistence to MongoDB)
  // =========================================================================
  const handleSaveSection = async (sectionKey, sectionLabel) => {
    try {
      setSavingSection(sectionKey);
      const payload = {
        ...aboutConfig,
        // Backward compatibility synchronization
        banner: {
          accentLabel: hero.accentLabel,
          headline: hero.headline,
          story: hero.subheadline,
          imageUrl: hero.bannerImageUrl,
        },
        vision: {
          description:
            philosophyCards.find((c) => String(c.title || '').toLowerCase().includes('vision'))
              ?.description || philosophyCards[0]?.description || '',
        },
        mission: {
          description:
            philosophyCards.find((c) => String(c.title || '').toLowerCase().includes('mission'))
              ?.description || philosophyCards[1]?.description || '',
        },
        pillars: pillars,
        teamMembers: teamMembers,
      };

      await api.put('/api/admin/about-config', payload);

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

  // Reusable Single Top-Right Save Button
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

  // Section 1: Hero Updaters
  const updateHero = (field, val) => {
    setAboutConfig((prev) => ({
      ...prev,
      hero: { ...(prev.hero || defaultAboutConfig.hero), [field]: val },
    }));
  };

  // Section 2: Philosophy Updaters & Dynamic Add/Remove
  const updatePhilosophyHeader = (field, val) => {
    setAboutConfig((prev) => ({
      ...prev,
      philosophy: { ...(prev.philosophy || defaultAboutConfig.philosophy), [field]: val },
    }));
  };

  const updatePhilosophyCard = (index, field, val) => {
    setAboutConfig((prev) => {
      const cards = [...(prev.philosophy?.cards || defaultAboutConfig.philosophy.cards)];
      if (cards[index]) {
        cards[index] = { ...cards[index], [field]: val };
      }
      return {
        ...prev,
        philosophy: { ...(prev.philosophy || defaultAboutConfig.philosophy), cards },
      };
    });
  };

  const addPhilosophyCard = () => {
    setAboutConfig((prev) => {
      const prevCards = prev.philosophy?.cards || defaultAboutConfig.philosophy.cards;
      const newCard = {
        id: `arch-${Date.now()}`,
        tag: 'CORE COMMITMENT',
        badge: 'CORE COMMITMENT',
        title: 'New Guiding Pillar',
        description:
          'Dedicated to transparent, community-first grassroots initiatives empowering vulnerable families across North India.',
        linkLabel: 'Explore Initiatives',
        linkText: 'Explore Initiatives',
        linkTo: '/initiatives',
        icon: 'HeartHandshake',
        imageUrl: '',
      };
      return {
        ...prev,
        philosophy: {
          ...(prev.philosophy || defaultAboutConfig.philosophy),
          cards: [...prevCards, newCard],
        },
      };
    });
    if (showToast) showToast('New philosophy card added');
  };

  const removePhilosophyCard = (index) => {
    const cardTitle = aboutConfig.philosophy?.cards?.[index]?.title || `Philosophy Card ${index + 1}`;
    confirmDelete({
      title: 'Delete Philosophy Card',
      itemName: cardTitle,
      confirmText: 'Yes, Delete',
      cancelText: 'No, Cancel',
      onConfirm: () => {
        setAboutConfig((prev) => {
          const cards = [...(prev.philosophy?.cards || defaultAboutConfig.philosophy.cards)];
          cards.splice(index, 1);
          return {
            ...prev,
            philosophy: { ...(prev.philosophy || defaultAboutConfig.philosophy), cards },
          };
        });
        if (showToast) showToast('Philosophy card removed');
      },
    });
  };

  // Section 3: Milestones Updaters & Dynamic Add/Remove
  const updateMilestonesHeader = (field, val) => {
    setAboutConfig((prev) => ({
      ...prev,
      milestonesSection: {
        ...(prev.milestonesSection || defaultAboutConfig.milestonesSection),
        [field]: val,
      },
    }));
  };

  const updateMilestone = (index, field, val) => {
    setAboutConfig((prev) => {
      const milestonesList = [
        ...(prev.milestonesSection?.milestones || defaultAboutConfig.milestonesSection.milestones),
      ];
      if (milestonesList[index]) {
        milestonesList[index] = { ...milestonesList[index], [field]: val };
      }
      return {
        ...prev,
        milestonesSection: {
          ...(prev.milestonesSection || defaultAboutConfig.milestonesSection),
          milestones: milestonesList,
        },
      };
    });
  };

  const addMilestone = () => {
    setAboutConfig((prev) => {
      const prevMilestones =
        prev.milestonesSection?.milestones || defaultAboutConfig.milestonesSection.milestones;
      const currentYear = new Date().getFullYear();
      const newMilestone = {
        id: `mile-${Date.now()}`,
        year: `${currentYear}`,
        phase: `Phase 0${prevMilestones.length + 1}`,
        title: 'New Expansion Phase',
        description:
          'Expanded grassroots mobile centers and educational kits reaching new marginalized districts.',
        metric: '5,000+ Lives Touched • Verified Fieldwork',
        footerStat: '5,000+ Lives Touched • Verified Fieldwork',
        icon: 'Sparkles',
      };
      return {
        ...prev,
        milestonesSection: {
          ...(prev.milestonesSection || defaultAboutConfig.milestonesSection),
          milestones: [...prevMilestones, newMilestone],
        },
      };
    });
    if (showToast) showToast('New milestone added');
  };

  const removeMilestone = (index) => {
    const mileTitle = aboutConfig.milestonesSection?.milestones?.[index]?.title || `Milestone ${index + 1}`;
    confirmDelete({
      title: 'Delete Milestone',
      itemName: mileTitle,
      confirmText: 'Yes, Delete',
      cancelText: 'No, Cancel',
      onConfirm: () => {
        setAboutConfig((prev) => {
          const milestonesList = [
            ...(prev.milestonesSection?.milestones || defaultAboutConfig.milestonesSection.milestones),
          ];
          milestonesList.splice(index, 1);
          return {
            ...prev,
            milestonesSection: {
              ...(prev.milestonesSection || defaultAboutConfig.milestonesSection),
              milestones: milestonesList,
            },
          };
        });
        if (showToast) showToast('Milestone removed');
      },
    });
  };

  // Section 4: Action Pillars Updaters & Dynamic Add/Remove
  const updateActionPillarsHeader = (field, val) => {
    setAboutConfig((prev) => ({
      ...prev,
      actionPillarsSection: {
        ...(prev.actionPillarsSection || defaultAboutConfig.actionPillarsSection),
        [field]: val,
      },
    }));
  };

  const updatePillar = (index, field, val) => {
    setAboutConfig((prev) => {
      const pillarsList = [
        ...(prev.actionPillarsSection?.pillars || defaultAboutConfig.actionPillarsSection.pillars),
      ];
      if (pillarsList[index]) {
        pillarsList[index] = { ...pillarsList[index], [field]: val };
      }
      return {
        ...prev,
        actionPillarsSection: {
          ...(prev.actionPillarsSection || defaultAboutConfig.actionPillarsSection),
          pillars: pillarsList,
        },
      };
    });
  };

  const addPillar = () => {
    setAboutConfig((prev) => {
      const prevPillars =
        prev.actionPillarsSection?.pillars || defaultAboutConfig.actionPillarsSection.pillars;
      const numStr = `Pillar 0${prevPillars.length + 1}`;
      const newPillar = {
        id: `pillar-${Date.now()}`,
        pillarTag: numStr,
        number: numStr,
        title: 'New Community Action Pillar',
        description:
          'Grassroots interventions providing verified doorstep support and sustainable community development.',
        bullet1: 'Direct on-ground volunteer delivery',
        bullet2: '100% verified impact metrics',
        bullets: ['Direct on-ground volunteer delivery', '100% verified impact metrics'],
        metricLabel: '1,000+ Beneficiaries',
        progressLabel: '1,000+ Beneficiaries',
        progressPercent: '90%',
        imageUrl: '',
        image: '',
      };
      return {
        ...prev,
        actionPillarsSection: {
          ...(prev.actionPillarsSection || defaultAboutConfig.actionPillarsSection),
          pillars: [...prevPillars, newPillar],
        },
      };
    });
    if (showToast) showToast('New action pillar added');
  };

  const removePillar = (index) => {
    const pillarTitle = aboutConfig.actionPillarsSection?.pillars?.[index]?.title || `Pillar ${index + 1}`;
    confirmDelete({
      title: 'Delete Action Pillar',
      itemName: pillarTitle,
      confirmText: 'Yes, Delete',
      cancelText: 'No, Cancel',
      onConfirm: () => {
        setAboutConfig((prev) => {
          const pillarsList = [
            ...(prev.actionPillarsSection?.pillars || defaultAboutConfig.actionPillarsSection.pillars),
          ];
          pillarsList.splice(index, 1);
          return {
            ...prev,
            actionPillarsSection: {
              ...(prev.actionPillarsSection || defaultAboutConfig.actionPillarsSection),
              pillars: pillarsList,
            },
          };
        });
        if (showToast) showToast('Action pillar removed');
      },
    });
  };

  // Section 5: Governance Updaters & Dynamic Compliance Cards
  const updateGovernanceField = (field, val) => {
    setAboutConfig((prev) => ({
      ...prev,
      governance: { ...(prev.governance || defaultAboutConfig.governance), [field]: val },
    }));
  };

  const updateComplianceCard = (index, field, val) => {
    setAboutConfig((prev) => {
      const cards = [
        ...(prev.governance?.complianceCards || defaultAboutConfig.governance.complianceCards),
      ];
      if (cards[index]) {
        cards[index] = { ...cards[index], [field]: val };
      }
      return {
        ...prev,
        governance: { ...(prev.governance || defaultAboutConfig.governance), complianceCards: cards },
      };
    });
  };

  const addComplianceCard = () => {
    setAboutConfig((prev) => {
      const prevCards =
        prev.governance?.complianceCards || defaultAboutConfig.governance.complianceCards;
      const newCard = {
        id: `comp-${Date.now()}`,
        title: 'New Statutory Registration',
        description:
          'Fully certified and compliant with statutory non-profit regulations and financial audits.',
        badge: 'Verified',
        code: 'Statutory Certified',
        icon: 'Award',
      };
      return {
        ...prev,
        governance: {
          ...(prev.governance || defaultAboutConfig.governance),
          complianceCards: [...prevCards, newCard],
        },
      };
    });
    if (showToast) showToast('New compliance card added');
  };

  const removeComplianceCard = (index) => {
    const compTitle = aboutConfig.governance?.complianceCards?.[index]?.title || `Compliance Card ${index + 1}`;
    confirmDelete({
      title: 'Delete Governance Card',
      itemName: compTitle,
      confirmText: 'Yes, Delete',
      cancelText: 'No, Cancel',
      onConfirm: () => {
        setAboutConfig((prev) => {
          const cards = [
            ...(prev.governance?.complianceCards || defaultAboutConfig.governance.complianceCards),
          ];
          cards.splice(index, 1);
          return {
            ...prev,
            governance: { ...(prev.governance || defaultAboutConfig.governance), complianceCards: cards },
          };
        });
        if (showToast) showToast('Compliance card removed');
      },
    });
  };

  // Section 6: Team Updaters & Dynamic Add/Remove
  const updateTeamHeader = (field, val) => {
    setAboutConfig((prev) => ({
      ...prev,
      teamSection: { ...(prev.teamSection || defaultAboutConfig.teamSection), [field]: val },
    }));
  };

  const updateTeamMember = (index, field, val) => {
    setAboutConfig((prev) => {
      const members = [
        ...(prev.teamSection?.teamMembers || defaultAboutConfig.teamSection.teamMembers),
      ];
      if (members[index]) {
        members[index] = { ...members[index], [field]: val };
      }
      return {
        ...prev,
        teamSection: { ...(prev.teamSection || defaultAboutConfig.teamSection), teamMembers: members },
      };
    });
  };

  const addTeamMember = () => {
    setAboutConfig((prev) => {
      const prevMembers =
        prev.teamSection?.teamMembers || defaultAboutConfig.teamSection.teamMembers;
      const newMember = {
        id: `tm-${Date.now()}`,
        name: 'New Team Leader',
        role: 'Field Coordinator',
        location: 'Delhi Field Center',
        locationTag: 'Delhi Field Center',
        bullet1: '5+ Yrs Grassroots Experience',
        bullet2: 'Community Engagement Lead',
        points: ['5+ Yrs Grassroots Experience', 'Community Engagement Lead'],
        avatarUrl: '',
        image: '',
      };
      return {
        ...prev,
        teamSection: {
          ...(prev.teamSection || defaultAboutConfig.teamSection),
          teamMembers: [...prevMembers, newMember],
        },
      };
    });
    if (showToast) showToast('New team member added');
  };

  const removeTeamMember = (index) => {
    const memberName = aboutConfig.teamSection?.teamMembers?.[index]?.name || `Team Member ${index + 1}`;
    confirmDelete({
      title: 'Delete Team Member',
      itemName: memberName,
      confirmText: 'Yes, Delete',
      cancelText: 'No, Cancel',
      onConfirm: () => {
        setAboutConfig((prev) => {
          const members = [
            ...(prev.teamSection?.teamMembers || defaultAboutConfig.teamSection.teamMembers),
          ];
          members.splice(index, 1);
          return {
            ...prev,
            teamSection: { ...(prev.teamSection || defaultAboutConfig.teamSection), teamMembers: members },
          };
        });
        if (showToast) showToast('Team member removed');
      },
    });
  };

  // Section 7: Bottom CTA Updaters
  const updateBottomCta = (field, val) => {
    setAboutConfig((prev) => ({
      ...prev,
      bottomCta: { ...(prev.bottomCta || defaultAboutConfig.bottomCta), [field]: val },
    }));
  };

  return (
    <div className="space-y-6 animate-fade-in w-full">
      {/* Top Sub-bar: Breadcrumb & Status */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#EEEEEE]">
        <div className="flex items-center gap-2 text-xs text-[#666666] flex-wrap font-medium">
          <span
            className="hover:text-[#242424] cursor-pointer"
            onClick={() => setActiveNav && setActiveNav('dashboard')}
          >
            Site Management
          </span>
          <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
          <span className="text-[#242424]">About Us</span>
          <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
          <span className="font-semibold text-[#FB7336]">Story, Vision &amp; Team CMS</span>
        </div>

        <div className="flex items-center gap-3 text-xs text-[#666666]">
          <div className="flex items-center gap-1.5 text-gray-500">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            <span>{aboutAutoSavedTime}</span>
          </div>
          <span className="text-gray-300">•</span>
          <button
            type="button"
            onClick={() => showToast && showToast('Revision Log: v2.4 (Today 11:45 AM) by Lead Admin')}
            className="font-medium text-[#242424] hover:text-[#FB7336] flex items-center gap-1 transition-colors cursor-pointer"
          >
            <History className="w-3.5 h-3.5 text-[#666666]" />
            View Revision Log
          </button>
        </div>
      </div>

      {/* Top Section Navigation Filter Pills (Single-click switch across all 7 sections) */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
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
            SECTION 1: HERO BANNER
        =============================================================== */}
        {activeSectionFilter === 'hero' && (
          <div className="bg-white rounded-2xl border border-[#EEEEEE] p-6 sm:p-7 shadow-sm space-y-5">
            {/* Header */}
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-3">
                <GradientIconBox icon={Layout} size="sm" />
                <div>
                  <h2 className="font-['Arial',_Helvetica,_sans-serif] font-bold text-lg text-[#242424]">
                    Section 1: Hero Banner &amp; Editorial Header
                  </h2>
                  <p className="text-xs text-[#666666]">
                    Above-the-fold storytelling module and wide classroom photograph on /about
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
                value={hero.accentLabel || ''}
                onChange={(e) => updateHero('accentLabel', e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs font-semibold tracking-wider text-[#242424] uppercase focus:outline-none focus:border-[#FB7336] focus:ring-1 focus:ring-[#FB7336]/20 transition-all"
              />
            </div>

            {/* Page Headline */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#666666]">Main Editorial Headline</label>
              <input
                type="text"
                value={hero.headline || ''}
                onChange={(e) => updateHero('headline', e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-base sm:text-lg font-['Arial',_Helvetica,_sans-serif] font-bold text-[#242424] focus:outline-none focus:border-[#FB7336] focus:ring-1 focus:ring-[#FB7336]/20 transition-all"
              />
            </div>

            {/* Foundation Story / Subheadline */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-[#666666]">
                  Foundation Subheadline / Mission Narrative
                </label>
                <span className="text-[11px] text-[#888888] font-mono">
                  {(hero.subheadline || '').length} characters
                </span>
              </div>
              <textarea
                rows={4}
                value={hero.subheadline || ''}
                onChange={(e) => updateHero('subheadline', e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs sm:text-sm text-[#444444] focus:outline-none focus:border-[#FB7336] focus:ring-1 focus:ring-[#FB7336]/20 resize-none leading-relaxed transition-all"
              />
            </div>

            {/* Banner Image URL & Preview */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-[#666666]">
                Wide Classroom Banner Image URL
              </label>
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
                <input
                  type="text"
                  value={hero.bannerImageUrl || ''}
                  onChange={(e) => updateHero('bannerImageUrl', e.target.value)}
                  className="w-full flex-1 px-4 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs font-mono text-[#242424] focus:outline-none focus:border-[#FB7336] focus:ring-1 focus:ring-[#FB7336]/20 transition-all"
                  placeholder="https://..."
                />
              </div>

              {/* Preview Box */}
              <div className="p-3.5 rounded-xl border border-[#EEEEEE] bg-[#FFF9F5] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0 w-full sm:w-auto">
                  <img
                    src={hero.bannerImageUrl || defaultAboutConfig.hero.bannerImageUrl}
                    alt="Banner Preview"
                    className="w-20 h-14 rounded-lg object-cover border border-[#EEEEEE] shadow-xs shrink-0"
                    onError={(e) => {
                      e.target.src = defaultAboutConfig.hero.bannerImageUrl;
                    }}
                  />
                  <div className="min-w-0">
                    <p className="font-semibold text-xs text-[#242424] truncate">
                      Wide Editorial Storyboard Banner
                    </p>
                    <p className="text-[11px] text-[#888888] font-mono truncate">
                      Full-width responsive photograph with rounded corners on public /about
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    updateHero(
                      'bannerImageUrl',
                      'https://ik.imagekit.io/Dilshad/Zinmatt-Foundation/banner1.png'
                    )
                  }
                  className="px-3.5 py-2 rounded-xl bg-[#FFF0E8] text-[#FB7336] text-xs font-bold border border-[#FB7336]/20 hover:bg-[#FB7336] hover:text-white transition-colors flex items-center gap-1.5 shrink-0 cursor-pointer"
                >
                  <ImageIcon className="w-3.5 h-3.5" />
                  Reset Photo
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ===============================================================
            SECTION 2: ORGANIZATIONAL ARCHITECTURE (Philosophy Cards)
        =============================================================== */}
        {activeSectionFilter === 'philosophy' && (
          <div className="bg-white rounded-2xl border border-[#EEEEEE] p-6 sm:p-7 shadow-sm space-y-6">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-3">
                <GradientIconBox icon={Target} size="sm" />
                <div>
                  <h2 className="font-['Arial',_Helvetica,_sans-serif] font-bold text-lg text-[#242424]">
                    Section 2: Organizational Architecture (Philosophy Cards)
                  </h2>
                  <p className="text-xs text-[#666666]">
                    Mission, Vision, Values, Approach &amp; Promise cards displayed on public /about
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {renderSaveButton('philosophy', 'Section 2: Philosophy')}
              </div>
            </div>

            {/* Header Inputs */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#666666]">Section Accent Tag</label>
                <input
                  type="text"
                  value={philosophy.pillTag || ''}
                  onChange={(e) => updatePhilosophyHeader('pillTag', e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs font-semibold uppercase text-[#242424] focus:outline-none focus:border-[#FB7336] focus:ring-1 focus:ring-[#FB7336]/20 transition-all"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#666666]">Section Heading</label>
                <input
                  type="text"
                  value={philosophy.heading || ''}
                  onChange={(e) => updatePhilosophyHeader('heading', e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-sm font-bold text-[#242424] focus:outline-none focus:border-[#FB7336] focus:ring-1 focus:ring-[#FB7336]/20 transition-all"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#666666]">Section Subheading</label>
              <textarea
                rows={2}
                value={philosophy.subheading || ''}
                onChange={(e) => updatePhilosophyHeader('subheading', e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs text-[#444444] focus:outline-none focus:border-[#FB7336] focus:ring-1 focus:ring-[#FB7336]/20 resize-none transition-all"
              />
            </div>

            {/* Editable Philosophy Cards */}
            <div className="space-y-4 pt-2">
              <div className="flex items-center justify-between">
                <h3 className="font-['Arial'] font-bold text-sm text-[#242424] flex items-center gap-2">
                  <span>Architecture Cards ({philosophyCards.length})</span>
                </h3>
                <button
                  type="button"
                  onClick={addPhilosophyCard}
                  className="px-3 py-1.5 rounded-xl bg-[#FFF0E8] text-[#FB7336] text-xs font-bold border border-[#FB7336]/20 hover:bg-[#FB7336] hover:text-white transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  + Add Philosophy Card
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {philosophyCards.map((card, idx) => (
                  <div
                    key={card.id || idx}
                    className="p-5 rounded-2xl bg-[#FFF9F5] border border-[#EEEEEE] space-y-3 relative group hover:border-[#FB7336]/30 transition-all"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] font-bold text-[#FB7336] bg-[#FFF0E8] px-2.5 py-0.5 rounded-full border border-[#FB7336]/20">
                          Card #{idx + 1}
                        </span>
                        <input
                          type="text"
                          value={card.tag || card.badge || ''}
                          onChange={(e) => updatePhilosophyCard(idx, 'tag', e.target.value)}
                          placeholder="PILL TAG"
                          className="px-2.5 py-1 rounded-lg border border-[#EEEEEE] bg-white text-[11px] font-bold text-[#FB7336] uppercase focus:outline-none focus:border-[#FB7336]"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => removePhilosophyCard(idx)}
                        className="p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-white transition-colors cursor-pointer"
                        title="Remove Card"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[11px] font-semibold text-[#666666]">Card Title</label>
                      <input
                        type="text"
                        value={card.title || ''}
                        onChange={(e) => updatePhilosophyCard(idx, 'title', e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-[#EEEEEE] bg-white text-sm font-bold text-[#242424] focus:outline-none focus:border-[#FB7336]"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[11px] font-semibold text-[#666666]">
                        Description Copy
                      </label>
                      <textarea
                        rows={3}
                        value={card.description || ''}
                        onChange={(e) => updatePhilosophyCard(idx, 'description', e.target.value)}
                        className="w-full p-3 rounded-xl border border-[#EEEEEE] bg-white text-xs text-[#444444] resize-none focus:outline-none focus:border-[#FB7336]"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[11px] font-semibold text-[#666666]">
                        Card Image URL (ImageKit)
                      </label>
                      <div className="flex items-center gap-2.5">
                        {card.imageUrl && (
                          <img
                            src={card.imageUrl}
                            alt={card.title || 'Card preview'}
                            className="w-11 h-9 rounded-lg object-cover border border-[#EEEEEE] shrink-0"
                          />
                        )}
                        <input
                          type="text"
                          value={card.imageUrl || ''}
                          onChange={(e) => updatePhilosophyCard(idx, 'imageUrl', e.target.value)}
                          placeholder="https://ik.imagekit.io/..."
                          className="w-full px-3 py-1.5 rounded-xl border border-[#EEEEEE] bg-white text-xs text-[#242424] focus:outline-none focus:border-[#FB7336]"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 pt-1">
                      <div>
                        <label className="text-[10px] font-semibold text-[#888888]">
                          Link Label
                        </label>
                        <input
                          type="text"
                          value={card.linkText || card.linkLabel || ''}
                          onChange={(e) => updatePhilosophyCard(idx, 'linkText', e.target.value)}
                          className="w-full px-2.5 py-1.5 rounded-lg border border-[#EEEEEE] bg-white text-xs text-[#242424]"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-semibold text-[#888888]">
                          Link Target
                        </label>
                        <input
                          type="text"
                          value={card.linkTo || '/our-initiatives'}
                          onChange={(e) => updatePhilosophyCard(idx, 'linkTo', e.target.value)}
                          className="w-full px-2.5 py-1.5 rounded-lg border border-[#EEEEEE] bg-white text-xs font-mono text-[#242424]"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ===============================================================
            SECTION 3: MILESTONES & EVOLUTION (How It All Began)
        =============================================================== */}
        {activeSectionFilter === 'milestones' && (
          <div className="bg-white rounded-2xl border border-[#EEEEEE] p-6 sm:p-7 shadow-sm space-y-6">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-3">
                <GradientIconBox icon={Sparkles} size="sm" />
                <div>
                  <h2 className="font-['Arial',_Helvetica,_sans-serif] font-bold text-lg text-[#242424]">
                    Section 3: Milestones &amp; Evolution (How It All Began)
                  </h2>
                  <p className="text-xs text-[#666666]">
                    Timeline progression from 2018 to present displayed on public /about
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {renderSaveButton('milestones', 'Section 3: Milestones')}
              </div>
            </div>

            {/* Header Inputs */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#666666]">Section Accent Tag</label>
                <input
                  type="text"
                  value={milestonesSection.pillTag || ''}
                  onChange={(e) => updateMilestonesHeader('pillTag', e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs font-semibold uppercase text-[#242424] focus:outline-none focus:border-[#FB7336]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#666666]">Section Heading</label>
                <input
                  type="text"
                  value={milestonesSection.heading || ''}
                  onChange={(e) => updateMilestonesHeader('heading', e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-sm font-bold text-[#242424] focus:outline-none focus:border-[#FB7336]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#666666]">
                  Center Highlight Pill
                </label>
                <input
                  type="text"
                  value={milestonesSection.highlightPill || ''}
                  onChange={(e) => updateMilestonesHeader('highlightPill', e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs font-bold text-[#FB7336] focus:outline-none focus:border-[#FB7336]"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#666666]">Section Subheading</label>
              <textarea
                rows={2}
                value={milestonesSection.subheading || ''}
                onChange={(e) => updateMilestonesHeader('subheading', e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs text-[#444444] resize-none focus:outline-none focus:border-[#FB7336]"
              />
            </div>

            {/* Editable Milestones List */}
            <div className="space-y-4 pt-2">
              <div className="flex items-center justify-between">
                <h3 className="font-['Arial'] font-bold text-sm text-[#242424]">
                  Timeline Milestones ({milestones.length})
                </h3>
                <button
                  type="button"
                  onClick={addMilestone}
                  className="px-3 py-1.5 rounded-xl bg-[#FFF0E8] text-[#FB7336] text-xs font-bold border border-[#FB7336]/20 hover:bg-[#FB7336] hover:text-white transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  + Add Milestone
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {milestones.map((item, idx) => (
                  <div
                    key={item.id || idx}
                    className="p-5 rounded-2xl bg-[#FFF9F5] border border-[#EEEEEE] space-y-3 relative group hover:border-[#FB7336]/30 transition-all"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={item.year || ''}
                          onChange={(e) => updateMilestone(idx, 'year', e.target.value)}
                          placeholder="2024"
                          className="w-20 px-2.5 py-1 rounded-lg border border-[#EEEEEE] bg-white text-base font-['Arial'] font-bold text-[#FB7336] focus:outline-none focus:border-[#FB7336]"
                        />
                        <input
                          type="text"
                          value={item.phase || ''}
                          onChange={(e) => updateMilestone(idx, 'phase', e.target.value)}
                          placeholder="Phase 01"
                          className="px-2.5 py-1 rounded-lg border border-[#EEEEEE] bg-white text-[11px] font-bold text-[#FB7336] uppercase focus:outline-none focus:border-[#FB7336]"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => removeMilestone(idx)}
                        className="p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-white transition-colors cursor-pointer"
                        title="Remove Milestone"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[11px] font-semibold text-[#666666]">
                        Milestone Title
                      </label>
                      <input
                        type="text"
                        value={item.title || ''}
                        onChange={(e) => updateMilestone(idx, 'title', e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-[#EEEEEE] bg-white text-sm font-bold text-[#242424] focus:outline-none focus:border-[#FB7336]"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[11px] font-semibold text-[#666666]">
                        Milestone Description
                      </label>
                      <textarea
                        rows={3}
                        value={item.description || ''}
                        onChange={(e) => updateMilestone(idx, 'description', e.target.value)}
                        className="w-full p-3 rounded-xl border border-[#EEEEEE] bg-white text-xs text-[#444444] resize-none focus:outline-none focus:border-[#FB7336]"
                      />
                    </div>

                    <div className="space-y-1 pt-1">
                      <label className="text-[10px] font-semibold text-[#888888]">
                        Metric Summary / Footer Stat
                      </label>
                      <input
                        type="text"
                        value={item.metric || item.footerStat || ''}
                        onChange={(e) => {
                          updateMilestone(idx, 'metric', e.target.value);
                          updateMilestone(idx, 'footerStat', e.target.value);
                        }}
                        className="w-full px-2.5 py-1.5 rounded-lg border border-[#EEEEEE] bg-white text-xs font-semibold text-[#FB7336]"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ===============================================================
            SECTION 4: ACTION PILLARS DRIVING MEASURABLE CHANGE
        =============================================================== */}
        {activeSectionFilter === 'action_pillars' && (
          <div className="bg-white rounded-2xl border border-[#EEEEEE] p-6 sm:p-7 shadow-sm space-y-6">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-3">
                <GradientIconBox icon={Award} size="sm" />
                <div>
                  <h2 className="font-['Arial',_Helvetica,_sans-serif] font-bold text-lg text-[#242424]">
                    Section 4: Action Pillars Driving Measurable Change
                  </h2>
                  <p className="text-xs text-[#666666]">
                    Eight foundational intervention tracks operating simultaneously on public /about
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {renderSaveButton('action_pillars', 'Section 4: Action Pillars')}
              </div>
            </div>

            {/* Header Inputs */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#666666]">Section Accent Tag</label>
                <input
                  type="text"
                  value={actionPillarsSection.pillTag || ''}
                  onChange={(e) => updateActionPillarsHeader('pillTag', e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs font-semibold uppercase text-[#242424] focus:outline-none focus:border-[#FB7336]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#666666]">Section Heading</label>
                <input
                  type="text"
                  value={actionPillarsSection.heading || ''}
                  onChange={(e) => updateActionPillarsHeader('heading', e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-sm font-bold text-[#242424] focus:outline-none focus:border-[#FB7336]"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#666666]">Section Subheading</label>
              <textarea
                rows={2}
                value={actionPillarsSection.subheading || ''}
                onChange={(e) => updateActionPillarsHeader('subheading', e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs text-[#444444] resize-none focus:outline-none focus:border-[#FB7336]"
              />
            </div>

            {/* Editable Action Pillars */}
            <div className="space-y-4 pt-2">
              <div className="flex items-center justify-between">
                <h3 className="font-['Arial'] font-bold text-sm text-[#242424]">
                  Action Pillars ({pillars.length})
                </h3>
                <button
                  type="button"
                  onClick={addPillar}
                  className="px-3 py-1.5 rounded-xl bg-[#FFF0E8] text-[#FB7336] text-xs font-bold border border-[#FB7336]/20 hover:bg-[#FB7336] hover:text-white transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  + Add Action Pillar
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {pillars.map((pillar, idx) => (
                  <div
                    key={pillar.id || idx}
                    className="p-5 rounded-2xl bg-[#FFF9F5] border border-[#EEEEEE] space-y-3 relative group hover:border-[#FB7336]/30 transition-all"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={pillar.number || pillar.pillarTag || ''}
                          onChange={(e) => {
                            updatePillar(idx, 'number', e.target.value);
                            updatePillar(idx, 'pillarTag', e.target.value);
                          }}
                          placeholder="Pillar 01"
                          className="px-2.5 py-1 rounded-lg border border-[#EEEEEE] bg-white text-[11px] font-bold text-[#FB7336] uppercase focus:outline-none focus:border-[#FB7336]"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => removePillar(idx)}
                        className="p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-white transition-colors cursor-pointer"
                        title="Remove Pillar"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[11px] font-semibold text-[#666666]">Pillar Title</label>
                      <input
                        type="text"
                        value={pillar.title || ''}
                        onChange={(e) => updatePillar(idx, 'title', e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-[#EEEEEE] bg-white text-sm font-bold text-[#242424] focus:outline-none focus:border-[#FB7336]"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[11px] font-semibold text-[#666666]">Description</label>
                      <textarea
                        rows={2}
                        value={pillar.description || ''}
                        onChange={(e) => updatePillar(idx, 'description', e.target.value)}
                        className="w-full p-2.5 rounded-xl border border-[#EEEEEE] bg-white text-xs text-[#444444] resize-none focus:outline-none focus:border-[#FB7336]"
                      />
                    </div>

                    {/* Image URL & Thumbnail */}
                    <div className="space-y-1">
                      <label className="text-[11px] font-semibold text-[#666666]">
                        Cover Image URL
                      </label>
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={pillar.image || pillar.imageUrl || ''}
                          onChange={(e) => {
                            updatePillar(idx, 'image', e.target.value);
                            updatePillar(idx, 'imageUrl', e.target.value);
                          }}
                          className="w-full flex-1 px-2.5 py-1.5 rounded-lg border border-[#EEEEEE] bg-white text-xs font-mono text-[#242424]"
                          placeholder="https://..."
                        />
                        <img
                          src={pillar.image || pillar.imageUrl}
                          alt="Thumbnail"
                          className="w-10 h-8 rounded object-cover border border-[#EEEEEE] shrink-0"
                          onError={(e) => {
                            e.target.src = defaultAboutConfig.actionPillarsSection.pillars[0].image;
                          }}
                        />
                      </div>
                    </div>

                    {/* Bullets */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                      <div>
                        <label className="text-[10px] font-semibold text-[#888888]">
                          Highlight Bullet 1
                        </label>
                        <input
                          type="text"
                          value={
                            pillar.bullet1 ||
                            (pillar.bullets && pillar.bullets[0]) ||
                            ''
                          }
                          onChange={(e) => {
                            const val = e.target.value;
                            updatePillar(idx, 'bullet1', val);
                            const b = [...(pillar.bullets || [])];
                            b[0] = val;
                            updatePillar(idx, 'bullets', b);
                          }}
                          className="w-full px-2.5 py-1.5 rounded-lg border border-[#EEEEEE] bg-white text-xs text-[#242424]"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-semibold text-[#888888]">
                          Highlight Bullet 2
                        </label>
                        <input
                          type="text"
                          value={
                            pillar.bullet2 ||
                            (pillar.bullets && pillar.bullets[1]) ||
                            ''
                          }
                          onChange={(e) => {
                            const val = e.target.value;
                            updatePillar(idx, 'bullet2', val);
                            const b = [...(pillar.bullets || [])];
                            b[1] = val;
                            updatePillar(idx, 'bullets', b);
                          }}
                          className="w-full px-2.5 py-1.5 rounded-lg border border-[#EEEEEE] bg-white text-xs text-[#242424]"
                        />
                      </div>
                    </div>

                    {/* Progress Metric */}
                    <div className="space-y-1">
                      <label className="text-[11px] font-semibold text-[#666666]">
                        Card Image URL (ImageKit)
                      </label>
                      <div className="flex items-center gap-2.5">
                        {card.imageUrl && (
                          <img
                            src={card.imageUrl}
                            alt={card.title || 'Card preview'}
                            className="w-11 h-9 rounded-lg object-cover border border-[#EEEEEE] shrink-0"
                          />
                        )}
                        <input
                          type="text"
                          value={card.imageUrl || ''}
                          onChange={(e) => updatePhilosophyCard(idx, 'imageUrl', e.target.value)}
                          placeholder="https://ik.imagekit.io/..."
                          className="w-full px-3 py-1.5 rounded-xl border border-[#EEEEEE] bg-white text-xs text-[#242424] focus:outline-none focus:border-[#FB7336]"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 pt-1">
                      <div>
                        <label className="text-[10px] font-semibold text-[#888888]">
                          Metric Label
                        </label>
                        <input
                          type="text"
                          value={pillar.progressLabel || pillar.metricLabel || ''}
                          onChange={(e) => {
                            updatePillar(idx, 'progressLabel', e.target.value);
                            updatePillar(idx, 'metricLabel', e.target.value);
                          }}
                          className="w-full px-2.5 py-1.5 rounded-lg border border-[#EEEEEE] bg-white text-xs font-semibold text-[#242424]"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-semibold text-[#888888]">
                          Progress %
                        </label>
                        <input
                          type="text"
                          value={pillar.progressPercent || '90%'}
                          onChange={(e) => updatePillar(idx, 'progressPercent', e.target.value)}
                          className="w-full px-2.5 py-1.5 rounded-lg border border-[#EEEEEE] bg-white text-xs font-bold text-[#FB7336]"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ===============================================================
            SECTION 5: ETHICAL GOVERNANCE & FINANCIAL TRANSPARENCY
        =============================================================== */}
        {activeSectionFilter === 'governance' && (
          <div className="bg-white rounded-2xl border border-[#EEEEEE] p-6 sm:p-7 shadow-sm space-y-6">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-3">
                <GradientIconBox icon={ShieldCheck} size="sm" />
                <div>
                  <h2 className="font-['Arial',_Helvetica,_sans-serif] font-bold text-lg text-[#242424]">
                    Section 5: Ethical Governance &amp; Financial Transparency
                  </h2>
                  <p className="text-xs text-[#666666]">
                    Fund allocation ratios, reports, and compliance statutory credentials on public /about
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {renderSaveButton('governance', 'Section 5: Governance')}
              </div>
            </div>

            {/* Header Inputs */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#666666]">Section Accent Tag</label>
                <input
                  type="text"
                  value={governance.pillTag || ''}
                  onChange={(e) => updateGovernanceField('pillTag', e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs font-semibold uppercase text-[#242424] focus:outline-none focus:border-[#FB7336]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#666666]">Section Heading</label>
                <input
                  type="text"
                  value={governance.heading || ''}
                  onChange={(e) => updateGovernanceField('heading', e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-sm font-bold text-[#242424] focus:outline-none focus:border-[#FB7336]"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#666666]">Governance Narrative</label>
              <textarea
                rows={3}
                value={governance.description || ''}
                onChange={(e) => updateGovernanceField('description', e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs text-[#444444] resize-none focus:outline-none focus:border-[#FB7336]"
              />
            </div>

            {/* Fund Allocation Percentages Card */}
            <div className="p-5 rounded-2xl bg-[#FFF9F5] border border-[#EEEEEE] space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="font-['Arial'] font-bold text-sm text-[#242424]">
                  Where Every ₹100 Goes (Financial Distribution)
                </h4>
                <div className="flex items-center gap-2">
                  <label className="text-[11px] font-semibold text-[#666666]">Audit Cycle:</label>
                  <input
                    type="text"
                    value={governance.auditCycleLabel || ''}
                    onChange={(e) => updateGovernanceField('auditCycleLabel', e.target.value)}
                    className="px-2.5 py-1 rounded-lg border border-[#EEEEEE] bg-white text-xs font-bold text-[#FB7336]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="text-[11px] font-semibold text-[#666666]">
                    Direct Program Aid (%)
                  </label>
                  <input
                    type="number"
                    value={governance.directAidPercent ?? 88}
                    onChange={(e) =>
                      updateGovernanceField('directAidPercent', Number(e.target.value))
                    }
                    className="w-full px-3 py-2 rounded-xl border border-[#EEEEEE] bg-white text-base font-bold text-[#FB7336]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-semibold text-[#666666]">
                    Field Operations (%)
                  </label>
                  <input
                    type="number"
                    value={governance.fieldOpsPercent ?? 8}
                    onChange={(e) =>
                      updateGovernanceField('fieldOpsPercent', Number(e.target.value))
                    }
                    className="w-full px-3 py-2 rounded-xl border border-[#EEEEEE] bg-white text-base font-bold text-[#242424]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-semibold text-[#666666]">
                    Administration &amp; Reserves (%)
                  </label>
                  <input
                    type="number"
                    value={governance.adminPercent ?? 4}
                    onChange={(e) => updateGovernanceField('adminPercent', Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border border-[#EEEEEE] bg-white text-base font-bold text-[#666666]"
                  />
                </div>
              </div>
            </div>

            {/* Reports & PDF Downloads */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2 p-4 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB]">
                <label className="text-xs font-bold text-[#242424] flex items-center gap-1.5">
                  <Download className="w-4 h-4 text-[#FB7336]" />
                  Annual Report Action Button
                </label>
                <input
                  type="text"
                  value={governance.annualReportLabel || ''}
                  onChange={(e) => updateGovernanceField('annualReportLabel', e.target.value)}
                  placeholder="Button Label"
                  className="w-full px-3 py-2 rounded-xl border border-[#EEEEEE] text-xs font-semibold text-[#242424]"
                />
                <input
                  type="text"
                  value={governance.annualReportUrl || ''}
                  onChange={(e) => updateGovernanceField('annualReportUrl', e.target.value)}
                  placeholder="Target Link/PDF URL"
                  className="w-full px-3 py-2 rounded-xl border border-[#EEEEEE] text-xs font-mono text-[#666666]"
                />
              </div>

              <div className="space-y-2 p-4 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB]">
                <label className="text-xs font-bold text-[#242424] flex items-center gap-1.5">
                  <FileText className="w-4 h-4 text-[#242424]" />
                  Audited Statements Action Button
                </label>
                <input
                  type="text"
                  value={governance.auditedStatementsLabel || ''}
                  onChange={(e) => updateGovernanceField('auditedStatementsLabel', e.target.value)}
                  placeholder="Button Label"
                  className="w-full px-3 py-2 rounded-xl border border-[#EEEEEE] text-xs font-semibold text-[#242424]"
                />
                <input
                  type="text"
                  value={governance.auditedStatementsUrl || ''}
                  onChange={(e) => updateGovernanceField('auditedStatementsUrl', e.target.value)}
                  placeholder="Target Link/PDF URL"
                  className="w-full px-3 py-2 rounded-xl border border-[#EEEEEE] text-xs font-mono text-[#666666]"
                />
              </div>
            </div>

            {/* Editable Compliance Cards */}
            <div className="space-y-4 pt-2">
              <div className="flex items-center justify-between">
                <h3 className="font-['Arial'] font-bold text-sm text-[#242424]">
                  Compliance &amp; Governance Cards ({complianceCards.length})
                </h3>
                <button
                  type="button"
                  onClick={addComplianceCard}
                  className="px-3 py-1.5 rounded-xl bg-[#FFF0E8] text-[#FB7336] text-xs font-bold border border-[#FB7336]/20 hover:bg-[#FB7336] hover:text-white transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  + Add Compliance Card
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {complianceCards.map((card, idx) => (
                  <div
                    key={card.id || idx}
                    className="p-4 rounded-2xl bg-[#FFF9F5] border border-[#EEEEEE] space-y-3 relative group hover:border-[#FB7336]/30 transition-all"
                  >
                    <div className="flex items-center justify-between">
                      <input
                        type="text"
                        value={card.badge || ''}
                        onChange={(e) => updateComplianceCard(idx, 'badge', e.target.value)}
                        placeholder="Badge Text"
                        className="px-2.5 py-1 rounded-lg border border-[#EEEEEE] bg-white text-[11px] font-bold text-[#FB7336]"
                      />
                      <button
                        type="button"
                        onClick={() => removeComplianceCard(idx)}
                        className="p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-white transition-colors cursor-pointer"
                        title="Remove Card"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[11px] font-semibold text-[#666666]">Title</label>
                      <input
                        type="text"
                        value={card.title || ''}
                        onChange={(e) => updateComplianceCard(idx, 'title', e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-[#EEEEEE] bg-white text-sm font-bold text-[#242424]"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[11px] font-semibold text-[#666666]">
                        Description
                      </label>
                      <textarea
                        rows={2}
                        value={card.description || ''}
                        onChange={(e) => updateComplianceCard(idx, 'description', e.target.value)}
                        className="w-full p-2.5 rounded-xl border border-[#EEEEEE] bg-white text-xs text-[#444444] resize-none"
                      />
                    </div>

                    <div className="space-y-1 pt-1">
                      <label className="text-[10px] font-semibold text-[#888888]">
                        Verification Code / Label
                      </label>
                      <input
                        type="text"
                        value={card.code || ''}
                        onChange={(e) => updateComplianceCard(idx, 'code', e.target.value)}
                        className="w-full px-2.5 py-1.5 rounded-lg border border-[#EEEEEE] bg-white text-xs font-mono text-[#666666]"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ===============================================================
            SECTION 6: MEET THE PEOPLE DRIVING CHANGE (Team & Volunteers)
        =============================================================== */}
        {activeSectionFilter === 'team' && (
          <div className="bg-white rounded-2xl border border-[#EEEEEE] p-6 sm:p-7 shadow-sm space-y-6">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-3">
                <GradientIconBox icon={Users} size="sm" />
                <div>
                  <h2 className="font-['Arial',_Helvetica,_sans-serif] font-bold text-lg text-[#242424]">
                    Section 6: Meet the People Driving Change (Team &amp; Volunteers)
                  </h2>
                  <p className="text-xs text-[#666666]">
                    Core leadership, trustees, and on-ground field coordinators displayed on public /about
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {renderSaveButton('team', 'Section 6: Team & Volunteers')}
              </div>
            </div>

            {/* Header Inputs */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#666666]">Section Accent Tag</label>
                <input
                  type="text"
                  value={teamSection.pillTag || ''}
                  onChange={(e) => updateTeamHeader('pillTag', e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs font-semibold uppercase text-[#242424] focus:outline-none focus:border-[#FB7336]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#666666]">Section Heading</label>
                <input
                  type="text"
                  value={teamSection.heading || ''}
                  onChange={(e) => updateTeamHeader('heading', e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-sm font-bold text-[#242424] focus:outline-none focus:border-[#FB7336]"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#666666]">Section Subheading</label>
              <textarea
                rows={2}
                value={teamSection.subheading || ''}
                onChange={(e) => updateTeamHeader('subheading', e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs text-[#444444] resize-none focus:outline-none focus:border-[#FB7336]"
              />
            </div>

            {/* Editable Team Members */}
            <div className="space-y-4 pt-2">
              <div className="flex items-center justify-between">
                <h3 className="font-['Arial'] font-bold text-sm text-[#242424]">
                  Team Leaders ({teamMembers.length})
                </h3>
                <button
                  type="button"
                  onClick={addTeamMember}
                  className="px-3 py-1.5 rounded-xl bg-[#FFF0E8] text-[#FB7336] text-xs font-bold border border-[#FB7336]/20 hover:bg-[#FB7336] hover:text-white transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  + Add Team Member
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {teamMembers.map((member, idx) => (
                  <div
                    key={member.id || idx}
                    className="p-5 rounded-2xl bg-[#FFF9F5] border border-[#EEEEEE] space-y-3 relative group hover:border-[#FB7336]/30 transition-all flex flex-col justify-between"
                  >
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-3">
                          <img
                            src={member.image || member.avatarUrl}
                            alt={member.name}
                            className="w-12 h-12 rounded-full object-cover border-2 border-[#FB7336]/30 shrink-0"
                            onError={(e) => {
                              e.target.src = defaultAboutConfig.teamSection.teamMembers[0].image;
                            }}
                          />
                          <div>
                            <input
                              type="text"
                              value={member.name || ''}
                              onChange={(e) => updateTeamMember(idx, 'name', e.target.value)}
                              placeholder="Full Name"
                              className="px-2 py-1 rounded-lg border border-[#EEEEEE] bg-white text-sm font-bold text-[#242424] w-full"
                            />
                            <input
                              type="text"
                              value={member.role || ''}
                              onChange={(e) => updateTeamMember(idx, 'role', e.target.value)}
                              placeholder="Role"
                              className="px-2 py-0.5 rounded-lg border border-[#EEEEEE] bg-white text-xs font-semibold text-[#FB7336] w-full mt-1"
                            />
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => removeTeamMember(idx)}
                          className="p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-white transition-colors cursor-pointer"
                          title="Remove Member"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] font-semibold text-[#888888]">
                          Location Tag
                        </label>
                        <input
                          type="text"
                          value={member.location || member.locationTag || ''}
                          onChange={(e) => {
                            updateTeamMember(idx, 'location', e.target.value);
                            updateTeamMember(idx, 'locationTag', e.target.value);
                          }}
                          className="w-full px-2.5 py-1.5 rounded-lg border border-[#EEEEEE] bg-white text-xs text-[#242424]"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] font-semibold text-[#888888]">
                          Avatar Photograph URL
                        </label>
                        <input
                          type="text"
                          value={member.image || member.avatarUrl || ''}
                          onChange={(e) => {
                            updateTeamMember(idx, 'image', e.target.value);
                            updateTeamMember(idx, 'avatarUrl', e.target.value);
                          }}
                          className="w-full px-2.5 py-1.5 rounded-lg border border-[#EEEEEE] bg-white text-xs font-mono text-[#666666]"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] font-semibold text-[#888888]">
                          Highlight Bullet 1
                        </label>
                        <input
                          type="text"
                          value={
                            member.bullet1 ||
                            (member.points && member.points[0]) ||
                            ''
                          }
                          onChange={(e) => {
                            const val = e.target.value;
                            updateTeamMember(idx, 'bullet1', val);
                            const pts = [...(member.points || [])];
                            pts[0] = val;
                            updateTeamMember(idx, 'points', pts);
                          }}
                          className="w-full px-2.5 py-1.5 rounded-lg border border-[#EEEEEE] bg-white text-xs text-[#242424]"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] font-semibold text-[#888888]">
                          Highlight Bullet 2
                        </label>
                        <input
                          type="text"
                          value={
                            member.bullet2 ||
                            (member.points && member.points[1]) ||
                            ''
                          }
                          onChange={(e) => {
                            const val = e.target.value;
                            updateTeamMember(idx, 'bullet2', val);
                            const pts = [...(member.points || [])];
                            pts[1] = val;
                            updateTeamMember(idx, 'points', pts);
                          }}
                          className="w-full px-2.5 py-1.5 rounded-lg border border-[#EEEEEE] bg-white text-xs text-[#242424]"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ===============================================================
            SECTION 7: BOTTOM GRADIENT CTA BANNER
        =============================================================== */}
        {activeSectionFilter === 'bottom_cta' && (
          <div className="bg-white rounded-2xl border border-[#EEEEEE] p-6 sm:p-7 shadow-sm space-y-6">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-3">
                <GradientIconBox icon={Megaphone} size="sm" />
                <div>
                  <h2 className="font-['Arial',_Helvetica,_sans-serif] font-bold text-lg text-[#242424]">
                    Section 7: Bottom Gradient Call-to-Action Banner
                  </h2>
                  <p className="text-xs text-[#666666]">
                    Full-width gradient conversion unit at the bottom of public /about
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {renderSaveButton('bottom_cta', 'Section 7: Bottom CTA Banner')}
              </div>
            </div>

            {/* Headline */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#666666]">Banner Headline</label>
              <input
                type="text"
                value={bottomCta.headline || ''}
                onChange={(e) => updateBottomCta('headline', e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-base font-bold text-[#242424] focus:outline-none focus:border-[#FB7336]"
              />
            </div>

            {/* Supporting Copy */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#666666]">
                Supporting Narrative Copy
              </label>
              <textarea
                rows={3}
                value={bottomCta.description || ''}
                onChange={(e) => updateBottomCta('description', e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs sm:text-sm text-[#444444] resize-none focus:outline-none focus:border-[#FB7336]"
              />
            </div>

            {/* CTA Buttons */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl border border-[#EEEEEE] bg-[#FFF9F5] space-y-2">
                <label className="text-xs font-bold text-[#FB7336]">
                  Primary Action Button (White Button)
                </label>
                <input
                  type="text"
                  value={bottomCta.primaryBtnLabel || ''}
                  onChange={(e) => updateBottomCta('primaryBtnLabel', e.target.value)}
                  placeholder="Button Label"
                  className="w-full px-3 py-2 rounded-xl border border-[#EEEEEE] bg-white text-xs font-semibold text-[#242424]"
                />
                <input
                  type="text"
                  value={bottomCta.primaryBtnLink || '/get-involved'}
                  onChange={(e) => updateBottomCta('primaryBtnLink', e.target.value)}
                  placeholder="Link URL"
                  className="w-full px-3 py-2 rounded-xl border border-[#EEEEEE] bg-white text-xs font-mono text-[#666666]"
                />
              </div>

              <div className="p-4 rounded-xl border border-[#EEEEEE] bg-[#FFF9F5] space-y-2">
                <label className="text-xs font-bold text-[#242424]">
                  Secondary Action Button (Outline Button)
                </label>
                <input
                  type="text"
                  value={bottomCta.secondaryBtnLabel || ''}
                  onChange={(e) => updateBottomCta('secondaryBtnLabel', e.target.value)}
                  placeholder="Button Label"
                  className="w-full px-3 py-2 rounded-xl border border-[#EEEEEE] bg-white text-xs font-semibold text-[#242424]"
                />
                <input
                  type="text"
                  value={bottomCta.secondaryBtnLink || '/contact'}
                  onChange={(e) => updateBottomCta('secondaryBtnLink', e.target.value)}
                  placeholder="Link URL"
                  className="w-full px-3 py-2 rounded-xl border border-[#EEEEEE] bg-white text-xs font-mono text-[#666666]"
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
