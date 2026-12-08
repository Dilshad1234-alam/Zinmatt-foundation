import React, { useState, useEffect } from 'react';
import {
  Search,
  Download,
  Mail,
  Check,
  Eye,
  CheckCircle2,
  Phone,
  MapPin,
  Navigation,
  ShieldCheck,
  Bell,
  MessageSquare,
  Globe,
  Plus,
  Trash2,
  RotateCcw,
  ChevronRight,
  Layout,
  RefreshCw,
  Image as ImageIcon,
  Archive,
  MailOpen,
  ExternalLink,
} from 'lucide-react';
import GradientIconBox from '../../components/ui/GradientIconBox';
import Button from '../../components/ui/Button';
import api from '../../lib/api';
import { useDeleteConfirm } from '../../components/ui/DeleteConfirmModal';

export default function AdminContactUsTab({
  setActiveNav,
  contactConfig: externalContactConfig,
  setContactConfig: externalSetContactConfig,
  allInquiries = [],
  unreadCount = 0,
  repliedCount = 0,
  archivedCount = 0,
  inquiryFilter = 'all',
  setInquiryFilter,
  inquirySearchQuery = '',
  setInquirySearchQuery,
  inquiryPage = 1,
  setInquiryPage,
  handleExportInquiriesCSV,
  onRefreshInquiries,
  paginatedInquiries = [],
  filteredInquiries = [],
  totalInquiryPages = 1,
  toggleInquiryStatus,
  handleDeleteInquiry,
  setSelectedInquiry,
  publicContactInfo = {},
  setPublicContactInfo,
  setMapPinForm,
  setIsMapPinModalOpen,
  socialChannels = {},
  setSocialChannels,
  securityAlerts = {},
  setSecurityAlerts,
  handleDiscardContactChanges,
  adminUser,
  showToast,
}) {
  const { confirmDelete } = useDeleteConfirm();
  const [activeSectionTab, setActiveSectionTab] = useState('inbox');
  const [internalContactConfig, setInternalContactConfig] = useState({});
  const [syncStatus, setSyncStatus] = useState('Synced with MongoDB');
  const [savingSection, setSavingSection] = useState(null);
  const [savedSection, setSavedSection] = useState(null);
  const [lastSyncedAt, setLastSyncedAt] = useState('');
  const [isRefreshingInbox, setIsRefreshingInbox] = useState(false);

  const contactConfig = externalContactConfig || internalContactConfig;
  const setContactConfig = externalSetContactConfig || setInternalContactConfig;

  const [localPublicInfo, setLocalPublicInfo] = useState({
    email: '',
    phone: '',
    address: '',
    coordinates: '',
    gpsLabel: '',
    ...(publicContactInfo || {}),
  });

  const [localSocialChannels, setLocalSocialChannels] = useState({
    ...(socialChannels || {}),
  });

  const [localSecurityAlerts, setLocalSecurityAlerts] = useState({
    spamProtection: true,
    emailAlerts: true,
    autoAckReply: true,
    ...(securityAlerts || {}),
  });

  const hero = contactConfig.hero || {};
  const generalSupport = contactConfig.generalSupport || {};
  const messageSection = contactConfig.messageSection || {};
  const topics = Array.isArray(messageSection.topics) ? messageSection.topics : [];
  const regionalOffices = contactConfig.regionalOffices || {};

  const filterTabs = [
    { id: 'inbox', label: '1. Enquiries & Inbox' },
    { id: 'hero-support', label: '2. Hero & General Support' },
    { id: 'message-desk', label: '3. Message Form & Help Desk' },
    { id: 'regional-map', label: '4. Regional Offices & Map' },
  ];

  // Sync props if parent updates
  useEffect(() => {
    if (publicContactInfo && Object.keys(publicContactInfo).length > 0) {
      setLocalPublicInfo((prev) => ({ ...prev, ...publicContactInfo }));
    }
  }, [publicContactInfo]);

  useEffect(() => {
    if (socialChannels && Object.keys(socialChannels).length > 0) {
      setLocalSocialChannels((prev) => ({ ...prev, ...socialChannels }));
    }
  }, [socialChannels]);

  useEffect(() => {
    if (securityAlerts && Object.keys(securityAlerts).length > 0) {
      setLocalSecurityAlerts((prev) => ({ ...prev, ...securityAlerts }));
    }
  }, [securityAlerts]);

  // Refresh live enquiries silently when viewing Tab 1
  useEffect(() => {
    if (activeSectionTab === 'inbox' && onRefreshInquiries) {
      onRefreshInquiries(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeSectionTab]);

  // Hydrate latest contact-config from MongoDB on mount
  useEffect(() => {
    let isMounted = true;
    api
      .get('/api/admin/contact-config')
      .then((res) => {
        const cfg = res?.config || res?.data?.config;
        if (isMounted && cfg) {
          setContactConfig(cfg);
          setSyncStatus('Synced with MongoDB');
          if (cfg.updatedAt) {
            setLastSyncedAt(new Date(cfg.updatedAt).toLocaleString('en-IN'));
          }
          if (cfg.publicInfo) {
            const nextPublic = {
              email: cfg.publicInfo.email || '',
              phone: cfg.publicInfo.phone || '',
              address: cfg.publicInfo.address || '',
              coordinates: cfg.publicInfo.mapPin?.coordinates || '',
              gpsLabel: cfg.publicInfo.mapPin?.label || '',
            };
            setLocalPublicInfo(nextPublic);
            if (setPublicContactInfo) setPublicContactInfo(nextPublic);
          }
          if (cfg.channels) {
            setLocalSocialChannels(cfg.channels);
            if (setSocialChannels) setSocialChannels(cfg.channels);
          }
          if (cfg.securityAlerts) {
            setLocalSecurityAlerts(cfg.securityAlerts);
            if (setSecurityAlerts) setSecurityAlerts(cfg.securityAlerts);
          }
        }
      })
      .catch((err) => {
        console.warn('Failed to load contact-config:', err.message);
      });

    return () => {
      isMounted = false;
    };
  }, [setContactConfig, setPublicContactInfo, setSocialChannels, setSecurityAlerts]);

  // Updaters for MongoDB Config Sections
  const updateHero = (field, val) => {
    setSyncStatus('Unsaved changes');
    setContactConfig((prev) => ({
      ...(prev || {}),
      hero: { ...((prev && prev.hero) || {}), [field]: val },
    }));
  };

  const updateGeneralSupport = (field, val) => {
    setSyncStatus('Unsaved changes');
    setContactConfig((prev) => ({
      ...(prev || {}),
      generalSupport: { ...((prev && prev.generalSupport) || {}), [field]: val },
    }));
  };

  const updateMessageSection = (field, val) => {
    setSyncStatus('Unsaved changes');
    setContactConfig((prev) => ({
      ...(prev || {}),
      messageSection: { ...((prev && prev.messageSection) || {}), [field]: val },
    }));
  };

  const addTopic = () => {
    setSyncStatus('Unsaved changes');
    setContactConfig((prev) => ({
      ...(prev || {}),
      messageSection: {
        ...((prev && prev.messageSection) || {}),
        topics: [...topics, 'New Inquiry Topic'],
      },
    }));
  };

  const updateTopic = (index, val) => {
    setSyncStatus('Unsaved changes');
    const next = [...topics];
    next[index] = val;
    updateMessageSection('topics', next);
  };

  const removeTopic = (index) => {
    setSyncStatus('Unsaved changes');
    const next = [...topics];
    next.splice(index, 1);
    updateMessageSection('topics', next);
    if (showToast) showToast('Inquiry topic removed (Save Section to persist)');
  };

  const updateRegionalOffices = (field, val) => {
    setSyncStatus('Unsaved changes');
    setContactConfig((prev) => ({
      ...(prev || {}),
      regionalOffices: { ...((prev && prev.regionalOffices) || {}), [field]: val },
    }));
    if (field === 'fullAddress') {
      handlePublicInfoChange('address', val);
    } else if (field === 'gpsCoordinates') {
      handlePublicInfoChange('coordinates', val);
    } else if (field === 'officeLabel') {
      handlePublicInfoChange('gpsLabel', val);
    }
  };

  const handlePublicInfoChange = (field, val) => {
    setSyncStatus('Unsaved changes');
    const updated = { ...localPublicInfo, [field]: val };
    setLocalPublicInfo(updated);
    if (setPublicContactInfo) setPublicContactInfo(updated);
    if (field === 'address') {
      setContactConfig((prev) => ({
        ...(prev || {}),
        regionalOffices: { ...((prev && prev.regionalOffices) || {}), fullAddress: val },
      }));
    } else if (field === 'coordinates') {
      setContactConfig((prev) => ({
        ...(prev || {}),
        regionalOffices: { ...((prev && prev.regionalOffices) || {}), gpsCoordinates: val },
      }));
    } else if (field === 'gpsLabel') {
      setContactConfig((prev) => ({
        ...(prev || {}),
        regionalOffices: { ...((prev && prev.regionalOffices) || {}), officeLabel: val },
      }));
    }
  };

  const toggleChannel = (channelKey) => {
    setSyncStatus('Unsaved changes');
    const updated = {
      ...localSocialChannels,
      [channelKey]: {
        ...localSocialChannels[channelKey],
        enabled: !localSocialChannels[channelKey]?.enabled,
      },
    };
    setLocalSocialChannels(updated);
    if (setSocialChannels) setSocialChannels(updated);
  };

  const handleChannelHandleChange = (channelKey, newHandle) => {
    setSyncStatus('Unsaved changes');
    const updated = {
      ...localSocialChannels,
      [channelKey]: {
        ...localSocialChannels[channelKey],
        handle: newHandle,
      },
    };
    setLocalSocialChannels(updated);
    if (setSocialChannels) setSocialChannels(updated);
  };

  const handleAddChannel = () => {
    const channelName = prompt('Enter new channel name (e.g., twitter, threads, telegram):');
    if (!channelName) return;
    const cleanKey = channelName.trim().toLowerCase().replace(/[^a-z0-9]/g, '');
    if (!cleanKey) return;
    setSyncStatus('Unsaved changes');
    const updated = {
      ...localSocialChannels,
      [cleanKey]: {
        handle: `@${cleanKey}`,
        enabled: true,
      },
    };
    setLocalSocialChannels(updated);
    if (setSocialChannels) setSocialChannels(updated);
  };

  const handleDeleteChannel = (channelKey) => {
    const channelName = localSocialChannels[channelKey]?.handle || channelKey;
    confirmDelete({
      title: 'Delete Social Channel',
      itemName: channelName,
      confirmText: 'Yes, Delete',
      cancelText: 'No, Cancel',
      onConfirm: () => {
        setSyncStatus('Unsaved changes');
        const updated = { ...localSocialChannels };
        delete updated[channelKey];
        setLocalSocialChannels(updated);
        if (setSocialChannels) setSocialChannels(updated);
        if (showToast) showToast(`Channel "${channelName}" deleted (Save Section to persist).`);
      },
    });
  };

  const toggleSecurity = (key) => {
    setSyncStatus('Unsaved changes');
    const updated = {
      ...localSecurityAlerts,
      [key]: !localSecurityAlerts[key],
    };
    setLocalSecurityAlerts(updated);
    if (setSecurityAlerts) setSecurityAlerts(updated);
  };

  const handleSaveSection = async (sectionKey, sectionLabel) => {
    setSavingSection(sectionKey);
    try {
      const cleanTopics = topics.map((t) => String(t || '').trim()).filter(Boolean);
      const resolvedAddress =
        regionalOffices.fullAddress !== undefined
          ? regionalOffices.fullAddress
          : localPublicInfo.address || '';
      const resolvedCoords =
        regionalOffices.gpsCoordinates !== undefined
          ? regionalOffices.gpsCoordinates
          : localPublicInfo.coordinates || '';
      const resolvedOfficeLabel =
        regionalOffices.officeLabel !== undefined
          ? regionalOffices.officeLabel
          : localPublicInfo.gpsLabel || 'Active GPS Pin on Public Map';

      const payload = {
        hero,
        generalSupport,
        messageSection: {
          ...messageSection,
          topics: cleanTopics,
        },
        regionalOffices: {
          ...regionalOffices,
          fullAddress: resolvedAddress,
          gpsCoordinates: resolvedCoords,
          officeLabel: resolvedOfficeLabel,
        },
        publicInfo: {
          email: localPublicInfo.email || '',
          phone: localPublicInfo.phone || '',
          address: resolvedAddress,
          mapPin: {
            coordinates: resolvedCoords,
            label: resolvedOfficeLabel,
            active: true,
          },
        },
        channels: localSocialChannels,
        securityAlerts: localSecurityAlerts,
      };

      const res = await api.put('/api/admin/contact-config', payload);
      if (res?.config) {
        setContactConfig(res.config);
        if (res.config.updatedAt) {
          setLastSyncedAt(new Date(res.config.updatedAt).toLocaleString('en-IN'));
        }
      } else {
        setLastSyncedAt(new Date().toLocaleString('en-IN'));
      }

      setSyncStatus('Saved to MongoDB');
      setSavedSection(sectionKey);
      setTimeout(() => {
        setSavedSection((prev) => (prev === sectionKey ? null : prev));
      }, 3500);

      if (showToast) {
        showToast(`${sectionLabel || 'Contact section'} saved to MongoDB & live on /contact!`);
      }
    } catch (error) {
      console.error('Error saving contact section:', error);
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

  const handleManualInboxRefresh = async () => {
    if (!onRefreshInquiries) return;
    setIsRefreshingInbox(true);
    try {
      await onRefreshInquiries(false);
    } finally {
      setIsRefreshingInbox(false);
    }
  };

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
          <span className="text-[#242424]">Contact Us</span>
          <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
          <span className="font-semibold text-[#FB7336]">
            All 4 Contact Sections &amp; Live Inbox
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
          TAB 1: 1. ENQUIRIES & INBOX (Live MongoDB messages from /contact)
      =================================================================== */}
      {activeSectionTab === 'inbox' && (
        <div className="space-y-5">
          {/* Sub-Filter Bar */}
          <div className="bg-[#FFFFFF] p-4 rounded-2xl border border-[#EEEEEE] shadow-xs flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
            {/* Status Tabs */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1 lg:pb-0 no-scrollbar">
              {[
                { key: 'all', label: `All Enquiries (${allInquiries.length})` },
                { key: 'unread', label: `Unread (${unreadCount})` },
                { key: 'replied', label: `Replied (${repliedCount})` },
                { key: 'archived', label: `Archived (${archivedCount})` },
              ].map((tab) => {
                const isActive = inquiryFilter === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => {
                      setInquiryFilter(tab.key);
                      setInquiryPage(1);
                    }}
                    className={`px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                      isActive
                        ? 'bg-[#242424] text-white shadow-xs'
                        : 'bg-white border border-[#EEEEEE] text-[#666666] hover:bg-[#FFF9F5] hover:text-[#242424]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* Right: Search, Refresh & Export CSV */}
            <div className="flex items-center gap-2.5">
              <div className="relative flex-1 md:w-64">
                <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search sender, topic, message..."
                  value={inquirySearchQuery}
                  onChange={(e) => {
                    setInquirySearchQuery(e.target.value);
                    setInquiryPage(1);
                  }}
                  className="w-full pl-8 pr-3 py-2 rounded-full border border-[#EEEEEE] bg-[#FFFDFB] text-xs text-[#242424] placeholder-gray-400 focus:outline-none focus:border-[#FB7336]"
                />
              </div>

              {onRefreshInquiries && (
                <button
                  type="button"
                  onClick={handleManualInboxRefresh}
                  disabled={isRefreshingInbox}
                  className="px-3 py-2 rounded-xl border border-[#EEEEEE] bg-white text-[#242424] text-xs font-semibold hover:bg-[#FFF9F5] hover:border-[#FB7336]/40 transition-colors shadow-xs inline-flex items-center gap-1.5 shrink-0 cursor-pointer disabled:opacity-50"
                  title="Refresh live messages from MongoDB"
                >
                  <RefreshCw className={`w-3.5 h-3.5 text-[#666666] ${isRefreshingInbox ? 'animate-spin' : ''}`} />
                  <span className="hidden sm:inline">Refresh</span>
                </button>
              )}

              <button
                type="button"
                onClick={handleExportInquiriesCSV}
                className="px-3.5 py-2 rounded-xl border border-[#EEEEEE] bg-white text-[#242424] text-xs font-semibold hover:bg-[#FFF9F5] hover:border-[#FB7336]/40 transition-colors shadow-xs inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 text-[#666666]" />
                <span>Export CSV</span>
              </button>
            </div>
          </div>

          {/* Contact Form Messages & Inquiries Card */}
          <div className="w-full bg-[#FFFFFF] rounded-2xl border border-[#EEEEEE] p-5 sm:p-6 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#EEEEEE]">
              <div className="flex items-center gap-3">
                <GradientIconBox icon={Mail} size="md" />
                <div>
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <h3 className="font-['Arial',_Helvetica,_sans-serif] font-bold text-lg text-[#242424]">
                      Contact Form Messages &amp; Inquiries
                    </h3>
                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-xs font-semibold border border-emerald-200">
                      {filteredInquiries.length} Inbound
                    </span>
                  </div>
                  <p className="text-xs text-[#666666] mt-0.5">
                    Real-time messages submitted on public /contact saved directly in MongoDB
                  </p>
                </div>
              </div>
            </div>

            {/* Enquiries Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs min-w-[780px]">
                <thead>
                  <tr className="border-b border-[#EEEEEE] text-[#666666] font-semibold text-[11px] uppercase tracking-wider bg-[#FFFDFB]">
                    <th className="py-3 px-4">SENDER</th>
                    <th className="py-3 px-4">PHONE</th>
                    <th className="py-3 px-4">TOPIC</th>
                    <th className="py-3 px-4">MESSAGE PREVIEW</th>
                    <th className="py-3 px-4">DATE</th>
                    <th className="py-3 px-4">STATUS</th>
                    <th className="py-3 px-4 text-right">ACTION</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F5F5F5]">
                  {paginatedInquiries.length === 0 ? (
                    <tr>
                      <td colSpan="7" className="py-10 text-center text-gray-400">
                        No contact enquiries match your current search or filter.
                      </td>
                    </tr>
                  ) : (
                    paginatedInquiries.map((enq) => {
                      const st = (enq.status || '').toLowerCase();
                      const isUnread = st === 'unread' || st === 'pending';
                      const isRead = st === 'read';
                      const isReplied = st === 'replied';

                      const topicKey = (enq.topic || enq.initiative || '').toLowerCase();
                      let topicBadgeStyle = 'bg-[#F1F5F9] text-[#475569] border border-[#E2E8F0]';
                      if (topicKey.includes('volunt')) {
                        topicBadgeStyle = 'bg-[#FFF0E8] text-[#FB7336] border border-[#FB7336]/20';
                      } else if (topicKey.includes('donat') || topicKey.includes('80g')) {
                        topicBadgeStyle = 'bg-[#E0F2FE] text-[#0284C7] border border-[#BAE6FD]';
                      } else if (topicKey.includes('csr') || topicKey.includes('partner')) {
                        topicBadgeStyle = 'bg-[#EDE9FE] text-[#7C3AED] border border-[#DDD6FE]';
                      } else if (topicKey.includes('field') || topicKey.includes('support')) {
                        topicBadgeStyle = 'bg-[#FFF8E6] text-[#D97706] border border-[#FDE68A]';
                      }

                      return (
                        <tr
                          key={enq.id}
                          onClick={() => setSelectedInquiry(enq)}
                          className="hover:bg-[#FFF9F5]/70 transition-colors cursor-pointer group"
                        >
                          {/* SENDER */}
                          <td className="py-3.5 px-4">
                            <div className="flex items-center gap-3">
                              <div
                                className={`w-9 h-9 rounded-full font-bold text-xs flex items-center justify-center shrink-0 ${
                                  enq.avatarBg || 'bg-[#FFF0E8] text-[#FB7336]'
                                }`}
                              >
                                {enq.initials}
                              </div>
                              <div className="min-w-0">
                                <p className="font-semibold text-xs text-[#242424] group-hover:text-[#FB7336] transition-colors truncate">
                                  {enq.name}
                                </p>
                                <p className="text-[11px] text-[#888888] truncate font-mono">
                                  {enq.email}
                                </p>
                              </div>
                            </div>
                          </td>

                          {/* PHONE */}
                          <td className="py-3.5 px-4 text-[#666666] whitespace-nowrap text-[11px]">
                            {enq.phone || 'Not Provided'}
                          </td>

                          {/* TOPIC */}
                          <td className="py-3.5 px-4">
                            <span
                              className={`inline-block px-2.5 py-1 rounded-md text-[11px] font-medium whitespace-nowrap ${topicBadgeStyle}`}
                            >
                              {enq.topic || enq.initiative || 'General Inquiry'}
                            </span>
                          </td>

                          {/* MESSAGE PREVIEW */}
                          <td className="py-3.5 px-4 max-w-[240px]">
                            <p className="text-[11px] text-[#555555] truncate">
                              {enq.message || '—'}
                            </p>
                          </td>

                          {/* DATE */}
                          <td className="py-3.5 px-4 text-[#666666] whitespace-nowrap text-[11px]">
                            {enq.date}
                          </td>

                          {/* STATUS */}
                          <td className="py-3.5 px-4 whitespace-nowrap">
                            {isUnread ? (
                              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-[#FEF3C7] text-[#D97706] border border-[#FDE68A]">
                                Unread
                              </span>
                            ) : isRead ? (
                              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-sky-50 text-sky-700 border border-sky-200">
                                Read
                              </span>
                            ) : isReplied ? (
                              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-[#DCFCE7] text-[#16A34A] border border-[#BBF7D0]">
                                Replied
                              </span>
                            ) : (
                              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-[#F3F4F6] text-[#4B5563] border border-[#E5E7EB]">
                                Archived
                              </span>
                            )}
                          </td>

                          {/* ACTION */}
                          <td className="py-3.5 px-4 text-right" onClick={(e) => e.stopPropagation()}>
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                type="button"
                                onClick={() => toggleInquiryStatus(enq, 'read')}
                                className="p-1.5 rounded-lg border border-[#EEEEEE] bg-white text-sky-600 hover:bg-sky-50 hover:border-sky-200 transition-colors cursor-pointer"
                                title="Mark as Read"
                              >
                                <MailOpen className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => toggleInquiryStatus(enq, 'replied')}
                                className={`p-1.5 rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${
                                  isReplied
                                    ? 'border-[#BBF7D0] bg-[#DCFCE7]/60 text-[#16A34A]'
                                    : 'border-[#EEEEEE] bg-white text-[#666666] hover:bg-[#DCFCE7]/40 hover:text-[#16A34A]'
                                }`}
                                title="Mark as Replied"
                              >
                                <Check className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => toggleInquiryStatus(enq, 'archived')}
                                className="p-1.5 rounded-lg border border-[#EEEEEE] bg-white text-gray-500 hover:bg-gray-100 hover:text-gray-700 transition-colors cursor-pointer"
                                title="Archive"
                              >
                                <Archive className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setSelectedInquiry(enq)}
                                className="p-1.5 rounded-lg border border-[#EEEEEE] bg-white text-gray-500 hover:text-[#FB7336] hover:border-[#FB7336] transition-colors cursor-pointer"
                                title="View Full Message & Reply"
                              >
                                <Eye className="w-3.5 h-3.5" />
                              </button>
                              {handleDeleteInquiry && (
                                <button
                                  type="button"
                                  onClick={() => handleDeleteInquiry(enq)}
                                  className="p-1.5 rounded-lg border border-[#EEEEEE] bg-white text-gray-400 hover:text-red-500 hover:border-red-200 transition-colors cursor-pointer"
                                  title="Delete Message"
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

            {/* Table Footer with Pagination */}
            <div className="pt-3 border-t border-[#EEEEEE] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#666666]">
              <p>
                Showing <span className="font-semibold text-[#242424]">{paginatedInquiries.length}</span> of{' '}
                <span className="font-semibold text-[#242424]">{filteredInquiries.length}</span> enquiries
              </p>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={inquiryPage <= 1}
                  onClick={() => setInquiryPage((p) => Math.max(1, p - 1))}
                  className="px-2.5 py-1 rounded-lg border border-[#EEEEEE] bg-white text-[#666666] hover:bg-[#FFF9F5] disabled:opacity-40 disabled:pointer-events-none transition-colors cursor-pointer"
                >
                  &lt; Prev
                </button>
                {Array.from({ length: totalInquiryPages }, (_, i) => i + 1).map((pg) => (
                  <button
                    key={pg}
                    type="button"
                    onClick={() => setInquiryPage(pg)}
                    className={`w-7 h-7 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                      inquiryPage === pg
                        ? 'bg-[#FB7336] text-white shadow-xs'
                        : 'bg-white border border-[#EEEEEE] text-[#666666] hover:bg-[#FFF9F5]'
                    }`}
                  >
                    {pg}
                  </button>
                ))}
                <button
                  type="button"
                  disabled={inquiryPage >= totalInquiryPages}
                  onClick={() => setInquiryPage((p) => Math.min(totalInquiryPages, p + 1))}
                  className="px-2.5 py-1 rounded-lg border border-[#EEEEEE] bg-white text-[#666666] hover:bg-[#FFF9F5] disabled:opacity-40 disabled:pointer-events-none transition-colors cursor-pointer"
                >
                  Next &gt;
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================
          TAB 2: 2. HERO & GENERAL SUPPORT (contactpageconfigs)
      =================================================================== */}
      {activeSectionTab === 'hero-support' && (
        <div className="space-y-6">
          {/* Card 1: Hero Banner */}
          <div className="bg-white rounded-2xl border border-[#EEEEEE] p-6 sm:p-7 shadow-sm space-y-5">
            <div className="flex items-center justify-between flex-wrap gap-3 pb-3 border-b border-[#EEEEEE]">
              <div className="flex items-center gap-3">
                <GradientIconBox icon={Layout} size="sm" />
                <div>
                  <h2 className="font-['Arial',_Helvetica,_sans-serif] font-bold text-lg text-[#242424]">
                    Hero Banner Configuration
                  </h2>
                  <p className="text-xs text-[#666666]">
                    Top editorial hero headline, accent text, and banner image on /contact
                  </p>
                </div>
              </div>
              {renderSaveButton('hero', 'Hero Banner')}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#666666]">Pill Tag</label>
                <input
                  type="text"
                  value={hero.pillTag || ''}
                  onChange={(e) => updateHero('pillTag', e.target.value)}
                  placeholder="CONTACT US"
                  className="w-full px-4 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs font-bold text-[#242424] focus:outline-none focus:border-[#FB7336]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#666666]">Headline</label>
                <input
                  type="text"
                  value={hero.headline || ''}
                  onChange={(e) => updateHero('headline', e.target.value)}
                  placeholder="Reach out."
                  className="w-full px-4 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs font-bold text-[#242424] focus:outline-none focus:border-[#FB7336]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#666666]">Accent Subheadline</label>
                <input
                  type="text"
                  value={hero.accentSubheadline || ''}
                  onChange={(e) => updateHero('accentSubheadline', e.target.value)}
                  placeholder="We are here always.."
                  className="w-full px-4 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs font-bold text-[#FB7336] focus:outline-none focus:border-[#FB7336]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
              <div className="lg:col-span-8 space-y-1.5">
                <label className="text-xs font-semibold text-[#666666]">Hero Banner Image URL</label>
                <input
                  type="text"
                  value={hero.bannerImageUrl || ''}
                  onChange={(e) => updateHero('bannerImageUrl', e.target.value)}
                  placeholder="https://ik.imagekit.io/..."
                  className="w-full px-4 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs font-mono text-[#242424] focus:outline-none focus:border-[#FB7336]"
                />
              </div>
              <div className="lg:col-span-4">
                <div className="h-24 w-full rounded-xl border border-[#EEEEEE] bg-[#FFF9F5] overflow-hidden flex items-center justify-center">
                  {hero.bannerImageUrl ? (
                    <img
                      src={hero.bannerImageUrl}
                      alt="Hero Banner Preview"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <ImageIcon className="w-5 h-5 text-gray-300" />
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Card 2: General Support Section */}
          <div className="bg-white rounded-2xl border border-[#EEEEEE] p-6 sm:p-7 shadow-sm space-y-5">
            <div className="flex items-center justify-between flex-wrap gap-3 pb-3 border-b border-[#EEEEEE]">
              <div className="flex items-center gap-3">
                <GradientIconBox icon={Phone} size="sm" />
                <div>
                  <h2 className="font-['Arial',_Helvetica,_sans-serif] font-bold text-lg text-[#242424]">
                    General Support &amp; Action Card
                  </h2>
                  <p className="text-xs text-[#666666]">
                    Public contact cards (Email, Phone, Address), support photo, and right-column CTA card
                  </p>
                </div>
              </div>
              {renderSaveButton('general-support', 'General Support')}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#666666]">Section Heading</label>
                <input
                  type="text"
                  value={generalSupport.sectionHeading || ''}
                  onChange={(e) => updateGeneralSupport('sectionHeading', e.target.value)}
                  placeholder="General Support"
                  className="w-full px-4 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs font-bold text-[#242424] focus:outline-none focus:border-[#FB7336]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#666666]">Official Email Address</label>
                <input
                  type="email"
                  value={localPublicInfo.email || ''}
                  onChange={(e) => handlePublicInfoChange('email', e.target.value)}
                  placeholder="contact@zinmattfoundation.org"
                  className="w-full px-4 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs font-medium text-[#242424] focus:outline-none focus:border-[#FB7336]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#666666]">Official Contact Number</label>
                <input
                  type="text"
                  value={localPublicInfo.phone || ''}
                  onChange={(e) => handlePublicInfoChange('phone', e.target.value)}
                  placeholder="+91 98200 12345 / +91 11 4050 67"
                  className="w-full px-4 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs font-medium text-[#242424] focus:outline-none focus:border-[#FB7336]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#666666]">Official Office Address</label>
                <input
                  type="text"
                  value={localPublicInfo.address || ''}
                  onChange={(e) => handlePublicInfoChange('address', e.target.value)}
                  placeholder="Plot 42, Institutional Area, Sector 18..."
                  className="w-full px-4 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs font-medium text-[#242424] focus:outline-none focus:border-[#FB7336]"
                />
              </div>
            </div>

            {/* Left Photo URL + Preview */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center pt-2 border-t border-[#F5F5F5]">
              <div className="lg:col-span-8 space-y-1.5">
                <label className="text-xs font-semibold text-[#666666]">Left Support Photo URL</label>
                <input
                  type="text"
                  value={generalSupport.leftPhotoUrl || ''}
                  onChange={(e) => updateGeneralSupport('leftPhotoUrl', e.target.value)}
                  placeholder="https://ik.imagekit.io/..."
                  className="w-full px-4 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs font-mono text-[#242424] focus:outline-none focus:border-[#FB7336]"
                />
              </div>
              <div className="lg:col-span-4">
                <div className="h-24 w-full rounded-xl border border-[#EEEEEE] bg-[#FFF9F5] overflow-hidden flex items-center justify-center">
                  {generalSupport.leftPhotoUrl ? (
                    <img
                      src={generalSupport.leftPhotoUrl}
                      alt="Left Support Preview"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <ImageIcon className="w-5 h-5 text-gray-300" />
                  )}
                </div>
              </div>
            </div>

            {/* Right CTA Card */}
            <div className="p-4 rounded-2xl border border-[#EEEEEE] bg-[#FFFDFB] space-y-4">
              <p className="text-xs font-bold uppercase tracking-wider text-[#242424]">
                Right Column CTA Card
              </p>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-[#666666]">Card Heading</label>
                  <input
                    type="text"
                    value={generalSupport.rightCardHeading || ''}
                    onChange={(e) => updateGeneralSupport('rightCardHeading', e.target.value)}
                    placeholder="Ready To Bring The Change?"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#EEEEEE] bg-white text-xs font-bold text-[#242424] focus:outline-none focus:border-[#FB7336]"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-[#666666]">Card Accent Subheading</label>
                  <input
                    type="text"
                    value={generalSupport.rightCardAccent || ''}
                    onChange={(e) => updateGeneralSupport('rightCardAccent', e.target.value)}
                    placeholder="Let’s get to work."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#EEEEEE] bg-white text-xs font-bold text-[#FB7336] focus:outline-none focus:border-[#FB7336]"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-[#666666]">Button Label</label>
                  <input
                    type="text"
                    value={generalSupport.rightCardButtonLabel || ''}
                    onChange={(e) => updateGeneralSupport('rightCardButtonLabel', e.target.value)}
                    placeholder="Contact Us Now"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#EEEEEE] bg-white text-xs font-semibold text-[#242424] focus:outline-none focus:border-[#FB7336]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
                <div className="lg:col-span-8 space-y-1.5">
                  <label className="text-xs font-semibold text-[#666666]">Right Card Photo URL</label>
                  <input
                    type="text"
                    value={generalSupport.rightCardPhotoUrl || ''}
                    onChange={(e) => updateGeneralSupport('rightCardPhotoUrl', e.target.value)}
                    placeholder="https://ik.imagekit.io/..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#EEEEEE] bg-white text-xs font-mono text-[#242424] focus:outline-none focus:border-[#FB7336]"
                  />
                </div>
                <div className="lg:col-span-4">
                  <div className="h-24 w-full rounded-xl border border-[#EEEEEE] bg-white overflow-hidden flex items-center justify-center">
                    {generalSupport.rightCardPhotoUrl ? (
                      <img
                        src={generalSupport.rightCardPhotoUrl}
                        alt="Right CTA Card Preview"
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
        </div>
      )}

      {/* ===================================================================
          TAB 3: 3. MESSAGE FORM & HELP DESK (contactpageconfigs)
      =================================================================== */}
      {activeSectionTab === 'message-desk' && (
        <div className="space-y-6">
          {/* Card 1: Message Form Configuration */}
          <div className="bg-white rounded-2xl border border-[#EEEEEE] p-6 sm:p-7 shadow-sm space-y-5">
            <div className="flex items-center justify-between flex-wrap gap-3 pb-3 border-b border-[#EEEEEE]">
              <div className="flex items-center gap-3">
                <GradientIconBox icon={MessageSquare} size="sm" />
                <div>
                  <h2 className="font-['Arial',_Helvetica,_sans-serif] font-bold text-lg text-[#242424]">
                    Message Form Settings &amp; Inquiry Topics
                  </h2>
                  <p className="text-xs text-[#666666]">
                    Public form heading, badge, introductory text, and dropdown topic options
                  </p>
                </div>
              </div>
              {renderSaveButton('message-form', 'Message Form')}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#666666]">Section Heading</label>
                <input
                  type="text"
                  value={messageSection.sectionHeading || ''}
                  onChange={(e) => updateMessageSection('sectionHeading', e.target.value)}
                  placeholder="Send Us a Message"
                  className="w-full px-4 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs font-bold text-[#242424] focus:outline-none focus:border-[#FB7336]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#666666]">Desk Badge</label>
                <input
                  type="text"
                  value={messageSection.badge || ''}
                  onChange={(e) => updateMessageSection('badge', e.target.value)}
                  placeholder="DIRECT INQUIRY DESK"
                  className="w-full px-4 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs font-bold text-[#FB7336] focus:outline-none focus:border-[#FB7336]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#666666]">Form Title</label>
                <input
                  type="text"
                  value={messageSection.formTitle || ''}
                  onChange={(e) => updateMessageSection('formTitle', e.target.value)}
                  placeholder="We’d Love to Hear From You"
                  className="w-full px-4 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs font-bold text-[#242424] focus:outline-none focus:border-[#FB7336]"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#666666]">Form Subtitle</label>
              <textarea
                rows={2}
                value={messageSection.formSubtitle || ''}
                onChange={(e) => updateMessageSection('formSubtitle', e.target.value)}
                placeholder="Share your question about volunteering, CSR partnerships..."
                className="w-full px-4 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs text-[#242424] focus:outline-none focus:border-[#FB7336] resize-none"
              />
            </div>

            {/* Inquiry Topics List */}
            <div className="space-y-3 pt-2 border-t border-[#F5F5F5]">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold uppercase tracking-wider text-[#242424]">
                  Editable Inquiry Topics ({topics.length})
                </label>
                <button
                  type="button"
                  onClick={addTopic}
                  className="px-3 py-1.5 rounded-xl bg-[#FFF0E8] text-[#FB7336] text-xs font-bold hover:bg-[#FFE4D6] transition-colors inline-flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>+ Add Topic</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {topics.map((topic, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-2 p-2 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB]"
                  >
                    <input
                      type="text"
                      value={topic}
                      onChange={(e) => updateTopic(idx, e.target.value)}
                      className="flex-1 px-2.5 py-1.5 rounded-lg bg-white border border-[#EEEEEE] text-xs font-medium text-[#242424] focus:outline-none focus:border-[#FB7336]"
                    />
                    <button
                      type="button"
                      onClick={() => removeTopic(idx)}
                      className="p-1.5 text-gray-400 hover:text-red-500 rounded-lg cursor-pointer"
                      title="Remove Topic"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Card 2: Right-Side Help Desk & Social Channels */}
          <div className="bg-white rounded-2xl border border-[#EEEEEE] p-6 sm:p-7 shadow-sm space-y-5">
            <div className="flex items-center justify-between flex-wrap gap-3 pb-3 border-b border-[#EEEEEE]">
              <div className="flex items-center gap-3">
                <GradientIconBox icon={Globe} size="sm" />
                <div>
                  <h2 className="font-['Arial',_Helvetica,_sans-serif] font-bold text-lg text-[#242424]">
                    Help Desk Info, Office Hours &amp; Social Links
                  </h2>
                  <p className="text-xs text-[#666666]">
                    Right-column support photo, urgent assistance text, helpline numbers, and social channels
                  </p>
                </div>
              </div>
              {renderSaveButton('help-desk', 'Help Desk & Social')}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
              <div className="lg:col-span-8 space-y-1.5">
                <label className="text-xs font-semibold text-[#666666]">Help Desk Photo URL</label>
                <input
                  type="text"
                  value={messageSection.rightPhotoUrl || ''}
                  onChange={(e) => updateMessageSection('rightPhotoUrl', e.target.value)}
                  placeholder="https://ik.imagekit.io/..."
                  className="w-full px-4 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs font-mono text-[#242424] focus:outline-none focus:border-[#FB7336]"
                />
              </div>
              <div className="lg:col-span-4">
                <div className="h-24 w-full rounded-xl border border-[#EEEEEE] bg-[#FFF9F5] overflow-hidden flex items-center justify-center">
                  {messageSection.rightPhotoUrl ? (
                    <img
                      src={messageSection.rightPhotoUrl}
                      alt="Help Desk Preview"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <ImageIcon className="w-5 h-5 text-gray-300" />
                  )}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#666666]">Urgent Assistance Heading</label>
                <input
                  type="text"
                  value={messageSection.urgentHeading || ''}
                  onChange={(e) => updateMessageSection('urgentHeading', e.target.value)}
                  placeholder="Need quicker assistance with urgent outreach..."
                  className="w-full px-4 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs font-bold text-[#242424] focus:outline-none focus:border-[#FB7336]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#666666]">Support Email</label>
                <input
                  type="email"
                  value={messageSection.supportEmail || ''}
                  onChange={(e) => updateMessageSection('supportEmail', e.target.value)}
                  placeholder="contact@zinmattfoundation.org"
                  className="w-full px-4 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs font-medium text-[#242424] focus:outline-none focus:border-[#FB7336]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#666666]">
                  Urgent Assistance Description / Office Hours
                </label>
                <textarea
                  rows={2}
                  value={messageSection.urgentDescription || ''}
                  onChange={(e) => updateMessageSection('urgentDescription', e.target.value)}
                  placeholder="Our Delhi NCR coordinators review all community and partner inquiries..."
                  className="w-full px-4 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs text-[#242424] focus:outline-none focus:border-[#FB7336] resize-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#666666]">
                  WhatsApp &amp; Helpline Number
                </label>
                <input
                  type="text"
                  value={messageSection.whatsappHelpline || ''}
                  onChange={(e) => updateMessageSection('whatsappHelpline', e.target.value)}
                  placeholder="+91 98200 12345 / +91 11 4050 67"
                  className="w-full px-4 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs font-medium text-[#242424] focus:outline-none focus:border-[#FB7336]"
                />
              </div>
            </div>

            {/* Social Media Links */}
            <div className="space-y-3 pt-3 border-t border-[#F5F5F5]">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-[#242424]">
                  Social Media Links ({Object.keys(localSocialChannels).length})
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleAddChannel}
                  className="flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>+ Add Channel</span>
                </Button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {Object.entries(localSocialChannels).map(([key, item]) => {
                  const isStandard = ['instagram', 'facebook', 'linkedin', 'youtube'].includes(key);
                  return (
                    <div
                      key={key}
                      className="p-3.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        <div className="w-9 h-9 rounded-lg bg-[#FFF0E8] text-[#FB7336] flex items-center justify-center font-bold text-xs uppercase shrink-0 border border-[#FB7336]/20">
                          {key.slice(0, 2)}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="font-semibold text-xs text-[#242424] capitalize">{key}</p>
                          <input
                            type="text"
                            value={item?.handle || ''}
                            onChange={(e) => handleChannelHandleChange(key, e.target.value)}
                            className="w-full text-[11px] font-mono text-[#888888] bg-transparent border-b border-transparent focus:border-[#FB7336] focus:outline-none"
                          />
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => toggleChannel(key)}
                          className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                            item?.enabled
                              ? 'bg-gradient-to-r from-[#FB7336] to-[#FCC241]'
                              : 'bg-gray-200'
                          }`}
                          role="switch"
                          aria-checked={Boolean(item?.enabled)}
                        >
                          <span
                            className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                              item?.enabled ? 'translate-x-5' : 'translate-x-0'
                            }`}
                          />
                        </button>

                        {!isStandard && (
                          <button
                            type="button"
                            onClick={() => handleDeleteChannel(key)}
                            className="p-1.5 text-gray-400 hover:text-red-500 rounded-lg cursor-pointer"
                            title="Delete Channel"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Security & Alert Settings */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 pt-3 border-t border-[#F5F5F5]">
              {[
                {
                  key: 'spamProtection',
                  title: 'reCAPTCHA v3 Shield',
                  sub: 'Filter automated bots',
                  icon: ShieldCheck,
                  tone: 'bg-emerald-50 text-emerald-600',
                },
                {
                  key: 'emailAlerts',
                  title: 'Instant Email Alerts',
                  sub: 'Notify desk immediately',
                  icon: Bell,
                  tone: 'bg-[#FFF0E8] text-[#FB7336]',
                },
                {
                  key: 'autoAckReply',
                  title: 'Auto-Ack Receipt',
                  sub: 'Send inquiry receipt',
                  icon: MessageSquare,
                  tone: 'bg-blue-50 text-blue-600',
                },
              ].map((sec) => {
                const IconComp = sec.icon;
                const active = Boolean(localSecurityAlerts[sec.key]);
                return (
                  <div
                    key={sec.key}
                    className="p-3.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${sec.tone}`}>
                        <IconComp className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="font-semibold text-xs text-[#242424]">{sec.title}</p>
                        <p className="text-[11px] text-[#666666]">{sec.sub}</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleSecurity(sec.key)}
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
        </div>
      )}

      {/* ===================================================================
          TAB 4: 4. REGIONAL OFFICES & MAP (contactpageconfigs)
      =================================================================== */}
      {activeSectionTab === 'regional-map' && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-[#EEEEEE] p-6 sm:p-7 shadow-sm space-y-5">
            <div className="flex items-center justify-between flex-wrap gap-3 pb-3 border-b border-[#EEEEEE]">
              <div className="flex items-center gap-3">
                <GradientIconBox icon={MapPin} size="sm" />
                <div>
                  <h2 className="font-['Arial',_Helvetica,_sans-serif] font-bold text-lg text-[#242424]">
                    Our Regional Offices &amp; Public Map Pin
                  </h2>
                  <p className="text-xs text-[#666666]">
                    Synced bottom band on /contact including coordinates, address, and Google Maps link
                  </p>
                </div>
              </div>
              {renderSaveButton('regional-map', 'Regional Offices & Map')}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#666666]">Section Heading</label>
                <input
                  type="text"
                  value={regionalOffices.sectionHeading || ''}
                  onChange={(e) => updateRegionalOffices('sectionHeading', e.target.value)}
                  placeholder="Our Regional Offices"
                  className="w-full px-4 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs font-bold text-[#242424] focus:outline-none focus:border-[#FB7336]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#666666]">
                  Office Label / Map Badge
                </label>
                <input
                  type="text"
                  value={regionalOffices.officeLabel || ''}
                  onChange={(e) => updateRegionalOffices('officeLabel', e.target.value)}
                  placeholder="Active GPS Pin on Public Map"
                  className="w-full px-4 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs font-semibold text-[#242424] focus:outline-none focus:border-[#FB7336]"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#666666]">Full Address</label>
              <input
                type="text"
                value={regionalOffices.fullAddress || ''}
                onChange={(e) => updateRegionalOffices('fullAddress', e.target.value)}
                placeholder="Plot 42, Institutional Area, Sector 18, Gurugram, Delhi NCR - 122015, India"
                className="w-full px-4 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs font-medium text-[#242424] focus:outline-none focus:border-[#FB7336]"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#666666]">GPS Coordinates</label>
                <input
                  type="text"
                  value={regionalOffices.gpsCoordinates || ''}
                  onChange={(e) => updateRegionalOffices('gpsCoordinates', e.target.value)}
                  placeholder="28.4517° N, 77.0512° E (Delhi NCR HQ)"
                  className="w-full px-4 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs font-medium text-[#242424] focus:outline-none focus:border-[#FB7336]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#666666]">
                  Google Maps / Get Directions URL
                </label>
                <input
                  type="text"
                  value={regionalOffices.mapsUrl || ''}
                  onChange={(e) => updateRegionalOffices('mapsUrl', e.target.value)}
                  placeholder="https://www.google.com/maps/search/?api=1&query=..."
                  className="w-full px-4 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs font-mono text-[#242424] focus:outline-none focus:border-[#FB7336]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#666666]">CTA Button Label</label>
                <input
                  type="text"
                  value={regionalOffices.buttonLabel || ''}
                  onChange={(e) => updateRegionalOffices('buttonLabel', e.target.value)}
                  placeholder="Get Directions"
                  className="w-full px-4 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs font-bold text-[#242424] focus:outline-none focus:border-[#FB7336]"
                />
              </div>
            </div>

            {/* Live Map Pin Box */}
            <div className="p-4 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-xs">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[#FFF0E8] flex items-center justify-center text-[#FB7336] shrink-0">
                  <Navigation className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-bold text-[#242424]">
                    {regionalOffices.gpsCoordinates ||
                      localPublicInfo.coordinates ||
                      '28.4517° N, 77.0512° E (Delhi NCR HQ)'}
                  </p>
                  <p className="text-[11px] text-[#0F8454] font-medium flex items-center gap-1.5 mt-0.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#0F8454] inline-block" />
                    {regionalOffices.officeLabel ||
                      localPublicInfo.gpsLabel ||
                      'Active GPS Pin on Public Map'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 self-end sm:self-auto">
                {regionalOffices.mapsUrl && (
                  <a
                    href={regionalOffices.mapsUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="px-3 py-2 rounded-xl border border-[#EEEEEE] bg-white text-[#242424] hover:bg-[#FFF9F5] text-xs font-semibold inline-flex items-center gap-1"
                  >
                    <span>Test Link</span>
                    <ExternalLink className="w-3 h-3 text-[#666666]" />
                  </a>
                )}

                <button
                  type="button"
                  onClick={() => {
                    if (setMapPinForm && setIsMapPinModalOpen) {
                      setMapPinForm({
                        coordinates:
                          regionalOffices.gpsCoordinates ||
                          localPublicInfo.coordinates ||
                          '28.4517° N, 77.0512° E (Delhi NCR HQ)',
                        landmark:
                          regionalOffices.fullAddress || localPublicInfo.address || '',
                      });
                      setIsMapPinModalOpen(true);
                    }
                  }}
                  className="px-4 py-2 rounded-xl bg-[#FFF0E8] border border-[#FB7336]/30 text-[#FB7336] hover:bg-[#FFE6D9] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Navigation className="w-3.5 h-3.5" />
                  <span>Update Map Pin</span>
                </button>
              </div>
            </div>
          </div>

          {/* Publishing & Sync Status Card */}
          <div className="w-full bg-[#FFFFFF] rounded-2xl border border-[#EEEEEE] p-5 sm:p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#EEEEEE]">
              <h3 className="font-['Arial',_Helvetica,_sans-serif] font-bold text-base text-[#242424]">
                Publishing &amp; Sync Status
              </h3>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#E8F8EE] text-[#0F8454] border border-[#BDE8CB]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#0F8454] animate-pulse" />
                Synced &amp; Live on /contact
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
              <div className="p-3 rounded-xl bg-[#FFF9F5] border border-[#EEEEEE]">
                <span className="text-[#888888]">Last updated:</span>
                <p className="font-semibold text-[#242424] mt-0.5">
                  {lastSyncedAt || 'Synced with MongoDB'}
                </p>
              </div>
              <div className="p-3 rounded-xl bg-[#FFF9F5] border border-[#EEEEEE]">
                <span className="text-[#888888]">Updated by:</span>
                <p className="font-semibold text-[#242424] mt-0.5">
                  {adminUser?.name || adminUser?.email || 'Admin'}
                </p>
              </div>
              <div className="p-3 rounded-xl bg-[#FFF9F5] border border-[#EEEEEE]">
                <span className="text-[#888888]">Public Destination:</span>
                <p className="font-mono text-[#FB7336] font-semibold mt-0.5">/contact</p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleDiscardContactChanges}
              className="w-full py-2.5 rounded-xl border border-[#FB7336]/30 bg-[#FFF0E8] text-[#FB7336] hover:bg-[#FFE6D9] text-xs font-bold transition-colors cursor-pointer flex items-center justify-center gap-1.5 shadow-xs"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Discard Unsaved Changes</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
