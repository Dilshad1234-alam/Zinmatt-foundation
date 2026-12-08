import React, { useState, useEffect } from 'react';
import {
  Search,
  Download,
  Users,
  Check,
  Eye,
  Sparkles,
  Heart,
  Edit3,
  SlidersHorizontal,
  CheckCircle2,
  Plus,
  Trash2,
  X,
  HeartHandshake,
  Volume2,
  ChevronRight,
  RefreshCw,
  Image as ImageIcon,
  ArrowUp,
  ArrowDown,
  GraduationCap,
  Leaf,
  Award,
  Compass,
  Clock,
  Quote,
  ListChecks,
} from 'lucide-react';
import GradientIconBox from '../../components/ui/GradientIconBox';
import Button from '../../components/ui/Button';
import api from '../../lib/api';
import { useDeleteConfirm } from '../../components/ui/DeleteConfirmModal';

const ICON_OPTIONS = [
  'Users',
  'Heart',
  'Volume2',
  'HeartHandshake',
  'GraduationCap',
  'Eye',
  'Leaf',
  'Sparkles',
  'Compass',
  'Clock',
  'Award',
];

const ICON_MAP = {
  Users,
  Heart,
  Volume2,
  HeartHandshake,
  GraduationCap,
  Eye,
  Leaf,
  Sparkles,
  Compass,
  Clock,
  Award,
};

const DEFAULT_REGISTRATION_SETTINGS = {
  acceptApplications: true,
  autoSendWelcomeEmail: true,
  requireVerification: true,
};

