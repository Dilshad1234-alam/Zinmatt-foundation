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
} from 'lucide-react';
import GradientIconBox from '../../components/ui/GradientIconBox';
import Button from '../../components/ui/Button';
import api from '../../lib/api';
import { useDeleteConfirm } from '../../components/ui/DeleteConfirmModal';

export default function AdminContactUsTab({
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
  paginatedInquiries = [],
  filteredInquiries = [],
  totalInquiryPages = 1,
  toggleInquiryStatus,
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
  showToast,
}) {
  const { confirmDelete } = useDeleteConfirm();
  const [localPublicInfo, setLocalPublicInfo] = useState({
    email: 'contact@zinmattfoundation.org',
    phone: '+91 98200 12345 / +91 11 4050 67',
    address: 'Plot 42, Institutional Area, Sector 18, Gurugram, Delhi NCR - 122015, India',
    coordinates: '28.4517° N, 77.0512° E (Delhi NCR HQ)',
    gpsLabel: 'Active GPS Pin on Public Map',
    ...(publicContactInfo || {}),
  });

  const [localSocialChannels, setLocalSocialChannels] = useState({
    instagram: { handle: '@zinmattfoundation', enabled: true },
    facebook: { handle: '/zinmattfoundation', enabled: true },
    linkedin: { handle: 'company/zinmatt-foundation', enabled: true },
    youtube: { handle: '@zinmattfoundation', enabled: true },
    ...(socialChannels || {}),
  });

  const [localSecurityAlerts, setLocalSecurityAlerts] = useState({
    spamProtection: true,
    emailAlerts: true,
    autoAckReply: true,
    ...(securityAlerts || {}),
  });

  const [savingSection, setSavingSection] = useState(null);
  const [savedSection, setSavedSection] = useState(null);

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

  // Load from GET /api/admin/contact-config
  useEffect(() => {
    api
      .get('/api/admin/contact-config')
      .then((res) => {
        if (res.data?.config) {
          const cfg = res.data.config;
          if (cfg.publicInfo) {
            setLocalPublicInfo({
              email: cfg.publicInfo.email || 'contact@zinmattfoundation.org',
              phone: cfg.publicInfo.phone || '+91 98200 12345 / +91 11 4050 67',
              address:
                cfg.publicInfo.address ||
                'Plot 42, Institutional Area, Sector 18, Gurugram, Delhi NCR - 122015, India',
              coordinates:
                cfg.publicInfo.mapPin?.coordinates || '28.4517° N, 77.0512° E (Delhi NCR HQ)',
              gpsLabel: cfg.publicInfo.mapPin?.label || 'Active GPS Pin on Public Map',
            });
            if (setPublicContactInfo) {
              setPublicContactInfo({
                email: cfg.publicInfo.email,
                phone: cfg.publicInfo.phone,
                address: cfg.publicInfo.address,
                coordinates: cfg.publicInfo.mapPin?.coordinates,
                gpsLabel: cfg.publicInfo.mapPin?.label,
              });
            }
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
  }, [setPublicContactInfo, setSocialChannels, setSecurityAlerts]);

  const handleSaveSection = async (sectionKey) => {
    setSavingSection(sectionKey);
    try {
      const payload = {
        publicInfo: {
          email: localPublicInfo.email,
          phone: localPublicInfo.phone,
          address: localPublicInfo.address,
          mapPin: {
            coordinates: localPublicInfo.coordinates || '28.4517° N, 77.0512° E (Delhi NCR HQ)',
            label: localPublicInfo.gpsLabel || 'Active GPS Pin on Public Map',
            active: true,
          },
        },
        channels: localSocialChannels,
        securityAlerts: localSecurityAlerts,
      };

      await api.put('/api/admin/contact-config', payload);
      localStorage.setItem('contact_config_backup', JSON.stringify(payload));

      setSavedSection(sectionKey);
      setTimeout(() => setSavedSection(null), 3500);

      if (showToast) {
        showToast('Contact section saved & updated live on website!', 'success');
      }
    } catch (error) {
      console.error('Error saving contact section:', error);
      if (showToast) {
        showToast(
          'Failed to save: ' + (error.response?.data?.message || error.message),
          'error'
        );
      }
    } finally {
      setSavingSection(null);
    }
  };

  const handlePublicInfoChange = (field, val) => {
    const updated = { ...localPublicInfo, [field]: val };
    setLocalPublicInfo(updated);
    if (setPublicContactInfo) setPublicContactInfo(updated);
  };

  const toggleChannel = (channelKey) => {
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
        const updated = { ...localSocialChannels };
        delete updated[channelKey];
        setLocalSocialChannels(updated);
        if (setSocialChannels) setSocialChannels(updated);
        if (showToast) showToast(`Channel "${channelName}" deleted.`);
      },
    });
  };

  const toggleSecurity = (key) => {
    const updated = {
      ...localSecurityAlerts,
      [key]: !localSecurityAlerts[key],
    };
    setLocalSecurityAlerts(updated);
    if (setSecurityAlerts) setSecurityAlerts(updated);
  };

  return (
    <div className="w-full space-y-6 animate-fade-in font-['Inter',_sans-serif]">
      {/* Sub-Filter Bar */}
      <div className="bg-[#FFFFFF] p-4 rounded-2xl border border-[#EEEEEE] shadow-xs flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
        {/* Status Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0 no-scrollbar">
          {[
            { key: 'all', label: `All Enquiries (${allInquiries.length || 42})` },
            { key: 'unread', label: `Unread (${unreadCount || 5})` },
            { key: 'replied', label: `Replied (${repliedCount || 32})` },
            { key: 'archived', label: `Archived${archivedCount ? ` (${archivedCount})` : ''}` },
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

        {/* Right: Search & Export CSV */}
        <div className="flex items-center gap-2.5">
          <div className="relative flex-1 md:w-64">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search by sender or topic..."
              value={inquirySearchQuery}
              onChange={(e) => {
                setInquirySearchQuery(e.target.value);
                setInquiryPage(1);
              }}
              className="w-full pl-8 pr-3 py-2 rounded-full border border-[#EEEEEE] bg-[#FFFDFB] text-xs text-[#242424] placeholder-gray-400 focus:outline-none focus:border-[#FB7336]"
            />
          </div>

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

      {/* =========================================================================
          SECTION 1: Contact Form Messages & Inquiries (Full-Width Card)
          ========================================================================= */}
      <div className="w-full bg-[#FFFFFF] rounded-2xl border border-[#EEEEEE] p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#EEEEEE]">
          <div className="flex items-center gap-3">
            <GradientIconBox icon={Mail} size="md" />
            <div>
              <div className="flex items-center gap-2.5">
                <h3 className="font-['Arial',_Helvetica,_sans-serif] font-bold text-lg text-[#242424]">
                  Contact Form Messages &amp; Inquiries
                </h3>
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-xs font-semibold border border-emerald-200">
                  {filteredInquiries.length} Inbound
                </span>
              </div>
              <p className="text-xs text-[#666666] mt-0.5">
                Real-time philanthropic, volunteer, and public outreach message registry
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 self-end sm:self-auto">
            {savedSection === 'messages' ? (
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-700 text-xs font-bold border border-emerald-200">
                <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                Saved &amp; Live
              </span>
            ) : (
              <Button
                size="sm"
                onClick={() => handleSaveSection('messages')}
                disabled={savingSection === 'messages'}
                className="flex items-center gap-1.5 cursor-pointer shadow-xs"
              >
                {savingSection === 'messages' ? (
                  <>
                    <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Saving...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5 stroke-[2]" />
                    <span>Save Section</span>
                  </>
                )}
              </Button>
            )}
          </div>
        </div>

        {/* Enquiries Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs min-w-[620px]">
            <thead>
              <tr className="border-b border-[#EEEEEE] text-[#666666] font-semibold text-[11px] uppercase tracking-wider bg-[#FFFDFB]">
                <th className="py-3 px-4">SENDER</th>
                <th className="py-3 px-4">TOPIC</th>
                <th className="py-3 px-4">DATE</th>
                <th className="py-3 px-4">STATUS</th>
                <th className="py-3 px-4 text-right">ACTION</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F5F5F5]">
              {paginatedInquiries.length === 0 ? (
                <tr>
                  <td colSpan="5" className="py-8 text-center text-gray-400">
                    No contact enquiries match your current search or filter.
                  </td>
                </tr>
              ) : (
                paginatedInquiries.map((enq) => {
                  const isUnread = enq.status === 'Unread' || enq.status === 'Pending';
                  const isReplied = enq.status === 'Replied';

                  const topicKey = (enq.topic || enq.initiative || '').toLowerCase();
                  let topicBadgeStyle = 'bg-gray-100 text-gray-700';
                  if (topicKey.includes('volunt')) {
                    topicBadgeStyle = 'bg-[#FFF0E8] text-[#FB7336] border border-[#FB7336]/20';
                  } else if (topicKey.includes('edu')) {
                    topicBadgeStyle = 'bg-[#E0F2FE] text-[#0284C7] border border-[#BAE6FD]';
                  } else if (topicKey.includes('partner') || topicKey.includes('communit')) {
                    topicBadgeStyle = 'bg-[#EDE9FE] text-[#7C3AED] border border-[#DDD6FE]';
                  } else if (topicKey.includes('elder') || topicKey.includes('care')) {
                    topicBadgeStyle = 'bg-[#FFF8E6] text-[#D97706] border border-[#FDE68A]';
                  } else {
                    topicBadgeStyle = 'bg-[#F1F5F9] text-[#475569] border border-[#E2E8F0]';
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

                      {/* TOPIC */}
                      <td className="py-3.5 px-4">
                        <span className={`inline-block px-2.5 py-1 rounded-md text-[11px] font-medium ${topicBadgeStyle}`}>
                          {enq.topic || enq.initiative || 'General Enquiry'}
                        </span>
                      </td>

                      {/* DATE */}
                      <td className="py-3.5 px-4 text-[#666666] whitespace-nowrap text-[11px]">
                        {enq.date}
                      </td>

                      {/* STATUS */}
                      <td className="py-3.5 px-4">
                        {isUnread ? (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-[#FEF3C7] text-[#D97706] border border-[#FDE68A]">
                            Unread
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
                            onClick={() => toggleInquiryStatus(enq)}
                            className={`p-1.5 rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${
                              isUnread
                                ? 'border-[#EEEEEE] bg-white text-[#666666] hover:bg-[#FFF9F5] hover:text-[#FB7336]'
                                : 'border-[#BBF7D0] bg-[#DCFCE7]/60 text-[#16A34A] hover:bg-[#DCFCE7]'
                            }`}
                            title={isUnread ? 'Mark as Replied' : 'Mark as Unread'}
                          >
                            <Check className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setSelectedInquiry(enq)}
                            className="p-1.5 rounded-lg border border-[#EEEEEE] bg-white text-gray-500 hover:text-[#FB7336] hover:border-[#FB7336] transition-colors cursor-pointer"
                            title="View / Reply to Message"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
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

      {/* =========================================================================
          SECTION 2: Verified Public Contact Info (Full-Width Card)
          ========================================================================= */}
      <div className="w-full bg-[#FFFFFF] rounded-2xl border border-[#EEEEEE] p-5 sm:p-6 shadow-sm space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#EEEEEE]">
          <div className="flex items-center gap-3">
            <GradientIconBox icon={Phone} size="md" />
            <div>
              <h3 className="font-['Arial',_Helvetica,_sans-serif] font-bold text-lg text-[#242424]">
                Verified Public Contact Info
              </h3>
              <p className="text-xs text-[#666666] mt-0.5">
                Configure verified phone numbers, official email, and physical office coordinates displayed across public headers and footers
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 self-end sm:self-auto">
            {savedSection === 'public-info' ? (
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-700 text-xs font-bold border border-emerald-200">
                <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                Saved &amp; Live
              </span>
            ) : (
              <Button
                size="sm"
                onClick={() => handleSaveSection('public-info')}
                disabled={savingSection === 'public-info'}
                className="flex items-center gap-1.5 cursor-pointer shadow-xs"
              >
                {savingSection === 'public-info' ? (
                  <>
                    <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Saving...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5 stroke-[2]" />
                    <span>Save Section</span>
                  </>
                )}
              </Button>
            )}
          </div>
        </div>

        <div className="space-y-4">
          {/* Top 2 Inputs: Email & Phone */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-bold text-[#666666] uppercase tracking-wider mb-1.5">
                OFFICIAL EMAIL ADDRESS
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="email"
                  value={localPublicInfo.email || ''}
                  onChange={(e) => handlePublicInfoChange('email', e.target.value)}
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs font-medium text-[#242424] focus:outline-none focus:border-[#FB7336]"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-[#666666] uppercase tracking-wider mb-1.5">
                OFFICIAL CONTACT NUMBER
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  value={localPublicInfo.phone || ''}
                  onChange={(e) => handlePublicInfoChange('phone', e.target.value)}
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs font-medium text-[#242424] focus:outline-none focus:border-[#FB7336]"
                />
              </div>
            </div>
          </div>

          {/* Official Office Address */}
          <div>
            <label className="block text-[11px] font-bold text-[#666666] uppercase tracking-wider mb-1.5">
              OFFICIAL OFFICE ADDRESS
            </label>
            <div className="relative">
              <MapPin className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                value={localPublicInfo.address || ''}
                onChange={(e) => handlePublicInfoChange('address', e.target.value)}
                className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs font-medium text-[#242424] focus:outline-none focus:border-[#FB7336]"
              />
            </div>
          </div>

          {/* Map Pin Box */}
          <div className="p-4 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-xs">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-[#FFF0E8] flex items-center justify-center text-[#FB7336] shrink-0">
                <Navigation className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-bold text-[#242424]">
                  {localPublicInfo.coordinates || '28.4517° N, 77.0512° E (Delhi NCR HQ)'}
                </p>
                <p className="text-[11px] text-[#0F8454] font-medium flex items-center gap-1.5 mt-0.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#0F8454] inline-block" />
                  {localPublicInfo.gpsLabel || 'Active GPS Pin on Public Map'}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                if (setMapPinForm && setIsMapPinModalOpen) {
                  setMapPinForm({
                    coordinates: localPublicInfo.coordinates || '28.4517° N, 77.0512° E (Delhi NCR HQ)',
                    landmark: localPublicInfo.address || '',
                  });
                  setIsMapPinModalOpen(true);
                } else {
                  const newCoords = prompt('Enter GPS Coordinates:', localPublicInfo.coordinates);
                  if (newCoords) handlePublicInfoChange('coordinates', newCoords);
                }
              }}
              className="px-4 py-2 rounded-xl bg-[#FFF0E8] border border-[#FB7336]/30 text-[#FB7336] hover:bg-[#FFE6D9] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer self-end sm:self-auto"
            >
              <Navigation className="w-3.5 h-3.5" />
              <span>Update Map Pin</span>
            </button>
          </div>
        </div>
      </div>

      {/* =========================================================================
          SECTION 3: Connected Outreach Channels (Full-Width Card)
          ========================================================================= */}
      <div className="w-full bg-[#FFFFFF] rounded-2xl border border-[#EEEEEE] p-5 sm:p-6 shadow-sm space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#EEEEEE]">
          <div className="flex items-center gap-3">
            <GradientIconBox icon={Globe} size="md" />
            <div>
              <div className="flex items-center gap-2.5">
                <h3 className="font-['Arial',_Helvetica,_sans-serif] font-bold text-lg text-[#242424]">
                  Connected Social &amp; Outreach Channels
                </h3>
                <span className="px-2.5 py-0.5 rounded-full bg-[#FFF0E8] text-[#FB7336] text-xs font-semibold border border-[#FB7336]/20">
                  {Object.keys(localSocialChannels).length} Channels
                </span>
              </div>
              <p className="text-xs text-[#666666] mt-0.5">
                Official handles linked in the public header, contact page, and footer
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 self-end sm:self-auto">
            <Button
              variant="outline"
              size="sm"
              onClick={handleAddChannel}
              className="flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>+ Add Channel</span>
            </Button>

            {savedSection === 'channels' ? (
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-700 text-xs font-bold border border-emerald-200">
                <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                Saved &amp; Live
              </span>
            ) : (
              <Button
                size="sm"
                onClick={() => handleSaveSection('channels')}
                disabled={savingSection === 'channels'}
                className="flex items-center gap-1.5 cursor-pointer shadow-xs"
              >
                {savingSection === 'channels' ? (
                  <>
                    <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Saving...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5 stroke-[2]" />
                    <span>Save Section</span>
                  </>
                )}
              </Button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {Object.entries(localSocialChannels).map(([key, item]) => {
            const isStandard = ['instagram', 'facebook', 'linkedin', 'youtube'].includes(key);
            return (
              <div
                key={key}
                className="p-3.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] hover:bg-white transition-all shadow-xs flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <div className="w-9 h-9 rounded-lg bg-[#FFF0E8] text-[#FB7336] flex items-center justify-center font-bold text-xs uppercase shrink-0 border border-[#FB7336]/20">
                    {key.slice(0, 2)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-xs text-[#242424] capitalize">{key}</p>
                    <input
                      type="text"
                      value={item.handle || ''}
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
                      item.enabled
                        ? 'bg-gradient-to-r from-[#FB7336] to-[#FCC241]'
                        : 'bg-gray-200'
                    }`}
                    role="switch"
                    aria-checked={item.enabled}
                  >
                    <span
                      className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                        item.enabled ? 'translate-x-5' : 'translate-x-0'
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

      {/* =========================================================================
          SECTION 4: Security Policies & Alerts (Full-Width Card)
          ========================================================================= */}
      <div className="w-full bg-[#FFFFFF] rounded-2xl border border-[#EEEEEE] p-5 sm:p-6 shadow-sm space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#EEEEEE]">
          <div className="flex items-center gap-3">
            <GradientIconBox icon={ShieldCheck} size="md" />
            <div>
              <h3 className="font-['Arial',_Helvetica,_sans-serif] font-bold text-lg text-[#242424]">
                Security Policies &amp; Instant Notifications
              </h3>
              <p className="text-xs text-[#666666] mt-0.5">
                Automated reCAPTCHA spam deterrence and administrative alert delivery
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 self-end sm:self-auto">
            {savedSection === 'security' ? (
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-700 text-xs font-bold border border-emerald-200">
                <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                Saved &amp; Live
              </span>
            ) : (
              <Button
                size="sm"
                onClick={() => handleSaveSection('security')}
                disabled={savingSection === 'security'}
                className="flex items-center gap-1.5 cursor-pointer shadow-xs"
              >
                {savingSection === 'security' ? (
                  <>
                    <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Saving...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5 stroke-[2]" />
                    <span>Save Section</span>
                  </>
                )}
              </Button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Spam Protection */}
          <div className="p-4 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] flex items-center justify-between gap-3 shadow-xs">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <div>
                <p className="font-semibold text-xs text-[#242424]">reCAPTCHA v3 Shield</p>
                <p className="text-[11px] text-[#666666]">Filter automated bots</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => toggleSecurity('spamProtection')}
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                localSecurityAlerts.spamProtection
                  ? 'bg-gradient-to-r from-[#FB7336] to-[#FCC241]'
                  : 'bg-gray-200'
              }`}
              role="switch"
              aria-checked={localSecurityAlerts.spamProtection}
            >
              <span
                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                  localSecurityAlerts.spamProtection ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {/* Email Alerts */}
          <div className="p-4 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] flex items-center justify-between gap-3 shadow-xs">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-[#FFF0E8] text-[#FB7336] flex items-center justify-center shrink-0">
                <Bell className="w-4 h-4" />
              </div>
              <div>
                <p className="font-semibold text-xs text-[#242424]">Instant Email Alerts</p>
                <p className="text-[11px] text-[#666666]">Notify desk immediately</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => toggleSecurity('emailAlerts')}
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                localSecurityAlerts.emailAlerts
                  ? 'bg-gradient-to-r from-[#FB7336] to-[#FCC241]'
                  : 'bg-gray-200'
              }`}
              role="switch"
              aria-checked={localSecurityAlerts.emailAlerts}
            >
              <span
                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                  localSecurityAlerts.emailAlerts ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {/* Auto-Ack */}
          <div className="p-4 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] flex items-center justify-between gap-3 shadow-xs">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                <MessageSquare className="w-4 h-4" />
              </div>
              <div>
                <p className="font-semibold text-xs text-[#242424]">Auto-Ack Receipt</p>
                <p className="text-[11px] text-[#666666]">Send inquiry receipt</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => toggleSecurity('autoAckReply')}
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                localSecurityAlerts.autoAckReply
                  ? 'bg-gradient-to-r from-[#FB7336] to-[#FCC241]'
                  : 'bg-gray-200'
              }`}
              role="switch"
              aria-checked={localSecurityAlerts.autoAckReply}
            >
              <span
                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                  localSecurityAlerts.autoAckReply ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </div>
      </div>

      {/* =========================================================================
          SECTION 5: Publishing & Sync Status (Full-Width Card)
          ========================================================================= */}
      <div className="w-full bg-[#FFFFFF] rounded-2xl border border-[#EEEEEE] p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-[#EEEEEE]">
          <h3 className="font-['Arial',_Helvetica,_sans-serif] font-bold text-base text-[#242424]">
            Publishing &amp; Sync Status
          </h3>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#E8F8EE] text-[#0F8454] border border-[#BDE8CB]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#0F8454] animate-pulse" />
            Synced &amp; Live on /contact-us
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          <div className="p-3 rounded-xl bg-[#FFF9F5] border border-[#EEEEEE]">
            <span className="text-[#888888]">Last updated:</span>
            <p className="font-semibold text-[#242424] mt-0.5">Today, 11:45 AM IST</p>
          </div>
          <div className="p-3 rounded-xl bg-[#FFF9F5] border border-[#EEEEEE]">
            <span className="text-[#888888]">Updated by:</span>
            <p className="font-semibold text-[#242424] mt-0.5">Lead Admin (Aarav Verma)</p>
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
  );
}
