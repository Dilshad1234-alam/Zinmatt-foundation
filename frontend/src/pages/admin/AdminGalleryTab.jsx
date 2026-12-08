import React, { useState, useEffect } from 'react';
import {
  Search,
  LayoutGrid,
  List,
  UploadCloud,
  Star,
  Edit3,
  Trash2,
  Eye,
  Plus,
  CheckCircle2,
  RotateCcw,
  Image as ImageIcon,
  Check,
  ChevronRight,
  Layout,
  Sparkles,
  Megaphone,
  Tag,
  RefreshCw,
} from 'lucide-react';
import GradientIconBox from '../../components/ui/GradientIconBox';
import Button from '../../components/ui/Button';
import api from '../../lib/api';
import { useDeleteConfirm } from '../../components/ui/DeleteConfirmModal';

const DEFAULT_GALLERY_BANNER =
  'https://ik.imagekit.io/Dilshad/Zinmatt-Foundation/banner3.png';

export default function AdminGalleryTab({
  setActiveNav,
  galleryConfig: externalGalleryConfig,
  setGalleryConfig: externalSetGalleryConfig,
  galleryPhotos = [],
  galleryCategoryFilter = 'all',
  setGalleryCategoryFilter,
  gallerySearchQuery = '',
  setGallerySearchQuery,
  galleryView = 'grid',
  setGalleryView,
  gallerySortBy = 'newest',
  setGallerySortBy,
  filteredGalleryPhotos = [],
  setIsUploadModalOpen,
  setEditingGalleryPhoto,
  togglePinPhoto,
  handleDeletePhoto,
  handleDropFile,
  showToast,
}) {
  const { confirmDelete } = useDeleteConfirm();
  const [activeSectionFilter, setActiveSectionFilter] = useState('hero');
  const [internalGalleryConfig, setInternalGalleryConfig] = useState({});
  const [syncStatus, setSyncStatus] = useState('Synced with MongoDB');
  const [savingSection, setSavingSection] = useState(null);
  const [savedSection, setSavedSection] = useState(null);

  const galleryConfig = externalGalleryConfig || internalGalleryConfig;
  const setGalleryConfig = externalSetGalleryConfig || setInternalGalleryConfig;

  const hero = galleryConfig.hero || {};
  const categories = Array.isArray(galleryConfig.categories)
    ? galleryConfig.categories
    : [];
  const snapshotsSection = galleryConfig.snapshotsSection || {};
  const snapshotCards = Array.isArray(snapshotsSection.cards)
    ? snapshotsSection.cards
    : [];
  const bottomCta = galleryConfig.bottomCta || {};

  // Hydrate latest gallery-config from MongoDB
  useEffect(() => {
    let isMounted = true;
    const loadConfig = async () => {
      try {
        const res = await api
          .get('/api/admin/gallery-config')
          .catch(() => api.get('/api/gallery-config'));
        if (isMounted && res?.config) {
          setGalleryConfig(res.config);
          setSyncStatus('Synced with MongoDB');
        }
      } catch {
        // Silent fallback
      }
    };
    loadConfig();
    return () => {
      isMounted = false;
    };
  }, [setGalleryConfig]);

  const filterTabs = [
    { id: 'hero', label: '1. Hero & Categories' },
    { id: 'library', label: '2. Media Library (Photos)' },
    { id: 'snapshots', label: '3. Field Snapshots' },
    { id: 'cta', label: '4. Bottom CTA' },
  ];

  // State Updaters
  const updateHero = (field, val) => {
    setSyncStatus('Unsaved changes');
    setGalleryConfig((prev) => ({
      ...prev,
      hero: { ...(prev.hero || {}), [field]: val },
    }));
  };

  const addCategory = () => {
    setSyncStatus('Unsaved changes');
    setGalleryConfig((prev) => ({
      ...prev,
      categories: [...(Array.isArray(prev.categories) ? prev.categories : []), ''],
    }));
  };

  const updateCategory = (index, val) => {
    setSyncStatus('Unsaved changes');
    setGalleryConfig((prev) => {
      const next = [...(Array.isArray(prev.categories) ? prev.categories : [])];
      next[index] = val;
      return { ...prev, categories: next };
    });
  };

  const removeCategory = (index) => {
    setSyncStatus('Unsaved changes');
    setGalleryConfig((prev) => {
      const next = [...(Array.isArray(prev.categories) ? prev.categories : [])];
      next.splice(index, 1);
      return { ...prev, categories: next };
    });
    if (showToast) showToast('Category filter removed (Save to persist)');
  };

  const updateSnapshotsHeader = (field, val) => {
    setSyncStatus('Unsaved changes');
    setGalleryConfig((prev) => ({
      ...prev,
      snapshotsSection: {
        ...(prev.snapshotsSection || {}),
        cards: snapshotCards,
        [field]: val,
      },
    }));
  };

  const addSnapshotCard = () => {
    setSyncStatus('Unsaved changes');
    const newCard = {
      id: `snap-${Date.now()}`,
      badge: 'FIELD OUTREACH',
      category: categories[0] || 'Education',
      title: 'New Field Snapshot',
      description: '',
      location: 'Verified Activity Outpost',
      image: '',
      imageUrl: '',
    };
    setGalleryConfig((prev) => ({
      ...prev,
      snapshotsSection: {
        ...(prev.snapshotsSection || {}),
        cards: [...snapshotCards, newCard],
      },
    }));
    if (showToast) showToast('New Snapshot card added (Save to persist)');
  };

  const updateSnapshotCard = (index, field, val) => {
    setSyncStatus('Unsaved changes');
    const nextCards = snapshotCards.map((c, i) => {
      if (i !== index) return c;
      if (field === 'image' || field === 'imageUrl') {
        return { ...c, image: val, imageUrl: val };
      }
      return { ...c, [field]: val };
    });
    setGalleryConfig((prev) => ({
      ...prev,
      snapshotsSection: {
        ...(prev.snapshotsSection || {}),
        cards: nextCards,
      },
    }));
  };

  const handleSnapshotFileUpload = (index, file) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        updateSnapshotCard(index, 'image', reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const removeSnapshotCard = (index) => {
    const title = snapshotCards[index]?.title || `Snapshot ${index + 1}`;
    confirmDelete({
      title: 'Delete Snapshot Card',
      itemName: title,
      confirmText: 'Yes, Delete',
      cancelText: 'No, Cancel',
      onConfirm: () => {
        setSyncStatus('Unsaved changes');
        const nextCards = snapshotCards.filter((_, i) => i !== index);
        setGalleryConfig((prev) => ({
          ...prev,
          snapshotsSection: {
            ...(prev.snapshotsSection || {}),
            cards: nextCards,
          },
        }));
        if (showToast) showToast('Snapshot card removed (Save to persist)');
      },
    });
  };

  const updateBottomCta = (field, val) => {
    setSyncStatus('Unsaved changes');
    setGalleryConfig((prev) => ({
      ...prev,
      bottomCta: { ...(prev.bottomCta || {}), [field]: val },
    }));
  };

  const handleSaveSection = async (secKey, secLabel) => {
    setSavingSection(secKey);
    try {
      const cleanCategories = categories.map((c) => String(c || '').trim()).filter(Boolean);
      const normalizedSnapshots = snapshotCards.map((card, idx) => {
        const resolvedImg = String(card?.image || card?.imageUrl || '').trim();
        return {
          id: card?.id || `snap-${Date.now()}-${idx}`,
          category: card?.category || 'Education',
          badge: card?.badge || 'FIELD OUTREACH',
          title: card?.title || '',
          description: card?.description || '',
          location: card?.location || 'Verified Activity Outpost',
          image: resolvedImg,
          imageUrl: resolvedImg,
        };
      });
      const payload = {
        hero,
        categories: cleanCategories,
        snapshotsSection: {
          ...snapshotsSection,
          cards: normalizedSnapshots,
        },
        bottomCta,
      };

      const res = await api.put('/api/admin/gallery-config', payload);
      if (res?.config) {
        setGalleryConfig(res.config);
      }

      setSyncStatus('Saved to MongoDB');
      setSavedSection(secKey);
      setTimeout(() => {
        setSavedSection((prev) => (prev === secKey ? null : prev));
      }, 3500);

      if (showToast) {
        showToast(`${secLabel} saved to MongoDB & live on /gallery!`);
      }
    } catch (error) {
      console.error('Error saving gallery section:', error);
      if (showToast) {
        showToast(
          `Failed to save ${secLabel} to MongoDB: ${error.data?.message || error.message}`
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

  // Combine configured categories + any extra category present on uploaded photos
  const allLibraryCategories = Array.from(
    new Set([
      ...categories.filter(Boolean),
      ...galleryPhotos.map((p) => p.category).filter(Boolean),
    ])
  );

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
          <span className="text-[#242424]">Gallery &amp; Stories</span>
          <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
          <span className="font-semibold text-[#FB7336]">All 4 Gallery Sections CMS &amp; Builder</span>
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
          TAB 1: 1. HERO & CATEGORIES (gallerypageconfigs)
      =================================================================== */}
      {activeSectionFilter === 'hero' && (
        <div className="bg-white rounded-2xl border border-[#EEEEEE] p-6 sm:p-7 shadow-sm space-y-6">
          <div className="flex items-center justify-between flex-wrap gap-3 pb-3 border-b border-[#EEEEEE]">
            <div className="flex items-center gap-3">
              <GradientIconBox icon={Layout} size="sm" />
              <div>
                <h2 className="font-['Arial',_Helvetica,_sans-serif] font-bold text-lg text-[#242424]">
                  Section 1: Hero Banner &amp; Filter Categories
                </h2>
                <p className="text-xs text-[#666666]">
                  Top banner headline, photo, and filter categories synced with public /gallery
                </p>
              </div>
            </div>
            {renderSaveButton('hero', 'Section 1: Hero & Categories')}
          </div>

          <div className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#666666]">Main Headline</label>
              <input
                type="text"
                value={hero.headline || ''}
                onChange={(e) => updateHero('headline', e.target.value)}
                placeholder="Stories & Moments of Change."
                className="w-full px-4 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs font-bold text-[#242424] focus:outline-none focus:border-[#FB7336]"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#666666]">Subheadline / Description</label>
              <textarea
                rows={3}
                value={hero.subheadline || ''}
                onChange={(e) => updateHero('subheadline', e.target.value)}
                placeholder="Glimpses of our community engagement across free education, inclusive learning..."
                className="w-full px-4 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs leading-relaxed text-[#444444] focus:outline-none focus:border-[#FB7336] resize-none"
              />
            </div>

            <div className="space-y-2 pt-2 border-t border-[#EEEEEE]">
              <div className="flex items-center justify-between gap-2">
                <label className="text-xs font-semibold text-[#666666]">Hero Banner Image URL</label>
                <button
                  type="button"
                  onClick={() => updateHero('bannerImageUrl', DEFAULT_GALLERY_BANNER)}
                  className="text-xs font-semibold text-[#FB7336] hover:underline inline-flex items-center gap-1 cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Reset to Default Banner</span>
                </button>
              </div>

              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                <div className="w-32 h-20 rounded-xl border border-[#EEEEEE] bg-[#FFF9F5] overflow-hidden shrink-0 flex items-center justify-center">
                  {hero.bannerImageUrl ? (
                    <img
                      src={hero.bannerImageUrl}
                      alt="Gallery hero preview"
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
                  value={hero.bannerImageUrl || ''}
                  onChange={(e) => updateHero('bannerImageUrl', e.target.value)}
                  placeholder="https://ik.imagekit.io/..."
                  className="w-full px-4 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs font-mono text-[#242424] focus:outline-none focus:border-[#FB7336]"
                />
              </div>
            </div>
          </div>

          {/* Filter Categories Manager */}
          <div className="space-y-3 pt-4 border-t border-[#EEEEEE]">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Tag className="w-4 h-4 text-[#FB7336]" />
                <h3 className="text-xs font-bold text-[#242424] uppercase tracking-wider">
                  Filter Categories ({categories.length})
                </h3>
              </div>
              <button
                type="button"
                onClick={addCategory}
                className="text-xs font-semibold text-[#FB7336] hover:underline flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>+ Add Category</span>
              </button>
            </div>

            {categories.length === 0 ? (
              <div className="p-4 rounded-xl border border-dashed border-[#EEEEEE] bg-[#FFFDFB] text-center text-xs text-[#666666]">
                No custom filter categories yet. Click &ldquo;+ Add Category&rdquo; to add filter pills.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {categories.map((cat, idx) => (
                  <div
                    key={`cat-${idx}`}
                    className="flex items-center gap-2 p-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB]"
                  >
                    <input
                      type="text"
                      value={cat || ''}
                      onChange={(e) => updateCategory(idx, e.target.value)}
                      placeholder="e.g. Education"
                      className="flex-1 min-w-0 px-3 py-1.5 rounded-lg border border-[#EEEEEE] bg-white text-xs font-semibold text-[#242424] focus:outline-none focus:border-[#FB7336]"
                    />
                    <button
                      type="button"
                      onClick={() => removeCategory(idx)}
                      className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors cursor-pointer shrink-0"
                      title="Delete Category"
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
          TAB 2: 2. MEDIA LIBRARY (PHOTOS) (galleryitems collection CRUD)
      =================================================================== */}
      {activeSectionFilter === 'library' && (
        <div className="space-y-5">
          {/* Category Pills & Top Search Bar */}
          <div className="bg-[#FFFFFF] p-4 rounded-2xl border border-[#EEEEEE] shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-2 overflow-x-auto pb-1 max-w-full no-scrollbar">
              {[
                { id: 'all', label: `All Photos (${galleryPhotos.length})` },
                ...allLibraryCategories.map((c) => ({ id: c, label: c })),
              ].map((tab) => {
                const isActive = galleryCategoryFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setGalleryCategoryFilter(tab.id)}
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

            <div className="flex items-center gap-2.5 self-end md:self-auto shrink-0 flex-wrap">
              <div className="relative w-44 sm:w-56">
                <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#888888]" />
                <input
                  type="text"
                  placeholder="Search by title..."
                  value={gallerySearchQuery}
                  onChange={(e) => setGallerySearchQuery(e.target.value)}
                  className="w-full pl-8 pr-3 py-1.5 rounded-full border border-[#EEEEEE] bg-white text-xs text-[#242424] placeholder-gray-400 focus:outline-none focus:border-[#FB7336] shadow-xs"
                />
              </div>

              <div className="inline-flex rounded-xl bg-white border border-[#EEEEEE] p-0.5 shadow-xs">
                <button
                  type="button"
                  onClick={() => setGalleryView('grid')}
                  className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                    galleryView === 'grid'
                      ? 'bg-[#FFF0E8] text-[#FB7336]'
                      : 'text-[#888888] hover:text-[#242424]'
                  }`}
                  title="Grid View"
                >
                  <LayoutGrid className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setGalleryView('list')}
                  className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                    galleryView === 'list'
                      ? 'bg-[#FFF0E8] text-[#FB7336]'
                      : 'text-[#888888] hover:text-[#242424]'
                  }`}
                  title="List View"
                >
                  <List className="w-4 h-4" />
                </button>
              </div>

              <Button
                size="sm"
                onClick={() => setIsUploadModalOpen(true)}
                className="flex items-center gap-1.5 shadow-xs cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>+ Add Photo</span>
              </Button>
            </div>
          </div>

          {/* Community Media Library Card */}
          <div className="w-full bg-[#FFFFFF] rounded-2xl border border-[#EEEEEE] p-5 sm:p-6 shadow-sm space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-[#EEEEEE] gap-4">
              <div className="flex items-center gap-3">
                <GradientIconBox icon={ImageIcon} size="md" />
                <div>
                  <div className="flex items-center gap-2.5">
                    <h3 className="font-['Arial',_Helvetica,_sans-serif] font-bold text-lg text-[#242424]">
                      Community Media Library
                    </h3>
                    <span className="px-2.5 py-0.5 rounded-full bg-[#FFF0E8] text-[#FB7336] text-xs font-semibold border border-[#FB7336]/20">
                      {filteredGalleryPhotos.length} Photos
                    </span>
                  </div>
                  <p className="text-xs text-[#666666] mt-0.5">
                    Direct MongoDB CRUD for public gallery photographs (galleryitems collection)
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 self-end sm:self-auto">
                <div className="flex items-center gap-2 text-xs">
                  <span className="text-[#888888]">Sort by:</span>
                  <select
                    value={gallerySortBy}
                    onChange={(e) => setGallerySortBy(e.target.value)}
                    className="px-2.5 py-1.5 rounded-xl border border-[#EEEEEE] bg-white text-xs font-medium text-[#242424] focus:outline-none focus:border-[#FB7336] shadow-xs cursor-pointer"
                  >
                    <option value="newest">Newest Uploads</option>
                    <option value="oldest">Oldest Uploads</option>
                    <option value="alpha">Title A-Z</option>
                  </select>
                </div>
              </div>
            </div>

            {galleryView === 'grid' ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {/* Upload Dropzone */}
                <div
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={handleDropFile}
                  className="border-2 border-dashed border-[#FB7336]/40 hover:border-[#FB7336] rounded-2xl p-5 flex flex-col items-center justify-center text-center bg-[#FFFDFB] hover:bg-[#FFF9F5] transition-all min-h-[260px] group cursor-pointer relative"
                  onClick={() => setIsUploadModalOpen(true)}
                >
                  <div className="w-12 h-12 rounded-full bg-[#FFF0E8] text-[#FB7336] flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                    <UploadCloud className="w-6 h-6 stroke-[2.2]" />
                  </div>
                  <p className="font-bold text-xs text-[#242424]">Drop photo or Paste URL</p>
                  <p className="text-[10px] text-[#888888] mt-1 mb-4">ImageKit URL, JPG, PNG, WebP</p>
                  <button
                    type="button"
                    className="px-3.5 py-1.5 rounded-xl border border-[#EEEEEE] bg-white text-xs font-semibold text-[#242424] shadow-xs group-hover:border-[#FB7336] transition-colors"
                  >
                    + Upload Photos
                  </button>
                </div>

                {filteredGalleryPhotos.map((photo) => (
                  <div
                    key={photo.id}
                    className="rounded-2xl border border-[#EEEEEE] overflow-hidden bg-white shadow-xs hover:shadow-md hover:border-[#FB7336]/40 transition-all flex flex-col justify-between group"
                  >
                    <div className="relative h-40 w-full overflow-hidden bg-gray-100">
                      <img
                        src={photo.url}
                        alt={photo.caption || photo.title}
                        loading="lazy"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-md bg-black/60 text-white text-[10px] font-semibold backdrop-blur-xs">
                        {photo.category}
                      </span>

                      <div className="absolute top-2.5 right-2.5 bg-white/90 backdrop-blur-xs rounded-full px-1.5 py-1 flex items-center gap-1 shadow-sm opacity-90 group-hover:opacity-100 transition-opacity">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            togglePinPhoto(photo.id);
                          }}
                          className={`p-1 rounded-full transition-colors cursor-pointer ${
                            photo.isPinned
                              ? 'text-amber-500 fill-amber-400'
                              : 'text-gray-400 hover:text-amber-500'
                          }`}
                          title={photo.isPinned ? 'Featured' : 'Mark as Featured'}
                        >
                          <Star className={`w-3.5 h-3.5 ${photo.isPinned ? 'fill-amber-400' : ''}`} />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setEditingGalleryPhoto({ ...photo });
                          }}
                          className="p-1 text-gray-500 hover:text-[#FB7336] transition-colors cursor-pointer"
                          title="Edit Photo"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeletePhoto(photo);
                          }}
                          className="p-1 text-gray-500 hover:text-red-500 transition-colors cursor-pointer"
                          title="Delete Photo"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="p-3.5 space-y-2 flex-1 flex flex-col justify-between">
                      <div>
                        <h4
                          className="font-bold text-xs text-[#242424] truncate"
                          title={photo.caption || photo.title}
                        >
                          {photo.caption || photo.title}
                        </h4>
                        <p className="text-[10px] text-[#666666] mt-0.5 line-clamp-2">
                          {photo.description || 'Verified grassroots moment'}
                        </p>
                      </div>

                      <div className="pt-2 border-t border-[#EEEEEE]/80 flex items-center justify-between text-[10px]">
                        <span className="text-[#888888] flex items-center gap-1">
                          <Eye className="w-3 h-3 text-[#888888]" />
                          <span>{photo.views ?? 0} views</span>
                        </span>
                        <span
                          className={`font-semibold ${
                            photo.isPinned ? 'text-[#FB7336]' : 'text-[#888888]'
                          }`}
                        >
                          {photo.isPinned ? 'Featured' : 'Standard'}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="space-y-2.5">
                {filteredGalleryPhotos.map((photo) => (
                  <div
                    key={photo.id}
                    className="p-3 rounded-xl border border-[#EEEEEE] bg-white hover:border-[#FB7336]/40 shadow-xs flex items-center justify-between gap-4 transition-all"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={photo.url}
                        alt={photo.caption || photo.title}
                        className="w-12 h-12 rounded-lg object-cover shrink-0"
                      />
                      <div className="min-w-0">
                        <h4 className="font-bold text-xs text-[#242424] truncate">
                          {photo.caption || photo.title}
                        </h4>
                        <p className="text-[10px] text-[#888888] truncate">
                          {photo.category} • {photo.description || 'No description'}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span
                        className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                          photo.isPinned ? 'bg-[#FFF0E8] text-[#FB7336]' : 'bg-gray-100 text-gray-500'
                        }`}
                      >
                        {photo.isPinned ? 'Featured' : 'Standard'}
                      </span>
                      <button
                        type="button"
                        onClick={() => togglePinPhoto(photo.id)}
                        className={`p-1.5 rounded-lg border border-[#EEEEEE] cursor-pointer ${
                          photo.isPinned ? 'text-amber-500' : 'text-gray-400'
                        }`}
                      >
                        <Star className={`w-3.5 h-3.5 ${photo.isPinned ? 'fill-amber-400' : ''}`} />
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingGalleryPhoto({ ...photo })}
                        className="p-1.5 rounded-lg border border-[#EEEEEE] text-gray-600 hover:text-[#FB7336] cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeletePhoto(photo)}
                        className="p-1.5 rounded-lg border border-[#EEEEEE] text-gray-400 hover:text-red-500 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ===================================================================
          TAB 3: 3. FIELD SNAPSHOTS (gallerypageconfigs)
      =================================================================== */}
      {activeSectionFilter === 'snapshots' && (
        <div className="bg-white rounded-2xl border border-[#EEEEEE] p-6 sm:p-7 shadow-sm space-y-5">
          <div className="flex items-center justify-between flex-wrap gap-3 pb-3 border-b border-[#EEEEEE]">
            <div className="flex items-center gap-3">
              <GradientIconBox icon={Sparkles} size="sm" />
              <div>
                <h2 className="font-['Arial',_Helvetica,_sans-serif] font-bold text-lg text-[#242424]">
                  Section 3: Snapshots From the Field
                </h2>
                <p className="text-xs text-[#666666]">
                  Section header copy and vertical highlight snapshot cards ({snapshotCards.length})
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={addSnapshotCard}
                className="px-3.5 py-2 rounded-xl bg-[#FFF0E8] text-[#FB7336] hover:bg-[#FB7336] hover:text-white text-xs font-bold border border-[#FB7336]/20 inline-flex items-center gap-1.5 transition-all cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>+ Add Snapshot Card</span>
              </button>
              {renderSaveButton('snapshots', 'Section 3: Field Snapshots')}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#666666]">Pill Tag</label>
              <input
                type="text"
                value={snapshotsSection.pillTag || ''}
                onChange={(e) => updateSnapshotsHeader('pillTag', e.target.value)}
                placeholder="COMMUNITY HIGHLIGHTS"
                className="w-full px-4 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs font-semibold uppercase text-[#FB7336] focus:outline-none focus:border-[#FB7336]"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#666666]">Section Heading</label>
              <input
                type="text"
                value={snapshotsSection.heading || ''}
                onChange={(e) => updateSnapshotsHeader('heading', e.target.value)}
                placeholder="Snapshots From the Field"
                className="w-full px-4 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs font-bold text-[#242424] focus:outline-none focus:border-[#FB7336]"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#666666]">Subheading</label>
            <input
              type="text"
              value={snapshotsSection.subheading || ''}
              onChange={(e) => updateSnapshotsHeader('subheading', e.target.value)}
              placeholder="Key ground-level milestones and heartfelt engagements captured across our active hubs."
              className="w-full px-4 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs text-[#444444] focus:outline-none focus:border-[#FB7336]"
            />
          </div>

          <div className="space-y-4 pt-3 border-t border-[#EEEEEE]">
            <h3 className="text-xs font-bold text-[#242424] uppercase tracking-wider">
              Snapshot Highlight Cards ({snapshotCards.length})
            </h3>

            {snapshotCards.length === 0 ? (
              <div className="p-8 rounded-xl border border-dashed border-[#EEEEEE] bg-[#FFFDFB] text-center text-xs text-[#666666]">
                No field snapshots added yet. Click &ldquo;+ Add Snapshot Card&rdquo; to add one.
              </div>
            ) : (
              <div className="space-y-4">
                {snapshotCards.map((card, sIdx) => {
                  const cardImg = card.image || card.imageUrl || '';
                  return (
                  <div
                    key={card.id || sIdx}
                    className="p-4 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] space-y-3"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="flex items-center gap-3 flex-1 min-w-0">
                        <div className="w-16 h-12 rounded-lg border border-[#EEEEEE] bg-[#FFF9F5] overflow-hidden shrink-0 flex items-center justify-center">
                          {cardImg ? (
                            <img
                              src={cardImg}
                              alt={card.title || `Snapshot ${sIdx + 1}`}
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
                            onChange={(e) => updateSnapshotCard(sIdx, 'title', e.target.value)}
                            className="w-full px-3 py-1.5 rounded-lg border border-[#EEEEEE] bg-white text-xs font-bold text-[#242424] focus:outline-none focus:border-[#FB7336]"
                          />
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeSnapshotCard(sIdx)}
                        className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors cursor-pointer self-end sm:self-center shrink-0"
                        title="Delete Snapshot Card"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="text-[11px] font-semibold text-[#666666]">Sub-label / Badge</label>
                        <input
                          type="text"
                          value={card.badge || ''}
                          onChange={(e) => updateSnapshotCard(sIdx, 'badge', e.target.value)}
                          placeholder="FIELD OUTREACH"
                          className="w-full px-3 py-1.5 rounded-lg border border-[#EEEEEE] bg-white text-xs font-semibold uppercase text-[#242424] focus:outline-none focus:border-[#FB7336]"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-semibold text-[#666666]">Category Pill</label>
                        <input
                          type="text"
                          value={card.category || ''}
                          onChange={(e) => updateSnapshotCard(sIdx, 'category', e.target.value)}
                          placeholder="Education"
                          className="w-full px-3 py-1.5 rounded-lg border border-[#EEEEEE] bg-white text-xs font-semibold text-[#FB7336] focus:outline-none focus:border-[#FB7336]"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-semibold text-[#666666]">Location / Footer Tag</label>
                        <input
                          type="text"
                          value={card.location || ''}
                          onChange={(e) => updateSnapshotCard(sIdx, 'location', e.target.value)}
                          placeholder="Verified Activity Outpost"
                          className="w-full px-3 py-1.5 rounded-lg border border-[#EEEEEE] bg-white text-xs text-[#242424] focus:outline-none focus:border-[#FB7336]"
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[11px] font-semibold text-[#666666]">Description</label>
                      <textarea
                        rows={2}
                        value={card.description || ''}
                        onChange={(e) => updateSnapshotCard(sIdx, 'description', e.target.value)}
                        className="w-full px-3 py-1.5 rounded-lg border border-[#EEEEEE] bg-white text-xs text-[#444444] focus:outline-none focus:border-[#FB7336] resize-none"
                      />
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <label className="text-[11px] font-semibold text-[#666666]">Image URL</label>
                        <label className="inline-flex items-center gap-1 text-[11px] font-bold text-[#FB7336] hover:text-[#FF9514] cursor-pointer">
                          <UploadCloud className="w-3.5 h-3.5" />
                          <span>Upload Image</span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => handleSnapshotFileUpload(sIdx, e.target.files?.[0])}
                            className="hidden"
                          />
                        </label>
                      </div>
                      <input
                        type="text"
                        value={cardImg}
                        onChange={(e) => updateSnapshotCard(sIdx, 'image', e.target.value)}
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
          TAB 4: 4. BOTTOM CTA (gallerypageconfigs)
      =================================================================== */}
      {activeSectionFilter === 'cta' && (
        <div className="bg-white rounded-2xl border border-[#EEEEEE] p-6 sm:p-7 shadow-sm space-y-5">
          <div className="flex items-center justify-between flex-wrap gap-3 pb-3 border-b border-[#EEEEEE]">
            <div className="flex items-center gap-3">
              <GradientIconBox icon={Megaphone} size="sm" />
              <div>
                <h2 className="font-['Arial',_Helvetica,_sans-serif] font-bold text-lg text-[#242424]">
                  Section 4: Bottom Call-to-Action Banner
                </h2>
                <p className="text-xs text-[#666666]">
                  Full-width gradient banner above the footer on public /gallery
                </p>
              </div>
            </div>
            {renderSaveButton('cta', 'Section 4: Bottom CTA')}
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
    </div>
  );
}
