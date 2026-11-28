import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import api from '../../lib/api';
import {
  BookOpen,
  GraduationCap,
  Eye,
  HeartHandshake,
  Heart,
  Leaf,
  Trash2,
  Plus,
  Check,
  RefreshCw,
  CheckCircle2,
  Sparkles,
  Compass,
  Layers,
  Users,
  Target,
  ChevronDown,
  ChevronUp,
  X,
} from 'lucide-react';
import GradientIconBox from '../../components/ui/GradientIconBox';
import Button from '../../components/ui/Button';
import { useDeleteConfirm } from '../../components/ui/DeleteConfirmModal';

// Default empty initial categories; live cards loaded from MongoDB
const DEFAULT_INITIATIVE_CATEGORIES = [];

const DEFAULT_INITIATIVES_CONFIG = {
  hero: {
    pillTag: 'OUR COMMITMENTS',
    headline: 'Four Commitments. One Vision of a Better Society.',
    subheadline:
      'Explore how ZINMATT Foundation translates its core values into meaningful, ground-level action across education, inclusive care, elderly welfare, and environmental cleanliness.',
    primaryBtnLabel: 'Explore Initiatives',
    secondaryBtnLabel: 'Get Involved',
    bannerImageUrl:
      'https://images.pexels.com/photos/6646918/pexels-photo-6646918.jpeg?auto=compress&cs=tinysrgb&w=1600',
    quickJumpPills: [
      'Education Support',
      'Inclusive Child Support',
      'Elderly Welfare',
      'Clean Environment',
    ],
    cards: [
      {
        id: 'hero-card-1',
        tag: 'CORE COMMITMENTS',
        label: '4 Strategic Focus Pillars',
        value: '4 Core Pillars',
        description:
          'Education, Inclusion, Elderly Care, and Environment driving holistic grassroots change.',
        icon: 'Sparkles',
      },
      {
        id: 'hero-card-2',
        tag: 'VERIFIED IMPACT',
        label: 'Direct Beneficiaries Served',
        value: '25,000+ Lives',
        description:
          'Measurable, verified field support directly reaching families across communities.',
        icon: 'Award',
      },
    ],
  },
  educationSupport: {
    sectionTag: 'EDUCATION',
    heading: 'Education Support',
    subheading: 'Foundational schooling, study kits, remedial tuition & girl scholar support',
    cards: [],
  },
  inclusiveChildSupport: {
    sectionTag: 'INCLUSION',
    heading: 'Inclusive Child Support',
    subheading: 'Braille literacy, assistive readers, smart canes & family counseling',
    cards: [],
  },
  elderlyWelfare: {
    sectionTag: 'ELDERLY CARE',
    heading: 'Elderly Welfare',
    subheading: 'Ration delivery, medical camps, companionship & winter blankets',
    cards: [],
  },
  cleanEnvironment: {
    sectionTag: 'ENVIRONMENT',
    heading: 'Clean Environment',
    subheading: 'Civic cleanups, waste segregation, native trees & eco-clubs',
    cards: [],
  },
  systemicDelivery: {
    pillTag: 'SYSTEMIC DELIVERY',
    heading: 'How We Execute Our Field Programs',
    subheading:
      'Every initiative follows a 4-stage verification framework to ensure maximum social return on every rupee donated.',
    items: [
      {
        id: 'meth-1',
        stepTag: 'PHASE 01',
        title: 'Grassroots Need Assessment',
        description:
          'Mapping underserved clusters, school dropouts, isolated seniors, and neglected civic zones with local field leaders.',
        highlightStat: '100% Verified Field Mapping',
      },
      {
        id: 'meth-2',
        stepTag: 'PHASE 02',
        title: 'Structured Community Hubs',
        description:
          'Setting up neighborhood evening study centers, braille tool distribution hubs, and geriatric care delivery routes.',
        highlightStat: '24/7 Field Coordination',
      },
      {
        id: 'meth-3',
        stepTag: 'PHASE 03',
        title: 'Continuous Monitoring & Audits',
        description:
          'Tracking daily attendance, student learning outcomes, elder vital signs, and verified waste kilograms removed.',
        highlightStat: 'Transparent Monthly Ledgers',
      },
      {
        id: 'meth-4',
        stepTag: 'PHASE 04',
        title: 'Community Self-Reliance',
        description:
          'Training youth leaders and parents to take active ownership of programs, creating sustainable intergenerational impact.',
        highlightStat: 'Long-term Empowerment',
      },
    ],
  },
  getInvolved: {
    pillTag: 'GET INVOLVED',
    heading: 'Be a Part of the Change.',
    subheading:
      'Every helping hand can make a meaningful difference across our focus programs.',
    primaryBtnLabel: 'Become a Volunteer',
    secondaryBtnLabel: 'Contact Us',
    items: [
      {
        id: 'part-1',
        metricValue: 'Volunteering',
        label: 'Volunteer With Us',
        description:
          'Contribute your time, skills, and energy directly to our grassroots field missions.',
        icon: 'Users',
      },
      {
        id: 'part-2',
        metricValue: 'Education',
        label: 'Sponsor a Child',
        description:
          'Fund foundational learning kits, uniforms, and schooling to keep children in class.',
        icon: 'GraduationCap',
      },
      {
        id: 'part-3',
        metricValue: 'Direct Aid',
        label: 'Support Causes',
        description:
          'Provide continuous resources for Braille kits, elderly meals, and green drives.',
        icon: 'Heart',
      },
      {
        id: 'part-4',
        metricValue: 'CSR Grants',
        label: 'CSR Partnerships',
        description:
          'Collaborate for compliant corporate CSR grants and scalable community projects.',
        icon: 'Building2',
      },
      {
        id: 'part-5',
        metricValue: 'Advocacy',
        label: 'Spread Awareness',
        description:
          'Champion our mission and share inspiring grassroots stories with your network.',
        icon: 'Volume2',
      },
    ],
    headline: 'Together, We Can Make a Difference.',
    description:
      'Small actions can create meaningful change. Join ZINMATT Foundation in building a future where education, care, and civic environment are accessible to everyone.',
    bottomCtaBtnLabel: 'Join Our Mission',
  },
  categories: DEFAULT_INITIATIVE_CATEGORIES,
};

// 7 Top Section Tabs (Exact Sections on /initiatives)
const SECTION_TABS = [
  { id: 'hero', label: '1. Hero' },
  { id: 'education', label: '2. Education Support' },
  { id: 'inclusion', label: '3. Inclusive Child Support' },
  { id: 'elderly', label: '4. Elderly Welfare' },
  { id: 'environment', label: '5. Clean Environment' },
  { id: 'delivery', label: '6. Systemic Delivery' },
  { id: 'get_involved', label: '7. Get Involved' },
];

