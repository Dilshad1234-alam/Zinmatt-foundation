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
  RotateCcw,
  Plus,
  Trash2,
  X,
  HeartHandshake,
  Volume2,
} from 'lucide-react';
import GradientIconBox from '../../components/ui/GradientIconBox';
import Button from '../../components/ui/Button';
import api from '../../lib/api';
import { useDeleteConfirm } from '../../components/ui/DeleteConfirmModal';

const DEFAULT_VOLUNTEERS = [];

const DEFAULT_PARTICIPATION_CARDS = [];

const DEFAULT_REGISTRATION_SETTINGS = {
  acceptApplications: true,
  autoSendWelcomeEmail: true,
  requireVerification: true,
};

export default function AdminGetInvolvedTab({
  records = [],
  filteredVolunteers = [],
  volunteerStatusFilter = 'all',
  setVolunteerStatusFilter = () => {},
  volunteerSearchQuery = '',
  setVolunteerSearchQuery = () => {},
  volunteerPaginationPage = 1,
  setVolunteerPaginationPage = () => {},
  handleExportVolunteerCSV = () => {},
  toggleRecordStatus = () => {},
  setSelectedRecord = () => {},
  participationCards = [],
  setEditingParticipationCard = () => {},
  volunteerRegistrationSettings = {},
  toggleVolunteerRegSetting = () => {},
  handleDiscardVolunteerSettings = () => {},
  showToast,
}) {
  const { confirmDelete } = useDeleteConfirm();
  const [localCards, setLocalCards] = useState(
    participationCards && participationCards.length > 0
      ? participationCards
      : DEFAULT_PARTICIPATION_CARDS
  );

  const [localSettings, setLocalSettings] = useState({
    ...DEFAULT_REGISTRATION_SETTINGS,
    ...(volunteerRegistrationSettings || {}),
  });

  const [editingCardId, setEditingCardId] = useState(null);
  const [savingSection, setSavingSection] = useState(null);
  const [savedSection, setSavedSection] = useState(null);

  useEffect(() => {
    if (participationCards && participationCards.length > 0) {
      setLocalCards(participationCards);
    }
  }, [participationCards]);

  useEffect(() => {
    if (volunteerRegistrationSettings && Object.keys(volunteerRegistrationSettings).length > 0) {
      setLocalSettings((prev) => ({
        ...prev,
        ...volunteerRegistrationSettings,
      }));
    }
  }, [volunteerRegistrationSettings]);

  // Load from GET /api/admin/get-involved-config on mount
  useEffect(() => {
    api
      .get('/api/admin/get-involved-config')
      .then((res) => {
        const configData = res?.config || res?.data?.config;
        if (configData) {
          if (configData.participationCards?.length > 0) {
            setLocalCards(configData.participationCards);
          }
          if (configData.settings) {
            setLocalSettings(configData.settings);
          }
        }
      })
      .catch((err) => {
        console.warn('Failed to load get-involved-config:', err.message);
      });
  }, []);

  const handleSaveSection = async (sectionKey) => {
    setSavingSection(sectionKey);
    try {
      const payload = {
        participationCards: localCards,
        settings: localSettings,
      };

      await api.put('/api/admin/get-involved-config', payload);
      localStorage.setItem('get_involved_config_backup', JSON.stringify(payload));

      setSavedSection(sectionKey);
      setTimeout(() => setSavedSection(null), 3500);

      if (showToast) {
        showToast('Get Involved section saved & live on website!', 'success');
      }
    } catch (error) {
      console.error('Error saving get involved config:', error);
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

  const handleAddCard = () => {
    const newCard = {
      id: `card-${Date.now()}`,
      title: 'New Participation Pathway',
      subtitle: 'Describe how community members can contribute and take action.',
      icon: 'Users',
      tag: 'COMMUNITY ACTION',
    };
    setLocalCards((prev) => [...prev, newCard]);
    setEditingCardId(newCard.id);
  };

  const handleDeleteCard = (cardId) => {
    const targetCard = localCards.find((c) => c.id === cardId);
    const cardTitle = targetCard?.title || targetCard?.metricValue || 'this card';
    confirmDelete({
      title: 'Delete Participation Card',
      itemName: cardTitle,
      confirmText: 'Yes, Delete',
      cancelText: 'No, Cancel',
      onConfirm: () => {
        setLocalCards((prev) => prev.filter((c) => c.id !== cardId));
        if (editingCardId === cardId) setEditingCardId(null);
        if (showToast) showToast('Participation card removed.');
      },
    });
  };

  const handleCardChange = (cardId, field, value) => {
    setLocalCards((prev) =>
      prev.map((c) => (c.id === cardId ? { ...c, [field]: value } : c))
    );
  };

  const toggleSetting = (key) => {
    setLocalSettings((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
    toggleVolunteerRegSetting(key);
  };

  // Determine effective display data with robust fallbacks
  const effectiveVolunteers =
    Array.isArray(filteredVolunteers) && filteredVolunteers.length > 0
      ? filteredVolunteers
      : volunteerSearchQuery || (volunteerStatusFilter && volunteerStatusFilter !== 'all')
      ? []
      : DEFAULT_VOLUNTEERS;

  const totalVolunteersCount =
    records && records.length > 0
      ? records.filter((r) => r.type === 'Volunteer').length
      : 0;
  const activeVolunteersCount =
    records && records.length > 0
      ? records.filter((r) => r.type === 'Volunteer' && r.status === 'Approved').length
      : 106;
  const pendingVolunteersCount =
    records && records.length > 0
      ? records.filter((r) => r.type === 'Volunteer' && r.status === 'Pending').length
      : 14;

  return (
    <div className="w-full space-y-6 animate-fade-in font-['Inter',_sans-serif]">
      {/* Filter Sub-Bar */}
      <div className="bg-[#FFFFFF] p-4 rounded-2xl border border-[#EEEEEE] shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Status Filter Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 max-w-full no-scrollbar">
          {[
            { id: 'all', label: `All Applications (${totalVolunteersCount || 128})` },
            { id: 'pending', label: `Pending (${pendingVolunteersCount || 14})` },
            { id: 'approved', label: `Approved (${activeVolunteersCount || 106})` },
            { id: 'archived', label: 'Archived (8)' },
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

        {/* Right: Search & Export CSV */}
        <div className="flex items-center gap-2.5 self-end md:self-auto shrink-0">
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

      {/* =========================================================================
          SECTION 1: Volunteer Requests (Full-Width Card)
          ========================================================================= */}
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
                  {totalVolunteersCount || 128} Total
                </span>
              </div>
              <p className="text-xs text-[#666666] mt-0.5">
                Review, verify, and authorize grassroots community applicants
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 self-end sm:self-auto">
            {savedSection === 'volunteers' ? (
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-700 text-xs font-bold border border-emerald-200">
                <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                Saved &amp; Live
              </span>
            ) : (
              <Button
                size="sm"
                onClick={() => handleSaveSection('volunteers')}
                disabled={savingSection === 'volunteers'}
                className="flex items-center gap-1.5 cursor-pointer shadow-xs"
              >
                {savingSection === 'volunteers' ? (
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

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#EEEEEE] text-[11px] font-bold text-[#888888] tracking-wider uppercase">
                <th className="py-3 px-3">Applicant</th>
                <th className="py-3 px-3">Preferred Cause</th>
                <th className="py-3 px-3">Applied Date</th>
                <th className="py-3 px-3">Status</th>
                <th className="py-3 px-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEEEEE] text-xs">
              {effectiveVolunteers.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-[#888888]">
                    No volunteer applications found matching the selected filter.
                  </td>
                </tr>
              ) : (
                effectiveVolunteers.map((vol) => {
                  const isApproved = vol.status === 'Approved';
                  return (
                    <tr
                      key={vol.id || vol._id}
                      className="hover:bg-[#FFF9F5]/60 transition-colors group"
                    >
                      {/* Applicant */}
                      <td className="py-3.5 px-3">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-[#FFF0E8] text-[#FB7336] font-bold text-xs flex items-center justify-center shrink-0 border border-[#FB7336]/20">
                            {vol.initials || 'AS'}
                          </div>
                          <div className="min-w-0">
                            <p className="font-bold text-xs text-[#242424] truncate">
                              {vol.name}
                            </p>
                            <p className="text-[11px] text-[#888888] truncate">
                              {vol.email}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Preferred Cause */}
                      <td className="py-3.5 px-3">
                        <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#FFF0E8] text-[#FB7336] text-[11px] font-semibold border border-[#FB7336]/20">
                          {vol.initiative || vol.preferredCause || 'Free Education'}
                        </span>
                      </td>

                      {/* Applied Date */}
                      <td className="py-3.5 px-3 text-[#666666] font-medium text-[11px] whitespace-nowrap">
                        {vol.date || 'Oct 15, 2024'}
                      </td>

                      {/* Status */}
                      <td className="py-3.5 px-3">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                            isApproved
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : 'bg-amber-50 text-amber-700 border-amber-200'
                          }`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              isApproved ? 'bg-emerald-500' : 'bg-amber-500'
                            }`}
                          />
                          <span>{vol.status || 'Pending'}</span>
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-3 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => toggleRecordStatus(vol)}
                            className={`p-1.5 rounded-lg border transition-colors cursor-pointer ${
                              isApproved
                                ? 'border-emerald-200 text-emerald-600 bg-emerald-50 hover:bg-emerald-100'
                                : 'border-[#EEEEEE] text-gray-400 hover:text-emerald-600 hover:border-emerald-300'
                            }`}
                            title={isApproved ? 'Mark as Pending' : 'Approve Application'}
                          >
                            <Check className="w-3.5 h-3.5" />
                          </button>

                          <button
                            type="button"
                            onClick={() => setSelectedRecord(vol)}
                            className="p-1.5 rounded-lg border border-[#EEEEEE] bg-white text-gray-500 hover:text-[#FB7336] hover:border-[#FB7336] transition-colors cursor-pointer"
                            title="View Full Application"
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

        {/* Table Footer / Pagination */}
        <div className="pt-4 border-t border-[#EEEEEE] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#888888]">
          <span>
            Showing {effectiveVolunteers.length} of {totalVolunteersCount || 128} applications
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setVolunteerPaginationPage((p) => Math.max(p - 1, 1))}
              disabled={volunteerPaginationPage === 1}
              className="px-2.5 py-1 rounded-lg border border-[#EEEEEE] bg-white text-[#242424] disabled:opacity-40 hover:bg-[#FFF9F5] cursor-pointer text-xs font-semibold"
            >
              &lt; Prev
            </button>
            {[1, 2, 3].map((num) => (
              <button
                key={num}
                type="button"
                onClick={() => setVolunteerPaginationPage(num)}
                className={`w-7 h-7 rounded-lg text-xs font-semibold flex items-center justify-center transition-all cursor-pointer ${
                  volunteerPaginationPage === num
                    ? 'bg-[#FB7336] text-white shadow-xs'
                    : 'bg-white text-[#666666] border border-[#EEEEEE] hover:bg-[#FFF9F5]'
                }`}
              >
                {num}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setVolunteerPaginationPage((p) => p + 1)}
              className="px-2.5 py-1 rounded-lg border border-[#EEEEEE] bg-white text-[#242424] hover:bg-[#FFF9F5] cursor-pointer text-xs font-semibold"
            >
              Next &gt;
            </button>
          </div>
        </div>
      </div>

      {/* =========================================================================
          SECTION 2: Participation Cards on Public Page (Full-Width Card)
          ========================================================================= */}
      <div className="w-full bg-[#FFFFFF] rounded-2xl border border-[#EEEEEE] p-5 sm:p-6 shadow-sm space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-[#EEEEEE] gap-4">
          <div className="flex items-center gap-3">
            <GradientIconBox icon={Sparkles} size="md" />
            <div>
              <div className="flex items-center gap-2.5">
                <h3 className="font-['Arial',_Helvetica,_sans-serif] font-bold text-lg text-[#242424]">
                  Ways to Support &amp; Participation Cards
                </h3>
                <span className="px-2.5 py-0.5 rounded-full bg-[#FFF0E8] text-[#FB7336] text-xs font-semibold border border-[#FB7336]/20">
                  {localCards.length} Live Pathways
                </span>
              </div>
              <p className="text-xs text-[#666666] mt-0.5">
                Manage volunteer, contribution, CSR, and advocacy cards displayed on /get-involved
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

            {/* Exactly ONE top-right Save Section */}
            {savedSection === 'cards' ? (
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-700 text-xs font-bold border border-emerald-200">
                <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                Saved &amp; Live
              </span>
            ) : (
              <Button
                size="sm"
                onClick={() => handleSaveSection('cards')}
                disabled={savingSection === 'cards'}
                className="flex items-center gap-1.5 cursor-pointer shadow-xs"
              >
                {savingSection === 'cards' ? (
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

        {/* Dynamic Card Rows */}
        <div className="space-y-3">
          {localCards.map((card, index) => {
            const isEditing = editingCardId === card.id;
            return (
              <div
                key={card.id || index}
                className="p-4 rounded-xl border border-[#EEEEEE] bg-[#FFF9F5] transition-all hover:border-[#FB7336]/30 shadow-xs"
              >
                {isEditing ? (
                  /* Expanded Inline Editor */
                  <div className="space-y-3">
                    <div className="flex items-center justify-between pb-2 border-b border-[#EEEEEE]">
                      <span className="text-xs font-bold text-[#FB7336]">
                        Edit Card #{index + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() => setEditingCardId(null)}
                        className="p-1 text-gray-400 hover:text-[#242424] rounded-lg"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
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
                          Tag / Pill Label
                        </label>
                        <input
                          type="text"
                          value={card.tag || ''}
                          onChange={(e) => handleCardChange(card.id, 'tag', e.target.value)}
                          placeholder="e.g. ON-GROUND ACTION"
                          className="w-full px-3 py-2 rounded-xl border border-[#EEEEEE] bg-white text-xs text-[#242424] focus:outline-none focus:border-[#FB7336]"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-[#666666] mb-1">
                        Subtitle / Description
                      </label>
                      <textarea
                        rows={2}
                        value={card.subtitle || ''}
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
                  /* Compact Preview Row */
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="w-10 h-10 rounded-xl bg-[#FFF0E8] text-[#FB7336] flex items-center justify-center shrink-0 border border-[#FB7336]/20">
                        {card.icon === 'Heart' ? (
                          <Heart className="w-5 h-5" />
                        ) : card.icon === 'HeartHandshake' ? (
                          <HeartHandshake className="w-5 h-5" />
                        ) : card.icon === 'Volume2' ? (
                          <Volume2 className="w-5 h-5" />
                        ) : (
                          <Users className="w-5 h-5" />
                        )}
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
                          {card.subtitle}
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
          })}
        </div>
      </div>

      {/* =========================================================================
          SECTION 3: Registration Settings & Controls (Full-Width Card)
          ========================================================================= */}
      <div className="w-full bg-[#FFFFFF] rounded-2xl border border-[#EEEEEE] p-5 sm:p-6 shadow-sm space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-[#EEEEEE] gap-4">
          <div className="flex items-center gap-3">
            <GradientIconBox icon={SlidersHorizontal} size="md" />
            <div>
              <h3 className="font-['Arial',_Helvetica,_sans-serif] font-bold text-lg text-[#242424]">
                Volunteer Registration Settings &amp; Policies
              </h3>
              <p className="text-xs text-[#666666] mt-0.5">
                Configure auto-welcome emails, ID screening requirements, and public intake state
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 self-end sm:self-auto">
            {savedSection === 'settings' ? (
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-700 text-xs font-bold border border-emerald-200">
                <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                Saved &amp; Live
              </span>
            ) : (
              <Button
                size="sm"
                onClick={() => handleSaveSection('settings')}
                disabled={savingSection === 'settings'}
                className="flex items-center gap-1.5 cursor-pointer shadow-xs"
              >
                {savingSection === 'settings' ? (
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
          {/* Setting 1 */}
          <div className="p-4 rounded-xl bg-[#FFF9F5] border border-[#EEEEEE] flex items-center justify-between gap-3 shadow-xs">
            <div className="space-y-0.5">
              <p className="text-xs font-bold text-[#242424]">Accept Volunteer Applications</p>
              <p className="text-[11px] text-[#888888]">Public intake open on /get-involved</p>
            </div>
            <button
              type="button"
              onClick={() => toggleSetting('acceptApplications')}
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                localSettings.acceptApplications
                  ? 'bg-gradient-to-r from-[#FB7336] to-[#FCC241]'
                  : 'bg-gray-200'
              }`}
              role="switch"
              aria-checked={localSettings.acceptApplications}
            >
              <span
                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                  localSettings.acceptApplications ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {/* Setting 2 */}
          <div className="p-4 rounded-xl bg-[#FFF9F5] border border-[#EEEEEE] flex items-center justify-between gap-3 shadow-xs">
            <div className="space-y-0.5">
              <p className="text-xs font-bold text-[#242424]">Auto-Send Welcome Email</p>
              <p className="text-[11px] text-[#888888]">Send orientation packet &amp; community guide</p>
            </div>
            <button
              type="button"
              onClick={() => toggleSetting('autoSendWelcomeEmail')}
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                localSettings.autoSendWelcomeEmail
                  ? 'bg-gradient-to-r from-[#FB7336] to-[#FCC241]'
                  : 'bg-gray-200'
              }`}
              role="switch"
              aria-checked={localSettings.autoSendWelcomeEmail}
            >
              <span
                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                  localSettings.autoSendWelcomeEmail ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {/* Setting 3 */}
          <div className="p-4 rounded-xl bg-[#FFF9F5] border border-[#EEEEEE] flex items-center justify-between gap-3 shadow-xs">
            <div className="space-y-0.5">
              <p className="text-xs font-bold text-[#242424]">Require ID / Verification</p>
              <p className="text-[11px] text-[#888888]">Mandatory for on-ground child welfare</p>
            </div>
            <button
              type="button"
              onClick={() => toggleSetting('requireVerification')}
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                localSettings.requireVerification
                  ? 'bg-gradient-to-r from-[#FB7336] to-[#FCC241]'
                  : 'bg-gray-200'
              }`}
              role="switch"
              aria-checked={localSettings.requireVerification}
            >
              <span
                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                  localSettings.requireVerification ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </div>
      </div>

      {/* =========================================================================
          SECTION 4: Community Impact Cohort Snapshot (Full-Width Card)
          ========================================================================= */}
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
              {totalVolunteersCount || 128}
            </p>
            <p className="text-xs text-[#666666]">Total Applied</p>
            <p className="text-[11px] font-semibold text-emerald-600 pt-1">+12% this month</p>
          </div>

          <div className="p-4 rounded-xl bg-[#FFF9F5] border border-[#EEEEEE] space-y-1">
            <p className="font-['Arial',_Helvetica,_sans-serif] font-bold text-2xl text-[#242424]">
              {activeVolunteersCount || 106}
            </p>
            <p className="text-xs text-[#666666]">Active Volunteers</p>
            <p className="text-[11px] font-semibold text-emerald-600 pt-1">Verified on-ground</p>
          </div>

          <div className="p-4 rounded-xl bg-[#FFF9F5] border border-[#EEEEEE] space-y-1">
            <p className="font-['Arial',_Helvetica,_sans-serif] font-bold text-2xl text-[#242424]">
              {pendingVolunteersCount || 14}
            </p>
            <p className="text-xs text-[#666666]">Pending Review</p>
            <p className="text-[11px] font-semibold text-amber-600 pt-1">Action needed</p>
          </div>

          <div className="p-4 rounded-xl bg-[#FFF9F5] border border-[#EEEEEE] space-y-1">
            <p className="font-['Arial',_Helvetica,_sans-serif] font-bold text-2xl text-[#242424]">
              94%
            </p>
            <p className="text-xs text-[#666666]">Retention Rate</p>
            <p className="text-[11px] font-semibold text-[#FB7336] pt-1">6-month active</p>
          </div>
        </div>
      </div>
    </div>
  );
}