export default function AdminGetInvolvedTab({
  setActiveNav,
  getInvolvedConfig: externalConfig,
  setGetInvolvedConfig: externalSetConfig,
  records = [],
  filteredVolunteers = [],
  volunteerStatusFilter = 'all',
  setVolunteerStatusFilter = () => {},
  volunteerSearchQuery = '',
  setVolunteerSearchQuery = () => {},
  handleExportVolunteerCSV = () => {},
  onRefreshVolunteers,
  toggleRecordStatus = () => {},
  updateVolunteerStatus,
  handleDeleteVolunteer,
  setSelectedRecord = () => {},
  participationCards = [],
  volunteerRegistrationSettings = {},
  toggleVolunteerRegSetting = () => {},
  showToast,
}) {
  const { confirmDelete } = useDeleteConfirm();
  const [activeSectionTab, setActiveSectionTab] = useState('applications');
  const [internalConfig, setInternalConfig] = useState({});
  const [syncStatus, setSyncStatus] = useState('Synced with MongoDB');
  const [savingSection, setSavingSection] = useState(null);
  const [savedSection, setSavedSection] = useState(null);
  const [isRefreshingVols, setIsRefreshingVols] = useState(false);

  const config = externalConfig || internalConfig;
  const setConfig = externalSetConfig || setInternalConfig;

  const [editingCardId, setEditingCardId] = useState(null);
  const [localSettings, setLocalSettings] = useState({
    ...DEFAULT_REGISTRATION_SETTINGS,
    ...(volunteerRegistrationSettings || {}),
  });

  useEffect(() => {
    if (volunteerRegistrationSettings && Object.keys(volunteerRegistrationSettings).length > 0) {
      setLocalSettings((prev) => ({
        ...prev,
        ...volunteerRegistrationSettings,
      }));
    }
  }, [volunteerRegistrationSettings]);

  // Silent refresh of volunteers when viewing Tab 1
  useEffect(() => {
    if (activeSectionTab === 'applications' && onRefreshVolunteers) {
      onRefreshVolunteers(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeSectionTab]);

  // Hydrate latest get-involved-config from MongoDB on mount
  useEffect(() => {
    let isMounted = true;
    api
      .get('/api/admin/get-involved-config')
      .then((res) => {
        const cfg = res?.config || res?.data?.config;
        if (isMounted && cfg) {
          setConfig(cfg);
          setSyncStatus('Synced with MongoDB');
          if (cfg.settings) {
            setLocalSettings((prev) => ({ ...prev, ...cfg.settings }));
          }
        }
      })
      .catch((err) => {
        console.warn('Failed to load get-involved-config:', err.message);
      });
    return () => {
      isMounted = false;
    };
  }, [setConfig]);

  const filterTabs = [
    { id: 'applications', label: '1. Volunteer Applications' },
    { id: 'hero-collage', label: '2. Hero & Story Collage' },
    { id: 'why-pathways', label: '3. Why Choose Us & Pathways' },
    { id: 'process-testimonials', label: '4. Process & Testimonials' },
    { id: 'registration-strip', label: '5. Registration & Photo Strip' },
  ];

  // Derived sections
  const hero = config.hero || {};
  const heroCarouselPhotos = Array.isArray(hero.carouselPhotos) ? hero.carouselPhotos : [];
  const storyCollage = config.storyCollage || {};
  const quoteSection = config.quoteSection || {};
  const whyChooseSection = config.whyChooseSection || {};
  const pathwayCards = Array.isArray(config.participationCards)
    ? config.participationCards
    : participationCards || [];
  const processSection = config.processSection || {};
  const processSteps = Array.isArray(processSection.steps) ? processSection.steps : [];
  const testimonialsSection = config.testimonialsSection || {};
  const testimonialItems = Array.isArray(testimonialsSection.items)
    ? testimonialsSection.items
    : [];
  const registrationSection = config.registrationSection || {};
  const preferredInitiatives = Array.isArray(registrationSection.preferredInitiatives)
    ? registrationSection.preferredInitiatives
    : [];
  const availabilityOptions = Array.isArray(registrationSection.availabilityOptions)
    ? registrationSection.availabilityOptions
    : [];
  const marqueeSection = config.marqueeSection || {};
  const marqueePhotos = Array.isArray(marqueeSection.photos) ? marqueeSection.photos : [];

  // Section updaters
  const updateHero = (field, val) => {
    setSyncStatus('Unsaved changes');
    setConfig((prev) => ({
      ...(prev || {}),
      hero: { ...((prev && prev.hero) || {}), [field]: val },
    }));
  };

  const addHeroPhoto = () => {
    setSyncStatus('Unsaved changes');
    updateHero('carouselPhotos', [...heroCarouselPhotos, '']);
  };

  const updateHeroPhoto = (idx, val) => {
    setSyncStatus('Unsaved changes');
    const next = [...heroCarouselPhotos];
    next[idx] = val;
    setConfig((prev) => ({
      ...(prev || {}),
      hero: {
        ...((prev && prev.hero) || {}),
        carouselPhotos: next,
        bannerImage: next[0] || prev?.hero?.bannerImage || '',
      },
    }));
  };

  const moveHeroPhoto = (idx, dir) => {
    const target = idx + dir;
    if (target < 0 || target >= heroCarouselPhotos.length) return;
    setSyncStatus('Unsaved changes');
    const next = [...heroCarouselPhotos];
    [next[idx], next[target]] = [next[target], next[idx]];
    updateHero('carouselPhotos', next);
  };

  const removeHeroPhoto = (idx) => {
    setSyncStatus('Unsaved changes');
    const next = [...heroCarouselPhotos];
    next.splice(idx, 1);
    updateHero('carouselPhotos', next);
    if (showToast) showToast('Hero carousel photo removed (Save Section to persist)');
  };

  const updateStoryCollage = (field, val) => {
    setSyncStatus('Unsaved changes');
    setConfig((prev) => ({
      ...(prev || {}),
      storyCollage: { ...((prev && prev.storyCollage) || {}), [field]: val },
    }));
  };

  const updateQuoteSection = (field, val) => {
    setSyncStatus('Unsaved changes');
    setConfig((prev) => ({
      ...(prev || {}),
      quoteSection: { ...((prev && prev.quoteSection) || {}), [field]: val },
    }));
  };

  const updateWhyChoose = (field, val) => {
    setSyncStatus('Unsaved changes');
    setConfig((prev) => ({
      ...(prev || {}),
      whyChooseSection: { ...((prev && prev.whyChooseSection) || {}), [field]: val },
    }));
  };

  // Pathway cards CRUD
  const handleAddCard = () => {
    setSyncStatus('Unsaved changes');
    const newCard = {
      id: `card-${Date.now()}`,
      title: 'New Participation Pathway',
      subtitle: 'Describe how community members can contribute and take action.',
      icon: 'Users',
      tag: 'COMMUNITY ACTION',
    };
    setConfig((prev) => ({
      ...(prev || {}),
      participationCards: [...pathwayCards, newCard],
    }));
    setEditingCardId(newCard.id);
  };

  const handleCardChange = (cardId, field, value) => {
    setSyncStatus('Unsaved changes');
    setConfig((prev) => ({
      ...(prev || {}),
      participationCards: pathwayCards.map((c) =>
        c.id === cardId ? { ...c, [field]: value } : c
      ),
    }));
  };

  const handleDeleteCard = (cardId) => {
    const targetCard = pathwayCards.find((c) => c.id === cardId);
    const cardTitle = targetCard?.title || 'this card';
    confirmDelete({
      title: 'Delete Pathway Card',
      itemName: cardTitle,
      confirmText: 'Yes, Delete',
      cancelText: 'No, Cancel',
      onConfirm: () => {
        setSyncStatus('Unsaved changes');
        setConfig((prev) => ({
          ...(prev || {}),
          participationCards: pathwayCards.filter((c) => c.id !== cardId),
        }));
        if (editingCardId === cardId) setEditingCardId(null);
        if (showToast) showToast('Pathway card removed (Save Section to persist).');
      },
    });
  };

  // Process steps
  const updateProcessSection = (field, val) => {
    setSyncStatus('Unsaved changes');
    setConfig((prev) => ({
      ...(prev || {}),
      processSection: { ...((prev && prev.processSection) || {}), [field]: val },
    }));
  };

  const updateProcessStep = (idx, field, val) => {
    setSyncStatus('Unsaved changes');
    const next = [...processSteps];
    next[idx] = { ...(next[idx] || {}), [field]: val };
    updateProcessSection('steps', next);
  };

  const addProcessStep = () => {
    setSyncStatus('Unsaved changes');
    updateProcessSection('steps', [
      ...processSteps,
      {
        id: `step-${Date.now()}`,
        title: 'New Onboarding Step',
        description: 'Describe what happens during this step.',
      },
    ]);
  };

  const removeProcessStep = (idx) => {
    setSyncStatus('Unsaved changes');
    const next = [...processSteps];
    next.splice(idx, 1);
    updateProcessSection('steps', next);
  };

  // Testimonials CRUD
  const updateTestimonialsHeader = (field, val) => {
    setSyncStatus('Unsaved changes');
    setConfig((prev) => ({
      ...(prev || {}),
      testimonialsSection: { ...((prev && prev.testimonialsSection) || {}), [field]: val },
    }));
  };

  const addTestimonial = () => {
    setSyncStatus('Unsaved changes');
    updateTestimonialsHeader('items', [
      ...testimonialItems,
      {
        id: `vol-story-${Date.now()}`,
        quote: '',
        name: 'Volunteer Name',
        role: 'Community Volunteer',
        avatar: '',
      },
    ]);
  };

  const updateTestimonial = (idx, field, val) => {
    setSyncStatus('Unsaved changes');
    const next = [...testimonialItems];
    next[idx] = { ...(next[idx] || {}), [field]: val };
    updateTestimonialsHeader('items', next);
  };

  const removeTestimonial = (idx) => {
    const item = testimonialItems[idx];
    confirmDelete({
      title: 'Delete Testimonial',
      itemName: item?.name || `Testimonial #${idx + 1}`,
      confirmText: 'Yes, Delete',
      cancelText: 'No, Cancel',
      onConfirm: () => {
        setSyncStatus('Unsaved changes');
        const next = [...testimonialItems];
        next.splice(idx, 1);
        updateTestimonialsHeader('items', next);
        if (showToast) showToast('Testimonial removed (Save Section to persist).');
      },
    });
  };

  // Registration & Marquee updaters
  const updateRegistrationSection = (field, val) => {
    setSyncStatus('Unsaved changes');
    setConfig((prev) => ({
      ...(prev || {}),
      registrationSection: { ...((prev && prev.registrationSection) || {}), [field]: val },
    }));
  };

  const updateListOption = (field, list, idx, val) => {
    const next = [...list];
    next[idx] = val;
    updateRegistrationSection(field, next);
  };

  const removeListOption = (field, list, idx) => {
    const next = [...list];
    next.splice(idx, 1);
    updateRegistrationSection(field, next);
  };

  const updateMarqueeSection = (field, val) => {
    setSyncStatus('Unsaved changes');
    setConfig((prev) => ({
      ...(prev || {}),
      marqueeSection: { ...((prev && prev.marqueeSection) || {}), [field]: val },
    }));
  };

  const addMarqueePhoto = () => {
    setSyncStatus('Unsaved changes');
    updateMarqueeSection('photos', [...marqueePhotos, '']);
  };

  const updateMarqueePhoto = (idx, val) => {
    const next = [...marqueePhotos];
    next[idx] = val;
    updateMarqueeSection('photos', next);
  };

  const removeMarqueePhoto = (idx) => {
    setSyncStatus('Unsaved changes');
    const next = [...marqueePhotos];
    next.splice(idx, 1);
    updateMarqueeSection('photos', next);
    if (showToast) showToast('Gallery strip photo removed (Save Section to persist).');
  };

  const toggleSetting = (key) => {
    setLocalSettings((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
    toggleVolunteerRegSetting(key);
  };

  // Save entire or section config to MongoDB
  const handleSaveSection = async (sectionKey, sectionLabel) => {
    setSavingSection(sectionKey);
    try {
      const cleanHeroPhotos = heroCarouselPhotos.map((u) => String(u || '').trim()).filter(Boolean);
      const cleanMarqueePhotos = marqueePhotos.map((u) => String(u || '').trim()).filter(Boolean);
      const cleanInitiatives = preferredInitiatives.map((s) => String(s || '').trim()).filter(Boolean);
      const cleanAvailability = availabilityOptions.map((s) => String(s || '').trim()).filter(Boolean);

      const payload = {
        hero: {
          ...hero,
          carouselPhotos: cleanHeroPhotos,
          bannerImage: cleanHeroPhotos[0] || hero.bannerImage || '',
        },
        storyCollage,
        quoteSection,
        whyChooseSection,
        participationCards: pathwayCards,
        processSection: {
          ...processSection,
          steps: processSteps,
        },
        testimonialsSection: {
          ...testimonialsSection,
          items: testimonialItems,
        },
        registrationSection: {
          ...registrationSection,
          preferredInitiatives: cleanInitiatives,
          availabilityOptions: cleanAvailability,
        },
        marqueeSection: {
          ...marqueeSection,
          photos: cleanMarqueePhotos,
        },
        settings: localSettings,
      };

      const res = await api.put('/api/admin/get-involved-config', payload);
      if (res?.config) {
        setConfig(res.config);
      }

      setSyncStatus('Saved to MongoDB');
      setSavedSection(sectionKey);
      setTimeout(() => {
        setSavedSection((prev) => (prev === sectionKey ? null : prev));
      }, 3500);

      if (showToast) {
        showToast(`${sectionLabel || 'Get Involved section'} saved to MongoDB & live on /get-involved!`);
      }
    } catch (error) {
      console.error('Error saving get involved config:', error);
      if (showToast) {
        showToast(
          'Failed to save to MongoDB: ' + (error.data?.message || error.message)
        );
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
        <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-50 text-emerald-700 text-xs font-bold border border-emerald-200 shadow-xs select-none">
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

  const handleManualVolRefresh = async () => {
    if (!onRefreshVolunteers) return;
    setIsRefreshingVols(true);
    try {
      await onRefreshVolunteers(false);
    } finally {
      setIsRefreshingVols(false);
    }
  };

  // Volunteers Metrics
  const allVolunteers = records ? records.filter((r) => r.type === 'Volunteer') : [];
  const totalVolunteersCount = allVolunteers.length;
  const activeVolunteersCount = allVolunteers.filter(
    (r) => (r.status || '').toLowerCase() === 'approved'
  ).length;
  const pendingVolunteersCount = allVolunteers.filter(
    (r) => (r.status || '').toLowerCase() === 'pending'
  ).length;
  const rejectedVolunteersCount = allVolunteers.filter((r) => {
    const s = (r.status || '').toLowerCase();
    return s === 'rejected' || s === 'archived';
  }).length;
  const approvalRate =
    totalVolunteersCount > 0 ? Math.round((activeVolunteersCount / totalVolunteersCount) * 100) : 0;

  return (
    <div className="w-full space-y-6 animate-fade-in font-['Inter',_sans-serif]">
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
          <span className="text-[#242424]">Get Involved</span>
          <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
          <span className="font-semibold text-[#FB7336]">
            All 5 Get Involved Sections &amp; Volunteers CMS
          </span>
        </div>

        <div className="flex items-center gap-3 text-xs text-[#666666]">
          <div className="flex items-center gap-1.5 text-gray-600">
            <span
              className={`w-2 h-2 rounded-full ${
                syncStatus === 'Unsaved changes' ? 'bg-amber-500' : 'bg-emerald-500 animate-pulse'
              }`}
            />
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
            onClick={() => setActiveSectionTab(tab.id)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
              activeSectionTab === tab.id
                ? 'bg-[#242424] text-white shadow-sm'
                : 'bg-white text-[#666666] border border-[#EEEEEE] hover:bg-[#FFF9F5] hover:text-[#FB7336]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* ===================================================================
          TAB 1: 1. VOLUNTEER APPLICATIONS (volunteers collection)
      =================================================================== */}
      {activeSectionTab === 'applications' && (
        <div className="space-y-6">
          {/* Filter Sub-Bar */}
          <div className="bg-[#FFFFFF] p-4 rounded-2xl border border-[#EEEEEE] shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex items-center gap-2 overflow-x-auto pb-1 max-w-full no-scrollbar">
              {[
                { id: 'all', label: `All Applications (${totalVolunteersCount})` },
                { id: 'pending', label: `Pending (${pendingVolunteersCount})` },
                { id: 'approved', label: `Approved (${activeVolunteersCount})` },
                { id: 'rejected', label: `Rejected (${rejectedVolunteersCount})` },
              ].map((tab) => {
                const isActive = volunteerStatusFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setVolunteerStatusFilter(tab.id)}
                    className={`px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer shrink-0 ${
                      isActive
                        ? 'bg-[#242424] text-white shadow-xs'
                        : 'bg-white text-[#666666] border border-[#EEEEEE] hover:bg-[#FFF9F5] hover:text-[#242424]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2.5 self-end lg:self-auto shrink-0">
              <div className="relative w-52 sm:w-64">
                <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#888888]" />
                <input
                  type="text"
                  placeholder="Search by name or cause..."
                  value={volunteerSearchQuery}
                  onChange={(e) => setVolunteerSearchQuery(e.target.value)}
                  className="w-full pl-8 pr-3 py-2 rounded-full border border-[#EEEEEE] bg-white text-xs text-[#242424] placeholder-gray-400 focus:outline-none focus:border-[#FB7336] shadow-xs"
                />
              </div>

              {onRefreshVolunteers && (
                <button
                  type="button"
                  onClick={handleManualVolRefresh}
                  disabled={isRefreshingVols}
                  className="px-3 py-2 rounded-xl border border-[#EEEEEE] bg-white text-[#242424] text-xs font-semibold hover:bg-[#FFF9F5] shadow-xs inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
                  title="Refresh live volunteer applications"
                >
                  <RefreshCw className={`w-3.5 h-3.5 text-[#666666] ${isRefreshingVols ? 'animate-spin' : ''}`} />
                  <span className="hidden sm:inline">Refresh</span>
                </button>
              )}

              <button
                type="button"
                onClick={handleExportVolunteerCSV}
                className="px-3.5 py-2 rounded-xl border border-[#EEEEEE] bg-white text-[#242424] text-xs font-semibold hover:bg-[#FFF9F5] shadow-xs inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 text-[#666666]" />
                <span>Export CSV</span>
              </button>
            </div>
          </div>

          {/* Volunteer Requests Card */}
          <div className="w-full bg-[#FFFFFF] rounded-2xl border border-[#EEEEEE] p-5 sm:p-6 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-[#EEEEEE] gap-4">
              <div className="flex items-center gap-3">
                <GradientIconBox icon={Users} size="md" />
                <div>
                  <div className="flex items-center gap-2.5">
                    <h3 className="font-['Arial',_Helvetica,_sans-serif] font-bold text-lg text-[#242424]">
                      Volunteer Requests &amp; Applications
                    </h3>
                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-xs font-semibold border border-emerald-200">
                      {totalVolunteersCount} Total
                    </span>
                  </div>
                  <p className="text-xs text-[#666666] mt-0.5">
                    Review, approve, reject, or inspect live applications submitted from /get-involved
                  </p>
                </div>
              </div>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[700px]">
                <thead>
                  <tr className="border-b border-[#EEEEEE] text-[11px] font-bold text-[#888888] tracking-wider uppercase">
                    <th className="py-3 px-3">Applicant</th>
                    <th className="py-3 px-3">City / Mobile</th>
                    <th className="py-3 px-3">Preferred Cause</th>
                    <th className="py-3 px-3">Applied Date</th>
                    <th className="py-3 px-3">Status</th>
                    <th className="py-3 px-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EEEEEE] text-xs">
                  {filteredVolunteers.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-[#888888]">
                        No volunteer applications found matching the selected filter.
                      </td>
                    </tr>
                  ) : (
                    filteredVolunteers.map((vol) => {
                      const st = (vol.status || 'pending').toLowerCase();
                      const isApproved = st === 'approved';
                      const isRejected = st === 'rejected' || st === 'archived';
                      return (
                        <tr
                          key={vol.id || vol._id}
                          className="hover:bg-[#FFF9F5]/60 transition-colors group"
                        >
                          <td className="py-3.5 px-3">
                            <div className="flex items-center gap-3">
                              <div className="w-9 h-9 rounded-full bg-[#FFF0E8] text-[#FB7336] font-bold text-xs flex items-center justify-center shrink-0 border border-[#FB7336]/20">
                                {vol.initials || 'V'}
                              </div>
                              <div className="min-w-0">
                                <p className="font-bold text-xs text-[#242424] truncate">
                                  {vol.name}
                                </p>
                                <p className="text-[11px] text-[#888888] truncate font-mono">
                                  {vol.email}
                                </p>
                              </div>
                            </div>
                          </td>

                          <td className="py-3.5 px-3 text-[#666666] text-[11px]">
                            <p className="font-medium text-[#242424]">
                              {vol.phone || 'Not Provided'}
                            </p>
                            {(vol.city || vol.pinCode) && (
                              <p className="text-[11px] text-[#888888]">
                                {[vol.city, vol.pinCode ? `(${vol.pinCode})` : '']
                                  .filter(Boolean)
                                  .join(' ')}
                              </p>
                            )}
                          </td>

                          <td className="py-3.5 px-3">
                            <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#FFF0E8] text-[#FB7336] text-[11px] font-semibold border border-[#FB7336]/20">
                              {vol.preferredCause || vol.initiative || 'General Volunteer'}
                            </span>
                          </td>

                          <td className="py-3.5 px-3 text-[#666666] font-medium text-[11px] whitespace-nowrap">
                            {vol.date || '—'}
                          </td>

                          <td className="py-3.5 px-3">
                            <span
                              className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border capitalize ${
                                isApproved
                                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                  : isRejected
                                  ? 'bg-red-50 text-red-600 border-red-200'
                                  : 'bg-amber-50 text-amber-700 border-amber-200'
                              }`}
                            >
                              <span
                                className={`w-1.5 h-1.5 rounded-full ${
                                  isApproved
                                    ? 'bg-emerald-500'
                                    : isRejected
                                    ? 'bg-red-500'
                                    : 'bg-amber-500'
                                }`}
                              />
                              <span>{vol.status || 'Pending'}</span>
                            </span>
                          </td>

                          <td className="py-3.5 px-3 text-right">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() =>
                                  updateVolunteerStatus
                                    ? updateVolunteerStatus(vol, isApproved ? 'Pending' : 'Approved')
                                    : toggleRecordStatus(vol)
                                }
                                className={`p-1.5 rounded-lg border transition-colors cursor-pointer ${
                                  isApproved
                                    ? 'border-emerald-200 text-emerald-600 bg-emerald-50 hover:bg-emerald-100'
                                    : 'border-[#EEEEEE] text-gray-400 hover:text-emerald-600 hover:border-emerald-300'
                                }`}
                                title={isApproved ? 'Mark as Pending' : 'Approve Application'}
                              >
                                <Check className="w-3.5 h-3.5" />
                              </button>

                              {updateVolunteerStatus && !isRejected && (
                                <button
                                  type="button"
                                  onClick={() => updateVolunteerStatus(vol, 'Rejected')}
                                  className="p-1.5 rounded-lg border border-[#EEEEEE] bg-white text-gray-400 hover:text-amber-600 hover:border-amber-300 transition-colors cursor-pointer"
                                  title="Reject Application"
                                >
                                  <X className="w-3.5 h-3.5" />
                                </button>
                              )}

                              <button
                                type="button"
                                onClick={() => setSelectedRecord(vol)}
                                className="p-1.5 rounded-lg border border-[#EEEEEE] bg-white text-gray-500 hover:text-[#FB7336] hover:border-[#FB7336] transition-colors cursor-pointer"
                                title="View Full Application Details"
                              >
                                <Eye className="w-3.5 h-3.5" />
                              </button>

                              {handleDeleteVolunteer && (
                                <button
                                  type="button"
                                  onClick={() => handleDeleteVolunteer(vol)}
                                  className="p-1.5 rounded-lg border border-[#EEEEEE] bg-white text-gray-400 hover:text-red-500 hover:border-red-200 transition-colors cursor-pointer"
                                  title="Delete Volunteer Record"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            <div className="pt-4 border-t border-[#EEEEEE] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#888888]">
              <span>
                Showing {filteredVolunteers.length} of {totalVolunteersCount} applications
              </span>
            </div>
          </div>

          {/* Community Snapshot & Growth */}
          <div className="w-full bg-[#FFFFFF] rounded-2xl border border-[#EEEEEE] p-5 sm:p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#EEEEEE]">
              <h3 className="font-['Arial',_Helvetica,_sans-serif] font-bold text-base text-[#242424]">
                Community Snapshot &amp; Growth
              </h3>
              <span className="px-2.5 py-0.5 rounded-full bg-[#FFF0E8] text-[#FB7336] text-xs font-semibold border border-[#FB7336]/20">
                Active Cohort
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-4 rounded-xl bg-[#FFF9F5] border border-[#EEEEEE] space-y-1">
                <p className="font-['Arial',_Helvetica,_sans-serif] font-bold text-2xl text-[#242424]">
                  {totalVolunteersCount}
                </p>
                <p className="text-xs text-[#666666]">Total Applied</p>
                <p className="text-[11px] font-semibold text-emerald-600 pt-1">Live MongoDB count</p>
              </div>
              <div className="p-4 rounded-xl bg-[#FFF9F5] border border-[#EEEEEE] space-y-1">
                <p className="font-['Arial',_Helvetica,_sans-serif] font-bold text-2xl text-[#242424]">
                  {activeVolunteersCount}
                </p>
                <p className="text-xs text-[#666666]">Active Volunteers</p>
                <p className="text-[11px] font-semibold text-emerald-600 pt-1">Approved on-ground</p>
              </div>
              <div className="p-4 rounded-xl bg-[#FFF9F5] border border-[#EEEEEE] space-y-1">
                <p className="font-['Arial',_Helvetica,_sans-serif] font-bold text-2xl text-[#242424]">
                  {pendingVolunteersCount}
                </p>
                <p className="text-xs text-[#666666]">Pending Review</p>
                <p className="text-[11px] font-semibold text-amber-600 pt-1">
                  {pendingVolunteersCount > 0 ? 'Action needed' : 'All caught up'}
                </p>
              </div>
              <div className="p-4 rounded-xl bg-[#FFF9F5] border border-[#EEEEEE] space-y-1">
                <p className="font-['Arial',_Helvetica,_sans-serif] font-bold text-2xl text-[#242424]">
                  {approvalRate}%
                </p>
                <p className="text-xs text-[#666666]">Approval Rate</p>
                <p className="text-[11px] font-semibold text-[#FB7336] pt-1">Computed from DB</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================
          TAB 2: 2. HERO & STORY COLLAGE (getinvolvedconfigs)
      =================================================================== */}
      {activeSectionTab === 'hero-collage' && (
        <div className="space-y-6">
          {/* Hero Orange Card */}
          <div className="bg-white rounded-2xl border border-[#EEEEEE] p-6 sm:p-7 shadow-sm space-y-5">
            <div className="flex items-center justify-between flex-wrap gap-3 pb-3 border-b border-[#EEEEEE]">
              <div className="flex items-center gap-3">
                <GradientIconBox icon={Sparkles} size="sm" />
                <div>
                  <h2 className="font-['Arial',_Helvetica,_sans-serif] font-bold text-lg text-[#242424]">
                    Hero Orange Card &amp; Photo Carousel
                  </h2>
                  <p className="text-xs text-[#666666]">
                    Hero copy, CTA label, and carousel slide URLs on /get-involved
                  </p>
                </div>
              </div>
              {renderSaveButton('hero', 'Hero & Carousel')}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#666666]">Pill Tag</label>
                <input
                  type="text"
                  value={hero.accentTag || ''}
                  onChange={(e) => updateHero('accentTag', e.target.value)}
                  placeholder="JOIN OUR MISSION"
                  className="w-full px-4 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs font-bold text-[#FB7336] focus:outline-none focus:border-[#FB7336]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#666666]">CTA Button Label</label>
                <input
                  type="text"
                  value={hero.ctaLabel || ''}
                  onChange={(e) => updateHero('ctaLabel', e.target.value)}
                  placeholder="Sign Up to Volunteer"
                  className="w-full px-4 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs font-bold text-[#242424] focus:outline-none focus:border-[#FB7336]"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#666666]">Headline</label>
              <input
                type="text"
                value={hero.headline || ''}
                onChange={(e) => updateHero('headline', e.target.value)}
                placeholder="Stand Beside Communities That Need You Most"
                className="w-full px-4 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs font-bold text-[#242424] focus:outline-none focus:border-[#FB7336]"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#666666]">Description</label>
              <textarea
                rows={2}
                value={hero.description || ''}
                onChange={(e) => updateHero('description', e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs text-[#242424] focus:outline-none focus:border-[#FB7336] resize-none"
              />
            </div>

            {/* Hero Carousel Photos CRUD */}
            <div className="space-y-3 pt-2 border-t border-[#F5F5F5]">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold uppercase tracking-wider text-[#242424]">
                  Hero Carousel Photos ({heroCarouselPhotos.length})
                </label>
                <button
                  type="button"
                  onClick={addHeroPhoto}
                  className="px-3 py-1.5 rounded-xl bg-[#FFF0E8] text-[#FB7336] text-xs font-bold hover:bg-[#FFE4D6] inline-flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>+ Add Photo</span>
                </button>
              </div>

              <div className="space-y-2.5">
                {heroCarouselPhotos.map((url, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] flex flex-col sm:flex-row items-center gap-3"
                  >
                    <div className="w-20 h-14 rounded-lg border border-[#EEEEEE] bg-white overflow-hidden shrink-0 flex items-center justify-center">
                      {url ? (
                        <img src={url} alt={`Slide ${idx + 1}`} className="w-full h-full object-cover" />
                      ) : (
                        <ImageIcon className="w-4 h-4 text-gray-300" />
                      )}
                    </div>
                    <input
                      type="text"
                      value={url}
                      onChange={(e) => updateHeroPhoto(idx, e.target.value)}
                      placeholder="https://ik.imagekit.io/..."
                      className="flex-1 w-full px-3 py-2 rounded-lg border border-[#EEEEEE] bg-white text-xs font-mono text-[#242424] focus:outline-none focus:border-[#FB7336]"
                    />
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => moveHeroPhoto(idx, -1)}
                        disabled={idx === 0}
                        className="p-1.5 rounded-lg border border-[#EEEEEE] bg-white text-gray-500 hover:text-[#242424] disabled:opacity-30 cursor-pointer"
                        title="Move Up"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveHeroPhoto(idx, 1)}
                        disabled={idx === heroCarouselPhotos.length - 1}
                        className="p-1.5 rounded-lg border border-[#EEEEEE] bg-white text-gray-500 hover:text-[#242424] disabled:opacity-30 cursor-pointer"
                        title="Move Down"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeHeroPhoto(idx)}
                        className="p-1.5 rounded-lg border border-[#EEEEEE] bg-white text-gray-400 hover:text-red-500 cursor-pointer"
                        title="Delete Photo"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Overlapping 2-Photo Story Collage */}
          <div className="bg-white rounded-2xl border border-[#EEEEEE] p-6 sm:p-7 shadow-sm space-y-5">
            <div className="flex items-center justify-between flex-wrap gap-3 pb-3 border-b border-[#EEEEEE]">
              <div className="flex items-center gap-3">
                <GradientIconBox icon={Users} size="sm" />
                <div>
                  <h2 className="font-['Arial',_Helvetica,_sans-serif] font-bold text-lg text-[#242424]">
                    Overlapping 2-Photo Story Collage
                  </h2>
                  <p className="text-xs text-[#666666]">
                    Story headings, highlighted narrative text, and dual collage photo URLs
                  </p>
                </div>
              </div>
              {renderSaveButton('collage', 'Story Collage')}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#666666]">Pill Tag</label>
                <input
                  type="text"
                  value={storyCollage.pillTag || ''}
                  onChange={(e) => updateStoryCollage('pillTag', e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs font-bold text-[#FB7336] focus:outline-none focus:border-[#FB7336]"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#666666]">Top Heading</label>
                <input
                  type="text"
                  value={storyCollage.heading || ''}
                  onChange={(e) => updateStoryCollage('heading', e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs font-bold text-[#242424] focus:outline-none focus:border-[#FB7336]"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#666666]">Accent Heading</label>
                <input
                  type="text"
                  value={storyCollage.accentHeading || ''}
                  onChange={(e) => updateStoryCollage('accentHeading', e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs font-bold text-[#FB7336] focus:outline-none focus:border-[#FB7336]"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#666666]">Right-Side Heading</label>
              <input
                type="text"
                value={storyCollage.rightHeading || ''}
                onChange={(e) => updateStoryCollage('rightHeading', e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs font-bold text-[#242424] focus:outline-none focus:border-[#FB7336]"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-1.5 md:col-span-2">
                <label className="text-xs font-semibold text-[#666666]">Narrative Text (Lead)</label>
                <textarea
                  rows={2}
                  value={storyCollage.narrativeText || ''}
                  onChange={(e) => updateStoryCollage('narrativeText', e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs text-[#242424] focus:outline-none focus:border-[#FB7336] resize-none"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#666666]">Highlighted Phrase</label>
                <input
                  type="text"
                  value={storyCollage.highlightedPhrase || ''}
                  onChange={(e) => updateStoryCollage('highlightedPhrase', e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFEAD0]/50 text-xs font-bold text-[#242424] focus:outline-none focus:border-[#FB7336]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#666666]">Narrative Suffix</label>
                <input
                  type="text"
                  value={storyCollage.narrativeSuffix || ''}
                  onChange={(e) => updateStoryCollage('narrativeSuffix', e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs text-[#242424] focus:outline-none focus:border-[#FB7336]"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#666666]">Footer Note</label>
                <input
                  type="text"
                  value={storyCollage.footerNote || ''}
                  onChange={(e) => updateStoryCollage('footerNote', e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs text-[#242424] focus:outline-none focus:border-[#FB7336]"
                />
              </div>
            </div>

            {/* Dual Collage Photo URLs */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-[#F5F5F5]">
              <div className="space-y-2">
                <label className="text-xs font-semibold text-[#666666]">Primary Photo URL</label>
                <input
                  type="text"
                  value={storyCollage.primaryPhotoUrl || ''}
                  onChange={(e) => updateStoryCollage('primaryPhotoUrl', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs font-mono text-[#242424] focus:outline-none focus:border-[#FB7336]"
                />
                <div className="h-28 rounded-xl border border-[#EEEEEE] bg-[#FFF9F5] overflow-hidden flex items-center justify-center">
                  {storyCollage.primaryPhotoUrl ? (
                    <img
                      src={storyCollage.primaryPhotoUrl}
                      alt="Primary Collage Preview"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <ImageIcon className="w-5 h-5 text-gray-300" />
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-semibold text-[#666666]">Overlapping Photo URL</label>
                <input
                  type="text"
                  value={storyCollage.overlapPhotoUrl || ''}
                  onChange={(e) => updateStoryCollage('overlapPhotoUrl', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs font-mono text-[#242424] focus:outline-none focus:border-[#FB7336]"
                />
                <div className="h-28 rounded-xl border border-[#EEEEEE] bg-[#FFF9F5] overflow-hidden flex items-center justify-center">
                  {storyCollage.overlapPhotoUrl ? (
                    <img
                      src={storyCollage.overlapPhotoUrl}
                      alt="Overlap Collage Preview"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <ImageIcon className="w-5 h-5 text-gray-300" />
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================
          TAB 3: 3. WHY CHOOSE US & PATHWAYS (getinvolvedconfigs)
      =================================================================== */}
      {activeSectionTab === 'why-pathways' && (
        <div className="space-y-6">
          {/* Quote & Why Choose Us Banner */}
          <div className="bg-white rounded-2xl border border-[#EEEEEE] p-6 sm:p-7 shadow-sm space-y-5">
            <div className="flex items-center justify-between flex-wrap gap-3 pb-3 border-b border-[#EEEEEE]">
              <div className="flex items-center gap-3">
                <GradientIconBox icon={HeartHandshake} size="sm" />
                <div>
                  <h2 className="font-['Arial',_Helvetica,_sans-serif] font-bold text-lg text-[#242424]">
                    Featured Quote &amp; Why Choose Us Banner
                  </h2>
                  <p className="text-xs text-[#666666]">
                    Centered quote, CTA label, section heading, and wide banner image
                  </p>
                </div>
              </div>
              {renderSaveButton('why-banner', 'Why Choose Us Header')}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-2 space-y-1.5">
                <label className="text-xs font-semibold text-[#666666]">Featured Quote Text</label>
                <input
                  type="text"
                  value={quoteSection.quoteText || ''}
                  onChange={(e) => updateQuoteSection('quoteText', e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs font-semibold text-[#242424] focus:outline-none focus:border-[#FB7336]"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#666666]">Quote Attribution</label>
                <input
                  type="text"
                  value={quoteSection.quoteAuthor || ''}
                  onChange={(e) => updateQuoteSection('quoteAuthor', e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs font-bold text-[#FB7336] focus:outline-none focus:border-[#FB7336]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#666666]">Section Heading</label>
                <input
                  type="text"
                  value={whyChooseSection.heading || ''}
                  onChange={(e) => updateWhyChoose('heading', e.target.value)}
                  placeholder="Why Choose us?"
                  className="w-full px-4 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs font-bold text-[#242424] focus:outline-none focus:border-[#FB7336]"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#666666]">Quote CTA Button Label</label>
                <input
                  type="text"
                  value={quoteSection.ctaLabel || ''}
                  onChange={(e) => updateQuoteSection('ctaLabel', e.target.value)}
                  placeholder="Start Your Journey"
                  className="w-full px-4 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs font-bold text-[#242424] focus:outline-none focus:border-[#FB7336]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
              <div className="lg:col-span-8 space-y-1.5">
                <label className="text-xs font-semibold text-[#666666]">Wide Banner Image URL</label>
                <input
                  type="text"
                  value={whyChooseSection.bannerImageUrl || ''}
                  onChange={(e) => updateWhyChoose('bannerImageUrl', e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs font-mono text-[#242424] focus:outline-none focus:border-[#FB7336]"
                />
              </div>
              <div className="lg:col-span-4">
                <div className="h-24 rounded-xl border border-[#EEEEEE] bg-[#FFF9F5] overflow-hidden flex items-center justify-center">
                  {whyChooseSection.bannerImageUrl ? (
                    <img
                      src={whyChooseSection.bannerImageUrl}
                      alt="Why Choose Us Banner"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <ImageIcon className="w-5 h-5 text-gray-300" />
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Participation / Pathway Cards CRUD */}
          <div className="w-full bg-[#FFFFFF] rounded-2xl border border-[#EEEEEE] p-5 sm:p-6 shadow-sm space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-[#EEEEEE] gap-4">
              <div className="flex items-center gap-3">
                <GradientIconBox icon={Sparkles} size="md" />
                <div>
                  <div className="flex items-center gap-2.5">
                    <h3 className="font-['Arial',_Helvetica,_sans-serif] font-bold text-lg text-[#242424]">
                      Numbered Pathway Cards
                    </h3>
                    <span className="px-2.5 py-0.5 rounded-full bg-[#FFF0E8] text-[#FB7336] text-xs font-semibold border border-[#FB7336]/20">
                      {pathwayCards.length} Cards
                    </span>
                  </div>
                  <p className="text-xs text-[#666666] mt-0.5">
                    Add, edit, or delete the numbered cards displayed in the peach container on /get-involved
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2.5 self-end sm:self-auto">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleAddCard}
                  className="flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>+ Add Pathway Card</span>
                </Button>

                {renderSaveButton('cards', 'Pathway Cards')}
              </div>
            </div>

            <div className="space-y-3">
              {pathwayCards.length === 0 ? (
                <div className="py-8 text-center text-xs text-[#888888] border border-dashed border-[#EEEEEE] rounded-xl">
                  No pathway cards yet. Click &quot;+ Add Pathway Card&quot; to add one.
                </div>
              ) : (
                pathwayCards.map((card, index) => {
                  const isEditing = editingCardId === card.id;
                  const IconComp = ICON_MAP[card.icon] || Users;
                  return (
                    <div
                      key={card.id || index}
                      className="p-4 rounded-xl border border-[#EEEEEE] bg-[#FFF9F5] transition-all hover:border-[#FB7336]/30 shadow-xs"
                    >
                      {isEditing ? (
                        <div className="space-y-3">
                          <div className="flex items-center justify-between pb-2 border-b border-[#EEEEEE]">
                            <span className="text-xs font-bold text-[#FB7336]">
                              Edit Card #0{index + 1}
                            </span>
                            <button
                              type="button"
                              onClick={() => setEditingCardId(null)}
                              className="p-1 text-gray-400 hover:text-[#242424] rounded-lg cursor-pointer"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                            <div>
                              <label className="block text-[11px] font-semibold text-[#666666] mb-1">
                                Card Title
                              </label>
                              <input
                                type="text"
                                value={card.title || ''}
                                onChange={(e) => handleCardChange(card.id, 'title', e.target.value)}
                                className="w-full px-3 py-2 rounded-xl border border-[#EEEEEE] bg-white text-xs text-[#242424] focus:outline-none focus:border-[#FB7336]"
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] font-semibold text-[#666666] mb-1">
                                Icon
                              </label>
                              <select
                                value={card.icon || 'Users'}
                                onChange={(e) => handleCardChange(card.id, 'icon', e.target.value)}
                                className="w-full px-3 py-2 rounded-xl border border-[#EEEEEE] bg-white text-xs text-[#242424] focus:outline-none focus:border-[#FB7336]"
                              >
                                {ICON_OPTIONS.map((ic) => (
                                  <option key={ic} value={ic}>
                                    {ic}
                                  </option>
                                ))}
                              </select>
                            </div>
                            <div>
                              <label className="block text-[11px] font-semibold text-[#666666] mb-1">
                                Tag / Pill Label
                              </label>
                              <input
                                type="text"
                                value={card.tag || ''}
                                onChange={(e) => handleCardChange(card.id, 'tag', e.target.value)}
                                className="w-full px-3 py-2 rounded-xl border border-[#EEEEEE] bg-white text-xs text-[#242424] focus:outline-none focus:border-[#FB7336]"
                              />
                            </div>
                          </div>

                          <div>
                            <label className="block text-[11px] font-semibold text-[#666666] mb-1">
                              Description
                            </label>
                            <textarea
                              rows={2}
                              value={card.subtitle || card.description || ''}
                              onChange={(e) => handleCardChange(card.id, 'subtitle', e.target.value)}
                              className="w-full px-3 py-2 rounded-xl border border-[#EEEEEE] bg-white text-xs text-[#242424] focus:outline-none focus:border-[#FB7336]"
                            />
                          </div>

                          <div className="flex items-center justify-between pt-2">
                            <button
                              type="button"
                              onClick={() => handleDeleteCard(card.id)}
                              className="text-xs font-semibold text-red-500 hover:text-red-700 flex items-center gap-1 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Delete Card</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingCardId(null)}
                              className="px-3.5 py-1.5 rounded-xl bg-[#242424] text-white text-xs font-semibold cursor-pointer"
                            >
                              Done Editing
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex items-center gap-3.5 min-w-0">
                            <span className="w-8 h-8 rounded-full bg-[#FCC241] text-[#242424] font-bold text-xs flex items-center justify-center shrink-0 tabular-nums">
                              0{index + 1}
                            </span>
                            <div className="w-10 h-10 rounded-xl bg-[#FFF0E8] text-[#FB7336] flex items-center justify-center shrink-0 border border-[#FB7336]/20">
                              <IconComp className="w-5 h-5" />
                            </div>
                            <div className="min-w-0">
                              <div className="flex items-center gap-2">
                                <h4 className="font-bold text-xs sm:text-sm text-[#242424] truncate">
                                  {card.title}
                                </h4>
                                {card.tag && (
                                  <span className="px-2 py-0.5 rounded-full bg-[#FFF0E8] text-[#FB7336] text-[10px] font-bold border border-[#FB7336]/20">
                                    {card.tag}
                                  </span>
                                )}
                              </div>
                              <p className="text-xs text-[#666666] mt-0.5 line-clamp-1">
                                {card.subtitle || card.description}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={() => setEditingCardId(card.id)}
                              className="p-2 rounded-xl border border-[#EEEEEE] bg-white text-[#666666] hover:text-[#FB7336] hover:border-[#FB7336] shadow-xs transition-colors cursor-pointer"
                              title="Edit Card"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteCard(card.id)}
                              className="p-2 rounded-xl border border-[#EEEEEE] bg-white text-gray-400 hover:text-red-500 hover:border-red-200 shadow-xs transition-colors cursor-pointer"
                              title="Delete Card"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================
          TAB 4: 4. PROCESS & TESTIMONIALS (getinvolvedconfigs)
      =================================================================== */}
      {activeSectionTab === 'process-testimonials' && (
        <div className="space-y-6">
          {/* 4-Step Process Orange Band */}
          <div className="bg-white rounded-2xl border border-[#EEEEEE] p-6 sm:p-7 shadow-sm space-y-5">
            <div className="flex items-center justify-between flex-wrap gap-3 pb-3 border-b border-[#EEEEEE]">
              <div className="flex items-center gap-3">
                <GradientIconBox icon={ListChecks} size="sm" />
                <div>
                  <h2 className="font-['Arial',_Helvetica,_sans-serif] font-bold text-lg text-[#242424]">
                    4-Step Volunteer Process Band
                  </h2>
                  <p className="text-xs text-[#666666]">
                    Left sticky headline, description, CTA label, and numbered onboarding step cards
                  </p>
                </div>
              </div>
              {renderSaveButton('process', 'Process Steps')}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#666666]">Left Headline</label>
                <input
                  type="text"
                  value={processSection.headline || ''}
                  onChange={(e) => updateProcessSection('headline', e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs font-bold text-[#242424] focus:outline-none focus:border-[#FB7336]"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#666666]">CTA Button Label</label>
                <input
                  type="text"
                  value={processSection.ctaLabel || ''}
                  onChange={(e) => updateProcessSection('ctaLabel', e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs font-bold text-[#242424] focus:outline-none focus:border-[#FB7336]"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#666666]">Left Description</label>
              <textarea
                rows={2}
                value={processSection.description || ''}
                onChange={(e) => updateProcessSection('description', e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs text-[#242424] focus:outline-none focus:border-[#FB7336] resize-none"
              />
            </div>

            <div className="space-y-3 pt-2 border-t border-[#F5F5F5]">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold uppercase tracking-wider text-[#242424]">
                  Numbered Process Steps ({processSteps.length})
                </label>
                <button
                  type="button"
                  onClick={addProcessStep}
                  className="px-3 py-1.5 rounded-xl bg-[#FFF0E8] text-[#FB7336] text-xs font-bold hover:bg-[#FFE4D6] inline-flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>+ Add Step</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {processSteps.map((step, idx) => (
                  <div
                    key={step.id || idx}
                    className="p-4 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] space-y-2.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-2 text-xs font-bold text-[#FB7336]">
                        <span className="w-6 h-6 rounded-full bg-[#FF9514] text-white text-[11px] flex items-center justify-center">
                          {idx + 1}
                        </span>
                        Step #{idx + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeProcessStep(idx)}
                        className="p-1 text-gray-400 hover:text-red-500 rounded-lg cursor-pointer"
                        title="Remove Step"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <input
                      type="text"
                      value={step.title || ''}
                      onChange={(e) => updateProcessStep(idx, 'title', e.target.value)}
                      placeholder="Step title"
                      className="w-full px-3 py-2 rounded-lg border border-[#EEEEEE] bg-white text-xs font-bold text-[#242424] focus:outline-none focus:border-[#FB7336]"
                    />
                    <textarea
                      rows={2}
                      value={step.description || ''}
                      onChange={(e) => updateProcessStep(idx, 'description', e.target.value)}
                      placeholder="Step description"
                      className="w-full px-3 py-2 rounded-lg border border-[#EEEEEE] bg-white text-xs text-[#242424] focus:outline-none focus:border-[#FB7336] resize-none"
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Volunteer Testimonials CRUD */}
          <div className="bg-white rounded-2xl border border-[#EEEEEE] p-6 sm:p-7 shadow-sm space-y-5">
            <div className="flex items-center justify-between flex-wrap gap-3 pb-3 border-b border-[#EEEEEE]">
              <div className="flex items-center gap-3">
                <GradientIconBox icon={Quote} size="sm" />
                <div>
                  <h2 className="font-['Arial',_Helvetica,_sans-serif] font-bold text-lg text-[#242424]">
                    Volunteer Testimonials ({testimonialItems.length})
                  </h2>
                  <p className="text-xs text-[#666666]">
                    Manage volunteer quotes, names, roles, and avatar photo URLs
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2.5">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={addTestimonial}
                  className="flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>+ Add Testimonial</span>
                </Button>
                {renderSaveButton('testimonials', 'Volunteer Testimonials')}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#666666]">Section Pill Tag</label>
                <input
                  type="text"
                  value={testimonialsSection.pillTag || ''}
                  onChange={(e) => updateTestimonialsHeader('pillTag', e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs font-bold text-[#FB7336] focus:outline-none focus:border-[#FB7336]"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#666666]">Section Heading</label>
                <input
                  type="text"
                  value={testimonialsSection.heading || ''}
                  onChange={(e) => updateTestimonialsHeader('heading', e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs font-bold text-[#242424] focus:outline-none focus:border-[#FB7336]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {testimonialItems.map((item, idx) => (
                <div
                  key={item.id || idx}
                  className="p-4 rounded-2xl border border-[#EEEEEE] bg-[#FFFDFB] space-y-3"
                >
                  <div className="flex items-center justify-between pb-2 border-b border-[#EEEEEE]">
                    <span className="text-xs font-bold text-[#FB7336]">
                      Testimonial #{idx + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeTestimonial(idx)}
                      className="p-1 text-gray-400 hover:text-red-500 rounded-lg cursor-pointer"
                      title="Delete Testimonial"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <textarea
                    rows={3}
                    value={item.quote || ''}
                    onChange={(e) => updateTestimonial(idx, 'quote', e.target.value)}
                    placeholder="Volunteer quote..."
                    className="w-full px-3 py-2 rounded-xl border border-[#EEEEEE] bg-white text-xs text-[#242424] focus:outline-none focus:border-[#FB7336] resize-none"
                  />

                  <div className="grid grid-cols-2 gap-2.5">
                    <input
                      type="text"
                      value={item.name || ''}
                      onChange={(e) => updateTestimonial(idx, 'name', e.target.value)}
                      placeholder="Volunteer Name"
                      className="px-3 py-2 rounded-xl border border-[#EEEEEE] bg-white text-xs font-bold text-[#242424] focus:outline-none focus:border-[#FB7336]"
                    />
                    <input
                      type="text"
                      value={item.role || ''}
                      onChange={(e) => updateTestimonial(idx, 'role', e.target.value)}
                      placeholder="Role / Hub"
                      className="px-3 py-2 rounded-xl border border-[#EEEEEE] bg-white text-xs font-semibold text-[#FB7336] focus:outline-none focus:border-[#FB7336]"
                    />
                  </div>

                  <div className="flex items-center gap-2.5">
                    <div className="w-10 h-10 rounded-lg border border-[#EEEEEE] bg-white overflow-hidden shrink-0 flex items-center justify-center">
                      {item.avatar ? (
                        <img src={item.avatar} alt={item.name} className="w-full h-full object-cover" />
                      ) : (
                        <ImageIcon className="w-4 h-4 text-gray-300" />
                      )}
                    </div>
                    <input
                      type="text"
                      value={item.avatar || ''}
                      onChange={(e) => updateTestimonial(idx, 'avatar', e.target.value)}
                      placeholder="Avatar image URL"
                      className="flex-1 px-3 py-2 rounded-xl border border-[#EEEEEE] bg-white text-xs font-mono text-[#242424] focus:outline-none focus:border-[#FB7336]"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================
          TAB 5: 5. REGISTRATION & PHOTO STRIP (getinvolvedconfigs)
      =================================================================== */}
      {activeSectionTab === 'registration-strip' && (
        <div className="space-y-6">
          {/* Registration Left Card & Options */}
          <div className="bg-white rounded-2xl border border-[#EEEEEE] p-6 sm:p-7 shadow-sm space-y-5">
            <div className="flex items-center justify-between flex-wrap gap-3 pb-3 border-b border-[#EEEEEE]">
              <div className="flex items-center gap-3">
                <GradientIconBox icon={SlidersHorizontal} size="sm" />
                <div>
                  <h2 className="font-['Arial',_Helvetica,_sans-serif] font-bold text-lg text-[#242424]">
                    Registration Form, Dropdown Options &amp; Policies
                  </h2>
                  <p className="text-xs text-[#666666]">
                    Edit left registration card, cause &amp; availability dropdown options, and intake policies
                  </p>
                </div>
              </div>
              {renderSaveButton('registration', 'Registration & Policies')}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#666666]">Left Pill Tag</label>
                <input
                  type="text"
                  value={registrationSection.pillTag || ''}
                  onChange={(e) => updateRegistrationSection('pillTag', e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs font-bold text-[#FB7336] focus:outline-none focus:border-[#FB7336]"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#666666]">Left Headline</label>
                <input
                  type="text"
                  value={registrationSection.heading || ''}
                  onChange={(e) => updateRegistrationSection('heading', e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs font-bold text-[#242424] focus:outline-none focus:border-[#FB7336]"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#666666]">Highlighted Phrase</label>
                <input
                  type="text"
                  value={registrationSection.highlightedPhrase || ''}
                  onChange={(e) => updateRegistrationSection('highlightedPhrase', e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFEAD0]/50 text-xs font-bold text-[#242424] focus:outline-none focus:border-[#FB7336]"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#666666]">Left Description</label>
              <textarea
                rows={2}
                value={registrationSection.description || ''}
                onChange={(e) => updateRegistrationSection('description', e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs text-[#242424] focus:outline-none focus:border-[#FB7336] resize-none"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#666666]">Right Form Title</label>
                <input
                  type="text"
                  value={registrationSection.formTitle || ''}
                  onChange={(e) => updateRegistrationSection('formTitle', e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs font-bold text-[#242424] focus:outline-none focus:border-[#FB7336]"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#666666]">Right Form Subtitle</label>
                <input
                  type="text"
                  value={registrationSection.formSubtitle || ''}
                  onChange={(e) => updateRegistrationSection('formSubtitle', e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs text-[#242424] focus:outline-none focus:border-[#FB7336]"
                />
              </div>
            </div>

            {/* Preferred Initiatives & Availability Lists */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2 border-t border-[#F5F5F5]">
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold uppercase tracking-wider text-[#242424]">
                    Preferred Initiative Options ({preferredInitiatives.length})
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      updateRegistrationSection('preferredInitiatives', [
                        ...preferredInitiatives,
                        'New Cause Option',
                      ])
                    }
                    className="px-2.5 py-1 rounded-lg bg-[#FFF0E8] text-[#FB7336] text-[11px] font-bold hover:bg-[#FFE4D6] cursor-pointer"
                  >
                    + Add Option
                  </button>
                </div>
                <div className="space-y-2">
                  {preferredInitiatives.map((opt, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <input
                        type="text"
                        value={opt}
                        onChange={(e) =>
                          updateListOption('preferredInitiatives', preferredInitiatives, idx, e.target.value)
                        }
                        className="flex-1 px-3 py-2 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs text-[#242424] focus:outline-none focus:border-[#FB7336]"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          removeListOption('preferredInitiatives', preferredInitiatives, idx)
                        }
                        className="p-1.5 text-gray-400 hover:text-red-500 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold uppercase tracking-wider text-[#242424]">
                    Availability Options ({availabilityOptions.length})
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      updateRegistrationSection('availabilityOptions', [
                        ...availabilityOptions,
                        'New Availability Slot',
                      ])
                    }
                    className="px-2.5 py-1 rounded-lg bg-[#FFF0E8] text-[#FB7336] text-[11px] font-bold hover:bg-[#FFE4D6] cursor-pointer"
                  >
                    + Add Slot
                  </button>
                </div>
                <div className="space-y-2">
                  {availabilityOptions.map((opt, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <input
                        type="text"
                        value={opt}
                        onChange={(e) =>
                          updateListOption('availabilityOptions', availabilityOptions, idx, e.target.value)
                        }
                        className="flex-1 px-3 py-2 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs text-[#242424] focus:outline-none focus:border-[#FB7336]"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          removeListOption('availabilityOptions', availabilityOptions, idx)
                        }
                        className="p-1.5 text-gray-400 hover:text-red-500 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Settings Toggles */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-3 border-t border-[#F5F5F5]">
              {[
                {
                  key: 'acceptApplications',
                  title: 'Accept Volunteer Applications',
                  sub: 'Public intake open on /get-involved',
                },
                {
                  key: 'autoSendWelcomeEmail',
                  title: 'Auto-Send Welcome Email',
                  sub: 'Send orientation packet & guide',
                },
                {
                  key: 'requireVerification',
                  title: 'Require ID / Verification',
                  sub: 'Mandatory for child welfare hubs',
                },
              ].map((st) => {
                const active = Boolean(localSettings[st.key]);
                return (
                  <div
                    key={st.key}
                    className="p-4 rounded-xl bg-[#FFF9F5] border border-[#EEEEEE] flex items-center justify-between gap-3 shadow-xs"
                  >
                    <div className="space-y-0.5">
                      <p className="text-xs font-bold text-[#242424]">{st.title}</p>
                      <p className="text-[11px] text-[#888888]">{st.sub}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleSetting(st.key)}
                      className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                        active ? 'bg-gradient-to-r from-[#FB7336] to-[#FCC241]' : 'bg-gray-200'
                      }`}
                      role="switch"
                      aria-checked={active}
                    >
                      <span
                        className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                          active ? 'translate-x-5' : 'translate-x-0'
                        }`}
                      />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Bottom Marquee Strip */}
          <div className="bg-white rounded-2xl border border-[#EEEEEE] p-6 sm:p-7 shadow-sm space-y-5">
            <div className="flex items-center justify-between flex-wrap gap-3 pb-3 border-b border-[#EEEEEE]">
              <div className="flex items-center gap-3">
                <GradientIconBox icon={ImageIcon} size="sm" />
                <div>
                  <h2 className="font-['Arial',_Helvetica,_sans-serif] font-bold text-lg text-[#242424]">
                    Bottom Photo Strip (&quot;COMMUNITY MOMENTS IN ACTION&quot;)
                  </h2>
                  <p className="text-xs text-[#666666]">
                    Section label and scrolling gallery image URLs shown at the bottom of /get-involved
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2.5">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={addMarqueePhoto}
                  className="flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>+ Add Photo</span>
                </Button>
                {renderSaveButton('marquee', 'Bottom Photo Strip')}
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#666666]">Section Label</label>
              <input
                type="text"
                value={marqueeSection.sectionLabel || ''}
                onChange={(e) => updateMarqueeSection('sectionLabel', e.target.value)}
                placeholder="COMMUNITY MOMENTS IN ACTION"
                className="w-full px-4 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs font-bold text-[#FB7336] focus:outline-none focus:border-[#FB7336]"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {marqueePhotos.map((src, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] flex items-center gap-3"
                >
                  <div className="w-16 h-12 rounded-lg border border-[#EEEEEE] bg-white overflow-hidden shrink-0 flex items-center justify-center">
                    {src ? (
                      <img src={src} alt={`Strip ${idx + 1}`} className="w-full h-full object-cover" />
                    ) : (
                      <ImageIcon className="w-4 h-4 text-gray-300" />
                    )}
                  </div>
                  <input
                    type="text"
                    value={src}
                    onChange={(e) => updateMarqueePhoto(idx, e.target.value)}
                    placeholder="https://ik.imagekit.io/..."
                    className="flex-1 min-w-0 px-3 py-2 rounded-lg border border-[#EEEEEE] bg-white text-xs font-mono text-[#242424] focus:outline-none focus:border-[#FB7336]"
                  />
                  <button
                    type="button"
                    onClick={() => removeMarqueePhoto(idx)}
                    className="p-1.5 text-gray-400 hover:text-red-500 cursor-pointer shrink-0"
                    title="Delete Photo"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