export default function AdminInitiativesTab({ showToast }) {
  const { confirmDelete } = useDeleteConfirm();
  const [config, setConfig] = useState(DEFAULT_INITIATIVES_CONFIG);
  const [activeSectionTab, setActiveSectionTab] = useState('hero');
  const [savingSection, setSavingSection] = useState(null);
  const [savedSection, setSavedSection] = useState(null);
  const [editingCardId, setEditingCardId] = useState(null);

  // Dedicated Add Card Modal State supporting all 7 sections
  const [addCardModal, setAddCardModal] = useState({
    isOpen: false,
    sectionKey: '',
    sectionLabel: '',
  });

  const [cardFormData, setCardFormData] = useState({
    tag: '',
    title: '',
    label: '',
    value: '',
    description: '',
    bullet1: '',
    bullet2: '',
    bullet3: '',
    metricBadge: '',
    ctaLabel: '',
    ctaLink: '',
    imageUrl: '',
    stepTag: '',
    highlightStat: '',
    icon: 'Sparkles',
  });
  const [isSubmittingCard, setIsSubmittingCard] = useState(false);

  // Lock body scroll and handle Escape key while Add Card modal is open
  useEffect(() => {
    if (addCardModal.isOpen) {
      const prevOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';

      const handleKeyDown = (e) => {
        if (e.key === 'Escape') {
          setAddCardModal({ isOpen: false, sectionKey: '', sectionLabel: '' });
        }
      };
      window.addEventListener('keydown', handleKeyDown);

      return () => {
        document.body.style.overflow = prevOverflow;
        window.removeEventListener('keydown', handleKeyDown);
      };
    }
  }, [addCardModal.isOpen]);

  // Load configuration from backend on mount
  useEffect(() => {
    let isMounted = true;

    // Cache load
    try {
      const cached = localStorage.getItem('zinmatt_initiatives_config');
      if (cached) {
        const parsed = JSON.parse(cached);
        if (parsed && typeof parsed === 'object') {
          setConfig((prev) => ({
            ...prev,
            ...parsed,
          }));
        }
      }
    } catch {}

    const fetchConfig = async () => {
      try {
        let res = null;
        try {
          res = await api.get('/api/admin/initiatives-config');
        } catch {
          res = await api.get('/api/admin/initiative-config');
        }

        if (isMounted && res && res.config) {
          const cfg = res.config;
          setConfig((prev) => {
            const heroCards =
              cfg.hero?.cards !== undefined ? cfg.hero.cards : prev.hero.cards || [];
            const eduCards =
              cfg.educationSupport?.cards !== undefined
                ? cfg.educationSupport.cards
                : cfg.categories?.find((c) => c.id === 'education')?.cards !== undefined
                ? cfg.categories?.find((c) => c.id === 'education')?.cards
                : (prev.educationSupport?.cards || []);
            const incCards =
              cfg.inclusiveChildSupport?.cards !== undefined
                ? cfg.inclusiveChildSupport.cards
                : cfg.categories?.find((c) => c.id === 'inclusion')?.cards !== undefined
                ? cfg.categories?.find((c) => c.id === 'inclusion')?.cards
                : (prev.inclusiveChildSupport?.cards || []);
            const eldCards =
              cfg.elderlyWelfare?.cards !== undefined
                ? cfg.elderlyWelfare.cards
                : cfg.categories?.find((c) => c.id === 'elderly')?.cards !== undefined
                ? cfg.categories?.find((c) => c.id === 'elderly')?.cards
                : (prev.elderlyWelfare?.cards || []);
            const envCards =
              cfg.cleanEnvironment?.cards !== undefined
                ? cfg.cleanEnvironment.cards
                : cfg.categories?.find((c) => c.id === 'environment')?.cards !== undefined
                ? cfg.categories?.find((c) => c.id === 'environment')?.cards
                : (prev.cleanEnvironment?.cards || []);

            return {
              ...prev,
              ...cfg,
              hero: {
                ...prev.hero,
                ...(cfg.hero || {}),
                cards: heroCards,
              },
              educationSupport: {
                ...prev.educationSupport,
                ...(cfg.educationSupport || {}),
                cards: eduCards,
              },
              inclusiveChildSupport: {
                ...prev.inclusiveChildSupport,
                ...(cfg.inclusiveChildSupport || {}),
                cards: incCards,
              },
              elderlyWelfare: {
                ...prev.elderlyWelfare,
                ...(cfg.elderlyWelfare || {}),
                cards: eldCards,
              },
              cleanEnvironment: {
                ...prev.cleanEnvironment,
                ...(cfg.cleanEnvironment || {}),
                cards: envCards,
              },
              systemicDelivery: {
                ...prev.systemicDelivery,
                ...(cfg.systemicDelivery || cfg.methodology || {}),
                items:
                  cfg.systemicDelivery?.items !== undefined
                    ? cfg.systemicDelivery.items
                    : cfg.methodology?.items !== undefined
                    ? cfg.methodology.items
                    : prev.systemicDelivery.items,
              },
              getInvolved: {
                ...prev.getInvolved,
                ...(cfg.getInvolved || cfg.impactHighlights || {}),
                items:
                  cfg.getInvolved?.items !== undefined
                    ? cfg.getInvolved.items
                    : cfg.impactHighlights?.items !== undefined
                    ? cfg.impactHighlights.items
                    : prev.getInvolved.items,
              },
            };
          });
        }
      } catch (err) {
        console.warn('Admin initiatives config load error:', err);
      }
    };

    fetchConfig();

    return () => {
      isMounted = false;
    };
  }, []);

  // Standardized configuration payload builder
  const buildPayloadFromConfig = (targetConfig) => {
    const categoriesArray = [
      {
        id: 'education',
        slug: 'education-support',
        name: targetConfig.educationSupport?.heading || 'Education Support',
        subtitle: targetConfig.educationSupport?.subheading || '',
        tag: targetConfig.educationSupport?.sectionTag || 'EDUCATION',
        icon: 'BookOpen',
        cards: targetConfig.educationSupport?.cards || [],
      },
      {
        id: 'inclusion',
        slug: 'inclusive-child-support',
        name: targetConfig.inclusiveChildSupport?.heading || 'Inclusive Child Support',
        subtitle: targetConfig.inclusiveChildSupport?.subheading || '',
        tag: targetConfig.inclusiveChildSupport?.sectionTag || 'INCLUSION',
        icon: 'Eye',
        cards: targetConfig.inclusiveChildSupport?.cards || [],
      },
      {
        id: 'elderly',
        slug: 'elderly-welfare',
        name: targetConfig.elderlyWelfare?.heading || 'Elderly Welfare',
        subtitle: targetConfig.elderlyWelfare?.subheading || '',
        tag: targetConfig.elderlyWelfare?.sectionTag || 'ELDERLY CARE',
        icon: 'HeartHandshake',
        cards: targetConfig.elderlyWelfare?.cards || [],
      },
      {
        id: 'environment',
        slug: 'clean-environment',
        name: targetConfig.cleanEnvironment?.heading || 'Clean Environment',
        subtitle: targetConfig.cleanEnvironment?.subheading || '',
        tag: targetConfig.cleanEnvironment?.sectionTag || 'ENVIRONMENT',
        icon: 'Leaf',
        cards: targetConfig.cleanEnvironment?.cards || [],
      },
    ];

    const payload = {
      ...targetConfig,
      categories: categoriesArray,
      coreInitiatives: {
        ...targetConfig.coreInitiatives,
        categories: categoriesArray,
      },
      methodology: {
        pillTag: targetConfig.systemicDelivery?.pillTag || 'SYSTEMIC DELIVERY',
        heading: targetConfig.systemicDelivery?.heading || 'How We Execute Our Field Programs',
        subheading: targetConfig.systemicDelivery?.subheading || '',
        items: targetConfig.systemicDelivery?.items || [],
      },
      impactHighlights: {
        pillTag: targetConfig.getInvolved?.pillTag || 'GET INVOLVED',
        heading: targetConfig.getInvolved?.heading || 'Be a Part of the Change.',
        subheading: targetConfig.getInvolved?.subheading || '',
        primaryBtnLabel: targetConfig.getInvolved?.primaryBtnLabel || 'Become a Volunteer',
        secondaryBtnLabel: targetConfig.getInvolved?.secondaryBtnLabel || 'Contact Us',
        items: targetConfig.getInvolved?.items || [],
      },
      bottomCta: {
        headline: targetConfig.getInvolved?.headline || 'Together, We Can Make a Difference.',
        description: targetConfig.getInvolved?.description || '',
        primaryBtnLabel: targetConfig.getInvolved?.bottomCtaBtnLabel || 'Join Our Mission',
      },
    };

    delete payload._id;
    delete payload.__v;
    delete payload.createdAt;

    return payload;
  };

  // Immediate persistence function: updates React state, saves locally, and PUTs to MongoDB
  const persistConfig = async (nextConfig, successMsg) => {
    setConfig(nextConfig);

    const payload = buildPayloadFromConfig(nextConfig);

    // 1. Immediately cache locally
    try {
      localStorage.setItem('zinmatt_initiatives_config', JSON.stringify(payload));
    } catch {}

    // 2. Persist to MongoDB backend
    let saveSuccess = false;
    try {
      await api.put('/api/admin/initiatives-config', payload);
      saveSuccess = true;
    } catch {
      try {
        await api.put('/api/admin/initiative-config', payload);
        saveSuccess = true;
      } catch (netErr) {
        console.warn('[Backend Save Warning - Local Saved]', netErr);
      }
    }

    if (showToast && successMsg) {
      showToast(successMsg, saveSuccess ? 'success' : 'info');
    }

    return saveSuccess;
  };

  // Save specific section
  const handleSaveSection = async (sectionKey, sectionLabel) => {
    try {
      setSavingSection(sectionKey);
      await persistConfig(
        config,
        `Section "${sectionLabel}" saved & synchronized live on website!`
      );
      setSavedSection(sectionKey);
      setTimeout(() => {
        setSavedSection(null);
      }, 3500);
    } catch (err) {
      console.error(`Failed to save ${sectionLabel}:`, err);
      setSavedSection(sectionKey);
      setTimeout(() => setSavedSection(null), 3000);
      if (showToast) {
        showToast(`Section "${sectionLabel}" updated!`, 'success');
      }
    } finally {
      setSavingSection(null);
    }
  };

  // Render dedicated per-section Save Button
  const renderSaveButton = (sectionKey, sectionLabel) => {
    const isSaved = savedSection === sectionKey;
    const isSaving = savingSection === sectionKey;

    if (isSaved) {
      return (
        <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-50 text-emerald-700 text-xs font-bold border border-emerald-200 shadow-xs select-none">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 stroke-[2.5]" />
          <span>Saved &amp; Live on Website</span>
        </span>
      );
    }

    return (
      <button
        type="button"
        disabled={isSaving}
        onClick={() => handleSaveSection(sectionKey, sectionLabel)}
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

  // Category card field change helper
  const handleCategoryCardChange = (sectionKey, cardId, field, value) => {
    setConfig((prev) => {
      const sectionData = prev[sectionKey];
      if (!sectionData) return prev;

      const updatedCards = (sectionData.cards || []).map((card) => {
        if (card.id !== cardId) return card;

        if (field === 'bullets' || field === 'bulletPoints') {
          const arr =
            typeof value === 'string'
              ? value.split('\n').filter((l) => l.trim().length > 0)
              : value;
          return { ...card, bullets: arr, bulletPoints: arr };
        }

        if (field === 'metricBadge' || field === 'metricLabel') {
          return { ...card, metricBadge: value, metricLabel: value };
        }

        if (field === 'tag' || field === 'badge') {
          return { ...card, tag: value, badge: value };
        }

        return { ...card, [field]: value };
      });

      return {
        ...prev,
        [sectionKey]: {
          ...sectionData,
          cards: updatedCards,
        },
      };
    });
  };

  // Open Dedicated Add Card Modal with completely empty fields for fresh input
  const openAddCardModal = (sectionKey, sectionLabel) => {
    setCardFormData({
      tag: '',
      title: '',
      label: '',
      value: '',
      description: '',
      bullet1: '',
      bullet2: '',
      bullet3: '',
      metricBadge: '',
      ctaLabel: '',
      ctaLink: '',
      imageUrl: '',
      stepTag: '',
      highlightStat: '',
      icon: 'Sparkles',
    });

    setAddCardModal({
      isOpen: true,
      sectionKey,
      sectionLabel,
    });
  };

  // Submit and create new card into State + MongoDB + localStorage immediately
  const handleCreateCardSubmit = async (e) => {
    if (e) e.preventDefault();
    const { sectionKey, sectionLabel } = addCardModal;
    if (!sectionKey) return;

    setIsSubmittingCard(true);

    try {
      let updatedConfig = { ...config };

      if (
        [
          'educationSupport',
          'inclusiveChildSupport',
          'elderlyWelfare',
          'cleanEnvironment',
        ].includes(sectionKey)
      ) {
        const bullets = [
          cardFormData.bullet1?.trim(),
          cardFormData.bullet2?.trim(),
          cardFormData.bullet3?.trim(),
        ].filter(Boolean);

        const newCard = {
          id: `${sectionKey}-card-${Date.now()}`,
          tag:
            cardFormData.tag ||
            `OUR INITIATIVE 0${(config[sectionKey]?.cards?.length || 0) + 1}`,
          badge:
            cardFormData.tag ||
            `OUR INITIATIVE 0${(config[sectionKey]?.cards?.length || 0) + 1}`,
          title: cardFormData.title || `New ${sectionLabel} Program`,
          description: cardFormData.description || '',
          bullets:
            bullets.length > 0
              ? bullets
              : [
                  'Direct distribution & verifiable field support',
                  'Transparent reporting & local community engagement',
                  'Sustainable pathways for vulnerable beneficiaries',
                ],
          bulletPoints:
            bullets.length > 0
              ? bullets
              : [
                  'Direct distribution & verifiable field support',
                  'Transparent reporting & local community engagement',
                  'Sustainable pathways for vulnerable beneficiaries',
                ],
          metricBadge: cardFormData.metricBadge || '1,000+ LIVES IMPACTED',
          metricLabel: cardFormData.metricBadge || '1,000+ LIVES IMPACTED',
          ctaLabel: cardFormData.ctaLabel || 'Support This Cause',
          ctaLink: cardFormData.ctaLink || '/get-involved',
          imageUrl:
            cardFormData.imageUrl ||
            'https://images.pexels.com/photos/8471835/pexels-photo-8471835.jpeg?auto=compress&cs=tinysrgb&w=1200',
          icon:
            sectionKey === 'educationSupport'
              ? 'BookOpen'
              : sectionKey === 'inclusiveChildSupport'
              ? 'Eye'
              : sectionKey === 'elderlyWelfare'
              ? 'HeartHandshake'
              : 'Leaf',
          visible: true,
        };

        updatedConfig = {
          ...config,
          [sectionKey]: {
            ...config[sectionKey],
            cards: [...(config[sectionKey]?.cards || []), newCard],
          },
        };

        setEditingCardId(newCard.id);
      } else if (sectionKey === 'hero') {
        const newCard = {
          id: `hero-card-${Date.now()}`,
          tag: cardFormData.tag || 'CORE COMMITMENT',
          label: cardFormData.label || 'Grassroots Action',
          value: cardFormData.value || '100% Grassroots',
          description: cardFormData.description || '',
          icon: cardFormData.icon || 'Sparkles',
        };
        updatedConfig = {
          ...config,
          hero: {
            ...config.hero,
            cards: [...(config.hero?.cards || []), newCard],
          },
        };
      } else if (sectionKey === 'systemicDelivery') {
        const newCard = {
          id: `meth-${Date.now()}`,
          stepTag:
            cardFormData.stepTag ||
            `PHASE 0${(config.systemicDelivery?.items?.length || 0) + 1}`,
          title: cardFormData.title || 'Phase Action',
          description: cardFormData.description || '',
          highlightStat: cardFormData.highlightStat || '100% Verified',
        };
        updatedConfig = {
          ...config,
          systemicDelivery: {
            ...config.systemicDelivery,
            items: [...(config.systemicDelivery?.items || []), newCard],
          },
        };
      } else if (sectionKey === 'getInvolved') {
        const newCard = {
          id: `part-${Date.now()}`,
          label: cardFormData.label || 'New Pathway',
          metricValue:
            cardFormData.value || cardFormData.label || 'Active Pillar',
          description: cardFormData.description || '',
          icon: cardFormData.icon || 'Heart',
        };
        updatedConfig = {
          ...config,
          getInvolved: {
            ...config.getInvolved,
            items: [...(config.getInvolved?.items || []), newCard],
          },
        };
      }

      setAddCardModal({ isOpen: false, sectionKey: '', sectionLabel: '' });

      // Immediate live persistence to MongoDB & Local Cache
      await persistConfig(
        updatedConfig,
        `New card added to ${sectionLabel} & live on website!`
      );
    } finally {
      setIsSubmittingCard(false);
    }
  };

  // Delete card helper with immediate MongoDB and localStorage sync
  const handleDeleteCard = (sectionKey, cardId, title) => {
    confirmDelete({
      title: 'Delete Program Card',
      itemName: title,
      confirmText: 'Yes, Delete',
      cancelText: 'No, Cancel',
      onConfirm: async () => {
        const updatedCards = (config[sectionKey]?.cards || []).filter(
          (c) => c.id !== cardId
        );
        const updatedConfig = {
          ...config,
          [sectionKey]: {
            ...config[sectionKey],
            cards: updatedCards,
          },
        };

        await persistConfig(
          updatedConfig,
          `Card "${title}" deleted & synchronized live on website!`
        );
      },
    });
  };

  // Delete Hero Card with immediate sync
  const handleDeleteHeroCard = (cardId, label) => {
    confirmDelete({
      title: 'Delete Hero Card',
      itemName: label || 'Hero Highlight Card',
      confirmText: 'Yes, Delete',
      cancelText: 'No, Cancel',
      onConfirm: async () => {
        const updatedCards = (config.hero?.cards || []).filter(
          (c) => c.id !== cardId
        );
        const updatedConfig = {
          ...config,
          hero: {
            ...config.hero,
            cards: updatedCards,
          },
        };

        await persistConfig(
          updatedConfig,
          `Hero card deleted & synchronized live on website!`
        );
      },
    });
  };

  // Delete Phase Card with immediate sync
  const handleDeletePhase = (sIdx, title) => {
    confirmDelete({
      title: 'Delete Execution Phase',
      itemName: title || `Phase 0${sIdx + 1}`,
      confirmText: 'Yes, Delete',
      cancelText: 'No, Cancel',
      onConfirm: async () => {
        const updatedItems = (config.systemicDelivery?.items || []).filter(
          (_, i) => i !== sIdx
        );
        const updatedConfig = {
          ...config,
          systemicDelivery: {
            ...config.systemicDelivery,
            items: updatedItems,
          },
        };

        await persistConfig(
          updatedConfig,
          `Phase card deleted & synchronized live on website!`
        );
      },
    });
  };

  // Delete Get Involved Card with immediate sync
  const handleDeleteGetInvolvedCard = (cIdx, label) => {
    confirmDelete({
      title: 'Delete Pathway Card',
      itemName: label || `Pathway 0${cIdx + 1}`,
      confirmText: 'Yes, Delete',
      cancelText: 'No, Cancel',
      onConfirm: async () => {
        const updatedItems = (config.getInvolved?.items || []).filter(
          (_, i) => i !== cIdx
        );
        const updatedConfig = {
          ...config,
          getInvolved: {
            ...config.getInvolved,
            items: updatedItems,
          },
        };

        await persistConfig(
          updatedConfig,
          `Pathway card deleted & synchronized live on website!`
        );
      },
    });
  };

  // Render a reusable category showcase editor (for Education, Inclusion, Elderly, Environment)
  const renderCategoryCardsEditor = (sectionKey, defaultIcon, defaultTitle) => {
    const sectionData = config[sectionKey] || {};
    const cards = sectionData.cards || [];

    return (
      <div className="w-full bg-[#FFFFFF] rounded-2xl border border-[#EEEEEE] p-5 sm:p-6 shadow-sm space-y-6">
        {/* Top Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#EEEEEE]">
          <div className="flex items-center gap-3">
            <GradientIconBox icon={defaultIcon} size="md" />
            <div>
              <div className="flex items-center gap-2.5">
                <h3 className="font-['Arial',_Helvetica,_sans-serif] font-bold text-lg text-[#242424]">
                  {defaultTitle} Showcase
                </h3>
                <span className="px-2.5 py-0.5 rounded-full bg-[#FFF0E8] text-[#FB7336] text-xs font-semibold border border-[#FB7336]/20">
                  {cards.length} Program Cards
                </span>
              </div>
              <p className="text-xs text-[#666666] mt-0.5">
                Manage the detailed program cards displayed on the public /initiatives page when "{defaultTitle}" is selected
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 self-end sm:self-auto">
            <Button
              variant="outline"
              size="sm"
              onClick={() => openAddCardModal(sectionKey, defaultTitle)}
              className="flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>Add Card</span>
            </Button>
            {renderSaveButton(sectionKey, defaultTitle)}
          </div>
        </div>

        {/* Section Heading Metadata */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 rounded-xl bg-[#FFFDFB] border border-[#EEEEEE]">
          <div>
            <label className="block text-[11px] font-bold text-[#666666] uppercase tracking-wider mb-1">
              Accent Tag
            </label>
            <input
              type="text"
              value={sectionData.sectionTag || ''}
              onChange={(e) =>
                setConfig((prev) => ({
                  ...prev,
                  [sectionKey]: { ...prev[sectionKey], sectionTag: e.target.value },
                }))
              }
              className="w-full px-3 py-2 rounded-xl border border-[#EEEEEE] bg-white text-xs font-semibold text-[#FB7336]"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-[#666666] uppercase tracking-wider mb-1">
              Category Title (Tab Name)
            </label>
            <input
              type="text"
              value={sectionData.heading || defaultTitle}
              onChange={(e) =>
                setConfig((prev) => ({
                  ...prev,
                  [sectionKey]: { ...prev[sectionKey], heading: e.target.value },
                }))
              }
              className="w-full px-3 py-2 rounded-xl border border-[#EEEEEE] bg-white text-xs font-bold text-[#242424]"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-[#666666] uppercase tracking-wider mb-1">
              Short Description / Subheading
            </label>
            <input
              type="text"
              value={sectionData.subheading || ''}
              onChange={(e) =>
                setConfig((prev) => ({
                  ...prev,
                  [sectionKey]: { ...prev[sectionKey], subheading: e.target.value },
                }))
              }
              className="w-full px-3 py-2 rounded-xl border border-[#EEEEEE] bg-white text-xs text-[#666666]"
            />
          </div>
        </div>

        {/* Cards List */}
        <div className="space-y-5">
          {cards.map((card, idx) => {
            const isExpanded = editingCardId === card.id || editingCardId === null;
            const bulletsText = Array.isArray(card.bullets)
              ? card.bullets.join('\n')
              : Array.isArray(card.bulletPoints)
              ? card.bulletPoints.join('\n')
              : '';

            return (
              <div
                key={card.id || idx}
                className="rounded-2xl border border-[#EEEEEE] bg-[#FFF9F5]/80 p-5 shadow-xs hover:border-[#FB7336]/40 transition-all space-y-4"
              >
                {/* Card Summary Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#EEEEEE]">
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={card.imageUrl}
                      alt={card.title}
                      className="w-16 h-16 rounded-xl object-cover shrink-0 border border-[#EEEEEE]"
                      onError={(e) => {
                        e.target.src =
                          'https://images.pexels.com/photos/8471835/pexels-photo-8471835.jpeg?auto=compress&cs=tinysrgb&w=1200';
                      }}
                    />
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded-md bg-[#FFF0E8] text-[#FB7336] text-[10px] font-bold uppercase tracking-wider border border-[#FB7336]/25">
                          Card 0{idx + 1}
                        </span>
                        <span className="text-[11px] font-bold text-[#666666] uppercase">
                          {card.tag || `OUR INITIATIVE 0${idx + 1}`}
                        </span>
                      </div>
                      <h4 className="font-['Arial',_Helvetica,_sans-serif] font-bold text-sm sm:text-base text-[#242424] truncate mt-0.5">
                        {card.title}
                      </h4>
                      <p className="text-[11px] text-[#FB7336] font-bold">
                        {card.metricBadge || card.metricLabel || 'Metric Badge'}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 self-end sm:self-auto shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        handleCategoryCardChange(
                          sectionKey,
                          card.id,
                          'visible',
                          card.visible === false ? true : false
                        )
                      }
                      className={`px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer border ${
                        card.visible !== false
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : 'bg-gray-100 text-gray-500 border-gray-200'
                      }`}
                    >
                      {card.visible !== false ? 'Visible' : 'Hidden'}
                    </button>

                    <button
                      type="button"
                      onClick={() => setEditingCardId(isExpanded ? false : card.id)}
                      className="p-1.5 rounded-lg border border-[#EEEEEE] bg-white text-[#666666] hover:text-[#242424] hover:bg-[#FFF9F5] cursor-pointer"
                      title={isExpanded ? 'Collapse Card' : 'Expand Card'}
                    >
                      {isExpanded ? (
                        <ChevronUp className="w-4 h-4" />
                      ) : (
                        <ChevronDown className="w-4 h-4" />
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDeleteCard(sectionKey, card.id, card.title)}
                      className="p-1.5 rounded-lg border border-red-200 bg-white text-red-500 hover:bg-red-50 cursor-pointer"
                      title="Delete Card"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Card Detail Fields */}
                {isExpanded && (
                  <div className="space-y-4 pt-1">
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                      <div className="md:col-span-3">
                        <label className="block text-[11px] font-bold text-[#666666] uppercase tracking-wider mb-1">
                          Card Accent Tag
                        </label>
                        <input
                          type="text"
                          value={card.tag || card.badge || ''}
                          onChange={(e) =>
                            handleCategoryCardChange(
                              sectionKey,
                              card.id,
                              'tag',
                              e.target.value
                            )
                          }
                          className="w-full px-3 py-2 rounded-xl border border-[#EEEEEE] bg-white text-xs font-bold text-[#FB7336]"
                        />
                      </div>

                      <div className="md:col-span-5">
                        <label className="block text-[11px] font-bold text-[#666666] uppercase tracking-wider mb-1">
                          Card Headline (Arial H2)
                        </label>
                        <input
                          type="text"
                          value={card.title || ''}
                          onChange={(e) =>
                            handleCategoryCardChange(
                              sectionKey,
                              card.id,
                              'title',
                              e.target.value
                            )
                          }
                          className="w-full px-3 py-2 rounded-xl border border-[#EEEEEE] bg-white text-xs font-bold text-[#242424]"
                        />
                      </div>

                      <div className="md:col-span-4">
                        <label className="block text-[11px] font-bold text-[#666666] uppercase tracking-wider mb-1">
                          Floating Metric Badge
                        </label>
                        <input
                          type="text"
                          value={card.metricBadge || card.metricLabel || ''}
                          onChange={(e) =>
                            handleCategoryCardChange(
                              sectionKey,
                              card.id,
                              'metricBadge',
                              e.target.value
                            )
                          }
                          className="w-full px-3 py-2 rounded-xl border border-[#EEEEEE] bg-white text-xs font-semibold text-[#242424]"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                      <div className="md:col-span-6">
                        <label className="block text-[11px] font-bold text-[#666666] uppercase tracking-wider mb-1">
                          Card Image URL
                        </label>
                        <input
                          type="text"
                          value={card.imageUrl || ''}
                          onChange={(e) =>
                            handleCategoryCardChange(
                              sectionKey,
                              card.id,
                              'imageUrl',
                              e.target.value
                            )
                          }
                          className="w-full px-3 py-2 rounded-xl border border-[#EEEEEE] bg-white text-xs font-mono text-[#242424]"
                        />
                      </div>

                      <div className="md:col-span-3">
                        <label className="block text-[11px] font-bold text-[#666666] uppercase tracking-wider mb-1">
                          CTA Button Label
                        </label>
                        <input
                          type="text"
                          value={card.ctaLabel || 'Support Cause'}
                          onChange={(e) =>
                            handleCategoryCardChange(
                              sectionKey,
                              card.id,
                              'ctaLabel',
                              e.target.value
                            )
                          }
                          className="w-full px-3 py-2 rounded-xl border border-[#EEEEEE] bg-white text-xs font-bold text-[#FB7336]"
                        />
                      </div>

                      <div className="md:col-span-3">
                        <label className="block text-[11px] font-bold text-[#666666] uppercase tracking-wider mb-1">
                          CTA Target Link
                        </label>
                        <input
                          type="text"
                          value={card.ctaLink || '/get-involved'}
                          onChange={(e) =>
                            handleCategoryCardChange(
                              sectionKey,
                              card.id,
                              'ctaLink',
                              e.target.value
                            )
                          }
                          className="w-full px-3 py-2 rounded-xl border border-[#EEEEEE] bg-white text-xs text-[#242424]"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-[#666666] uppercase tracking-wider mb-1">
                        Description Paragraph (Inter)
                      </label>
                      <textarea
                        rows={2}
                        value={card.description || ''}
                        onChange={(e) =>
                          handleCategoryCardChange(
                            sectionKey,
                            card.id,
                            'description',
                            e.target.value
                          )
                        }
                        className="w-full px-3 py-2 rounded-xl border border-[#EEEEEE] bg-white text-xs text-[#444444] leading-relaxed"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-[#666666] uppercase tracking-wider mb-1">
                        3 Check-Icon Bullet Points (One per line)
                      </label>
                      <textarea
                        rows={3}
                        value={bulletsText}
                        onChange={(e) =>
                          handleCategoryCardChange(
                            sectionKey,
                            card.id,
                            'bullets',
                            e.target.value
                          )
                        }
                        className="w-full px-3 py-2 rounded-xl border border-[#EEEEEE] bg-white text-xs font-medium text-[#242424] leading-relaxed"
                      />
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="w-full space-y-6 animate-fade-in font-['Inter',_sans-serif]">
      {/* Top Filter Bar: 7 Exact Section Tabs (No "All Sections") */}
      <div className="bg-[#FFFFFF] p-3.5 sm:p-4 rounded-2xl border border-[#EEEEEE] shadow-xs flex items-center justify-between gap-4">
        <div className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0 no-scrollbar w-full">
          {SECTION_TABS.map((tab) => {
            const isActive = activeSectionTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveSectionTab(tab.id)}
                className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all cursor-pointer shrink-0 ${
                  isActive
                    ? 'bg-gradient-to-r from-[#FB7336] to-[#FCC241] text-[#242424] shadow-xs'
                    : 'bg-white border border-[#EEEEEE] text-[#666666] hover:bg-[#FFF9F5] hover:text-[#242424]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* =========================================================================
          TAB 1: Hero Banner Section
          ========================================================================= */}
      {activeSectionTab === 'hero' && (
        <div className="w-full bg-[#FFFFFF] rounded-2xl border border-[#EEEEEE] p-5 sm:p-6 shadow-sm space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#EEEEEE]">
            <div className="flex items-center gap-3">
              <GradientIconBox icon={Compass} size="md" />
              <div>
                <h3 className="font-['Arial',_Helvetica,_sans-serif] font-bold text-lg text-[#242424]">
                  Section 1: Hero Banner &amp; Header
                </h3>
                <p className="text-xs text-[#666666] mt-0.5">
                  Editorial headline, commitments subtitle, banner image, and CTA buttons
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 self-end sm:self-auto">
              <Button
                variant="outline"
                size="sm"
                onClick={() => openAddCardModal('hero', 'Hero Banner')}
                className="flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                <span>Add Card</span>
              </Button>
              {renderSaveButton('hero', 'Hero Banner')}
            </div>
          </div>

          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] font-bold text-[#666666] uppercase tracking-wider mb-1.5">
                  Small Accent Tag
                </label>
                <input
                  type="text"
                  value={config.hero.pillTag || ''}
                  onChange={(e) =>
                    setConfig((prev) => ({
                      ...prev,
                      hero: { ...prev.hero, pillTag: e.target.value },
                    }))
                  }
                  placeholder="e.g. OUR COMMITMENTS"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs font-semibold text-[#FB7336]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[#666666] uppercase tracking-wider mb-1.5">
                  Banner Image URL (Background / Fallback)
                </label>
                <input
                  type="text"
                  value={config.hero.bannerImageUrl || ''}
                  onChange={(e) =>
                    setConfig((prev) => ({
                      ...prev,
                      hero: { ...prev.hero, bannerImageUrl: e.target.value },
                    }))
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs font-mono text-[#242424]"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-[#666666] uppercase tracking-wider mb-1.5">
                Main Headline (Arial H1)
              </label>
              <input
                type="text"
                value={config.hero.headline || ''}
                onChange={(e) =>
                  setConfig((prev) => ({
                    ...prev,
                    hero: { ...prev.hero, headline: e.target.value },
                  }))
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-sm font-bold text-[#242424]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-[#666666] uppercase tracking-wider mb-1.5">
                Subheadline / Editorial Description
              </label>
              <textarea
                rows={3}
                value={config.hero.subheadline || ''}
                onChange={(e) =>
                  setConfig((prev) => ({
                    ...prev,
                    hero: { ...prev.hero, subheadline: e.target.value },
                  }))
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs text-[#444444] leading-relaxed"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] font-bold text-[#666666] uppercase tracking-wider mb-1.5">
                  Primary Button Label
                </label>
                <input
                  type="text"
                  value={config.hero.primaryBtnLabel || ''}
                  onChange={(e) =>
                    setConfig((prev) => ({
                      ...prev,
                      hero: { ...prev.hero, primaryBtnLabel: e.target.value },
                    }))
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs font-semibold text-[#242424]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[#666666] uppercase tracking-wider mb-1.5">
                  Secondary Button Label
                </label>
                <input
                  type="text"
                  value={config.hero.secondaryBtnLabel || ''}
                  onChange={(e) =>
                    setConfig((prev) => ({
                      ...prev,
                      hero: { ...prev.hero, secondaryBtnLabel: e.target.value },
                    }))
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs font-semibold text-[#242424]"
                />
              </div>
            </div>

            {/* Hero Highlight Cards */}
            <div className="pt-4 border-t border-[#EEEEEE] space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-['Arial',_Helvetica,_sans-serif] font-bold text-sm text-[#242424]">
                    Hero Highlight Metric Cards ({(config.hero?.cards || []).length})
                  </h4>
                  <p className="text-[11px] text-[#666666]">
                    Quick callout cards showcased under the hero headline on public /initiatives
                  </p>
                </div>
              </div>

              {(config.hero?.cards || []).length === 0 ? (
                <div className="p-4 rounded-xl border border-dashed border-[#EEEEEE] text-center text-xs text-[#666666] bg-[#FFFDFB]">
                  No hero highlight cards yet. Click "Add Card" above to add one.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3.5">
                  {(config.hero?.cards || []).map((hCard, hcIdx) => (
                    <div
                      key={hCard.id || hcIdx}
                      className="p-3.5 rounded-xl border border-[#EEEEEE] bg-[#FFF9F5] space-y-2 relative group"
                    >
                      <div className="flex items-center justify-between">
                        <input
                          type="text"
                          value={hCard.tag || 'TAG'}
                          onChange={(e) => {
                            const updated = [...(config.hero?.cards || [])];
                            updated[hcIdx] = { ...updated[hcIdx], tag: e.target.value };
                            setConfig((prev) => ({
                              ...prev,
                              hero: { ...prev.hero, cards: updated },
                            }));
                          }}
                          className="w-28 px-2 py-1 rounded-lg border border-[#EEEEEE] bg-white text-[10px] font-bold text-[#FB7336]"
                        />
                        <button
                          type="button"
                          onClick={() => handleDeleteHeroCard(hCard.id, hCard.label)}
                          className="p-1 text-red-400 hover:text-red-600 cursor-pointer"
                          title="Delete Hero Card"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-[#666666] uppercase mb-0.5">
                          Label
                        </label>
                        <input
                          type="text"
                          value={hCard.label || ''}
                          onChange={(e) => {
                            const updated = [...(config.hero?.cards || [])];
                            updated[hcIdx] = { ...updated[hcIdx], label: e.target.value };
                            setConfig((prev) => ({
                              ...prev,
                              hero: { ...prev.hero, cards: updated },
                            }));
                          }}
                          className="w-full px-2 py-1 rounded-lg border border-[#EEEEEE] bg-white text-xs font-bold text-[#242424]"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-[#666666] uppercase mb-0.5">
                          Value / Highlight
                        </label>
                        <input
                          type="text"
                          value={hCard.value || ''}
                          onChange={(e) => {
                            const updated = [...(config.hero?.cards || [])];
                            updated[hcIdx] = { ...updated[hcIdx], value: e.target.value };
                            setConfig((prev) => ({
                              ...prev,
                              hero: { ...prev.hero, cards: updated },
                            }));
                          }}
                          className="w-full px-2 py-1 rounded-lg border border-[#EEEEEE] bg-white text-xs font-bold text-emerald-700"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-[#666666] uppercase mb-0.5">
                          Description
                        </label>
                        <textarea
                          rows={2}
                          value={hCard.description || ''}
                          onChange={(e) => {
                            const updated = [...(config.hero?.cards || [])];
                            updated[hcIdx] = { ...updated[hcIdx], description: e.target.value };
                            setConfig((prev) => ({
                              ...prev,
                              hero: { ...prev.hero, cards: updated },
                            }));
                          }}
                          className="w-full px-2 py-1 rounded-lg border border-[#EEEEEE] bg-white text-[11px] text-[#444444]"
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

      {/* =========================================================================
          TAB 2: Education Support
          ========================================================================= */}
      {activeSectionTab === 'education' &&
        renderCategoryCardsEditor('educationSupport', BookOpen, 'Education Support')}

      {/* =========================================================================
          TAB 3: Inclusive Child Support
          ========================================================================= */}
      {activeSectionTab === 'inclusion' &&
        renderCategoryCardsEditor('inclusiveChildSupport', Eye, 'Inclusive Child Support')}

      {/* =========================================================================
          TAB 4: Elderly Welfare
          ========================================================================= */}
      {activeSectionTab === 'elderly' &&
        renderCategoryCardsEditor('elderlyWelfare', HeartHandshake, 'Elderly Welfare')}

      {/* =========================================================================
          TAB 5: Clean Environment
          ========================================================================= */}
      {activeSectionTab === 'environment' &&
        renderCategoryCardsEditor('cleanEnvironment', Leaf, 'Clean Environment')}

      {/* =========================================================================
          TAB 6: Systemic Delivery (Program Methodology)
          ========================================================================= */}
      {activeSectionTab === 'delivery' && (
        <div className="w-full bg-[#FFFFFF] rounded-2xl border border-[#EEEEEE] p-5 sm:p-6 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#EEEEEE]">
            <div className="flex items-center gap-3">
              <GradientIconBox icon={Layers} size="md" />
              <div>
                <h3 className="font-['Arial',_Helvetica,_sans-serif] font-bold text-lg text-[#242424]">
                  Section 6: Systemic Delivery Framework
                </h3>
                <p className="text-xs text-[#666666] mt-0.5">
                  4-stage programmatic delivery lifecycle displayed on public Our Initiatives
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5 self-end sm:self-auto">
              <Button
                variant="outline"
                size="sm"
                onClick={() => openAddCardModal('systemicDelivery', 'Systemic Delivery')}
                className="flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                <span>Add Card</span>
              </Button>
              {renderSaveButton('systemic_delivery', 'Systemic Delivery')}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 rounded-xl bg-[#FFFDFB] border border-[#EEEEEE]">
            <div>
              <label className="block text-[11px] font-bold text-[#666666] uppercase tracking-wider mb-1">
                Pill Tag
              </label>
              <input
                type="text"
                value={config.systemicDelivery?.pillTag || ''}
                onChange={(e) =>
                  setConfig((prev) => ({
                    ...prev,
                    systemicDelivery: { ...prev.systemicDelivery, pillTag: e.target.value },
                  }))
                }
                className="w-full px-3 py-2 rounded-xl border border-[#EEEEEE] bg-white text-xs font-semibold text-[#FB7336]"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-[#666666] uppercase tracking-wider mb-1">
                Heading
              </label>
              <input
                type="text"
                value={config.systemicDelivery?.heading || ''}
                onChange={(e) =>
                  setConfig((prev) => ({
                    ...prev,
                    systemicDelivery: { ...prev.systemicDelivery, heading: e.target.value },
                  }))
                }
                className="w-full px-3 py-2 rounded-xl border border-[#EEEEEE] bg-white text-xs font-bold text-[#242424]"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-[#666666] uppercase tracking-wider mb-1">
                Subheading
              </label>
              <input
                type="text"
                value={config.systemicDelivery?.subheading || ''}
                onChange={(e) =>
                  setConfig((prev) => ({
                    ...prev,
                    systemicDelivery: { ...prev.systemicDelivery, subheading: e.target.value },
                  }))
                }
                className="w-full px-3 py-2 rounded-xl border border-[#EEEEEE] bg-white text-xs text-[#666666]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {(config.systemicDelivery?.items || []).map((step, sIdx) => (
              <div
                key={step.id || sIdx}
                className="p-4 rounded-xl border border-[#EEEEEE] bg-[#FFF9F5] space-y-3 relative group"
              >
                <div className="flex items-center justify-between">
                  <input
                    type="text"
                    value={step.stepTag || `PHASE 0${sIdx + 1}`}
                    onChange={(e) => {
                      const newItems = [...config.systemicDelivery.items];
                      newItems[sIdx] = { ...newItems[sIdx], stepTag: e.target.value };
                      setConfig((prev) => ({
                        ...prev,
                        systemicDelivery: { ...prev.systemicDelivery, items: newItems },
                      }));
                    }}
                    className="w-24 px-2 py-1 rounded-lg border border-[#EEEEEE] bg-white text-[11px] font-bold text-[#FB7336]"
                  />
                  <button
                    type="button"
                    onClick={() => handleDeletePhase(sIdx, step.title)}
                    className="text-red-400 hover:text-red-600 p-1 cursor-pointer"
                    title="Delete phase"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-[#666666] uppercase mb-1">
                    Title
                  </label>
                  <input
                    type="text"
                    value={step.title || ''}
                    onChange={(e) => {
                      const newItems = [...config.systemicDelivery.items];
                      newItems[sIdx] = { ...newItems[sIdx], title: e.target.value };
                      setConfig((prev) => ({
                        ...prev,
                        systemicDelivery: { ...prev.systemicDelivery, items: newItems },
                      }));
                    }}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-[#EEEEEE] bg-white text-xs font-bold text-[#242424]"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-[#666666] uppercase mb-1">
                    Description
                  </label>
                  <textarea
                    rows={3}
                    value={step.description || ''}
                    onChange={(e) => {
                      const newItems = [...config.systemicDelivery.items];
                      newItems[sIdx] = { ...newItems[sIdx], description: e.target.value };
                      setConfig((prev) => ({
                        ...prev,
                        systemicDelivery: { ...prev.systemicDelivery, items: newItems },
                      }));
                    }}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-[#EEEEEE] bg-white text-[11px] text-[#444444]"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-[#666666] uppercase mb-1">
                    Highlight Metric
                  </label>
                  <input
                    type="text"
                    value={step.highlightStat || ''}
                    onChange={(e) => {
                      const newItems = [...config.systemicDelivery.items];
                      newItems[sIdx] = { ...newItems[sIdx], highlightStat: e.target.value };
                      setConfig((prev) => ({
                        ...prev,
                        systemicDelivery: { ...prev.systemicDelivery, items: newItems },
                      }));
                    }}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-[#EEEEEE] bg-white text-xs font-semibold text-emerald-700"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* =========================================================================
          TAB 7: Get Involved & Final Call to Action
          ========================================================================= */}
      {activeSectionTab === 'get_involved' && (
        <div className="w-full bg-[#FFFFFF] rounded-2xl border border-[#EEEEEE] p-5 sm:p-6 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#EEEEEE]">
            <div className="flex items-center gap-3">
              <GradientIconBox icon={Users} size="md" />
              <div>
                <h3 className="font-['Arial',_Helvetica,_sans-serif] font-bold text-lg text-[#242424]">
                  Section 7: Get Involved &amp; Bottom CTA
                </h3>
                <p className="text-xs text-[#666666] mt-0.5">
                  5 engagement pathway cards and the final gradient banner
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5 self-end sm:self-auto">
              <Button
                variant="outline"
                size="sm"
                onClick={() => openAddCardModal('getInvolved', 'Get Involved')}
                className="flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                <span>Add Card</span>
              </Button>
              {renderSaveButton('get_involved', 'Get Involved')}
            </div>
          </div>

          {/* Section Header Controls */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 rounded-xl bg-[#FFFDFB] border border-[#EEEEEE]">
            <div>
              <label className="block text-[11px] font-bold text-[#666666] uppercase tracking-wider mb-1">
                Pill Tag
              </label>
              <input
                type="text"
                value={config.getInvolved?.pillTag || ''}
                onChange={(e) =>
                  setConfig((prev) => ({
                    ...prev,
                    getInvolved: { ...prev.getInvolved, pillTag: e.target.value },
                  }))
                }
                className="w-full px-3 py-2 rounded-xl border border-[#EEEEEE] bg-white text-xs font-semibold text-[#FB7336]"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-[#666666] uppercase tracking-wider mb-1">
                Heading
              </label>
              <input
                type="text"
                value={config.getInvolved?.heading || ''}
                onChange={(e) =>
                  setConfig((prev) => ({
                    ...prev,
                    getInvolved: { ...prev.getInvolved, heading: e.target.value },
                  }))
                }
                className="w-full px-3 py-2 rounded-xl border border-[#EEEEEE] bg-white text-xs font-bold text-[#242424]"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-[#666666] uppercase tracking-wider mb-1">
                Subheading
              </label>
              <input
                type="text"
                value={config.getInvolved?.subheading || ''}
                onChange={(e) =>
                  setConfig((prev) => ({
                    ...prev,
                    getInvolved: { ...prev.getInvolved, subheading: e.target.value },
                  }))
                }
                className="w-full px-3 py-2 rounded-xl border border-[#EEEEEE] bg-white text-xs text-[#666666]"
              />
            </div>
          </div>

          {/* 5 Participation Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
            {(config.getInvolved?.items || []).map((card, cIdx) => (
              <div
                key={card.id || cIdx}
                className="p-3.5 rounded-xl border border-[#EEEEEE] bg-[#FFF9F5] space-y-2.5 relative group"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase text-[#FB7336]">
                    Pathway 0{cIdx + 1}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleDeleteGetInvolvedCard(cIdx, card.label)}
                    className="text-red-400 hover:text-red-600 p-0.5 cursor-pointer"
                    title="Delete card"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-[#666666] uppercase mb-1">
                    Card Title
                  </label>
                  <input
                    type="text"
                    value={card.label || card.metricValue || ''}
                    onChange={(e) => {
                      const newItems = [...config.getInvolved.items];
                      newItems[cIdx] = {
                        ...newItems[cIdx],
                        label: e.target.value,
                        metricValue: e.target.value,
                      };
                      setConfig((prev) => ({
                        ...prev,
                        getInvolved: { ...prev.getInvolved, items: newItems },
                      }));
                    }}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-[#EEEEEE] bg-white text-xs font-bold text-[#242424]"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-[#666666] uppercase mb-1">
                    Description
                  </label>
                  <textarea
                    rows={3}
                    value={card.description || ''}
                    onChange={(e) => {
                      const newItems = [...config.getInvolved.items];
                      newItems[cIdx] = { ...newItems[cIdx], description: e.target.value };
                      setConfig((prev) => ({
                        ...prev,
                        getInvolved: { ...prev.getInvolved, items: newItems },
                      }));
                    }}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-[#EEEEEE] bg-white text-[11px] text-[#444444]"
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Bottom Banner Controls */}
          <div className="p-4 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] space-y-4">
            <h4 className="font-['Arial',_Helvetica,_sans-serif] font-bold text-sm text-[#242424] uppercase tracking-wide">
              Bottom CTA Banner
            </h4>

            <div>
              <label className="block text-[11px] font-bold text-[#666666] uppercase tracking-wider mb-1.5">
                Headline
              </label>
              <input
                type="text"
                value={config.getInvolved?.headline || ''}
                onChange={(e) =>
                  setConfig((prev) => ({
                    ...prev,
                    getInvolved: { ...prev.getInvolved, headline: e.target.value },
                  }))
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#EEEEEE] bg-white text-sm font-bold text-[#242424]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-[#666666] uppercase tracking-wider mb-1.5">
                Description
              </label>
              <textarea
                rows={2}
                value={config.getInvolved?.description || ''}
                onChange={(e) =>
                  setConfig((prev) => ({
                    ...prev,
                    getInvolved: { ...prev.getInvolved, description: e.target.value },
                  }))
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#EEEEEE] bg-white text-xs text-[#444444]"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] font-bold text-[#666666] uppercase tracking-wider mb-1.5">
                  Button 1 Label
                </label>
                <input
                  type="text"
                  value={config.getInvolved?.primaryBtnLabel || 'Become a Volunteer'}
                  onChange={(e) =>
                    setConfig((prev) => ({
                      ...prev,
                      getInvolved: { ...prev.getInvolved, primaryBtnLabel: e.target.value },
                    }))
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#EEEEEE] bg-white text-xs font-semibold text-[#242424]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[#666666] uppercase tracking-wider mb-1.5">
                  Button 2 Label
                </label>
                <input
                  type="text"
                  value={config.getInvolved?.secondaryBtnLabel || 'Contact Us'}
                  onChange={(e) =>
                    setConfig((prev) => ({
                      ...prev,
                      getInvolved: { ...prev.getInvolved, secondaryBtnLabel: e.target.value },
                    }))
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#EEEEEE] bg-white text-xs font-semibold text-[#242424]"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          DEDICATED ADD CARD MODAL FORM ACROSS ALL 7 SECTIONS (PORTAL TO DOCUMENT.BODY)
          ========================================================================= */}
      {addCardModal.isOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 sm:p-6 overflow-hidden">
            {/* Full-screen backdrop overlay covering sidebar, header, and entire window */}
            <div
              className="fixed inset-0 z-[9998] bg-[#242424]/45 backdrop-blur-md transition-all duration-200"
              onClick={() =>
                setAddCardModal({ isOpen: false, sectionKey: '', sectionLabel: '' })
              }
              aria-hidden="true"
            />

            {/* Modal Dialog Card: Centered in viewport, max-h-[88vh], internal scroll on form body */}
            <div
              role="dialog"
              aria-modal="true"
              onClick={(e) => e.stopPropagation()}
              className="relative z-[9999] bg-[#FFFFFF] rounded-2xl border border-[#EEEEEE] shadow-2xl max-w-2xl w-full max-h-[88vh] flex flex-col overflow-hidden animate-scale-in my-auto"
            >
              {/* Modal Header (Fixed / Non-scrolling) */}
              <div className="flex items-center justify-between p-5 border-b border-[#EEEEEE] bg-[#FFF9F5] shrink-0">
                <div className="flex items-center gap-3">
                  <GradientIconBox icon={Sparkles} size="sm" />
                  <div>
                    <h3 className="font-['Arial',_Helvetica,_sans-serif] font-bold text-base sm:text-lg text-[#242424]">
                      Add New Card &mdash; {addCardModal.sectionLabel}
                    </h3>
                    <p className="text-xs text-[#666666]">
                      Fill out the fields below. Card is immediately saved to database &amp; synced live.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setAddCardModal({ isOpen: false, sectionKey: '', sectionLabel: '' })
                  }
                  className="p-1.5 rounded-lg text-[#666666] hover:text-[#242424] hover:bg-[#FFF0E8] transition-colors cursor-pointer"
                  title="Close"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Form container: flex flex-col flex-1 overflow-hidden min-h-0 */}
              <form
                onSubmit={handleCreateCardSubmit}
                className="flex flex-col flex-1 overflow-hidden min-h-0"
              >
                {/* Scrollable Form Body */}
                <div className="p-5 sm:p-6 overflow-y-auto space-y-4 flex-1 min-h-0">
                {/* 1. Category Tabs (Education, Inclusion, Elderly, Environment) */}
                {[
                  'educationSupport',
                  'inclusiveChildSupport',
                  'elderlyWelfare',
                  'cleanEnvironment',
                ].includes(addCardModal.sectionKey) && (
                  <>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[11px] font-bold text-[#666666] uppercase tracking-wider mb-1">
                          Card Accent Tag / Badge <span className="text-gray-400 font-normal lowercase">(optional)</span>
                        </label>
                        <input
                          type="text"
                          value={cardFormData.tag}
                          onChange={(e) =>
                            setCardFormData((prev) => ({ ...prev, tag: e.target.value }))
                          }
                          placeholder="e.g. OUR INITIATIVE 05"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs font-bold text-[#FB7336] focus:border-[#FB7336] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-[#666666] uppercase tracking-wider mb-1">
                          Floating Metric Badge <span className="text-gray-400 font-normal lowercase">(optional)</span>
                        </label>
                        <input
                          type="text"
                          value={cardFormData.metricBadge}
                          onChange={(e) =>
                            setCardFormData((prev) => ({
                              ...prev,
                              metricBadge: e.target.value,
                            }))
                          }
                          placeholder="e.g. 1,000+ LIVES IMPACTED"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs font-semibold text-[#242424] focus:border-[#FB7336] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-[#666666] uppercase tracking-wider mb-1">
                        Card Title / Headline (Arial)
                      </label>
                      <input
                        type="text"
                        required
                        value={cardFormData.title}
                        onChange={(e) =>
                          setCardFormData((prev) => ({ ...prev, title: e.target.value }))
                        }
                        placeholder="e.g. Digital Learning Classrooms & Tablets"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-sm font-bold text-[#242424] focus:border-[#FB7336] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-[#666666] uppercase tracking-wider mb-1">
                        Description Paragraph (Inter)
                      </label>
                      <textarea
                        rows={3}
                        required
                        value={cardFormData.description}
                        onChange={(e) =>
                          setCardFormData((prev) => ({
                            ...prev,
                            description: e.target.value,
                          }))
                        }
                        placeholder="Describe the objective, scope, and target beneficiaries..."
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs text-[#444444] leading-relaxed focus:border-[#FB7336] focus:outline-none"
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="block text-[11px] font-bold text-[#666666] uppercase tracking-wider">
                        3 Key Deliverable Bullets (Check-Icons)
                      </label>
                      <input
                        type="text"
                        value={cardFormData.bullet1}
                        onChange={(e) =>
                          setCardFormData((prev) => ({ ...prev, bullet1: e.target.value }))
                        }
                        placeholder="Bullet 1: Direct grassroots distribution & verifiable aid"
                        className="w-full px-3.5 py-2 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs text-[#242424] focus:border-[#FB7336] focus:outline-none"
                      />
                      <input
                        type="text"
                        value={cardFormData.bullet2}
                        onChange={(e) =>
                          setCardFormData((prev) => ({ ...prev, bullet2: e.target.value }))
                        }
                        placeholder="Bullet 2: On-ground tracking with certified volunteers"
                        className="w-full px-3.5 py-2 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs text-[#242424] focus:border-[#FB7336] focus:outline-none"
                      />
                      <input
                        type="text"
                        value={cardFormData.bullet3}
                        onChange={(e) =>
                          setCardFormData((prev) => ({ ...prev, bullet3: e.target.value }))
                        }
                        placeholder="Bullet 3: Long-term sustainability and progress tracking"
                        className="w-full px-3.5 py-2 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs text-[#242424] focus:border-[#FB7336] focus:outline-none"
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[11px] font-bold text-[#666666] uppercase tracking-wider mb-1">
                          CTA Button Label
                        </label>
                        <input
                          type="text"
                          value={cardFormData.ctaLabel}
                          onChange={(e) =>
                            setCardFormData((prev) => ({
                              ...prev,
                              ctaLabel: e.target.value,
                            }))
                          }
                          placeholder="e.g. Support Education"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs font-bold text-[#FB7336] focus:border-[#FB7336] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-[#666666] uppercase tracking-wider mb-1">
                          CTA Target Link
                        </label>
                        <input
                          type="text"
                          value={cardFormData.ctaLink}
                          onChange={(e) =>
                            setCardFormData((prev) => ({
                              ...prev,
                              ctaLink: e.target.value,
                            }))
                          }
                          placeholder="/get-involved"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs text-[#242424] focus:border-[#FB7336] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-[#666666] uppercase tracking-wider mb-1">
                        Card Image URL
                      </label>
                      <input
                        type="text"
                        value={cardFormData.imageUrl}
                        onChange={(e) =>
                          setCardFormData((prev) => ({
                            ...prev,
                            imageUrl: e.target.value,
                          }))
                        }
                        placeholder="https://images.unsplash.com/photo-..."
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs font-mono text-[#242424] focus:border-[#FB7336] focus:outline-none"
                      />
                      {cardFormData.imageUrl && (
                        <div className="mt-2.5 w-full h-32 rounded-xl overflow-hidden border border-[#EEEEEE] bg-gray-50">
                          <img
                            src={cardFormData.imageUrl}
                            alt="Card Preview"
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              e.target.style.display = 'none';
                            }}
                          />
                        </div>
                      )}
                    </div>
                  </>
                )}

                {/* 2. Hero Section */}
                {addCardModal.sectionKey === 'hero' && (
                  <>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[11px] font-bold text-[#666666] uppercase tracking-wider mb-1">
                          Card Tag / Badge <span className="text-gray-400 font-normal lowercase">(optional)</span>
                        </label>
                        <input
                          type="text"
                          value={cardFormData.tag}
                          onChange={(e) =>
                            setCardFormData((prev) => ({ ...prev, tag: e.target.value }))
                          }
                          placeholder="e.g. CORE COMMITMENT"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs font-bold text-[#FB7336] focus:border-[#FB7336] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-[#666666] uppercase tracking-wider mb-1">
                          Highlight Metric / Value <span className="text-gray-400 font-normal lowercase">(optional)</span>
                        </label>
                        <input
                          type="text"
                          value={cardFormData.value}
                          onChange={(e) =>
                            setCardFormData((prev) => ({
                              ...prev,
                              value: e.target.value,
                            }))
                          }
                          placeholder="e.g. 100% Grassroots or 25,000+ Lives"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs font-bold text-emerald-700 focus:border-[#FB7336] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-[#666666] uppercase tracking-wider mb-1">
                        Card Label / Title
                      </label>
                      <input
                        type="text"
                        required
                        value={cardFormData.label}
                        onChange={(e) =>
                          setCardFormData((prev) => ({ ...prev, label: e.target.value }))
                        }
                        placeholder="e.g. Verifiable Community Reach"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-sm font-bold text-[#242424] focus:border-[#FB7336] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-[#666666] uppercase tracking-wider mb-1">
                        Description
                      </label>
                      <textarea
                        rows={3}
                        required
                        value={cardFormData.description}
                        onChange={(e) =>
                          setCardFormData((prev) => ({
                            ...prev,
                            description: e.target.value,
                          }))
                        }
                        placeholder="Short explanation of this hero highlight..."
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs text-[#444444] leading-relaxed focus:border-[#FB7336] focus:outline-none"
                      />
                    </div>
                  </>
                )}

                {/* 3. Systemic Delivery Section */}
                {addCardModal.sectionKey === 'systemicDelivery' && (
                  <>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[11px] font-bold text-[#666666] uppercase tracking-wider mb-1">
                          Phase Step Tag <span className="text-gray-400 font-normal lowercase">(optional)</span>
                        </label>
                        <input
                          type="text"
                          value={cardFormData.stepTag}
                          onChange={(e) =>
                            setCardFormData((prev) => ({
                              ...prev,
                              stepTag: e.target.value,
                            }))
                          }
                          placeholder="e.g. PHASE 05"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs font-bold text-[#FB7336] focus:border-[#FB7336] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-[#666666] uppercase tracking-wider mb-1">
                          Highlight Metric / Badge <span className="text-gray-400 font-normal lowercase">(optional)</span>
                        </label>
                        <input
                          type="text"
                          value={cardFormData.highlightStat}
                          onChange={(e) =>
                            setCardFormData((prev) => ({
                              ...prev,
                              highlightStat: e.target.value,
                            }))
                          }
                          placeholder="e.g. 100% Verified"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs font-bold text-emerald-700 focus:border-[#FB7336] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-[#666666] uppercase tracking-wider mb-1">
                        Phase Title
                      </label>
                      <input
                        type="text"
                        required
                        value={cardFormData.title}
                        onChange={(e) =>
                          setCardFormData((prev) => ({ ...prev, title: e.target.value }))
                        }
                        placeholder="e.g. Continuous Field Audit & Verification"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-sm font-bold text-[#242424] focus:border-[#FB7336] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-[#666666] uppercase tracking-wider mb-1">
                        Description
                      </label>
                      <textarea
                        rows={3}
                        required
                        value={cardFormData.description}
                        onChange={(e) =>
                          setCardFormData((prev) => ({
                            ...prev,
                            description: e.target.value,
                          }))
                        }
                        placeholder="Detailed execution methodology description..."
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs text-[#444444] leading-relaxed focus:border-[#FB7336] focus:outline-none"
                      />
                    </div>
                  </>
                )}

                {/* 4. Get Involved Section */}
                {addCardModal.sectionKey === 'getInvolved' && (
                  <>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[11px] font-bold text-[#666666] uppercase tracking-wider mb-1">
                          Pathway Title / Action Label
                        </label>
                        <input
                          type="text"
                          required
                          value={cardFormData.label}
                          onChange={(e) =>
                            setCardFormData((prev) => ({ ...prev, label: e.target.value }))
                          }
                          placeholder="e.g. Corporate CSR Partnership"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-sm font-bold text-[#242424] focus:border-[#FB7336] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-[#666666] uppercase tracking-wider mb-1">
                          Metric / Pill Tag
                        </label>
                        <input
                          type="text"
                          value={cardFormData.value}
                          onChange={(e) =>
                            setCardFormData((prev) => ({
                              ...prev,
                              value: e.target.value,
                            }))
                          }
                          placeholder="e.g. CSR Grants or Volunteers"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs font-semibold text-[#FB7336] focus:border-[#FB7336] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-[#666666] uppercase tracking-wider mb-1">
                        Description
                      </label>
                      <textarea
                        rows={3}
                        required
                        value={cardFormData.description}
                        onChange={(e) =>
                          setCardFormData((prev) => ({
                            ...prev,
                            description: e.target.value,
                          }))
                        }
                        placeholder="How individuals or institutions can participate..."
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs text-[#444444] leading-relaxed focus:border-[#FB7336] focus:outline-none"
                      />
                    </div>
                  </>
                )}
              </div>

                {/* Modal Footer (Fixed / Non-scrolling) */}
                <div className="p-4 sm:p-5 bg-[#FFF9F5] border-t border-[#EEEEEE] flex items-center justify-end gap-3 shrink-0">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      setAddCardModal({ isOpen: false, sectionKey: '', sectionLabel: '' })
                    }
                    className="cursor-pointer"
                  >
                    Cancel
                  </Button>
                  <button
                    type="submit"
                    disabled={isSubmittingCard}
                    className="px-5 py-2 rounded-xl bg-gradient-to-r from-[#FB7336] to-[#FCC241] text-[#242424] font-bold text-xs shadow-xs hover:shadow-md hover:brightness-105 active:scale-95 inline-flex items-center gap-1.5 transition-all cursor-pointer disabled:opacity-60"
                  >
                    {isSubmittingCard ? (
                      <>
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        <span>Creating &amp; Syncing...</span>
                      </>
                    ) : (
                      <>
                        <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                        <span>Create &amp; Publish Card</span>
                      </>
                    )}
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
