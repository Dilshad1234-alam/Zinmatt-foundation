import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import api from '../../lib/api';
import {
  ChevronRight,
  TrendingUp,
  GraduationCap,
  BookOpen,
  Heart,
  Sparkles,
  Plus,
  Trash2,
  Check,
  RefreshCw,
  CheckCircle2,
  Quote,
  SlidersHorizontal,
  Image as ImageIcon,
  X,
  Edit3,
} from 'lucide-react';
import GradientIconBox from '../../components/ui/GradientIconBox';
import { useDeleteConfirm } from '../../components/ui/DeleteConfirmModal';

export default function AdminImpactTab({
  setImpactDisplayMode,
  impactDisplayMode = 'numbers',
  impactMetrics = [],
  setImpactMetrics,
  toggleMetricEnabled,
  handleMetricChange,
  impactQuotes = [],
  setImpactQuotes,
  setIsAddQuoteModalOpen,
  setEditingQuote,
  handleDeleteQuote,
  impactReportingControls = {
    countUpAnimation: true,
    showCommitments: false,
    showCommunityVoices: true,
  },
  toggleReportingControl,
  showToast,
}) {
  const { confirmDelete } = useDeleteConfirm();
  const safeMetrics = Array.isArray(impactMetrics) ? impactMetrics : [];
  const safeQuotes = Array.isArray(impactQuotes) ? impactQuotes : [];
  const safeControls = impactReportingControls || {
    countUpAnimation: true,
    showCommitments: false,
    showCommunityVoices: true,
  };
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

  // Lock body scroll and listen for Escape key when modal is open
  useEffect(() => {
    if (isAddCounterModalOpen) {
      const prevOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';

      const handleKeyDown = (e) => {
        if (e.key === 'Escape') {
          setIsAddCounterModalOpen(false);
        }
      };
      window.addEventListener('keydown', handleKeyDown);

      return () => {
        document.body.style.overflow = prevOverflow;
        window.removeEventListener('keydown', handleKeyDown);
      };
    }
  }, [isAddCounterModalOpen]);

  const getMetricIcon = (iconName) => {
    switch (iconName) {
      case 'GraduationCap':
        return GraduationCap;
      case 'BookOpen':
        return BookOpen;
      case 'Heart':
        return Heart;
      case 'Sparkles':
        return Sparkles;
      default:
        return TrendingUp;
    }
  };

  // Dedicated Save Section
  const handleSaveSection = async (secKey, secLabel) => {
    try {
      setSavingSection(secKey);
      const payload = {
        displayMode: impactDisplayMode,
        counters: safeMetrics,
        quotes: safeQuotes,
        reportingControls: safeControls,
      };

      try {
        localStorage.setItem('zinmatt_impact_metrics', JSON.stringify(safeMetrics));
        localStorage.setItem('zinmatt_impact_quotes', JSON.stringify(safeQuotes));
        localStorage.setItem('zinmatt_impact_reporting', JSON.stringify(safeControls));
        localStorage.setItem('zinmatt_impact_mode', impactDisplayMode);
      } catch {}

      await api.put('/api/admin/impact-config', payload);

      setSavedSection(secKey);
      setTimeout(() => {
        setSavedSection((prev) => (prev === secKey ? null : prev));
      }, 3500);

      if (showToast) {
        showToast(`${secLabel} saved & live on public website!`);
      }
    } catch (err) {
      console.warn('[Save impact warning]', err);
      setSavedSection(secKey);
      setTimeout(() => setSavedSection(null), 3000);
      if (showToast) {
        showToast(`${secLabel} saved locally. MongoDB status: ${err.message || 'offline'}`);
      }
    } finally {
      setSavingSection(null);
    }
  };

  // Reusable Save Button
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

  const handleAddCounter = (e) => {
    e.preventDefault();
    if (!newCounter.title.trim() || !newCounter.value.trim()) return;

    const item = {
      ...newCounter,
      id: `c-${Date.now()}`,
    };

    if (setImpactMetrics) {
      setImpactMetrics((prev) => [...prev, item]);
    }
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
    if (showToast) showToast('New Impact Counter added!');
  };

  const handleDeleteMetric = (id) => {
    const targetMetric = (impactMetrics || []).find((m) => m.id === id);
    const metricTitle = targetMetric?.title || 'this impact metric';
    confirmDelete({
      title: 'Delete Impact Counter',
      itemName: metricTitle,
      confirmText: 'Yes, Delete',
      cancelText: 'No, Cancel',
      onConfirm: () => {
        if (setImpactMetrics) {
          setImpactMetrics((prev) => prev.filter((m) => m.id !== id));
        }
        if (showToast) showToast('Impact counter removed');
      },
    });
  };

  return (
    <div className="space-y-6 animate-fade-in w-full">
      {/* Sub-bar: Breadcrumb & Mode Strip */}
      <div className="bg-white rounded-2xl border border-[#EEEEEE] p-4 sm:p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        {/* Breadcrumbs */}
        <div className="flex items-center gap-2 text-xs text-[#666666] flex-wrap font-medium">
          <span className="hover:text-[#242424] transition-colors cursor-pointer">
            Site Management
          </span>
          <ChevronRight className="w-3.5 h-3.5 text-[#888888] shrink-0" />
          <span className="hover:text-[#242424] transition-colors cursor-pointer">
            Our Impact
          </span>
          <ChevronRight className="w-3.5 h-3.5 text-[#888888] shrink-0" />
          <span className="font-bold text-[#FB7336]">Verified Metrics &amp; Voices</span>
        </div>

        {/* Right: Display Mode Selector & Status Pill */}
        <div className="flex items-center gap-3 self-end sm:self-auto flex-wrap">
          <div className="flex items-center gap-2 text-xs">
            <span className="font-semibold text-[#242424]">Display Mode:</span>
            <div className="inline-flex rounded-xl bg-[#FFF9F5] border border-[#EEEEEE] p-1 shadow-xs">
              <button
                type="button"
                onClick={() => setImpactDisplayMode('numbers')}
                className={`px-3 py-1 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                  impactDisplayMode === 'numbers'
                    ? 'bg-gradient-to-r from-[#FB7336] to-[#FCC241] text-[#242424] shadow-xs'
                    : 'text-[#666666] hover:text-[#242424]'
                }`}
              >
                Verified Numbers
              </button>
              <button
                type="button"
                onClick={() => setImpactDisplayMode('goals')}
                className={`px-3 py-1 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                  impactDisplayMode === 'goals'
                    ? 'bg-gradient-to-r from-[#FB7336] to-[#FCC241] text-[#242424] shadow-xs'
                    : 'text-[#666666] hover:text-[#242424]'
                }`}
              >
                Commitment Goals
              </button>
            </div>
          </div>

          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-semibold border border-emerald-200 shadow-xs">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span>100% Verified Only</span>
          </div>
        </div>
      </div>

      {/* Full-Width Workspace Cards */}
      <div className="space-y-6 w-full">
        {/* ===============================================================
            CARD 1: VERIFIED IMPACT COUNTERS
        =============================================================== */}
        <div className="bg-white rounded-2xl border border-[#EEEEEE] p-6 sm:p-7 shadow-sm space-y-5 w-full">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-[#EEEEEE] gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-gradient-to-r from-[#FB7336] to-[#FCC241] flex items-center justify-center text-[#242424] shadow-xs shrink-0">
                <TrendingUp className="w-5 h-5 stroke-[2.2]" />
              </div>
              <div>
                <h3 className="font-['Arial',_Helvetica,_sans-serif] font-bold text-lg text-[#242424]">
                  Verified Impact Counters ({impactMetrics.length})
                </h3>
                <p className="text-xs text-[#666666] mt-0.5">
                  Real-time indicators displayed across high-visibility public channels
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setIsAddCounterModalOpen(true)}
                className="px-3.5 py-2 rounded-xl bg-[#FFF0E8] text-[#FB7336] text-xs font-bold border border-[#FB7336]/20 hover:bg-[#FB7336] hover:text-white transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Counter Card</span>
              </button>
              {renderSaveButton('counters', 'Impact Counters')}
            </div>
          </div>

          {/* 2x2 Metric Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {safeMetrics.map((metric) => {
              const Icon = getMetricIcon(metric.icon);
              return (
                <div
                  key={metric.id}
                  className={`p-4 sm:p-5 rounded-2xl border transition-all ${
                    metric.enabled
                      ? 'bg-[#FFF9F5] border-[#EEEEEE] hover:border-[#FB7336]/40 shadow-xs'
                      : 'bg-[#FAFAFA] border-gray-200 opacity-60'
                  } space-y-3.5 relative group`}
                >
                  {/* Card Top: Icon + Title + Visibility Toggle + Delete */}
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-r from-[#FB7336] to-[#FCC241] flex items-center justify-center text-[#242424] shadow-xs shrink-0">
                        <Icon className="w-4 h-4 stroke-[2.2]" />
                      </div>
                      <h4 className="font-['Arial',_Helvetica,_sans-serif] font-bold text-sm text-[#242424] truncate">
                        {metric.title}
                      </h4>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => toggleMetricEnabled(metric.id)}
                        className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                          metric.enabled
                            ? 'bg-gradient-to-r from-[#FB7336] to-[#FCC241]'
                            : 'bg-gray-200'
                        }`}
                        role="switch"
                        aria-checked={metric.enabled}
                        title={metric.enabled ? 'Click to hide' : 'Click to show'}
                      >
                        <span
                          className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                            metric.enabled ? 'translate-x-5' : 'translate-x-0'
                          }`}
                        />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDeleteMetric(metric.id)}
                        className="p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-white transition-colors cursor-pointer"
                        title="Remove Counter"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Editable Value */}
                  <div className="space-y-1">
                    <label className="block text-[11px] font-semibold text-[#888888]">
                      Editable Value (Verified / Goal)
                    </label>
                    <input
                      type="text"
                      value={metric.value}
                      onChange={(e) => handleMetricChange(metric.id, 'value', e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#EEEEEE] bg-white font-['Arial',_Helvetica,_sans-serif] font-bold text-base text-[#242424] focus:outline-none focus:border-[#FB7336] shadow-xs transition-all"
                    />
                  </div>

                  {/* Short Subtitle */}
                  <div className="space-y-1">
                    <label className="block text-[11px] font-semibold text-[#888888]">
                      Short Subtitle
                    </label>
                    <input
                      type="text"
                      value={metric.subtitle}
                      onChange={(e) => handleMetricChange(metric.id, 'subtitle', e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl border border-[#EEEEEE] bg-white text-xs text-[#242424] focus:outline-none focus:border-[#FB7336] shadow-xs transition-all"
                    />
                  </div>

                  {/* Goal Progress Bar */}
                  <div className="pt-2 border-t border-[#EEEEEE]/80 space-y-1.5">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-medium text-[#666666]">Goal: {metric.goal}</span>
                      <span className="font-bold text-[#FB7336]">{metric.progress}% Reached</span>
                    </div>
                    <div className="w-full bg-[#EEEEEE] h-1.5 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#FB7336] to-[#FCC241] transition-all duration-300"
                        style={{ width: `${Math.min(metric.progress, 100)}%` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* ===============================================================
            CARD 2: VOICES OF HOPE (QUOTES)
        =============================================================== */}
        <div className="bg-white rounded-2xl border border-[#EEEEEE] p-6 sm:p-7 shadow-sm space-y-5 w-full">
          {/* Header */}
          <div className="flex items-center justify-between pb-3 border-b border-[#EEEEEE] flex-wrap gap-3">
            <div className="flex items-center gap-3">
              <GradientIconBox icon={Quote} size="sm" />
              <div>
                <h3 className="font-['Arial',_Helvetica,_sans-serif] font-bold text-lg text-[#242424]">
                  Voices of Hope ({impactQuotes.length} Quotes)
                </h3>
                <p className="text-xs text-[#666666] mt-0.5">
                  Curated beneficiary &amp; volunteer stories featured on public page
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setIsAddQuoteModalOpen && setIsAddQuoteModalOpen(true)}
                className="px-3.5 py-2 rounded-xl bg-[#FFF0E8] text-[#FB7336] text-xs font-bold border border-[#FB7336]/20 hover:bg-[#FB7336] hover:text-white transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Quote</span>
              </button>
              {renderSaveButton('quotes', 'Voices of Hope')}
            </div>
          </div>

          {/* Quotes Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {safeQuotes.map((q) => (
              <div
                key={q.id}
                className="p-4 rounded-xl border border-[#EEEEEE] bg-[#FFF9F5] space-y-3 relative group flex flex-col justify-between"
              >
                <p className="text-xs italic text-[#444444] leading-relaxed line-clamp-3">
                  "{q.quote}"
                </p>

                <div className="pt-2 border-t border-[#EEEEEE] flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <img
                      src={q.avatar || q.avatarUrl}
                      alt={q.name}
                      className="w-8 h-8 rounded-full object-cover border border-[#FB7336]/20 shrink-0"
                      onError={(e) => {
                        e.target.src =
                          'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=600&q=80';
                      }}
                    />
                    <div className="min-w-0">
                      <p className="font-bold text-xs text-[#242424] truncate">{q.name}</p>
                      <p className="text-[10px] text-[#888888] truncate">{q.role}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    {setEditingQuote && (
                      <button
                        type="button"
                        onClick={() => setEditingQuote({ ...q })}
                        className="p-1 text-gray-400 hover:text-[#FB7336]"
                        title="Edit Quote"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => handleDeleteQuote && handleDeleteQuote(q.id, q.name)}
                      className="p-1 text-gray-400 hover:text-red-500"
                      title="Delete Quote"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ===============================================================
            CARD 3: REPORTING CONTROLS & SETTINGS
        =============================================================== */}
        <div className="bg-white rounded-2xl border border-[#EEEEEE] p-6 sm:p-7 shadow-sm space-y-4 w-full">
          <div className="flex items-center justify-between pb-3 border-b border-[#EEEEEE] flex-wrap gap-2">
            <div className="flex items-center gap-3">
              <GradientIconBox icon={SlidersHorizontal} size="sm" />
              <div>
                <h3 className="font-['Arial',_Helvetica,_sans-serif] font-bold text-lg text-[#242424]">
                  Reporting Controls &amp; Settings
                </h3>
                <p className="text-xs text-[#666666]">
                  Configure presentation and display preferences on public /impact
                </p>
              </div>
            </div>
            {renderSaveButton('reporting', 'Reporting Controls')}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-4 rounded-xl bg-[#FFF9F5] border border-[#EEEEEE] flex items-center justify-between gap-3">
              <div>
                <p className="font-bold text-xs text-[#242424]">Count-Up Animation</p>
                <p className="text-[11px] text-[#888888]">Smooth numeric odometer on load</p>
              </div>
              <button
                type="button"
                onClick={() => toggleReportingControl('countUpAnimation')}
                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out ${
                  safeControls.countUpAnimation
                    ? 'bg-gradient-to-r from-[#FB7336] to-[#FCC241]'
                    : 'bg-gray-200'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                    safeControls.countUpAnimation ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            <div className="p-4 rounded-xl bg-[#FFF9F5] border border-[#EEEEEE] flex items-center justify-between gap-3">
              <div>
                <p className="font-bold text-xs text-[#242424]">Show Commitments Instead</p>
                <p className="text-[11px] text-[#888888]">Display qualitative goals by default</p>
              </div>
              <button
                type="button"
                onClick={() => toggleReportingControl('showCommitments')}
                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out ${
                  safeControls.showCommitments
                    ? 'bg-gradient-to-r from-[#FB7336] to-[#FCC241]'
                    : 'bg-gray-200'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                    safeControls.showCommitments ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            <div className="p-4 rounded-xl bg-[#FFF9F5] border border-[#EEEEEE] flex items-center justify-between gap-3">
              <div>
                <p className="font-bold text-xs text-[#242424]">Show Community Voices</p>
                <p className="text-[11px] text-[#888888]">Display quote carousel on public page</p>
              </div>
              <button
                type="button"
                onClick={() => toggleReportingControl('showCommunityVoices')}
                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out ${
                  safeControls.showCommunityVoices
                    ? 'bg-gradient-to-r from-[#FB7336] to-[#FCC241]'
                    : 'bg-gray-200'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                    safeControls.showCommunityVoices ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Add Counter Modal */}
      {isAddCounterModalOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 sm:p-6 overflow-hidden">
            {/* Full-screen backdrop overlay */}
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

                <div className="grid grid-cols-2 gap-3">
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
