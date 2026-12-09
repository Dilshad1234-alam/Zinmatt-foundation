import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Card from '../../components/ui/Card';
import GradientIconBox from '../../components/ui/GradientIconBox';
import api from '../../lib/api';
import DashboardOverviewTab from './DashboardOverviewTab';
import AdminDonationsTab from './AdminDonationsTab';
import AdminGalleryTab from './AdminGalleryTab';
import AdminGetInvolvedTab from './AdminGetInvolvedTab';
import AdminContactUsTab from './AdminContactUsTab';
import AdminHomeTab from './AdminHomeTab';
import AdminAboutUsTab from './AdminAboutUsTab';
import AdminInitiativesTab from './AdminInitiativesTab';
import AdminImpactTab from './AdminImpactTab';
import AppErrorBoundary from '../../components/ui/AppErrorBoundary';
import { DeleteConfirmProvider, useDeleteConfirm } from '../../components/ui/DeleteConfirmModal';

import {
  LayoutDashboard,
  Home as HomeIcon,
  FileText,
  Layers,
  TrendingUp,
  Image as ImageIcon,
  Users,
  Mail,
  Search,
  Bell,
  Plus,
  LogOut,
  Menu,
  X,
  Heart,
  Camera,
  ArrowRight,
  CheckCircle2,
  Eye,
  CornerDownLeft,
  Filter,
  Check,
  ChevronRight,
  ExternalLink,
  UploadCloud,
  Edit3,
  Trash2,
  Sparkles,
  Phone,
  Calendar,
  ShieldCheck,
  RefreshCw,
  CreditCard,
  DollarSign,
  AlertCircle,
  Layout,
  SlidersHorizontal,
  GripVertical,
  Clock,
  History,
  RotateCcw,
  Navigation,
  Info,
  Target,
  Compass,
  BookOpen,
  Sprout,
  MoreVertical,
  GraduationCap,
  ArrowUpDown,
  LayoutGrid,
  List,
  Star,
  ChevronLeft,
  Download,
  MapPin,
  Instagram,
  Facebook,
  Linkedin,
  Youtube,
  Send,
  MessageSquare,
} from 'lucide-react';

/**
 * ZINMATT Foundation - Admin Dashboard Console
 * Hidden route: /admin (Protected by session check)
 * Full-stack connected to real MongoDB persistence via /api/admin/* endpoints.
 */
export default function AdminDashboard(props) {
  return (
    <DeleteConfirmProvider>
      <AdminDashboardContent {...props} />
    </DeleteConfirmProvider>
  );
}

function AdminDashboardContent() {
  const navigate = useNavigate();
  const { confirmDelete } = useDeleteConfirm();

  // 1. Session Verification State
  const [adminUser, setAdminUser] = useState(null);
  const [isVerifying, setIsVerifying] = useState(true);

  // 2. Navigation & UI State
  const [activeNav, setActiveNav] = useState('dashboard');
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState('all'); // 'all' | 'volunteers' | 'enquiries'
  const [donationFilter, setDonationFilter] = useState('all'); // 'all' | 'verified' | 'pending' | 'cancelled'

  // 3. Modals State
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [selectedDonation, setSelectedDonation] = useState(null);
  const [editingInitiative, setEditingInitiative] = useState(null);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [isNewUpdateModalOpen, setIsNewUpdateModalOpen] = useState(false);
  const [notificationToast, setNotificationToast] = useState('');

  // 4. Live Statistics State
  const [stats, setStats] = useState({
    volunteers: 0,
    recentVolunteers: 0,
    coreCauses: 0,
    enquiries: 0,
    unreadEnquiries: 0,
    galleryMoments: 0,
    donations: 0,
    verifiedDonations: 0,
    totalDonationsAmount: 0,
  });

  // 5. Data Collections State (Populated live from MongoDB)
  const [records, setRecords] = useState([]);
  const [donations, setDonations] = useState([]);
  const [initiatives, setInitiatives] = useState([]);

  const [initiativeFilter, setInitiativeFilter] = useState('all'); // 'all' | 'published' | 'drafts'
  const [isAddInitiativeModalOpen, setIsAddInitiativeModalOpen] = useState(false);
  const [newInitiativeForm, setNewInitiativeForm] = useState({
    title: '',
    subtitle: '',
    description: '',
    tags: '',
    beneficiaries: '',
    targetPercent: 80,
    image: '',
    visible: true,
  });

  const [galleryPhotos, setGalleryPhotos] = useState([]);
  const [pinnedGalleryPhotos, setPinnedGalleryPhotos] = useState([]);

  const [galleryCategoryFilter, setGalleryCategoryFilter] = useState('all');
  const [gallerySearchQuery, setGallerySearchQuery] = useState('');
  const [galleryView, setGalleryView] = useState('grid'); // 'grid' | 'list'
  const [gallerySortBy, setGallerySortBy] = useState('newest'); // 'newest' | 'oldest' | 'alpha'
  const [currentPage, setCurrentPage] = useState(1);
  const [editingGalleryPhoto, setEditingGalleryPhoto] = useState(null);

  // Form State for Photo Upload
  const [galleryConfig, setGalleryConfig] = useState({});
  const [newPhotoUrl, setNewPhotoUrl] = useState('');
  const [newPhotoCaption, setNewPhotoCaption] = useState('');
  const [newPhotoDesc, setNewPhotoDesc] = useState('');
  const [newPhotoCategory, setNewPhotoCategory] = useState('Education');
  const [newPhotoFeatured, setNewPhotoFeatured] = useState(false);

  // Form State for Impact Update
  const [newUpdateTitle, setNewUpdateTitle] = useState('');
  const [newUpdateDesc, setNewUpdateDesc] = useState('');

  // =========================================================================
  // GET INVOLVED (VOLUNTEERS) STATE
  // =========================================================================
  const defaultRegistrationSettings = {
    acceptApplications: true,
    autoSendWelcomeEmail: true,
    requireVerification: true,
  };

  const [getInvolvedConfig, setGetInvolvedConfig] = useState({});
  const [participationCards, setParticipationCards] = useState([]);
  const [volunteerRegistrationSettings, setVolunteerRegistrationSettings] = useState(defaultRegistrationSettings);

  const [volunteerStatusFilter, setVolunteerStatusFilter] = useState('all');
  const [volunteerSearchQuery, setVolunteerSearchQuery] = useState('');
  const [volunteerPaginationPage, setVolunteerPaginationPage] = useState(1);
  const [isAddVolunteerModalOpen, setIsAddVolunteerModalOpen] = useState(false);
  const [editingParticipationCard, setEditingParticipationCard] = useState(null);
  const [newVolunteerForm, setNewVolunteerForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    city: 'New Delhi',
    preferredInitiative: 'Free Education',
    availability: 'Weekends',
    message: '',
  });

  // Contact Us Manager State (Populated live from MongoDB)
  const defaultSecurityAlerts = {
    spamProtection: true,
    emailAlerts: true,
    autoReply: true,
  };

  const [contactConfig, setContactConfig] = useState({});

  const [publicContactInfo, setPublicContactInfo] = useState({
    email: '',
    phone: '',
    address: '',
    coordinates: '',
    gpsLabel: '',
  });

  const [socialChannels, setSocialChannels] = useState({
    instagram: { enabled: false, handle: '' },
    facebook: { enabled: false, handle: '' },
    linkedin: { enabled: false, handle: '' },
    youtube: { enabled: false, handle: '' },
  });

  const [securityAlerts, setSecurityAlerts] = useState(defaultSecurityAlerts);

  const [inquiryFilter, setInquiryFilter] = useState('all'); // 'all' | 'unread' | 'replied' | 'archived'
  const [inquirySearchQuery, setInquirySearchQuery] = useState('');
  const [inquiryPage, setInquiryPage] = useState(1);
  const [selectedInquiry, setSelectedInquiry] = useState(null);
  const [replyDraft, setReplyDraft] = useState('');
  const [isMapPinModalOpen, setIsMapPinModalOpen] = useState(false);
  const [mapPinForm, setMapPinForm] = useState({
    coordinates: '',
    landmark: '',
  });

  // 6. Data Fetching & Auth Verification
  useEffect(() => {
    let isMounted = true;

    async function loadAdminData() {
      try {
        // 1. Verify Admin Session
        const authData = await api.get('/api/admin/me');
        if (isMounted) {
          setAdminUser(authData.user || { name: 'ZINMATT Admin', email: 'admin@zinmattfoundation.org' });
          setIsVerifying(false);
        }

        // 2. Fetch Live Stats
        api.get('/api/admin/stats')
          .then((res) => {
            if (isMounted && res.stats) setStats(res.stats);
          })
          .catch(() => null);

        // 3. Fetch Live Volunteers
        api.get('/api/admin/volunteers')
          .then((res) => {
            if (isMounted && Array.isArray(res.volunteers)) {
              const mappedVolunteers = res.volunteers.map((v) => ({
                id: v._id,
                _id: v._id,
                name: v.fullName || 'Volunteer',
                email: v.email,
                phone: v.mobile || v.phone || 'Not Provided',
                city: v.city || '',
                pinCode: v.pinCode || '',
                availability: v.availability || '',
                initials: (v.fullName || 'V')
                  .split(' ')
                  .filter(Boolean)
                  .map((p) => p[0])
                  .join('')
                  .slice(0, 2)
                  .toUpperCase(),
                initiative: v.preferredCause || v.preferredInitiative || 'General Volunteer',
                preferredCause: v.preferredCause || v.preferredInitiative || 'General Volunteer',
                type: 'Volunteer',
                status: v.status || 'pending',
                createdAt: v.createdAt,
                date: v.createdAt
                  ? new Date(v.createdAt).toLocaleDateString('en-IN', {
                      day: 'numeric',
                      month: 'short',
                    })
                  : '—',
                message: v.note || v.message || 'Grassroots volunteer application.',
              }));

              setRecords((prev) => {
                const enquiriesOnly = prev.filter((r) => r.type === 'Enquiry');
                return [...mappedVolunteers, ...enquiriesOnly];
              });
            }
          })
          .catch(() => null);

        // 4. Fetch Live Inquiries / Contact Messages
        api.get('/api/admin/contact-messages')
          .catch(() => api.get('/api/admin/inquiries'))
          .then((res) => {
            const list = res?.messages || res?.inquiries;
            if (isMounted && Array.isArray(list)) {
              const mappedInquiries = list.map((inq) => ({
                id: inq._id,
                _id: inq._id,
                name: inq.fullName || 'Enquiry',
                email: inq.email,
                phone: inq.phone || 'Not Provided',
                initials: (inq.fullName || 'E')
                  .split(' ')
                  .filter(Boolean)
                  .map((p) => p[0])
                  .join('')
                  .slice(0, 2)
                  .toUpperCase(),
                initiative: inq.topic || 'General Inquiry',
                topic: inq.topic || 'General Inquiry',
                type: 'Enquiry',
                status: inq.status || 'unread',
                createdAt: inq.createdAt,
                date: inq.createdAt
                  ? new Date(inq.createdAt).toLocaleDateString('en-IN', {
                      day: 'numeric',
                      month: 'short',
                    })
                  : '—',
                message: inq.message,
              }));

              setRecords((prev) => {
                const volunteersOnly = prev.filter((r) => r.type === 'Volunteer');
                return [...volunteersOnly, ...mappedInquiries];
              });
            }
          })
          .catch(() => null);

        // 5. Fetch Live Donations
        api.get('/api/admin/donations')
          .then((res) => {
            if (isMounted && Array.isArray(res.donations)) {
              setDonations(res.donations);
            }
          })
          .catch(() => null);

        // 6. Fetch Live Gallery & Gallery Config
        api.get('/api/admin/gallery')
          .then((res) => {
            if (isMounted && Array.isArray(res.items)) {
              const mappedPhotos = res.items.map((item) => ({
                id: item._id,
                _id: item._id,
                url: item.imageUrl,
                caption: item.title,
                title: item.title,
                description: item.description || '',
                category: item.category || 'Field Mission',
                isPinned: Boolean(item.isPinned),
                views: item.views || 0,
                createdAt: item.createdAt,
              }));
              setGalleryPhotos(mappedPhotos);
              setPinnedGalleryPhotos(mappedPhotos.filter((p) => p.isPinned));
            }
          })
          .catch(() => null);

        api.get('/api/admin/gallery-config')
          .then((res) => {
            if (isMounted && res?.config) {
              setGalleryConfig(res.config);
            }
          })
          .catch(() => null);

        // 7. Fetch Live Initiatives
        api.get('/api/admin/initiatives')
          .then((res) => {
            if (isMounted && Array.isArray(res.initiatives)) {
              const mappedInits = res.initiatives.map((init) => ({
                id: init._id,
                _id: init._id,
                title: init.title,
                subtitle: init.subtitle,
                tag: init.tag,
                tags: Array.isArray(init.tags) && init.tags.length > 0 ? init.tags : init.tag ? [init.tag] : [],
                beneficiaries: init.metricLabel,
                targetPercent: init.targetPercent,
                image: init.imageUrl,
                description: init.description || init.subtitle,
                visible: init.visible !== false,
                status: init.status || (init.visible !== false ? 'Published' : 'Draft'),
              }));
              setInitiatives(mappedInits);
            }
          })
          .catch(() => null);

        // 8. Fetch Live Home Page Config from MongoDB
        api.get('/api/admin/home-config')
          .then((res) => {
            if (isMounted && res.config) {
              const c = res.config;
              setHomeData({
                ...emptyHomeConfig,
                ...c,
                hero: { ...emptyHomeConfig.hero, ...(c.hero || {}) },
                impactStrip: {
                  ...emptyHomeConfig.impactStrip,
                  ...(c.impactStrip || {}),
                  items: Array.isArray(c.impactStrip?.items) ? c.impactStrip.items : [],
                },
                aboutPreview: { ...emptyHomeConfig.aboutPreview, ...(c.aboutPreview || {}) },
                initiativesShowcase: {
                  ...emptyHomeConfig.initiativesShowcase,
                  ...(c.initiativesShowcase || {}),
                  cards: Array.isArray(c.initiativesShowcase?.cards) ? c.initiativesShowcase.cards : [],
                  photoStrip: Array.isArray(c.initiativesShowcase?.photoStrip) ? c.initiativesShowcase.photoStrip : [],
                },
                coreValues: {
                  ...emptyHomeConfig.coreValues,
                  ...(c.coreValues || {}),
                  metrics: Array.isArray(c.coreValues?.metrics) ? c.coreValues.metrics : [],
                  cards: Array.isArray(c.coreValues?.cards) ? c.coreValues.cards : [],
                },
                storiesSection: {
                  ...emptyHomeConfig.storiesSection,
                  ...(c.storiesSection || {}),
                  categories: Array.isArray(c.storiesSection?.categories) ? c.storiesSection.categories : ['All'],
                  cards: Array.isArray(c.storiesSection?.cards) ? c.storiesSection.cards : [],
                },
                testimonialsSection: {
                  ...emptyHomeConfig.testimonialsSection,
                  ...(c.testimonialsSection || {}),
                  items: Array.isArray(c.testimonialsSection?.items) ? c.testimonialsSection.items : [],
                },
                bentoDonateSection: {
                  ...emptyHomeConfig.bentoDonateSection,
                  ...(c.bentoDonateSection || {}),
                },
                getInvolvedSection: {
                  ...emptyHomeConfig.getInvolvedSection,
                  ...(c.getInvolvedSection || {}),
                  cards: Array.isArray(c.getInvolvedSection?.cards) ? c.getInvolvedSection.cards : [],
                },
                trustStrip: { ...emptyHomeConfig.trustStrip, ...(c.trustStrip || {}) },
                sectionOrder:
                  c.sectionOrder && Array.isArray(c.sectionOrder) && c.sectionOrder.length > 0
                    ? c.sectionOrder
                    : defaultSections,
              });
              if (c.updatedAt) {
                setLastPublishedTime(new Date(c.updatedAt).toLocaleString('en-IN'));
              }
              if (c.sectionOrder && Array.isArray(c.sectionOrder) && c.sectionOrder.length > 0) {
                setSectionVisibility(c.sectionOrder);
              }
            }
          })
          .catch(() => null);

        // 9. Fetch Live About Page Config from MongoDB
        api.get('/api/admin/about-config')
          .then((res) => {
            if (isMounted && res.config) {
              const c = res.config;
              setAboutConfig({
                ...emptyAboutConfig,
                ...c,
                hero: { ...emptyAboutConfig.hero, ...(c.hero || {}) },
                philosophy: {
                  ...emptyAboutConfig.philosophy,
                  ...(c.philosophy || {}),
                  cards: Array.isArray(c.philosophy?.cards) ? c.philosophy.cards : [],
                },
                milestonesSection: {
                  ...emptyAboutConfig.milestonesSection,
                  ...(c.milestonesSection || {}),
                  milestones: Array.isArray(c.milestonesSection?.milestones) ? c.milestonesSection.milestones : [],
                },
                actionPillarsSection: {
                  ...emptyAboutConfig.actionPillarsSection,
                  ...(c.actionPillarsSection || {}),
                  pillars: Array.isArray(c.actionPillarsSection?.pillars) ? c.actionPillarsSection.pillars : [],
                },
                governance: {
                  ...emptyAboutConfig.governance,
                  ...(c.governance || {}),
                  segments: Array.isArray(c.governance?.segments) ? c.governance.segments : [],
                  complianceCards: Array.isArray(c.governance?.complianceCards) ? c.governance.complianceCards : [],
                },
                teamSection: {
                  ...emptyAboutConfig.teamSection,
                  ...(c.teamSection || {}),
                  teamMembers: Array.isArray(c.teamSection?.teamMembers) ? c.teamSection.teamMembers : [],
                },
                bottomCta: { ...emptyAboutConfig.bottomCta, ...(c.bottomCta || {}) },
              });
              if (Array.isArray(c.visibility) && c.visibility.length > 0) {
                setAboutSectionVisibility(c.visibility);
              }
              if (c.updatedAt) {
                setAboutLastPublishedTime(new Date(c.updatedAt).toLocaleString('en-IN'));
              }
            }
          })
          .catch(() => null);

        // 10. Fetch Live Impact Page Config from MongoDB
        api.get('/api/admin/impact-config')
          .then((res) => {
            if (isMounted && res.config) {
              const c = res.config;
              const resolvedCards =
                c.missionAction?.cards !== undefined
                  ? c.missionAction.cards
                  : Array.isArray(c.actionCards)
                  ? c.actionCards
                  : [];
              const resolvedQuotes =
                c.voicesSection?.quotes !== undefined
                  ? c.voicesSection.quotes
                  : Array.isArray(c.quotes)
                  ? c.quotes
                  : [];

              setImpactConfig({
                ...c,
                missionAction: {
                  ...(c.missionAction || {}),
                  cards: resolvedCards,
                },
                voicesSection: {
                  ...(c.voicesSection || {}),
                  quotes: resolvedQuotes,
                },
              });
              if (Array.isArray(c.counters)) {
                setImpactMetrics(c.counters);
              }
              setImpactQuotes(resolvedQuotes);
              if (c.reportingControls) {
                setImpactReportingControls((prev) => ({ ...prev, ...c.reportingControls }));
              }
              if (c.displayMode) {
                setImpactDisplayMode(c.displayMode);
              }
            }
          })
          .catch(() => null);

        // 11. Fetch Live Get Involved Config from MongoDB
        api.get('/api/admin/get-involved-config')
          .then((res) => {
            if (isMounted && res.config) {
              const c = res.config;
              setGetInvolvedConfig(c);
              if (Array.isArray(c.participationCards)) {
                setParticipationCards(c.participationCards);
              }
              if (c.settings) {
                setVolunteerRegistrationSettings((prev) => ({ ...prev, ...c.settings }));
              }
            }
          })
          .catch(() => null);

        // 12. Fetch Live Contact Page Config from MongoDB
        api.get('/api/admin/contact-config')
          .then((res) => {
            if (isMounted && res.config) {
              const c = res.config;
              setContactConfig(c);
              if (c.publicInfo) {
                setPublicContactInfo((prev) => ({
                  ...prev,
                  email: c.publicInfo.email ?? prev.email,
                  phone: c.publicInfo.phone ?? prev.phone,
                  address: c.publicInfo.address ?? prev.address,
                  coordinates: c.publicInfo.mapPin?.coordinates ?? prev.coordinates,
                  gpsLabel: c.publicInfo.mapPin?.label ?? prev.gpsLabel,
                }));
                setMapPinForm({
                  coordinates: c.publicInfo.mapPin?.coordinates || '',
                  landmark: c.publicInfo.address || '',
                });
              }
              if (c.channels) {
                setSocialChannels({
                  instagram: {
                    enabled: Boolean(c.channels.instagram?.enabled),
                    handle: c.channels.instagram?.handle || '',
                  },
                  facebook: {
                    enabled: Boolean(c.channels.facebook?.enabled),
                    handle: c.channels.facebook?.handle || '',
                  },
                  linkedin: {
                    enabled: Boolean(c.channels.linkedin?.enabled),
                    handle: c.channels.linkedin?.handle || '',
                  },
                  youtube: {
                    enabled: Boolean(c.channels.youtube?.enabled),
                    handle: c.channels.youtube?.handle || '',
                  },
                });
              }
              if (c.securityAlerts) {
                setSecurityAlerts((prev) => ({ ...prev, ...c.securityAlerts }));
              }
            }
          })
          .catch(() => null);
      } catch (err) {
        localStorage.removeItem('adminToken');
        localStorage.removeItem('zinmatt_admin_token');
        localStorage.removeItem('token');
        localStorage.removeItem('zinmatt_admin_user');
        if (isMounted) {
          navigate('/admin-login', { replace: true });
        }
      }
    }

    loadAdminData();

    return () => {
      isMounted = false;
    };
  }, [navigate]);

  const showToast = (msg) => {
    setNotificationToast(msg);
    setTimeout(() => {
      setNotificationToast('');
    }, 3500);
  };

  // =========================================================================
  // HOME PAGE MANAGER STATE & HANDLERS (Matches screenshots 1-5)
  // =========================================================================
  const emptyHomeConfig = {
    hero: {
      accentTag: '',
      headline: '',
      highlightText: '',
      supportersTitle: '',
      description: '',
      primaryBtnLabel: '',
      secondaryBtnLabel: '',
      imageUrl: '',
      bannerImages: [],
      trustBadges: [],
    },
    impactStrip: {
      bannerText: '',
      items: [],
    },
    aboutPreview: {
      accentTag: '',
      heading: '',
      paragraph1: '',
      paragraph2: '',
      featurePhotoUrl: '',
      archImages: [],
      ctaLabel: '',
      ctaLink: '/about',
      inquiriesLabel: 'Direct Inquiries',
      phone: '',
    },
    initiativesShowcase: {
      pillTag: '',
      heading: '',
      subheading: '',
      cards: [],
      photoStrip: [],
    },
    coreValues: {
      pillTag: '',
      heading: '',
      accentHighlight: '',
      subheading: '',
      featureImageUrl: '',
      imageBadge: '',
      metrics: [],
      cards: [],
    },
    storiesSection: {
      pillTag: '',
      heading: '',
      subheading: '',
      ctaLabel: '',
      ctaLink: '/gallery',
      categories: ['All'],
      cards: [],
    },
    testimonialsSection: {
      pillTag: '',
      heading: '',
      items: [],
    },
    bentoDonateSection: {
      leftPhotoUrl: '',
      leftHeadline: '',
      leftAccentText: '',
      leftSubtext: '',
      rightPhoto1Url: '',
      rightPhoto2Url: '',
      donateMetric: '',
      donateMetricLabel: '',
      donateHeadline: '',
      donateButtonLabel: '',
    },
    getInvolvedSection: {
      headline: '',
      subheadline: '',
      cards: [],
    },
    trustStrip: {
      headline: '',
      subheadline: '',
      buttonText: '',
      trustStripHighlights: [],
    },
  };

  const emptyAboutConfig = {
    hero: {
      accentLabel: '',
      headline: '',
      highlightText: '',
      subheadline: '',
      bannerImageUrl: '',
      storyBannerUrl: '',
    },
    philosophy: { cards: [] },
    milestonesSection: { milestones: [] },
    actionPillarsSection: { pillars: [] },
    governance: { segments: [], complianceCards: [] },
    teamSection: { teamMembers: [] },
    bottomCta: {},
  };

  const [homeData, setHomeData] = useState(emptyHomeConfig);

  const defaultSections = [
    { id: 'hero', number: 1, name: '1. Hero Banner', label: '1. Hero Banner', enabled: true, visible: true },
    { id: 'about', number: 2, name: '2. About ZINMATT', label: '2. About ZINMATT', enabled: true, visible: true },
    { id: 'pillars', number: 3, name: '3. Our Core Values', label: '3. Our Core Values', enabled: true, visible: true },
    { id: 'initiatives', number: 4, name: '4. Our 4 Core Impact Programs', label: '4. Our 4 Core Impact Programs', enabled: true, visible: true },
    { id: 'get_involved', number: 5, name: '5. Make a Difference Today', label: '5. Make a Difference Today', enabled: true, visible: true },
    { id: 'trust_strip', number: 6, name: '6. Orange Gradient Trust Strip', label: '6. Orange Gradient Trust Strip', enabled: true, visible: true },
    { id: 'stories', number: 7, name: '7. Moments of Impact & Community', label: '7. Moments of Impact & Community', enabled: true, visible: true },
  ];

  const [sectionVisibility, setSectionVisibility] = useState(defaultSections);

  const [lastPublishedTime, setLastPublishedTime] = useState('Not published yet');
  const [autoSavedTime, setAutoSavedTime] = useState('Synced with MongoDB');

  const handleHomeFieldChange = (section, field, value) => {
    setHomeData((prev) => ({
      ...prev,
      [section]: {
        ...(prev[section] || {}),
        [field]: value,
      },
    }));
    setAutoSavedTime('Unsaved changes');
  };

  const toggleSection = (id) => {
    setSectionVisibility((prev) =>
      prev.map((s) =>
        s.id === id ? { ...s, enabled: !s.enabled, visible: !s.visible } : s
      )
    );
    setAutoSavedTime('Unsaved changes');
    showToast('Section visibility updated (Save & Publish to persist)');
  };

  const resetSectionsDefault = () => {
    setSectionVisibility(defaultSections);
    showToast('Section order & visibility reset (Save & Publish to persist)');
  };

  const discardUnsavedChanges = async () => {
    try {
      const res = await api.get('/api/admin/home-config');
      if (res.config) {
        setHomeData({ ...emptyHomeConfig, ...res.config });
        if (Array.isArray(res.config.sectionOrder) && res.config.sectionOrder.length > 0) {
          setSectionVisibility(res.config.sectionOrder);
        }
      }
      showToast('Reverted to latest saved MongoDB configuration');
    } catch {
      setHomeData(emptyHomeConfig);
      setSectionVisibility(defaultSections);
      showToast('Failed to reload saved configuration');
    }
  };

  const handleSaveAndPublishHome = async () => {
    try {
      const cleanPhotoStrip = Array.isArray(homeData.initiativesShowcase?.photoStrip)
        ? homeData.initiativesShowcase.photoStrip
            .map((u) => (typeof u === 'string' ? u.trim() : ''))
            .filter(Boolean)
        : [];
      const payload = {
        ...homeData,
        initiativesShowcase: {
          ...(homeData.initiativesShowcase || {}),
          photoStrip: cleanPhotoStrip,
        },
        sectionOrder: sectionVisibility,
      };
      const res = await api.put('/api/admin/home-config', payload);
      if (res && res.config) {
        setHomeData({
          ...emptyHomeConfig,
          ...res.config,
        });
      }

      const now = new Date();
      const timeStr = `Today, ${now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
      setLastPublishedTime(timeStr);
      setAutoSavedTime('Saved to MongoDB');
      showToast('Home Page configuration published live & saved to MongoDB!');
    } catch (e) {
      console.error('Home config save error:', e);
      showToast(`Failed to save Home Page to MongoDB: ${e.message || 'Server error'}`);
    }
  };

  // =========================================================================
  // ABOUT US PAGE MANAGER STATE & HANDLERS
  // =========================================================================
  const [aboutConfig, setAboutConfig] = useState(emptyAboutConfig);
  const [aboutData, setAboutData] = useState({
    smallAccentLabel: '',
    pageHeadline: '',
    foundationStory: '',
    bannerImage: '',
    visionText: '',
    missionText: '',
  });
  const [aboutPillars, setAboutPillars] = useState([]);
  const [teamMembers, setTeamMembers] = useState([]);

  const defaultAboutSections = [
    {
      id: 'sec-vision',
      name: 'Vision & Mission Section',
      subtitle: 'Public dual card grid',
      enabled: true,
    },
    {
      id: 'sec-values',
      name: '4 Core Values Grid',
      subtitle: 'Dynamic Bento metric tiles',
      enabled: true,
    },
    {
      id: 'sec-team',
      name: 'Team & Leadership Section',
      subtitle: 'Founders & core trustees roster',
      enabled: true,
    },
  ];

  const [aboutSectionVisibility, setAboutSectionVisibility] = useState(defaultAboutSections);

  const [aboutLastPublishedTime, setAboutLastPublishedTime] = useState('Not published yet');
  const [aboutAutoSavedTime, setAboutAutoSavedTime] = useState('Synced with MongoDB');
  const [editingPillar, setEditingPillar] = useState(null);
  const [editingTeamMember, setEditingTeamMember] = useState(null);
  const [isAddTeamModalOpen, setIsAddTeamModalOpen] = useState(false);
  const [teamForm, setTeamForm] = useState({ name: '', role: '', initials: '' });

  const handleAboutFieldChange = (field, value) => {
    setAboutData((prev) => ({ ...prev, [field]: value }));
    setAboutAutoSavedTime('Unsaved changes');
  };

  const toggleAboutSection = (id) => {
    setAboutSectionVisibility((prev) =>
      prev.map((s) => (s.id === id ? { ...s, enabled: !s.enabled } : s))
    );
    setAboutAutoSavedTime('Unsaved changes');
    showToast('Section visibility updated (Save & Publish to persist)');
  };

  const handleSaveAndPublishAbout = async () => {
    try {
      const payload = {
        ...aboutConfig,
        visibility: aboutSectionVisibility,
      };

      const res = await api.put('/api/admin/about-config', payload);
      if (res && res.config) {
        setAboutConfig({ ...emptyAboutConfig, ...res.config });
      }

      const now = new Date();
      const timeStr = `Today, ${now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
      setAboutLastPublishedTime(timeStr);
      setAboutAutoSavedTime('Saved to MongoDB');
      showToast('About Us Page configuration published live & saved to MongoDB!');
    } catch (e) {
      console.error('About config save error:', e);
      showToast(`Failed to save About Us to MongoDB: ${e.message || 'Server error'}`);
    }
  };

  const discardAboutUnsavedChanges = async () => {
    try {
      const res = await api.get('/api/admin/about-config');
      if (res.config) {
        const c = res.config;
        setAboutConfig({ ...emptyAboutConfig, ...c });
        setAboutPillars(Array.isArray(c.pillars) ? c.pillars : []);
        setTeamMembers(Array.isArray(c.teamMembers) ? c.teamMembers : []);
        if (Array.isArray(c.visibility) && c.visibility.length > 0) {
          setAboutSectionVisibility(c.visibility);
        }
      }
      showToast('Reverted About Us to latest MongoDB configuration');
    } catch {
      showToast('Failed to reload About Us configuration');
    }
  };

  const handleSavePillar = (e) => {
    e.preventDefault();
    if (!editingPillar) return;
    setAboutPillars((prev) =>
      prev.map((p) => (p.id === editingPillar.id ? editingPillar : p))
    );
    setEditingPillar(null);
    setAboutAutoSavedTime('Auto-saved just now');
    showToast('Core Value Pillar updated successfully!');
  };

  const handleAddOrEditTeamMember = (e) => {
    e.preventDefault();
    if (editingTeamMember) {
      setTeamMembers((prev) =>
        prev.map((m) =>
          m.id === editingTeamMember.id
            ? {
                ...editingTeamMember,
                initials:
                  editingTeamMember.initials ||
                  editingTeamMember.name
                    .split(' ')
                    .map((n) => n[0])
                    .join('')
                    .toUpperCase()
                    .slice(0, 2),
              }
            : m
        )
      );
      setEditingTeamMember(null);
      showToast('Team member updated successfully!');
    } else {
      if (!teamForm.name || !teamForm.role) {
        showToast('Please enter both name and role');
        return;
      }
      const initials = (
        teamForm.initials ||
        teamForm.name
          .split(' ')
          .map((n) => n[0])
          .join('')
      )
        .toUpperCase()
        .slice(0, 2);
      const newMember = {
        id: `team-${Date.now()}`,
        name: teamForm.name,
        role: teamForm.role,
        initials,
      };
      setTeamMembers((prev) => [...prev, newMember]);
      setTeamForm({ name: '', role: '', initials: '' });
      setIsAddTeamModalOpen(false);
      showToast('New team member added successfully!');
    }
    setAboutAutoSavedTime('Auto-saved just now');
  };

  const handleDeleteTeamMember = (id, name) => {
    confirmDelete({
      title: 'Delete Team Member',
      itemName: name,
      confirmText: 'Yes, Delete',
      cancelText: 'No, Cancel',
      onConfirm: () => {
        setTeamMembers((prev) => prev.filter((m) => m.id !== id));
        setAboutAutoSavedTime('Auto-saved just now');
        showToast(`Removed ${name} from leadership`);
      },
    });
  };

  const handleLogout = async () => {
    try {
      await api.post('/api/admin/logout').catch(() => null);
    } finally {
      localStorage.removeItem('adminToken');
      localStorage.removeItem('zinmatt_admin_token');
      localStorage.removeItem('token');
      localStorage.removeItem('zinmatt_admin_user');
      navigate('/admin-login', { replace: true });
    }
  };

  const refreshStats = async () => {
    try {
      const res = await api.get('/api/admin/stats');
      if (res?.stats) setStats(res.stats);
    } catch {
      // Ignore transient stats refresh errors
    }
  };

  // Toggle record status (Pending <-> Approved / Replied) with real API sync
  const toggleRecordStatus = async (item) => {
    const isVolunteer = item.type === 'Volunteer';
    const isApproved = (item.status || '').toLowerCase() === 'approved';
    const nextStatus = isApproved ? 'Pending' : 'Approved';
    const targetId = item._id || item.id;

    try {
      if (targetId) {
        if (isVolunteer) {
          await api.patch(`/api/admin/volunteers/${targetId}`, { status: nextStatus });
        } else {
          await api.patch(`/api/admin/inquiries/${targetId}`, { status: nextStatus });
        }
      }
      setRecords((prev) =>
        prev.map((rec) => ((rec._id || rec.id) === targetId ? { ...rec, status: nextStatus } : rec))
      );
      refreshStats();
      showToast(`Status updated to ${nextStatus} for ${item.name}`);
    } catch (err) {
      showToast(`Failed to update status: ${err.message || 'Server error'}`);
    }
  };

  // Explicit Volunteer status update (Approve / Reject / Pending)
  const updateVolunteerStatus = async (item, nextStatus) => {
    const targetId = item._id || item.id;
    try {
      if (targetId) {
        await api.patch(`/api/admin/volunteers/${targetId}`, { status: nextStatus });
      }
      setRecords((prev) =>
        prev.map((rec) => ((rec._id || rec.id) === targetId ? { ...rec, status: nextStatus } : rec))
      );
      refreshStats();
      showToast(`Volunteer "${item.name}" marked as ${nextStatus}`);
    } catch (err) {
      showToast(`Failed to update volunteer status: ${err.message || 'Server error'}`);
    }
  };

  // Delete Volunteer
  const handleDeleteVolunteer = (item) => {
    const targetId = item._id || item.id;
    confirmDelete({
      title: 'Delete Volunteer Application',
      itemName: item.name || 'this volunteer',
      confirmText: 'Yes, Delete',
      cancelText: 'No, Cancel',
      onConfirm: async () => {
        try {
          if (targetId) {
            await api.delete(`/api/admin/volunteers/${targetId}`);
          }
          setRecords((prev) => prev.filter((rec) => (rec._id || rec.id) !== targetId));
          refreshStats();
          showToast(`Deleted volunteer "${item.name}" from MongoDB`);
        } catch (err) {
          showToast(`Failed to delete volunteer: ${err.message || 'Server error'}`);
        }
      },
    });
  };

  // Delete Inquiry
  const handleDeleteInquiry = (item) => {
    const targetId = item._id || item.id;
    confirmDelete({
      title: 'Delete Enquiry',
      itemName: item.name || 'this enquiry',
      confirmText: 'Yes, Delete',
      cancelText: 'No, Cancel',
      onConfirm: async () => {
        try {
          if (targetId) {
            await api.delete(`/api/admin/contact-messages/${targetId}`);
          }
          setRecords((prev) => prev.filter((rec) => (rec._id || rec.id) !== targetId));
          if (selectedInquiry && (selectedInquiry._id || selectedInquiry.id) === targetId) {
            setSelectedInquiry(null);
          }
          refreshStats();
          showToast(`Deleted enquiry from "${item.name}"`);
        } catch (err) {
          showToast(`Failed to delete enquiry: ${err.message || 'Server error'}`);
        }
      },
    });
  };

  // Toggle Donation status (pending <-> paid)
  const toggleDonationStatus = async (donation) => {
    const isPaid = donation.status === 'paid' || donation.status === 'verified';
    const nextStatus = isPaid ? 'pending' : 'paid';
    try {
      if (donation._id) {
        await api.patch(`/api/admin/donations/${donation._id}`, { status: nextStatus });
      }
      setDonations((prev) =>
        prev.map((d) => (d._id === donation._id ? { ...d, status: nextStatus } : d))
      );
      refreshStats();
      showToast(`Donation ${donation.razorpayPaymentId || donation.referenceId || ''} marked as ${nextStatus.toUpperCase()}`);
    } catch (err) {
      showToast(`Failed to update donation: ${err.message || 'Server error'}`);
    }
  };

  // Delete Donation
  const handleDeleteDonation = async (id, donorInfo) => {
    confirmDelete({
      title: 'Delete Donation Record',
      itemName: donorInfo || 'this donation record',
      confirmText: 'Yes, Delete',
      cancelText: 'No, Cancel',
      onConfirm: async () => {
        try {
          await api.delete(`/api/admin/donations/${id}`);
          setDonations((prev) => prev.filter((d) => d._id !== id));
          refreshStats();
          showToast('Donation record deleted from MongoDB.');
        } catch (err) {
          showToast(`Failed to delete donation: ${err.message || 'Server error'}`);
        }
      },
    });
  };

  // Save edited initiative with backend persistence
  const handleSaveInitiative = async (e) => {
    e.preventDefault();
    if (!editingInitiative) return;

    const targetId = editingInitiative._id || editingInitiative.id;

    try {
      await api.put(`/api/admin/initiatives/${targetId}`, {
        title: editingInitiative.title,
        subtitle: editingInitiative.subtitle,
        description: editingInitiative.description || editingInitiative.subtitle,
        metricLabel: editingInitiative.beneficiaries,
        targetPercent: Number(editingInitiative.targetPercent),
        imageUrl: editingInitiative.image,
        tag: editingInitiative.tag,
        tags: editingInitiative.tags,
        visible: editingInitiative.visible !== false,
      });

      setInitiatives((prev) =>
        prev.map((init) => ((init._id || init.id) === targetId ? editingInitiative : init))
      );
      setEditingInitiative(null);
      refreshStats();
      showToast(`Updated "${editingInitiative.title}" & saved to MongoDB!`);
    } catch (err) {
      showToast(`Failed to update initiative: ${err.message || 'Server error'}`);
    }
  };

  const toggleInitiativeVisibility = async (id) => {
    const target = initiatives.find((item) => item.id === id || item._id === id);
    if (!target) return;
    const targetId = target._id || target.id;
    const nextVisible = target.visible === false ? true : false;
    const nextStatus = nextVisible ? 'Published' : 'Draft';

    try {
      await api.put(`/api/admin/initiatives/${targetId}`, {
        visible: nextVisible,
        status: nextStatus,
      });
      setInitiatives((prev) =>
        prev.map((item) =>
          (item._id || item.id) === targetId
            ? { ...item, visible: nextVisible, status: nextStatus }
            : item
        )
      );
      refreshStats();
      showToast(`"${target.title}" is now ${nextVisible ? 'Live on public website' : 'Draft'}`);
    } catch (err) {
      showToast(`Failed to update visibility: ${err.message || 'Server error'}`);
    }
  };

  const handleReorderInitiatives = () => {
    setInitiatives((prev) => {
      const reversed = [...prev].reverse();
      showToast('Initiatives cards order adjusted!');
      return reversed;
    });
  };

  const handleSaveInitiativeOrder = async () => {
    try {
      await Promise.all(
        initiatives.map((init, idx) =>
          api.put(`/api/admin/initiatives/${init._id || init.id}`, {
            sortOrder: idx,
          })
        )
      );
      showToast('Initiatives synced with MongoDB!');
    } catch (err) {
      showToast(`Failed to sync initiatives: ${err.message || 'Server error'}`);
    }
  };

  const handleAddInitiative = async (e) => {
    e.preventDefault();
    if (!newInitiativeForm.title.trim()) {
      showToast('Please enter an initiative title');
      return;
    }
    const tagsArray = newInitiativeForm.tags
      ? typeof newInitiativeForm.tags === 'string'
        ? newInitiativeForm.tags.split(',').map((t) => t.trim()).filter(Boolean)
        : newInitiativeForm.tags
      : [];

    try {
      const res = await api.post('/api/admin/initiatives', {
        title: newInitiativeForm.title.trim(),
        subtitle: newInitiativeForm.subtitle.trim() || 'Community Action',
        description: newInitiativeForm.description.trim() || newInitiativeForm.subtitle.trim(),
        tag: tagsArray[0] || 'Community',
        tags: tagsArray,
        metricLabel: newInitiativeForm.beneficiaries.trim() || '500+ Beneficiaries',
        targetPercent: Number(newInitiativeForm.targetPercent) || 80,
        imageUrl: newInitiativeForm.image.trim(),
        visible: newInitiativeForm.visible !== false,
      });

      const saved = res?.initiative;
      if (saved) {
        const mapped = {
          id: saved._id,
          _id: saved._id,
          title: saved.title,
          subtitle: saved.subtitle,
          tag: saved.tag,
          tags: saved.tags || tagsArray,
          beneficiaries: saved.metricLabel,
          targetPercent: saved.targetPercent,
          image: saved.imageUrl,
          description: saved.description || saved.subtitle,
          visible: saved.visible !== false,
          status: saved.status || (saved.visible !== false ? 'Published' : 'Draft'),
        };
        setInitiatives((prev) => [mapped, ...prev]);
      }

      setIsAddInitiativeModalOpen(false);
      setNewInitiativeForm({
        title: '',
        subtitle: '',
        description: '',
        tags: '',
        beneficiaries: '',
        targetPercent: 80,
        image: '',
        visible: true,
      });
      refreshStats();
      showToast(`New cause "${newInitiativeForm.title}" saved to MongoDB!`);
    } catch (err) {
      showToast(`Failed to add initiative: ${err.message || 'Server error'}`);
    }
  };

  // Handle new photo upload with backend persistence
  const handleAddPhoto = async (e) => {
    e.preventDefault();
    if (!newPhotoUrl.trim()) return;

    try {
      const res = await api.post('/api/admin/gallery', {
        title: newPhotoCaption.trim() || 'Field Activity Update',
        description: newPhotoDesc.trim(),
        category: newPhotoCategory,
        imageUrl: newPhotoUrl.trim(),
        isPinned: Boolean(newPhotoFeatured),
        location: 'Field Center',
      });

      const item = res?.item;
      if (item) {
        const newEntry = {
          id: item._id,
          _id: item._id,
          url: item.imageUrl,
          caption: item.title,
          title: item.title,
          description: item.description || '',
          category: item.category || 'Field Mission',
          isPinned: Boolean(item.isPinned),
          views: item.views || 0,
          createdAt: item.createdAt,
        };
        setGalleryPhotos((prev) => [newEntry, ...prev]);
        if (newEntry.isPinned) {
          setPinnedGalleryPhotos((prev) => [newEntry, ...prev]);
        }
      }

      setIsUploadModalOpen(false);
      setNewPhotoUrl('');
      setNewPhotoCaption('');
      setNewPhotoDesc('');
      setNewPhotoFeatured(false);
      refreshStats();
      showToast('New field photo published & saved to MongoDB!');
    } catch (err) {
      showToast(`Failed to upload photo: ${err.message || 'Server error'}`);
    }
  };

  const handleSaveAndPublishGallery = async () => {
    try {
      const cleanCategories = Array.isArray(galleryConfig?.categories)
        ? galleryConfig.categories.map((c) => String(c || '').trim()).filter(Boolean)
        : [];
      const payload = {
        hero: galleryConfig?.hero || {},
        categories: cleanCategories,
        snapshotsSection: galleryConfig?.snapshotsSection || {},
        bottomCta: galleryConfig?.bottomCta || {},
      };
      const res = await api.put('/api/admin/gallery-config', payload);
      if (res?.config) setGalleryConfig(res.config);
      showToast('Gallery CMS configuration published live & saved to MongoDB!');
    } catch (e) {
      showToast(`Failed to save Gallery configuration: ${e.message || 'Server error'}`);
    }
  };

  // Handle photo deletion
  const handleDeletePhoto = async (photo) => {
    const photoName = photo.caption || photo.title || 'this photo';
    const targetId = photo._id || photo.id;
    confirmDelete({
      title: 'Delete Gallery Photo',
      itemName: photoName,
      confirmText: 'Yes, Delete',
      cancelText: 'No, Cancel',
      onConfirm: async () => {
        try {
          if (targetId) {
            await api.delete(`/api/admin/gallery/${targetId}`);
          }
          setGalleryPhotos((prev) => prev.filter((p) => (p._id || p.id) !== targetId));
          setPinnedGalleryPhotos((prev) => prev.filter((p) => (p._id || p.id) !== targetId));
          refreshStats();
          showToast('Photo deleted from MongoDB gallery');
        } catch (err) {
          showToast(`Failed to delete photo: ${err.message || 'Server error'}`);
        }
      },
    });
  };

  const togglePinPhoto = async (id) => {
    const target = galleryPhotos.find((p) => p.id === id || p._id === id);
    if (!target) return;
    const targetId = target._id || target.id;
    const nextPinned = !target.isPinned;

    try {
      await api.put(`/api/admin/gallery/${targetId}`, { isPinned: nextPinned });
      setGalleryPhotos((prev) =>
        prev.map((p) =>
          (p._id || p.id) === targetId
            ? { ...p, isPinned: nextPinned, badge: nextPinned ? 'Hero Pinned' : 'Standard' }
            : p
        )
      );
      if (nextPinned) {
        setPinnedGalleryPhotos((prevPins) => [
          { ...target, isPinned: true },
          ...prevPins.filter((pin) => (pin._id || pin.id) !== targetId),
        ]);
      } else {
        setPinnedGalleryPhotos((prevPins) =>
          prevPins.filter((pin) => (pin._id || pin.id) !== targetId)
        );
      }
      showToast(`Photo "${target.caption || target.title}" ${nextPinned ? 'pinned' : 'unpinned'}`);
    } catch (err) {
      showToast(`Failed to update pin status: ${err.message || 'Server error'}`);
    }
  };

  const handleUnpinPhoto = async (pinId) => {
    try {
      await api.put(`/api/admin/gallery/${pinId}`, { isPinned: false });
      setPinnedGalleryPhotos((prev) => prev.filter((p) => (p._id || p.id) !== pinId));
      setGalleryPhotos((prev) =>
        prev.map((p) =>
          (p._id || p.id) === pinId ? { ...p, isPinned: false, badge: 'Standard' } : p
        )
      );
      showToast('Photo unpinned from highlights');
    } catch (err) {
      showToast(`Failed to unpin photo: ${err.message || 'Server error'}`);
    }
  };

  const handlePinAnotherPhoto = () => {
    const unpinned = galleryPhotos.find((p) => !p.isPinned);
    if (unpinned) {
      togglePinPhoto(unpinned._id || unpinned.id);
    } else {
      showToast('All available gallery photos are currently pinned!');
    }
  };

  const handleBatchSelectAll = () => {
    showToast(`Selected ${filteredGalleryPhotos.length} photos`);
  };

  const handleDiscardGalleryChanges = async () => {
    try {
      const res = await api.get('/api/admin/gallery');
      if (Array.isArray(res?.items)) {
        const mappedPhotos = res.items.map((item) => ({
          id: item._id,
          _id: item._id,
          url: item.imageUrl,
          caption: item.title,
          category: item.category || 'Field Mission',
          isPinned: Boolean(item.isPinned),
          views: item.views || 0,
          createdAt: item.createdAt,
        }));
        setGalleryPhotos(mappedPhotos);
        setPinnedGalleryPhotos(mappedPhotos.filter((p) => p.isPinned));
      }
      showToast('Gallery reloaded from MongoDB');
    } catch (err) {
      showToast(`Failed to reload gallery: ${err.message || 'Server error'}`);
    }
  };

  const handleSaveEditedPhoto = async (e) => {
    e.preventDefault();
    if (!editingGalleryPhoto) return;
    const targetId = editingGalleryPhoto._id || editingGalleryPhoto.id;
    try {
      await api.put(`/api/admin/gallery/${targetId}`, {
        title: editingGalleryPhoto.caption || editingGalleryPhoto.title,
        description: editingGalleryPhoto.description || '',
        category: editingGalleryPhoto.category,
        imageUrl: editingGalleryPhoto.url,
        isPinned: Boolean(editingGalleryPhoto.isPinned),
      });
      setGalleryPhotos((prev) =>
        prev.map((p) => ((p._id || p.id) === targetId ? editingGalleryPhoto : p))
      );
      setEditingGalleryPhoto(null);
      showToast(`Updated "${editingGalleryPhoto.caption || editingGalleryPhoto.title}" in MongoDB`);
    } catch (err) {
      showToast(`Failed to update photo: ${err.message || 'Server error'}`);
    }
  };

  const handleDropFile = (e) => {
    e.preventDefault();
    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      const file = files[0];
      const reader = new FileReader();
      reader.onload = (uploadEvent) => {
        setNewPhotoUrl(uploadEvent.target.result);
        setNewPhotoCaption(file.name.replace(/\.[^/.]+$/, ''));
        setIsUploadModalOpen(true);
      };
      reader.readAsDataURL(file);
    }
  };

  // Handle new update posting
  const handlePostUpdate = (e) => {
    e.preventDefault();
    if (!newUpdateTitle.trim()) return;
    setIsNewUpdateModalOpen(false);
    setNewUpdateTitle('');
    setNewUpdateDesc('');
    showToast('Field status update posted across dashboard!');
  };

  // =========================================================================
  // OUR IMPACT MANAGER STATE & HANDLERS
  // =========================================================================
  const defaultReportingControls = {
    countUpAnimation: true,
    showCommitments: false,
    showCommunityVoices: true,
  };

  const [impactConfig, setImpactConfig] = useState({});
  const [impactMetrics, setImpactMetrics] = useState([]);
  const [impactQuotes, setImpactQuotes] = useState([]);
  const [impactDisplayMode, setImpactDisplayMode] = useState('numbers'); // 'numbers' | 'goals'
  const [impactReportingControls, setImpactReportingControls] = useState(defaultReportingControls);

  const [isAddQuoteModalOpen, setIsAddQuoteModalOpen] = useState(false);
  const [editingQuote, setEditingQuote] = useState(null);
  const [newQuoteForm, setNewQuoteForm] = useState({
    name: '',
    role: 'Community Volunteer',
    quote: '',
    avatar: '',
  });

  const handleMetricChange = (id, field, value) => {
    setImpactMetrics((prev) =>
      prev.map((m) => (m.id === id ? { ...m, [field]: value } : m))
    );
  };

  const toggleMetricEnabled = (id) => {
    setImpactMetrics((prev) =>
      prev.map((m) => {
        if (m.id === id) {
          const nextState = !m.enabled;
          showToast(`"${m.title}" is now ${nextState ? 'visible' : 'hidden'} on public site`);
          return { ...m, enabled: nextState };
        }
        return m;
      })
    );
  };

  const toggleReportingControl = (key) => {
    setImpactReportingControls((prev) => {
      const updated = { ...prev, [key]: !prev[key] };
      showToast('Reporting control updated');
      return updated;
    });
  };

  const handleSaveAndPublishImpact = async () => {
    try {
      const resolvedCards =
        impactConfig?.missionAction?.cards !== undefined
          ? impactConfig.missionAction.cards
          : Array.isArray(impactConfig?.actionCards)
          ? impactConfig.actionCards
          : [];
      const resolvedVoices =
        impactConfig?.voicesSection?.quotes !== undefined
          ? impactConfig.voicesSection.quotes
          : impactQuotes;
      const cleanBullets = Array.isArray(impactConfig?.transparencySection?.bullets)
        ? impactConfig.transparencySection.bullets.map((b) => String(b || '').trim()).filter(Boolean)
        : [];

      const payload = {
        hero: impactConfig?.hero || {},
        displayMode: impactDisplayMode || 'verified',
        counters: impactMetrics,
        actionCards: resolvedCards,
        missionAction: {
          ...(impactConfig?.missionAction || {}),
          cards: resolvedCards,
        },
        quotes: resolvedVoices,
        voicesSection: {
          ...(impactConfig?.voicesSection || {}),
          quotes: resolvedVoices,
        },
        transparencySection: {
          ...(impactConfig?.transparencySection || {}),
          bullets: cleanBullets,
        },
        bottomCta: impactConfig?.bottomCta || {},
        reportingControls: impactReportingControls,
      };

      const res = await api.put('/api/admin/impact-config', payload);
      if (res?.config) setImpactConfig(res.config);
      showToast('Our Impact CMS configuration published live & saved to MongoDB!');
    } catch (e) {
      console.error('Impact config save error:', e);
      showToast(`Failed to save Our Impact to MongoDB: ${e.message || 'Server error'}`);
    }
  };

  const handleDiscardImpactChanges = async () => {
    try {
      const res = await api.get('/api/admin/impact-config');
      if (res?.config) {
        setImpactMetrics(Array.isArray(res.config.counters) ? res.config.counters : []);
        setImpactQuotes(Array.isArray(res.config.quotes) ? res.config.quotes : []);
        if (res.config.reportingControls) {
          setImpactReportingControls({ ...defaultReportingControls, ...res.config.reportingControls });
        }
        if (res.config.displayMode) setImpactDisplayMode(res.config.displayMode);
      }
      showToast('Reverted Our Impact to latest MongoDB configuration.');
    } catch {
      showToast('Failed to reload Our Impact configuration.');
    }
  };

  const handleAddQuote = (e) => {
    e.preventDefault();
    if (!newQuoteForm.name || !newQuoteForm.quote) {
      showToast('Please provide both name and quote text');
      return;
    }
    const newQuote = {
      id: `quote-${Date.now()}`,
      name: newQuoteForm.name,
      role: newQuoteForm.role || 'Community Supporter',
      quote: newQuoteForm.quote,
      avatar: newQuoteForm.avatar.trim(),
    };
    setImpactQuotes((prev) => [newQuote, ...prev]);
    setNewQuoteForm({ name: '', role: 'Community Volunteer', quote: '', avatar: '' });
    setIsAddQuoteModalOpen(false);
    showToast(`Added quote from "${newQuote.name}"`);
  };

  const handleSaveEditedQuote = (e) => {
    e.preventDefault();
    if (!editingQuote) return;
    setImpactQuotes((prev) =>
      prev.map((q) => (q.id === editingQuote.id ? editingQuote : q))
    );
    setEditingQuote(null);
    showToast(`Updated quote for "${editingQuote.name}"`);
  };

  const handleDeleteQuote = (id, name) => {
    confirmDelete({
      title: 'Delete Community Quote',
      itemName: name ? `Quote by ${name}` : 'this quote',
      confirmText: 'Yes, Delete',
      cancelText: 'No, Cancel',
      onConfirm: () => {
        setImpactQuotes((prev) => prev.filter((q) => q.id !== id));
        showToast(`Deleted quote by ${name}`);
      },
    });
  };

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

  // Filtered records
  const filteredRecords = records.filter((rec) => {
    const matchesFilter =
      activeFilter === 'all'
        ? true
        : activeFilter === 'volunteers'
        ? rec.type.toLowerCase() === 'volunteer'
        : rec.type.toLowerCase() === 'enquiry';

    const matchesSearch =
      searchQuery.trim() === ''
        ? true
        : rec.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          rec.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
          rec.initiative.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesFilter && matchesSearch;
  });

  // Filtered donations
  const filteredDonations = donations.filter((don) => {
    const st = (don.status || 'pending').toLowerCase();
    const matchesFilter =
      donationFilter === 'all' ? true : st === donationFilter.toLowerCase();
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      q === ''
        ? true
        : (don.donorName || don.fullName || '').toLowerCase().includes(q) ||
          (don.email || '').toLowerCase().includes(q) ||
          (don.razorpayPaymentId || '').toLowerCase().includes(q) ||
          (don.referenceId || '').toLowerCase().includes(q) ||
          (don.cause || '').toLowerCase().includes(q);

    return matchesFilter && matchesSearch;
  });

  // Filtered and sorted gallery photos
  const filteredGalleryPhotos = galleryPhotos
    .filter((photo) => {
      const matchesCategory =
        galleryCategoryFilter === 'all'
          ? true
          : (photo.category || '').toLowerCase() === galleryCategoryFilter.toLowerCase();
      const matchesSearch =
        gallerySearchQuery.trim() === ''
          ? true
          : (photo.caption || photo.title || '').toLowerCase().includes(gallerySearchQuery.toLowerCase()) ||
            (photo.category || '').toLowerCase().includes(gallerySearchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    })
    .sort((a, b) => {
      if (gallerySortBy === 'alpha') {
        return (a.caption || a.title || '').localeCompare(b.caption || b.title || '');
      }
      if (gallerySortBy === 'oldest') {
        return (a.id || '').localeCompare(b.id || '');
      }
      return (b.id || '').localeCompare(a.id || '');
    });

  // Filtered volunteers for Get Involved tab
  const filteredVolunteers = records
    .filter((r) => r.type === 'Volunteer')
    .filter((vol) => {
      const matchesStatus =
        volunteerStatusFilter === 'all'
          ? true
          : (vol.status || '').toLowerCase() === volunteerStatusFilter.toLowerCase();
      const matchesSearch =
        volunteerSearchQuery.trim() === ''
          ? true
          : (vol.name || '').toLowerCase().includes(volunteerSearchQuery.toLowerCase()) ||
            (vol.initiative || vol.preferredCause || '').toLowerCase().includes(volunteerSearchQuery.toLowerCase()) ||
            (vol.email || '').toLowerCase().includes(volunteerSearchQuery.toLowerCase());
      return matchesStatus && matchesSearch;
    });

  const handleAddVolunteerSubmit = async (e) => {
    e.preventDefault();
    if (!newVolunteerForm.fullName || !newVolunteerForm.email) {
      showToast('Please provide applicant full name and email');
      return;
    }

    try {
      const res = await api.post('/api/admin/volunteers', {
        fullName: newVolunteerForm.fullName,
        email: newVolunteerForm.email,
        phone: newVolunteerForm.phone,
        city: newVolunteerForm.city,
        preferredInitiative: newVolunteerForm.preferredInitiative,
        availability: newVolunteerForm.availability,
        message: newVolunteerForm.message,
      });

      const v = res?.volunteer;
      if (v) {
        const initials = (v.fullName || 'V')
          .split(' ')
          .filter(Boolean)
          .map((n) => n[0])
          .join('')
          .slice(0, 2)
          .toUpperCase();

        const newVolRecord = {
          id: v._id,
          _id: v._id,
          name: v.fullName,
          email: v.email,
          phone: v.phone || 'Not Provided',
          city: v.city || '',
          initials,
          initiative: v.preferredInitiative || 'Free Education',
          preferredCause: v.preferredInitiative || 'Free Education',
          type: 'Volunteer',
          status: v.status || 'Pending',
          createdAt: v.createdAt,
          date: v.createdAt
            ? new Date(v.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
            : '—',
          message: v.message || 'Grassroots volunteer application.',
          availability: v.availability || '',
        };
        setRecords((prev) => [newVolRecord, ...prev]);
      }

      setIsAddVolunteerModalOpen(false);
      setNewVolunteerForm({
        fullName: '',
        email: '',
        phone: '',
        city: 'New Delhi',
        preferredInitiative: 'Free Education',
        availability: 'Weekends',
        message: '',
      });
      refreshStats();
      showToast(`Volunteer application for "${newVolunteerForm.fullName}" saved to MongoDB!`);
    } catch (err) {
      showToast(`Failed to create volunteer: ${err.message || 'Server error'}`);
    }
  };

  const toggleVolunteerRegSetting = async (key) => {
    const next = { ...volunteerRegistrationSettings, [key]: !volunteerRegistrationSettings[key] };
    setVolunteerRegistrationSettings(next);
    setGetInvolvedConfig((prev) => ({ ...(prev || {}), settings: next }));
    try {
      const res = await api.put('/api/admin/get-involved-config', {
        ...(getInvolvedConfig || {}),
        participationCards,
        settings: next,
      });
      if (res?.config) setGetInvolvedConfig(res.config);
      showToast('Registration setting updated & saved to MongoDB');
    } catch (err) {
      showToast(`Failed to save setting: ${err.message || 'Server error'}`);
    }
  };

  const refreshVolunteers = async (silent = false) => {
    try {
      const res = await api.get('/api/admin/volunteers');
      if (Array.isArray(res?.volunteers)) {
        const mappedVolunteers = res.volunteers.map((v) => ({
          id: v._id,
          _id: v._id,
          name: v.fullName || 'Volunteer',
          email: v.email,
          phone: v.mobile || v.phone || 'Not Provided',
          city: v.city || '',
          pinCode: v.pinCode || '',
          availability: v.availability || '',
          initials: (v.fullName || 'V')
            .split(' ')
            .filter(Boolean)
            .map((p) => p[0])
            .join('')
            .slice(0, 2)
            .toUpperCase(),
          initiative: v.preferredCause || v.preferredInitiative || 'General Volunteer',
          preferredCause: v.preferredCause || v.preferredInitiative || 'General Volunteer',
          type: 'Volunteer',
          status: v.status || 'pending',
          createdAt: v.createdAt,
          date: v.createdAt
            ? new Date(v.createdAt).toLocaleDateString('en-IN', {
                day: 'numeric',
                month: 'short',
              })
            : '—',
          message: v.note || v.message || 'Grassroots volunteer application.',
        }));
        setRecords((prev) => {
          const enquiriesOnly = prev.filter((r) => r.type === 'Enquiry');
          return [...mappedVolunteers, ...enquiriesOnly];
        });
      }
      refreshStats();
      if (!silent) showToast('Volunteer applications refreshed from MongoDB.');
    } catch {
      if (!silent) showToast('Failed to refresh volunteer applications.');
    }
  };

  const handleSaveParticipationCardSubmit = async (e) => {
    e.preventDefault();
    if (!editingParticipationCard) return;
    const next = participationCards.map((c) =>
      c.id === editingParticipationCard.id ? editingParticipationCard : c
    );
    try {
      await api.put('/api/admin/get-involved-config', {
        participationCards: next,
        settings: volunteerRegistrationSettings,
      });
      setParticipationCards(next);
      setEditingParticipationCard(null);
      showToast(`Updated "${editingParticipationCard.title}" & saved to MongoDB!`);
    } catch (err) {
      showToast(`Failed to update participation card: ${err.message || 'Server error'}`);
    }
  };

  const handleDiscardVolunteerSettings = async () => {
    try {
      const res = await api.get('/api/admin/get-involved-config');
      if (res?.config) {
        setParticipationCards(Array.isArray(res.config.participationCards) ? res.config.participationCards : []);
        setVolunteerRegistrationSettings({ ...defaultRegistrationSettings, ...(res.config.settings || {}) });
      }
      showToast('Get Involved reloaded from MongoDB');
    } catch {
      showToast('Failed to reload Get Involved configuration');
    }
  };

  const handleExportVolunteerCSV = () => {
    const rows = filteredVolunteers;
    if (!rows.length) {
      showToast('No volunteer applications to export');
      return;
    }
    const headers = ['Applicant Name', 'Email', 'Phone', 'Initiative / Cause', 'Applied Date', 'Status'];
    const csvContent = [
      headers.join(','),
      ...rows.map((r) =>
        [
          `"${(r.name || '').replace(/"/g, '""')}"`,
          `"${(r.email || '').replace(/"/g, '""')}"`,
          `"${(r.phone || '').replace(/"/g, '""')}"`,
          `"${(r.initiative || r.preferredCause || '').replace(/"/g, '""')}"`,
          `"${(r.date || '').replace(/"/g, '""')}"`,
          `"${(r.status || '').replace(/"/g, '""')}"`,
        ].join(',')
      ),
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `zinmatt_volunteers_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Volunteer applications exported as CSV!');
  };

  // Contact Us Enquiries Filtering & Handlers
  const allInquiries = records.filter((r) => r.type === 'Enquiry');
  const unreadCount = allInquiries.filter((r) => {
    const s = (r.status || '').toLowerCase();
    return s === 'unread' || s === 'pending';
  }).length;
  const repliedCount = allInquiries.filter(
    (r) => (r.status || '').toLowerCase() === 'replied'
  ).length;
  const archivedCount = allInquiries.filter((r) => {
    const s = (r.status || '').toLowerCase();
    return s === 'archived' || s === 'resolved';
  }).length;

  const filteredInquiries = allInquiries.filter((enq) => {
    const rawStatus = (enq.status || '').toLowerCase();
    const statusNormalized =
      rawStatus === 'pending'
        ? 'unread'
        : rawStatus === 'resolved'
        ? 'archived'
        : rawStatus;

    const matchesFilter =
      inquiryFilter === 'all' ? true : statusNormalized === inquiryFilter;

    const matchesSearch =
      inquirySearchQuery.trim() === ''
        ? true
        : (enq.name || '').toLowerCase().includes(inquirySearchQuery.toLowerCase()) ||
          (enq.email || '').toLowerCase().includes(inquirySearchQuery.toLowerCase()) ||
          (enq.topic || enq.initiative || '')
            .toLowerCase()
            .includes(inquirySearchQuery.toLowerCase()) ||
          (enq.message || '').toLowerCase().includes(inquirySearchQuery.toLowerCase());

    return matchesFilter && matchesSearch;
  });

  const inquiriesPerPage = 8;
  const totalInquiryPages = Math.max(1, Math.ceil(filteredInquiries.length / inquiriesPerPage));
  const paginatedInquiries = filteredInquiries.slice(
    (inquiryPage - 1) * inquiriesPerPage,
    inquiryPage * inquiriesPerPage
  );

  const toggleInquiryStatus = async (item, targetStatus) => {
    const cur = (item.status || '').toLowerCase();
    const nextStatus =
      targetStatus || (cur === 'unread' || cur === 'pending' ? 'replied' : 'unread');

    setRecords((prev) =>
      prev.map((rec) => (rec.id === item.id ? { ...rec, status: nextStatus } : rec))
    );

    if (selectedInquiry && selectedInquiry.id === item.id) {
      setSelectedInquiry((prev) => ({ ...prev, status: nextStatus }));
    }

    showToast(`Enquiry from ${item.name} marked as ${nextStatus}`);

    try {
      await api.patch(`/api/admin/contact-messages/${item.id}`, {
        status: nextStatus,
      });
      refreshStats();
    } catch (err) {
      console.warn('[Update Inquiry Status Warning]', err.message);
    }
  };

  const refreshContactMessages = async (silent = false) => {
    try {
      const res = await api
        .get('/api/admin/contact-messages')
        .catch(() => api.get('/api/admin/inquiries'));
      const list = res?.messages || res?.inquiries;
      if (Array.isArray(list)) {
        const mappedInquiries = list.map((inq) => ({
          id: inq._id,
          _id: inq._id,
          name: inq.fullName || 'Enquiry',
          email: inq.email,
          phone: inq.phone || 'Not Provided',
          initials: (inq.fullName || 'E')
            .split(' ')
            .filter(Boolean)
            .map((p) => p[0])
            .join('')
            .slice(0, 2)
            .toUpperCase(),
          initiative: inq.topic || 'General Inquiry',
          topic: inq.topic || 'General Inquiry',
          type: 'Enquiry',
          status: inq.status || 'unread',
          createdAt: inq.createdAt,
          date: inq.createdAt
            ? new Date(inq.createdAt).toLocaleDateString('en-IN', {
                day: 'numeric',
                month: 'short',
              })
            : '—',
          message: inq.message,
        }));
        setRecords((prev) => {
          const volunteersOnly = prev.filter((r) => r.type === 'Volunteer');
          return [...volunteersOnly, ...mappedInquiries];
        });
      }
      refreshStats();
      if (!silent) showToast('Enquiries inbox refreshed from MongoDB.');
    } catch {
      if (!silent) showToast('Failed to refresh enquiries inbox.');
    }
  };

  const handleReplyToInquiry = async (e) => {
    e.preventDefault();
    if (!selectedInquiry) return;
    if (!replyDraft.trim()) {
      showToast('Please enter a response message.');
      return;
    }

    await toggleInquiryStatus(selectedInquiry, 'Replied');
    showToast(`Reply sent to ${selectedInquiry.email}!`);
    setReplyDraft('');
    setSelectedInquiry(null);
  };

  const handleExportInquiriesCSV = () => {
    const rows = filteredInquiries;
    if (!rows.length) {
      showToast('No enquiries found to export.');
      return;
    }
    const headers = ['Sender Name', 'Email', 'Phone', 'Topic', 'Date', 'Status', 'Message'];
    const csvContent = [
      headers.join(','),
      ...rows.map((r) =>
        [
          `"${(r.name || '').replace(/"/g, '""')}"`,
          `"${(r.email || '').replace(/"/g, '""')}"`,
          `"${(r.phone || '').replace(/"/g, '""')}"`,
          `"${(r.topic || r.initiative || '').replace(/"/g, '""')}"`,
          `"${(r.date || '').replace(/"/g, '""')}"`,
          `"${(r.status || '').replace(/"/g, '""')}"`,
          `"${(r.message || '').replace(/"/g, '""')}"`,
        ].join(',')
      ),
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `zinmatt_enquiries_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast(`Exported ${rows.length} enquiries to CSV!`);
  };

  const handleSaveAndPublishContact = async () => {
    try {
      const payload = {
        hero: contactConfig?.hero || {},
        generalSupport: contactConfig?.generalSupport || {},
        messageSection: contactConfig?.messageSection || {},
        regionalOffices: {
          ...(contactConfig?.regionalOffices || {}),
          fullAddress:
            contactConfig?.regionalOffices?.fullAddress ?? publicContactInfo.address,
          gpsCoordinates:
            contactConfig?.regionalOffices?.gpsCoordinates ?? publicContactInfo.coordinates,
          officeLabel:
            contactConfig?.regionalOffices?.officeLabel ??
            (publicContactInfo.gpsLabel || 'Active GPS Pin on Public Map'),
        },
        publicInfo: {
          email: publicContactInfo.email,
          phone: publicContactInfo.phone,
          address: publicContactInfo.address,
          mapPin: {
            coordinates: publicContactInfo.coordinates,
            label: publicContactInfo.gpsLabel || 'Active GPS Pin on Public Map',
          },
        },
        channels: Object.fromEntries(
          Object.entries(socialChannels || {}).map(([k, v]) => [
            k,
            {
              handle: typeof v === 'string' ? v : v?.handle || '',
              enabled: typeof v === 'string' ? true : Boolean(v?.enabled),
            },
          ])
        ),
        securityAlerts: securityAlerts,
      };

      const res = await api.put('/api/admin/contact-config', payload);
      if (res?.config) {
        setContactConfig(res.config);
      }
      setAutoSavedTime('Saved to MongoDB');
      showToast('Contact Us settings saved and published to live website & MongoDB!');
    } catch (e) {
      console.error('Contact config save error:', e);
      showToast(`Failed to save Contact Us to MongoDB: ${e.message || 'Server error'}`);
    }
  };

  const handleDiscardContactChanges = async () => {
    try {
      const res = await api.get('/api/admin/contact-config');
      if (res?.config) {
        const c = res.config;
        setContactConfig(c);
        setPublicContactInfo({
          email: c.publicInfo?.email || '',
          phone: c.publicInfo?.phone || '',
          address: c.publicInfo?.address || '',
          coordinates: c.publicInfo?.mapPin?.coordinates || '',
          gpsLabel: c.publicInfo?.mapPin?.label || '',
        });
        if (c.channels) {
          setSocialChannels(c.channels);
        }
        if (c.securityAlerts) setSecurityAlerts({ ...defaultSecurityAlerts, ...c.securityAlerts });
      }
      showToast('Contact Us settings reloaded from MongoDB.');
    } catch {
      showToast('Failed to reload Contact Us configuration.');
    }
  };

  const handleSaveMapPin = async (e) => {
    e.preventDefault();
    const updatedInfo = {
      ...publicContactInfo,
      coordinates: mapPinForm.coordinates,
      address: mapPinForm.landmark || publicContactInfo.address,
    };
    setPublicContactInfo(updatedInfo);
    setContactConfig((prev) => ({
      ...(prev || {}),
      regionalOffices: {
        ...((prev && prev.regionalOffices) || {}),
        gpsCoordinates: updatedInfo.coordinates,
        fullAddress: updatedInfo.address,
      },
    }));
    setIsMapPinModalOpen(false);
    try {
      const res = await api.put('/api/admin/contact-config', {
        regionalOffices: {
          ...(contactConfig?.regionalOffices || {}),
          gpsCoordinates: updatedInfo.coordinates,
          fullAddress: updatedInfo.address,
          officeLabel:
            contactConfig?.regionalOffices?.officeLabel ||
            updatedInfo.gpsLabel ||
            'Active GPS Pin on Public Map',
        },
        publicInfo: {
          email: updatedInfo.email,
          phone: updatedInfo.phone,
          address: updatedInfo.address,
          mapPin: {
            coordinates: updatedInfo.coordinates,
            label: updatedInfo.gpsLabel || 'Active GPS Pin on Public Map',
          },
        },
      });
      if (res?.config) setContactConfig(res.config);
      showToast('Public Map GPS coordinates saved to MongoDB!');
    } catch (err) {
      showToast(`Updated coordinates in view; click Save to retry: ${err.message || 'Server error'}`);
    }
  };

  const isAnyDashboardModalOpen = Boolean(
    selectedRecord ||
    editingInitiative ||
    isUploadModalOpen ||
    isNewUpdateModalOpen ||
    editingPillar ||
    isAddTeamModalOpen ||
    editingTeamMember ||
    isAddInitiativeModalOpen ||
    isAddQuoteModalOpen ||
    editingQuote ||
    editingGalleryPhoto ||
    isAddVolunteerModalOpen ||
    editingParticipationCard ||
    selectedInquiry ||
    isMapPinModalOpen
  );

  // Lock body scroll and restore on close/unmount for any open modal
  useEffect(() => {
    if (isAnyDashboardModalOpen) {
      const prevOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = prevOverflow;
      };
    }
  }, [isAnyDashboardModalOpen]);

  if (isVerifying) {
    return (
      <div className="min-h-screen bg-[#FFF9F5] flex flex-col items-center justify-center font-['Inter',_sans-serif]">
        <div className="w-10 h-10 border-4 border-[#FB7336] border-t-transparent rounded-full animate-spin mb-3" />
        <p className="text-sm font-semibold text-[#242424]">Verifying Admin Credentials...</p>
      </div>
    );
  }

  // Sidebar navigation menu items
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'donations', label: 'Donations', icon: Heart },
    { id: 'home', label: 'Home', icon: HomeIcon },
    { id: 'about', label: 'About Us', icon: FileText },
    { id: 'initiatives', label: 'Our Initiatives', icon: Layers },
    { id: 'impact', label: 'Our Impact', icon: TrendingUp },
    { id: 'gallery', label: 'Gallery', icon: ImageIcon },
    { id: 'volunteers', label: 'Get Involved', icon: Users },
    { id: 'contact', label: 'Contact Us', icon: Mail },
  ];

  return (
    <div className="min-h-screen w-full bg-[#FFF9F5] font-['Inter',_sans-serif] text-[#242424] antialiased selection:bg-[#FB7336]/20 relative">
      {/* Toast Notification */}
      {notificationToast && (
        <div className="fixed top-5 right-5 z-[60] flex items-center gap-2 bg-[#242424] text-white px-4 py-3 rounded-xl shadow-xl text-xs sm:text-sm animate-fade-in border border-[#444444]">
          <Sparkles className="w-4 h-4 text-[#FCC241]" />
          <span>{notificationToast}</span>
        </div>
      )}

      {/* Mobile Backdrop */}
      {isMobileSidebarOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-30 lg:hidden backdrop-blur-sm transition-opacity"
          onClick={() => setIsMobileSidebarOpen(false)}
        />
      )}

      {/* =========================================================================
          LEFT DARK SIDEBAR (bg-[#242424] text-white, mobile drawer on < lg)
          Fixed to viewport: extends full height (top-0 bottom-0 h-screen) always
      ========================================================================= */}
      <aside
        className={`fixed top-0 left-0 bottom-0 w-64 h-screen bg-[#242424] text-[#FFFFFF] z-40 flex flex-col justify-between transition-transform duration-300 ease-in-out shadow-xl lg:shadow-none ${
          isMobileSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Top: Brand Header & Navigation */}
        <div className="flex-1 flex flex-col min-h-0 overflow-y-auto">
          <div className="p-6 border-b border-[#333333] flex items-center justify-between shrink-0">
            <div className="flex items-center gap-1.5">
              {/* <div className="w-10 h-10 rounded-xl bg-gradient-to-r from-[#FB7336] to-[#FCC241] p-[2px] shadow-sm flex items-center justify-center flex-shrink-0"> */}
                <div className="w-10 h-10 bg-[#242424] rounded-[10px] flex items-center justify-center">
                  <img
                    src="/Zinmatt-icon.png"
                    alt="ZINMATT Logo"
                    className="w-10 h-10 object-contain"
                    onError={(e) => {
                      e.target.style.display = 'none';
                    }}
                  />
                </div>
              {/* </div> */}
              <div className="flex flex-col font-['Arial',_Helvetica,_sans-serif]">
                <span className="font-black bg-gradient-to-r from-[#FB7336] to-[#FCC241] bg-clip-text text-transparent text-base tracking-tight leading-none">
                  ZINMATT
                </span>
                <span className="text-[10px] tracking-widest uppercase text-[#FCC241] font-bold mt-1 leading-none">
                  FOUNDATION ADMIN
                </span>
              </div>
            </div>

            {/* Mobile Close Button */}
            <button
              onClick={() => setIsMobileSidebarOpen(false)}
              className="lg:hidden p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-[#333333]"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Navigation Links */}
          <nav className="p-4 space-y-1.5 flex-1 overflow-y-auto">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeNav === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveNav(item.id);
                    setIsMobileSidebarOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm transition-all duration-200 group ${
                    isActive
                      ? 'bg-gradient-to-r from-[#FB7336] to-[#FCC241] text-[#242424] font-bold shadow-md shadow-[#FB7336]/20'
                      : 'text-gray-300 hover:text-white hover:bg-[#303030] font-medium'
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 flex-shrink-0 transition-transform group-hover:scale-110 ${
                      isActive ? 'text-[#242424] stroke-[2.4]' : 'text-gray-400 group-hover:text-white'
                    }`}
                  />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Profile & Logout Footer */}
        <div className="p-4 border-t border-[#333333] shrink-0 mt-auto">
          <div className="flex items-center justify-between p-2.5 rounded-xl bg-[#2D2D2D] border border-[#3A3A3A]">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-full bg-gradient-to-r from-[#FB7336] to-[#FCC241] flex items-center justify-center text-[#242424] font-bold text-xs flex-shrink-0">
                ZA
              </div>
              <div className="truncate">
                <p className="text-xs font-semibold text-white truncate">
                  {adminUser?.name || 'ZINMATT Admin'}
                </p>
                <p className="text-[10px] text-gray-400 truncate font-mono">
                  {adminUser?.email || 'admin@zinmattfoundation.org'}
                </p>
              </div>
            </div>

            <button
              onClick={handleLogout}
              title="Sign Out"
              className="p-1.5 text-gray-400 hover:text-red-400 hover:bg-[#3A3A3A] rounded-lg transition-colors flex-shrink-0 ml-1"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* =========================================================================
          MAIN CONSOLE CONTENT AREA (bg-[#FFF9F5], offset by lg:pl-64 for fixed sidebar)
      ========================================================================= */}
      <div className="lg:pl-64 flex-1 flex flex-col min-w-0 w-full min-h-screen bg-[#FFF9F5]">
        {/* Top Header Bar */}
        <header className="sticky top-0 z-20 bg-[#FFFFFF]/90 backdrop-blur-md border-b border-[#EEEEEE] px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between gap-4 w-full shrink-0">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsMobileSidebarOpen(true)}
              className="lg:hidden p-2 rounded-xl border border-[#EEEEEE] bg-white text-[#242424] hover:bg-[#FFF9F5]"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div>
              <h1 className="font-['Arial',_Helvetica,_sans-serif] font-black text-xl sm:text-2xl text-[#242424] tracking-tight">
                {activeNav === 'dashboard'
                  ? 'Dashboard Overview'
                  : activeNav === 'donations'
                  ? 'Donations & Pledges'
                  : activeNav === 'home'
                  ? 'Home Page Manager'
                  : activeNav === 'about'
                  ? 'About Us Page Manager'
                  : activeNav === 'initiatives'
                  ? 'Our Initiatives Manager'
                  : activeNav === 'impact'
                  ? 'Our Impact Manager'
                  : activeNav === 'gallery'
                  ? 'Gallery & Stories Manager'
                  : activeNav === 'volunteers' || activeNav === 'get-involved'
                  ? 'Get Involved Manager'
                  : activeNav === 'contact'
                  ? 'Contact Us Manager'
                  : 'Contact Messages & Enquiries'}
              </h1>
              <p className="text-xs text-[#666666] hidden sm:block">
                {activeNav === 'home'
                  ? 'Manage hero banner, featured sections, and homepage call-to-action'
                  : activeNav === 'about'
                  ? 'Manage foundation story, vision, mission, core values, and team leadership'
                  : activeNav === 'initiatives'
                  ? 'Manage the 4 core causes, descriptions, photos, and public visibility'
                  : activeNav === 'impact'
                  ? 'Manage verified impact metrics, commitments, and community stories'
                  : activeNav === 'gallery'
                  ? 'Upload, categorize, and manage community photographs and field highlights'
                  : activeNav === 'volunteers' || activeNav === 'get-involved'
                  ? 'Manage volunteer applications, participation cards, and registration settings'
                  : activeNav === 'contact'
                  ? 'Manage public /contact sections, regional map pin, and live enquiries inbox'
                  : 'Welcome back to the philanthropic impact console'}
              </p>
            </div>
          </div>

          {/* Right Actions: Contextual to activeNav */}
          {activeNav === 'initiatives' ? (
            <div className="flex items-center gap-2 sm:gap-3">
              <a
                href="/initiatives"
                target="_blank"
                rel="noreferrer"
                className="px-3 sm:px-4 py-2 sm:py-2.5 rounded-xl border border-[#EEEEEE] bg-white text-[#242424] text-xs font-semibold hover:bg-[#FFF9F5] shadow-xs inline-flex items-center gap-1.5 transition-colors"
              >
                <span>Preview Live Site</span>
                <ExternalLink className="w-3.5 h-3.5 text-[#666666]" />
              </a>

              <button
                type="button"
                onClick={() => setIsAddInitiativeModalOpen(true)}
                className="px-3.5 sm:px-5 py-2 sm:py-2.5 rounded-xl bg-gradient-to-r from-[#FB7336] to-[#FCC241] text-[#242424] font-bold text-xs sm:text-sm shadow-sm hover:shadow-md hover:brightness-105 active:scale-95 inline-flex items-center gap-1.5 transition-all"
              >
                <Plus className="w-4 h-4 stroke-[2.5]" />
                <span>Add Initiative</span>
              </button>

              <div className="w-9 h-9 rounded-full bg-gradient-to-r from-[#FB7336] to-[#FCC241] p-[2px] shadow-sm ml-1 shrink-0">
                <div className="w-full h-full rounded-full bg-[#242424] flex items-center justify-center text-white text-xs font-bold">
                  ZA
                </div>
              </div>
            </div>
          ) : activeNav === 'impact' ? (
            <div className="flex items-center gap-2 sm:gap-3">
              <a
                href="/impact"
                target="_blank"
                rel="noreferrer"
                className="px-3 sm:px-4 py-2 sm:py-2.5 rounded-xl border border-[#EEEEEE] bg-white text-[#242424] text-xs font-semibold hover:bg-[#FFF9F5] shadow-xs inline-flex items-center gap-1.5 transition-colors"
              >
                <span>Preview Live Site</span>
                <ExternalLink className="w-3.5 h-3.5 text-[#666666]" />
              </a>

              <button
                type="button"
                onClick={handleSaveAndPublishImpact}
                className="px-3.5 sm:px-5 py-2 sm:py-2.5 rounded-xl bg-gradient-to-r from-[#FB7336] to-[#FCC241] text-[#242424] font-bold text-xs sm:text-sm shadow-sm hover:shadow-md hover:brightness-105 active:scale-95 inline-flex items-center gap-1.5 transition-all cursor-pointer"
              >
                <Check className="w-4 h-4 stroke-[2.5]" />
                <span>Save & Publish</span>
              </button>

              <div className="w-9 h-9 rounded-full bg-gradient-to-r from-[#FB7336] to-[#FCC241] p-[2px] shadow-sm ml-1 shrink-0">
                <div className="w-full h-full rounded-full bg-[#242424] flex items-center justify-center text-white text-xs font-bold">
                  ZA
                </div>
              </div>
            </div>
          ) : activeNav === 'gallery' ? (
            <div className="flex items-center gap-2 sm:gap-3">
              <a
                href="/gallery"
                target="_blank"
                rel="noreferrer"
                className="px-3 sm:px-4 py-2 sm:py-2.5 rounded-xl border border-[#EEEEEE] bg-white text-[#242424] text-xs font-semibold hover:bg-[#FFF9F5] shadow-xs inline-flex items-center gap-1.5 transition-colors"
              >
                <span>Preview Live Site</span>
                <ExternalLink className="w-3.5 h-3.5 text-[#666666]" />
              </a>

              <button
                type="button"
                onClick={() => setIsUploadModalOpen(true)}
                className="px-3.5 sm:px-5 py-2 sm:py-2.5 rounded-xl bg-gradient-to-r from-[#FB7336] to-[#FCC241] text-[#242424] font-bold text-xs sm:text-sm shadow-sm hover:shadow-md hover:brightness-105 active:scale-95 inline-flex items-center gap-1.5 transition-all cursor-pointer"
              >
                <Plus className="w-4 h-4 stroke-[2.5]" />
                <span>Upload Photos</span>
              </button>

              <div className="w-9 h-9 rounded-full bg-gradient-to-r from-[#FB7336] to-[#FCC241] p-[2px] shadow-sm ml-1 shrink-0">
                <div className="w-full h-full rounded-full bg-[#242424] flex items-center justify-center text-white text-xs font-bold">
                  ZA
                </div>
              </div>
            </div>
          ) : activeNav === 'volunteers' || activeNav === 'get-involved' ? (
            <div className="flex items-center gap-2 sm:gap-3">
              <a
                href="/get-involved"
                target="_blank"
                rel="noreferrer"
                className="px-3 sm:px-4 py-2 sm:py-2.5 rounded-xl border border-[#EEEEEE] bg-white text-[#242424] text-xs font-semibold hover:bg-[#FFF9F5] shadow-xs inline-flex items-center gap-1.5 transition-colors"
              >
                <span>Preview Live Site</span>
                <ExternalLink className="w-3.5 h-3.5 text-[#666666]" />
              </a>

              <button
                type="button"
                onClick={() => setIsAddVolunteerModalOpen(true)}
                className="px-3.5 sm:px-5 py-2 sm:py-2.5 rounded-xl bg-gradient-to-r from-[#FB7336] to-[#FCC241] text-[#242424] font-bold text-xs sm:text-sm shadow-sm hover:shadow-md hover:brightness-105 active:scale-95 inline-flex items-center gap-1.5 transition-all cursor-pointer"
              >
                <Plus className="w-4 h-4 stroke-[2.5]" />
                <span>Add Volunteer</span>
              </button>

              <div className="w-9 h-9 rounded-full bg-gradient-to-r from-[#FB7336] to-[#FCC241] p-[2px] shadow-sm ml-1 shrink-0">
                <div className="w-full h-full rounded-full bg-[#242424] flex items-center justify-center text-white text-xs font-bold">
                  ZA
                </div>
              </div>
            </div>
          ) : activeNav === 'home' || activeNav === 'about' || activeNav === 'contact' || activeNav === 'impact' || activeNav === 'gallery' ? (
            <div className="flex items-center gap-2 sm:gap-3">
              <a
                href={
                  activeNav === 'home'
                    ? '/'
                    : activeNav === 'about'
                    ? '/about'
                    : activeNav === 'impact'
                    ? '/impact'
                    : activeNav === 'gallery'
                    ? '/gallery'
                    : '/contact'
                }
                target="_blank"
                rel="noreferrer"
                className="px-3 sm:px-4 py-2 sm:py-2.5 rounded-xl border border-[#EEEEEE] bg-white text-[#242424] text-xs font-semibold hover:bg-[#FFF9F5] shadow-xs inline-flex items-center gap-1.5 transition-colors"
              >
                <span>Preview Live Site</span>
                <ExternalLink className="w-3.5 h-3.5 text-[#666666]" />
              </a>

              <button
                type="button"
                onClick={
                  activeNav === 'home'
                    ? handleSaveAndPublishHome
                    : activeNav === 'about'
                    ? handleSaveAndPublishAbout
                    : activeNav === 'impact'
                    ? handleSaveAndPublishImpact
                    : activeNav === 'gallery'
                    ? handleSaveAndPublishGallery
                    : handleSaveAndPublishContact
                }
                className="px-3.5 sm:px-5 py-2 sm:py-2.5 rounded-xl bg-gradient-to-r from-[#FB7336] to-[#FCC241] text-[#242424] font-bold text-xs sm:text-sm shadow-sm hover:shadow-md hover:brightness-105 active:scale-95 inline-flex items-center gap-1.5 transition-all cursor-pointer"
              >
                <Check className="w-4 h-4 stroke-[2.5]" />
                <span>Save & Publish</span>
              </button>

              <div className="w-9 h-9 rounded-full bg-gradient-to-r from-[#FB7336] to-[#FCC241] p-[2px] shadow-sm ml-1 shrink-0">
                <div className="w-full h-full rounded-full bg-[#242424] flex items-center justify-center text-white text-xs font-bold">
                  ZA
                </div>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-2 sm:gap-3">
              <div className="relative hidden md:block w-48 sm:w-64">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#888888]" />
                <input
                  type="text"
                  placeholder="Search records, donors, impact..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs text-[#242424] placeholder-gray-400 focus:outline-none focus:border-[#FB7336] focus:ring-1 focus:ring-[#FB7336]/20 transition-all"
                />
              </div>

              <button
                onClick={() => showToast(`${stats.unreadEnquiries ?? 0} unread enquiries awaiting review`)}
                className="relative p-2.5 rounded-xl border border-[#EEEEEE] bg-white text-[#242424] hover:bg-[#FFF9F5] transition-colors"
                title="Notifications"
              >
                <Bell className="w-4 h-4" />
                <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-[#FB7336] ring-2 ring-white" />
              </button>

              <button
                onClick={() => setIsNewUpdateModalOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 sm:px-4 py-2 sm:py-2.5 rounded-xl bg-gradient-to-r from-[#FB7336] to-[#FCC241] text-[#242424] font-bold text-xs sm:text-sm shadow-sm hover:shadow-md transition-all active:scale-95"
              >
                <Plus className="w-4 h-4 stroke-[2.5]" />
                <span className="hidden sm:inline">New Update</span>
              </button>

              <div className="w-9 h-9 rounded-full bg-gradient-to-r from-[#FB7336] to-[#FCC241] p-[2px] shadow-sm">
                <div className="w-full h-full rounded-full bg-[#242424] flex items-center justify-center text-white text-xs font-bold">
                  ZA
                </div>
              </div>
            </div>
          )}
        </header>

        {/* Dashboard Body */}
        <main className="flex-1 w-full min-w-0 px-4 sm:px-6 lg:px-8 py-6 space-y-8">
          {/* VIEW 1: Overview */}
          {activeNav === 'dashboard' && (
            <DashboardOverviewTab
              stats={stats}
              filteredRecords={filteredRecords}
              activeFilter={activeFilter}
              setActiveFilter={setActiveFilter}
              setSelectedRecord={setSelectedRecord}
              toggleRecordStatus={toggleRecordStatus}
              setIsUploadModalOpen={setIsUploadModalOpen}
              setActiveNav={setActiveNav}
              donations={donations}
              galleryPhotos={galleryPhotos}
              initiatives={initiatives}
              setEditingInitiative={setEditingInitiative}
            />
          )}

          {/* VIEW 2: Donations */}
          {activeNav === 'donations' && (
            <AdminDonationsTab
              donationFilter={donationFilter}
              setDonationFilter={setDonationFilter}
              filteredDonations={filteredDonations}
              toggleDonationStatus={toggleDonationStatus}
              handleDeleteDonation={handleDeleteDonation}
            />
          )}

          {/* VIEW 3: Gallery */}
          {activeNav === 'gallery' && (
            <AdminGalleryTab
              setActiveNav={setActiveNav}
              galleryConfig={galleryConfig}
              setGalleryConfig={setGalleryConfig}
              galleryPhotos={galleryPhotos}
              galleryCategoryFilter={galleryCategoryFilter}
              setGalleryCategoryFilter={setGalleryCategoryFilter}
              gallerySearchQuery={gallerySearchQuery}
              setGallerySearchQuery={setGallerySearchQuery}
              galleryView={galleryView}
              setGalleryView={setGalleryView}
              gallerySortBy={gallerySortBy}
              setGallerySortBy={setGallerySortBy}
              filteredGalleryPhotos={filteredGalleryPhotos}
              setIsUploadModalOpen={setIsUploadModalOpen}
              setEditingGalleryPhoto={setEditingGalleryPhoto}
              togglePinPhoto={togglePinPhoto}
              handleDeletePhoto={handleDeletePhoto}
              handleBatchSelectAll={handleBatchSelectAll}
              handleDropFile={handleDropFile}
              currentPage={currentPage}
              setCurrentPage={setCurrentPage}
              pinnedGalleryPhotos={pinnedGalleryPhotos}
              handleUnpinPhoto={handleUnpinPhoto}
              handlePinAnotherPhoto={handlePinAnotherPhoto}
              handleDiscardGalleryChanges={handleDiscardGalleryChanges}
              showToast={showToast}
            />
          )}

          {/* VIEW 4: Get Involved */}
          {(activeNav === 'volunteers' || activeNav === 'get-involved') && (
            <AdminGetInvolvedTab
              setActiveNav={setActiveNav}
              getInvolvedConfig={getInvolvedConfig}
              setGetInvolvedConfig={setGetInvolvedConfig}
              records={records}
              filteredVolunteers={filteredVolunteers}
              volunteerStatusFilter={volunteerStatusFilter}
              setVolunteerStatusFilter={setVolunteerStatusFilter}
              volunteerSearchQuery={volunteerSearchQuery}
              setVolunteerSearchQuery={setVolunteerSearchQuery}
              volunteerPaginationPage={volunteerPaginationPage}
              setVolunteerPaginationPage={setVolunteerPaginationPage}
              handleExportVolunteerCSV={handleExportVolunteerCSV}
              onRefreshVolunteers={refreshVolunteers}
              onOpenAddVolunteer={() => setIsAddVolunteerModalOpen(true)}
              toggleRecordStatus={toggleRecordStatus}
              updateVolunteerStatus={updateVolunteerStatus}
              handleDeleteVolunteer={handleDeleteVolunteer}
              setSelectedRecord={setSelectedRecord}
              participationCards={participationCards}
              setEditingParticipationCard={setEditingParticipationCard}
              volunteerRegistrationSettings={volunteerRegistrationSettings}
              toggleVolunteerRegSetting={toggleVolunteerRegSetting}
              handleDiscardVolunteerSettings={handleDiscardVolunteerSettings}
              showToast={showToast}
            />
          )}

          {/* VIEW 5: Contact Us */}
          {activeNav === 'contact' && (
            <AdminContactUsTab
              setActiveNav={setActiveNav}
              adminUser={adminUser}
              contactConfig={contactConfig}
              setContactConfig={setContactConfig}
              allInquiries={allInquiries}
              unreadCount={unreadCount}
              repliedCount={repliedCount}
              archivedCount={archivedCount}
              inquiryFilter={inquiryFilter}
              setInquiryFilter={setInquiryFilter}
              inquirySearchQuery={inquirySearchQuery}
              setInquirySearchQuery={setInquirySearchQuery}
              inquiryPage={inquiryPage}
              setInquiryPage={setInquiryPage}
              handleExportInquiriesCSV={handleExportInquiriesCSV}
              onRefreshInquiries={refreshContactMessages}
              paginatedInquiries={paginatedInquiries}
              filteredInquiries={filteredInquiries}
              totalInquiryPages={totalInquiryPages}
              toggleInquiryStatus={toggleInquiryStatus}
              handleDeleteInquiry={handleDeleteInquiry}
              setSelectedInquiry={setSelectedInquiry}
              publicContactInfo={publicContactInfo}
              setPublicContactInfo={setPublicContactInfo}
              setMapPinForm={setMapPinForm}
              setIsMapPinModalOpen={setIsMapPinModalOpen}
              socialChannels={socialChannels}
              setSocialChannels={setSocialChannels}
              securityAlerts={securityAlerts}
              setSecurityAlerts={setSecurityAlerts}
              handleDiscardContactChanges={handleDiscardContactChanges}
              showToast={showToast}
            />
          )}

          {/* VIEW 6: Home Page Manager */}
          {activeNav === 'home' && (
            <AdminHomeTab
              setActiveNav={setActiveNav}
              autoSavedTime={autoSavedTime}
              showToast={showToast}
              homeData={homeData}
              setHomeData={setHomeData}
              handleHomeFieldChange={handleHomeFieldChange}
              sectionVisibility={sectionVisibility}
              toggleSection={toggleSection}
              resetSectionsDefault={resetSectionsDefault}
              lastPublishedTime={lastPublishedTime}
              discardUnsavedChanges={discardUnsavedChanges}
              handleSaveAndPublishHome={handleSaveAndPublishHome}
            />
          )}

          {/* VIEW 7: About Us Manager */}
          {activeNav === 'about' && (
            <AdminAboutUsTab
              setActiveNav={setActiveNav}
              aboutAutoSavedTime={aboutAutoSavedTime}
              showToast={showToast}
              aboutConfig={aboutConfig}
              setAboutConfig={setAboutConfig}
              aboutLastPublishedTime={aboutLastPublishedTime}
              discardAboutUnsavedChanges={discardAboutUnsavedChanges}
              handleSaveAndPublishAbout={handleSaveAndPublishAbout}
            />
          )}

          {/* VIEW 8: Our Initiatives Manager */}
          {activeNav === 'initiatives' && (
            <AdminInitiativesTab
              setActiveNav={setActiveNav}
              initiativeFilter={initiativeFilter}
              setInitiativeFilter={setInitiativeFilter}
              initiatives={initiatives}
              setInitiatives={setInitiatives}
              toggleInitiativeVisibility={toggleInitiativeVisibility}
              setEditingInitiative={setEditingInitiative}
              handleReorderInitiatives={handleReorderInitiatives}
              handleSaveInitiativeOrder={handleSaveInitiativeOrder}
              showToast={showToast}
            />
          )}

          {/* VIEW 9: Our Impact Manager */}
          {activeNav === 'impact' && (
            <AppErrorBoundary title="Our Impact Tab Error" message="Could not render the Our Impact tab. Click below to try again.">
              <AdminImpactTab
                setActiveNav={setActiveNav}
                impactConfig={impactConfig}
                setImpactConfig={setImpactConfig}
                setImpactDisplayMode={setImpactDisplayMode}
                impactDisplayMode={impactDisplayMode}
                impactMetrics={impactMetrics}
                setImpactMetrics={setImpactMetrics}
                toggleMetricEnabled={toggleMetricEnabled}
                handleMetricChange={handleMetricChange}
                impactQuotes={impactQuotes}
                setImpactQuotes={setImpactQuotes}
                impactReportingControls={impactReportingControls}
                toggleReportingControl={toggleReportingControl}
                handleDiscardImpactChanges={handleDiscardImpactChanges}
                showToast={showToast}
              />
            </AppErrorBoundary>
          )}
        </main>
      </div>

      {/* =========================================================================
          INTERACTIVE MODALS
      ========================================================================= */}

      {/* Modal 1: Record Details Modal (Volunteer / Enquiry) */}
      {selectedRecord && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 sm:p-6 bg-[#242424]/45 backdrop-blur-md animate-fade-in transition-all">
          <div className="bg-[#FFFFFF] max-w-lg w-full rounded-2xl border border-[#EEEEEE] shadow-2xl p-6 sm:p-7 relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setSelectedRecord(null)}
              className="absolute top-4 right-4 p-1.5 rounded-xl text-gray-400 hover:text-[#242424] hover:bg-[#F5F5F5]"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-full bg-[#FFF0E8] text-[#FB7336] font-bold text-base flex items-center justify-center">
                {selectedRecord.initials}
              </div>
              <div>
                <h3 className="font-['Arial',_Helvetica,_sans-serif] font-bold text-lg text-[#242424]">
                  {selectedRecord.name}
                </h3>
                <span className="text-xs text-[#FB7336] font-semibold">
                  {selectedRecord.type} Application • {selectedRecord.initiative}
                </span>
              </div>
            </div>

            <div className="space-y-3.5 text-xs text-[#444444]">
              <div className="p-3 rounded-xl bg-[#FFF9F5] border border-[#EEEEEE] space-y-1.5">
                <p>
                  <span className="font-semibold text-[#242424]">Email:</span>{' '}
                  <span className="font-mono">{selectedRecord.email}</span>
                </p>
                <p>
                  <span className="font-semibold text-[#242424]">Mobile / Phone:</span>{' '}
                  <span>{selectedRecord.phone}</span>
                </p>
                {(selectedRecord.city || selectedRecord.pinCode) && (
                  <p>
                    <span className="font-semibold text-[#242424]">Location / PIN:</span>{' '}
                    <span>
                      {[selectedRecord.city, selectedRecord.pinCode ? `PIN: ${selectedRecord.pinCode}` : '']
                        .filter(Boolean)
                        .join(' • ')}
                    </span>
                  </p>
                )}
                {selectedRecord.availability && (
                  <p>
                    <span className="font-semibold text-[#242424]">Availability:</span>{' '}
                    <span>{selectedRecord.availability}</span>
                  </p>
                )}
                <p>
                  <span className="font-semibold text-[#242424]">Submitted:</span>{' '}
                  <span>{selectedRecord.date}</span>
                </p>
              </div>

              <div>
                <span className="font-semibold text-[#242424] block mb-1">
                  Message / Details:
                </span>
                <p className="p-3 rounded-xl bg-white border border-[#EEEEEE] leading-relaxed text-[#555555]">
                  {selectedRecord.message}
                </p>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-[#EEEEEE] flex items-center justify-end gap-3">
              <button
                onClick={() => setSelectedRecord(null)}
                className="px-4 py-2.5 rounded-xl border border-[#EEEEEE] text-xs font-semibold text-[#666666] hover:bg-[#F5F5F5]"
              >
                Close
              </button>
              <button
                onClick={() => {
                  toggleRecordStatus(selectedRecord);
                  setSelectedRecord(null);
                }}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#FB7336] to-[#FCC241] text-[#242424] font-bold text-xs shadow-sm hover:opacity-90"
              >
                {selectedRecord.status === 'Approved' ? 'Mark As Pending' : 'Approve Record'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal 2: Edit Initiative Modal */}
      {editingInitiative && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 sm:p-6 bg-[#242424]/45 backdrop-blur-md animate-fade-in transition-all">
          <div className="bg-[#FFFFFF] max-w-lg w-full rounded-2xl border border-[#EEEEEE] shadow-2xl p-6 sm:p-7 relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setEditingInitiative(null)}
              className="absolute top-4 right-4 p-1.5 rounded-xl text-gray-400 hover:text-[#242424] hover:bg-[#F5F5F5]"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="font-['Arial',_Helvetica,_sans-serif] font-bold text-lg text-[#242424] mb-1">
              Edit Initiative: {editingInitiative.title}
            </h3>
            <p className="text-xs text-[#666666] mb-4">
              Update targets, progress metrics, and description in real-time
            </p>

            <form onSubmit={handleSaveInitiative} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-[#242424] mb-1">
                  Initiative Title
                </label>
                <input
                  type="text"
                  value={editingInitiative.title}
                  onChange={(e) =>
                    setEditingInitiative({ ...editingInitiative, title: e.target.value })
                  }
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs text-[#242424] focus:outline-none focus:border-[#FB7336]"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#242424] mb-1">
                  Subtitle / Subheading
                </label>
                <input
                  type="text"
                  value={editingInitiative.subtitle}
                  onChange={(e) =>
                    setEditingInitiative({ ...editingInitiative, subtitle: e.target.value })
                  }
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs text-[#242424] focus:outline-none focus:border-[#FB7336]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-[#242424] mb-1">
                    Beneficiaries Metric
                  </label>
                  <input
                    type="text"
                    value={editingInitiative.beneficiaries}
                    onChange={(e) =>
                      setEditingInitiative({
                        ...editingInitiative,
                        beneficiaries: e.target.value,
                      })
                    }
                    required
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs text-[#242424] focus:outline-none focus:border-[#FB7336]"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#242424] mb-1">
                    Target Progress ({editingInitiative.targetPercent}%)
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="100"
                    value={editingInitiative.targetPercent}
                    onChange={(e) =>
                      setEditingInitiative({
                        ...editingInitiative,
                        targetPercent: Number(e.target.value),
                      })
                    }
                    required
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs text-[#242424] focus:outline-none focus:border-[#FB7336]"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-[#242424] mb-1">
                  Field Description
                </label>
                <textarea
                  rows="3"
                  value={editingInitiative.description}
                  onChange={(e) =>
                    setEditingInitiative({
                      ...editingInitiative,
                      description: e.target.value,
                    })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs text-[#242424] focus:outline-none focus:border-[#FB7336]"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#242424] mb-1">
                  Tags (comma separated)
                </label>
                <input
                  type="text"
                  value={Array.isArray(editingInitiative.tags) ? editingInitiative.tags.join(', ') : (editingInitiative.tag || '')}
                  onChange={(e) =>
                    setEditingInitiative({
                      ...editingInitiative,
                      tags: e.target.value.split(',').map((s) => s.trim()).filter(Boolean),
                      tag: e.target.value.split(',')[0]?.trim() || '',
                    })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs text-[#242424] focus:outline-none focus:border-[#FB7336]"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#242424] mb-1">
                  Card Cover Image URL
                </label>
                <input
                  type="text"
                  value={editingInitiative.image || ''}
                  onChange={(e) =>
                    setEditingInitiative({
                      ...editingInitiative,
                      image: e.target.value,
                    })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs text-[#242424] focus:outline-none focus:border-[#FB7336]"
                />
              </div>

              <div className="pt-3 border-t border-[#EEEEEE] flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setEditingInitiative(null)}
                  className="px-4 py-2.5 rounded-xl border border-[#EEEEEE] text-xs font-semibold text-[#666666] hover:bg-[#F5F5F5]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#FB7336] to-[#FCC241] text-[#242424] font-bold text-xs shadow-sm hover:opacity-90"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal 3: Upload Field Photo Modal */}
      {isUploadModalOpen && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 sm:p-6 bg-[#242424]/45 backdrop-blur-md animate-fade-in transition-all">
          <div className="bg-[#FFFFFF] max-w-md w-full rounded-2xl border border-[#EEEEEE] shadow-2xl p-6 sm:p-7 relative">
            <button
              onClick={() => setIsUploadModalOpen(false)}
              className="absolute top-4 right-4 p-1.5 rounded-xl text-gray-400 hover:text-[#242424] hover:bg-[#F5F5F5]"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="font-['Arial',_Helvetica,_sans-serif] font-bold text-lg text-[#242424] mb-1">
              Upload Grassroots Photo
            </h3>
            <p className="text-xs text-[#666666] mb-4">
              Add verified impact photos from the field to public gallery
            </p>

            <form onSubmit={handleAddPhoto} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-[#242424] mb-1">
                  Image URL / Link or File Upload <span className="text-[#FB7336]">*</span>
                </label>
                <input
                  type="text"
                  placeholder="https://ik.imagekit.io/..."
                  value={newPhotoUrl}
                  onChange={(e) => setNewPhotoUrl(e.target.value)}
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs text-[#242424] focus:outline-none focus:border-[#FB7336] mb-2"
                />
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    const reader = new FileReader();
                    reader.onload = (ev) => {
                      setNewPhotoUrl(String(ev.target?.result || ''));
                      if (!newPhotoCaption) setNewPhotoCaption(file.name.replace(/\.[^/.]+$/, ''));
                    };
                    reader.readAsDataURL(file);
                  }}
                  className="block w-full text-[11px] text-[#666666] file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-[#FFF0E8] file:text-[#FB7336] hover:file:bg-[#FFE5D6]"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#242424] mb-1">
                  Photo Title <span className="text-[#FB7336]">*</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. Rural classroom learning session, Alwar"
                  value={newPhotoCaption}
                  onChange={(e) => setNewPhotoCaption(e.target.value)}
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs text-[#242424] focus:outline-none focus:border-[#FB7336]"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#242424] mb-1">
                  Short Description / Caption
                </label>
                <textarea
                  rows={2}
                  placeholder="Short description of this grassroots moment..."
                  value={newPhotoDesc}
                  onChange={(e) => setNewPhotoDesc(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs text-[#242424] focus:outline-none focus:border-[#FB7336] resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3 items-end">
                <div>
                  <label className="block font-semibold text-[#242424] mb-1">
                    Core Category
                  </label>
                  <select
                    value={newPhotoCategory}
                    onChange={(e) => setNewPhotoCategory(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs text-[#242424] focus:outline-none focus:border-[#FB7336]"
                  >
                    {(Array.isArray(galleryConfig?.categories) && galleryConfig.categories.length > 0
                      ? galleryConfig.categories
                      : ['Education', 'Inclusive Learning', 'Elderly Care', 'Cleanliness Drives', 'Volunteers']
                    ).map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <label className="flex items-center gap-2 px-3 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={newPhotoFeatured}
                    onChange={(e) => setNewPhotoFeatured(e.target.checked)}
                    className="w-4 h-4 accent-[#FB7336]"
                  />
                  <span className="font-semibold text-[#242424]">Featured Photo</span>
                </label>
              </div>

              <div className="pt-3 border-t border-[#EEEEEE] flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsUploadModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-[#EEEEEE] text-xs font-semibold text-[#666666] hover:bg-[#F5F5F5]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#FB7336] to-[#FCC241] text-[#242424] font-bold text-xs shadow-sm hover:opacity-90"
                >
                  Publish Photo
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal 4: New Update Modal */}
      {isNewUpdateModalOpen && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 sm:p-6 bg-[#242424]/45 backdrop-blur-md animate-fade-in transition-all">
          <div className="bg-[#FFFFFF] max-w-md w-full rounded-2xl border border-[#EEEEEE] shadow-2xl p-6 sm:p-7 relative">
            <button
              onClick={() => setIsNewUpdateModalOpen(false)}
              className="absolute top-4 right-4 p-1.5 rounded-xl text-gray-400 hover:text-[#242424] hover:bg-[#F5F5F5]"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="font-['Arial',_Helvetica,_sans-serif] font-bold text-lg text-[#242424] mb-1">
              Publish Field Update
            </h3>
            <p className="text-xs text-[#666666] mb-4">
              Post an impact milestone announcement or live operational notice
            </p>

            <form onSubmit={handlePostUpdate} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-[#242424] mb-1">
                  Update Title <span className="text-[#FB7336]">*</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. 500 New School Kits Dispatched in Alwar"
                  value={newUpdateTitle}
                  onChange={(e) => setNewUpdateTitle(e.target.value)}
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs text-[#242424] focus:outline-none focus:border-[#FB7336]"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#242424] mb-1">
                  Operational Summary
                </label>
                <textarea
                  rows="3"
                  placeholder="Summary of volunteer activities, beneficiaries, and supplies..."
                  value={newUpdateDesc}
                  onChange={(e) => setNewUpdateDesc(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-xs text-[#242424] focus:outline-none focus:border-[#FB7336]"
                />
              </div>

              <div className="pt-3 border-t border-[#EEEEEE] flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsNewUpdateModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-[#EEEEEE] text-xs font-semibold text-[#666666] hover:bg-[#F5F5F5]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#FB7336] to-[#FCC241] text-[#242424] font-bold text-xs shadow-sm hover:opacity-90"
                >
                  Broadcast Update
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Edit Core Value Pillar */}
      {editingPillar && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 sm:p-6 bg-[#242424]/45 backdrop-blur-md animate-fade-in transition-all">
          <div className="bg-[#FFFFFF] max-w-md w-full rounded-2xl border border-[#EEEEEE] shadow-2xl p-6 relative">
            <button
              onClick={() => setEditingPillar(null)}
              className="absolute top-4 right-4 p-1.5 rounded-xl text-gray-400 hover:text-[#242424] hover:bg-[#F5F5F5]"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="font-['Arial',_Helvetica,_sans-serif] font-bold text-lg text-[#242424] mb-1">
              Edit Core Value Pillar
            </h3>
            <p className="text-xs text-[#666666] mb-4">
              Update pillar title, priority label, and impact metric
            </p>

            <form onSubmit={handleSavePillar} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-semibold text-[#242424] mb-1">Pillar Title</label>
                <input
                  type="text"
                  value={editingPillar.title}
                  onChange={(e) => setEditingPillar({ ...editingPillar, title: e.target.value })}
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-[#242424] focus:outline-none focus:border-[#FB7336]"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#242424] mb-1">Tag / Category</label>
                <input
                  type="text"
                  value={editingPillar.tag}
                  onChange={(e) => setEditingPillar({ ...editingPillar, tag: e.target.value })}
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-[#242424] focus:outline-none focus:border-[#FB7336]"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#242424] mb-1">Description</label>
                <textarea
                  rows={3}
                  value={editingPillar.description}
                  onChange={(e) => setEditingPillar({ ...editingPillar, description: e.target.value })}
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-[#242424] focus:outline-none focus:border-[#FB7336] resize-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#242424] mb-1">Metric Tag</label>
                <input
                  type="text"
                  value={editingPillar.metric}
                  onChange={(e) => setEditingPillar({ ...editingPillar, metric: e.target.value })}
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-[#242424] focus:outline-none focus:border-[#FB7336]"
                />
              </div>

              <div className="pt-3 border-t border-[#EEEEEE] flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setEditingPillar(null)}
                  className="px-4 py-2.5 rounded-xl border border-[#EEEEEE] font-semibold text-[#666666] hover:bg-[#F5F5F5]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#FB7336] to-[#FCC241] text-[#242424] font-bold shadow-sm hover:opacity-90"
                >
                  Save Pillar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Add or Edit Team Member */}
      {(isAddTeamModalOpen || editingTeamMember) && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 sm:p-6 bg-[#242424]/45 backdrop-blur-md animate-fade-in transition-all">
          <div className="bg-[#FFFFFF] max-w-md w-full rounded-2xl border border-[#EEEEEE] shadow-2xl p-6 relative">
            <button
              onClick={() => {
                setIsAddTeamModalOpen(false);
                setEditingTeamMember(null);
              }}
              className="absolute top-4 right-4 p-1.5 rounded-xl text-gray-400 hover:text-[#242424] hover:bg-[#F5F5F5]"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="font-['Arial',_Helvetica,_sans-serif] font-bold text-lg text-[#242424] mb-1">
              {editingTeamMember ? 'Edit Team Member' : 'Add Team Member'}
            </h3>
            <p className="text-xs text-[#666666] mb-4">
              Enter name and leadership designation for the About page roster
            </p>

            <form onSubmit={handleAddOrEditTeamMember} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-semibold text-[#242424] mb-1">Full Name</label>
                <input
                  type="text"
                  placeholder="e.g. Aarav Mehta"
                  value={editingTeamMember ? editingTeamMember.name : teamForm.name}
                  onChange={(e) =>
                    editingTeamMember
                      ? setEditingTeamMember({ ...editingTeamMember, name: e.target.value })
                      : setTeamForm({ ...teamForm, name: e.target.value })
                  }
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-[#242424] focus:outline-none focus:border-[#FB7336]"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#242424] mb-1">Role / Designation</label>
                <input
                  type="text"
                  placeholder="e.g. Foundation Trustee"
                  value={editingTeamMember ? editingTeamMember.role : teamForm.role}
                  onChange={(e) =>
                    editingTeamMember
                      ? setEditingTeamMember({ ...editingTeamMember, role: e.target.value })
                      : setTeamForm({ ...teamForm, role: e.target.value })
                  }
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-[#242424] focus:outline-none focus:border-[#FB7336]"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#242424] mb-1">Initials (Optional)</label>
                <input
                  type="text"
                  maxLength={2}
                  placeholder="e.g. AM"
                  value={editingTeamMember ? editingTeamMember.initials : teamForm.initials}
                  onChange={(e) =>
                    editingTeamMember
                      ? setEditingTeamMember({ ...editingTeamMember, initials: e.target.value.toUpperCase() })
                      : setTeamForm({ ...teamForm, initials: e.target.value.toUpperCase() })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-[#242424] uppercase focus:outline-none focus:border-[#FB7336]"
                />
              </div>

              <div className="pt-3 border-t border-[#EEEEEE] flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setIsAddTeamModalOpen(false);
                    setEditingTeamMember(null);
                  }}
                  className="px-4 py-2.5 rounded-xl border border-[#EEEEEE] font-semibold text-[#666666] hover:bg-[#F5F5F5]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#FB7336] to-[#FCC241] text-[#242424] font-bold shadow-sm hover:opacity-90"
                >
                  {editingTeamMember ? 'Update Member' : 'Add Member'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Add New Initiative */}
      {isAddInitiativeModalOpen && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 sm:p-6 bg-[#242424]/45 backdrop-blur-md animate-fade-in transition-all">
          <div className="bg-[#FFFFFF] max-w-lg w-full rounded-2xl border border-[#EEEEEE] shadow-2xl p-6 relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setIsAddInitiativeModalOpen(false)}
              className="absolute top-4 right-4 p-1.5 rounded-xl text-gray-400 hover:text-[#242424] hover:bg-[#F5F5F5] transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="font-['Arial',_Helvetica,_sans-serif] font-bold text-lg text-[#242424] mb-1">
              Add New Initiative
            </h3>
            <p className="text-xs text-[#666666] mb-4">
              Create a new core philanthropic cause for the website showcase
            </p>

            <form onSubmit={handleAddInitiative} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-semibold text-[#242424] mb-1">Initiative Title</label>
                <input
                  type="text"
                  placeholder="e.g. Healthcare & Sanitation"
                  value={newInitiativeForm.title}
                  onChange={(e) => setNewInitiativeForm({ ...newInitiativeForm, title: e.target.value })}
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-[#242424] focus:outline-none focus:border-[#FB7336]"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#242424] mb-1">Subtitle / Subheading</label>
                <input
                  type="text"
                  placeholder="e.g. Community Health Camps"
                  value={newInitiativeForm.subtitle}
                  onChange={(e) => setNewInitiativeForm({ ...newInitiativeForm, subtitle: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-[#242424] focus:outline-none focus:border-[#FB7336]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-[#242424] mb-1">Beneficiaries Metric</label>
                  <input
                    type="text"
                    placeholder="e.g. 1,000+ Individuals"
                    value={newInitiativeForm.beneficiaries}
                    onChange={(e) => setNewInitiativeForm({ ...newInitiativeForm, beneficiaries: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-[#242424] focus:outline-none focus:border-[#FB7336]"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#242424] mb-1">Target Progress (%)</label>
                  <input
                    type="number"
                    min="1"
                    max="100"
                    value={newInitiativeForm.targetPercent}
                    onChange={(e) => setNewInitiativeForm({ ...newInitiativeForm, targetPercent: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-[#242424] focus:outline-none focus:border-[#FB7336]"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-[#242424] mb-1">Tags (comma-separated)</label>
                <input
                  type="text"
                  placeholder="e.g. Health Camps, Rural Aid, Free Medicine"
                  value={newInitiativeForm.tags}
                  onChange={(e) => setNewInitiativeForm({ ...newInitiativeForm, tags: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-[#242424] focus:outline-none focus:border-[#FB7336]"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#242424] mb-1">Card Cover Image URL</label>
                <input
                  type="text"
                  placeholder="https://..."
                  value={newInitiativeForm.image}
                  onChange={(e) => setNewInitiativeForm({ ...newInitiativeForm, image: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-[#242424] focus:outline-none focus:border-[#FB7336]"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#242424] mb-1">Description</label>
                <textarea
                  rows={3}
                  placeholder="Detailed description of the program and community impact..."
                  value={newInitiativeForm.description}
                  onChange={(e) => setNewInitiativeForm({ ...newInitiativeForm, description: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-[#242424] focus:outline-none focus:border-[#FB7336] resize-none"
                />
              </div>

              <div className="pt-3 border-t border-[#EEEEEE] flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsAddInitiativeModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-[#EEEEEE] font-semibold text-[#666666] hover:bg-[#F5F5F5] transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#FB7336] to-[#FCC241] text-[#242424] font-bold shadow-sm hover:opacity-90 transition-opacity"
                >
                  Create Initiative
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Add New Voice of Hope Quote */}
      {isAddQuoteModalOpen && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 sm:p-6 bg-[#242424]/45 backdrop-blur-md animate-fade-in transition-all">
          <div className="bg-[#FFFFFF] max-w-lg w-full rounded-2xl border border-[#EEEEEE] shadow-2xl p-6 relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setIsAddQuoteModalOpen(false)}
              className="absolute top-4 right-4 p-1.5 rounded-xl text-gray-400 hover:text-[#242424] hover:bg-[#F5F5F5] transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="font-['Arial',_Helvetica,_sans-serif] font-bold text-lg text-[#242424] mb-1">
              Add Voice of Hope
            </h3>
            <p className="text-xs text-[#666666] mb-4">
              Add a new beneficiary, volunteer, or supporter quote for the public showcase
            </p>

            <form onSubmit={handleAddQuote} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-semibold text-[#242424] mb-1">Full Name</label>
                <input
                  type="text"
                  placeholder="e.g. Sunita Sharma"
                  value={newQuoteForm.name}
                  onChange={(e) => setNewQuoteForm({ ...newQuoteForm, name: e.target.value })}
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-[#242424] focus:outline-none focus:border-[#FB7336]"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#242424] mb-1">Role / Badge Label</label>
                <input
                  type="text"
                  placeholder="e.g. Community Volunteer, Education Mentor, Local Supporter"
                  value={newQuoteForm.role}
                  onChange={(e) => setNewQuoteForm({ ...newQuoteForm, role: e.target.value })}
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-[#242424] focus:outline-none focus:border-[#FB7336]"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#242424] mb-1">Avatar Photo URL</label>
                <input
                  type="text"
                  placeholder="https://..."
                  value={newQuoteForm.avatar}
                  onChange={(e) => setNewQuoteForm({ ...newQuoteForm, avatar: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-[#242424] focus:outline-none focus:border-[#FB7336]"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#242424] mb-1">Quote Statement</label>
                <textarea
                  rows={3}
                  placeholder="Personal experience or impact quote..."
                  value={newQuoteForm.quote}
                  onChange={(e) => setNewQuoteForm({ ...newQuoteForm, quote: e.target.value })}
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-[#242424] focus:outline-none focus:border-[#FB7336] resize-none"
                />
              </div>

              <div className="pt-3 border-t border-[#EEEEEE] flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsAddQuoteModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-[#EEEEEE] font-semibold text-[#666666] hover:bg-[#F5F5F5] transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#FB7336] to-[#FCC241] text-[#242424] font-bold shadow-sm hover:opacity-90 transition-opacity"
                >
                  Add Voice of Hope
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Edit Voice of Hope Quote */}
      {editingQuote && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 sm:p-6 bg-[#242424]/45 backdrop-blur-md animate-fade-in transition-all">
          <div className="bg-[#FFFFFF] max-w-lg w-full rounded-2xl border border-[#EEEEEE] shadow-2xl p-6 relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setEditingQuote(null)}
              className="absolute top-4 right-4 p-1.5 rounded-xl text-gray-400 hover:text-[#242424] hover:bg-[#F5F5F5] transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="font-['Arial',_Helvetica,_sans-serif] font-bold text-lg text-[#242424] mb-1">
              Edit Voice of Hope
            </h3>
            <p className="text-xs text-[#666666] mb-4">
              Update participant details, role badge, or quote text
            </p>

            <form onSubmit={handleSaveEditedQuote} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-semibold text-[#242424] mb-1">Full Name</label>
                <input
                  type="text"
                  value={editingQuote.name}
                  onChange={(e) => setEditingQuote({ ...editingQuote, name: e.target.value })}
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-[#242424] focus:outline-none focus:border-[#FB7336]"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#242424] mb-1">Role / Badge Label</label>
                <input
                  type="text"
                  value={editingQuote.role}
                  onChange={(e) => setEditingQuote({ ...editingQuote, role: e.target.value })}
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-[#242424] focus:outline-none focus:border-[#FB7336]"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#242424] mb-1">Avatar Photo URL</label>
                <input
                  type="text"
                  value={editingQuote.avatar}
                  onChange={(e) => setEditingQuote({ ...editingQuote, avatar: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-[#242424] focus:outline-none focus:border-[#FB7336]"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#242424] mb-1">Quote Statement</label>
                <textarea
                  rows={3}
                  value={editingQuote.quote}
                  onChange={(e) => setEditingQuote({ ...editingQuote, quote: e.target.value })}
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-[#242424] focus:outline-none focus:border-[#FB7336] resize-none"
                />
              </div>

              <div className="pt-3 border-t border-[#EEEEEE] flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setEditingQuote(null)}
                  className="px-4 py-2.5 rounded-xl border border-[#EEEEEE] font-semibold text-[#666666] hover:bg-[#F5F5F5] transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#FB7336] to-[#FCC241] text-[#242424] font-bold shadow-sm hover:opacity-90 transition-opacity"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Modal: Edit Photo Details */}
      {editingGalleryPhoto && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 sm:p-6 bg-[#242424]/45 backdrop-blur-md animate-fade-in transition-all">
          <div className="bg-[#FFFFFF] max-w-md w-full rounded-2xl border border-[#EEEEEE] shadow-2xl p-6 relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setEditingGalleryPhoto(null)}
              className="absolute top-4 right-4 p-1.5 rounded-xl text-gray-400 hover:text-[#242424] hover:bg-[#F5F5F5] transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="font-['Arial',_Helvetica,_sans-serif] font-bold text-lg text-[#242424] mb-1">
              Edit Photo Details
            </h3>
            <p className="text-xs text-[#666666] mb-4">
              Update photograph title, public category, or album showcase status
            </p>

            <form onSubmit={handleSaveEditedPhoto} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-semibold text-[#242424] mb-1">Photo Title / Caption</label>
                <input
                  type="text"
                  value={editingGalleryPhoto.caption || editingGalleryPhoto.title || ''}
                  onChange={(e) =>
                    setEditingGalleryPhoto({
                      ...editingGalleryPhoto,
                      caption: e.target.value,
                      title: e.target.value,
                    })
                  }
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-[#242424] focus:outline-none focus:border-[#FB7336]"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#242424] mb-1">Short Description</label>
                <textarea
                  rows={2}
                  value={editingGalleryPhoto.description || ''}
                  onChange={(e) =>
                    setEditingGalleryPhoto({
                      ...editingGalleryPhoto,
                      description: e.target.value,
                    })
                  }
                  className="w-full px-3.5 py-2 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-[#242424] focus:outline-none focus:border-[#FB7336] resize-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#242424] mb-1">Category</label>
                <select
                  value={editingGalleryPhoto.category || 'Education'}
                  onChange={(e) =>
                    setEditingGalleryPhoto({
                      ...editingGalleryPhoto,
                      category: e.target.value,
                    })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-[#242424] focus:outline-none focus:border-[#FB7336]"
                >
                  {(Array.isArray(galleryConfig?.categories) && galleryConfig.categories.length > 0
                    ? galleryConfig.categories
                    : ['Education', 'Inclusive Learning', 'Elderly Care', 'Cleanliness Drives', 'Volunteers']
                  ).map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-[#242424] mb-1">Image URL</label>
                <input
                  type="text"
                  value={editingGalleryPhoto.url || ''}
                  onChange={(e) =>
                    setEditingGalleryPhoto({
                      ...editingGalleryPhoto,
                      url: e.target.value,
                    })
                  }
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-[#242424] focus:outline-none focus:border-[#FB7336]"
                />
              </div>

              <label className="flex items-center gap-2 px-3 py-2 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(editingGalleryPhoto.isPinned)}
                  onChange={(e) =>
                    setEditingGalleryPhoto({
                      ...editingGalleryPhoto,
                      isPinned: e.target.checked,
                    })
                  }
                  className="w-4 h-4 accent-[#FB7336]"
                />
                <span className="font-semibold text-[#242424]">Featured Photo</span>
              </label>

              <div className="pt-3 border-t border-[#EEEEEE] flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setEditingGalleryPhoto(null)}
                  className="px-4 py-2.5 rounded-xl border border-[#EEEEEE] font-semibold text-[#666666] hover:bg-[#F5F5F5] transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#FB7336] to-[#FCC241] text-[#242424] font-bold shadow-sm hover:opacity-90 transition-opacity"
                >
                  Save Photo
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Add Volunteer Application */}
      {isAddVolunteerModalOpen && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 sm:p-6 bg-[#242424]/45 backdrop-blur-md animate-fade-in transition-all">
          <div className="bg-[#FFFFFF] max-w-lg w-full rounded-2xl border border-[#EEEEEE] shadow-2xl p-6 relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setIsAddVolunteerModalOpen(false)}
              className="absolute top-4 right-4 p-1.5 rounded-xl text-gray-400 hover:text-[#242424] hover:bg-[#F5F5F5] transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="font-['Arial',_Helvetica,_sans-serif] font-bold text-lg text-[#242424] mb-1">
              Add Volunteer Application
            </h3>
            <p className="text-xs text-[#666666] mb-4">
              Manually register a volunteer applicant into the grassroots community database
            </p>

            <form onSubmit={handleAddVolunteerSubmit} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-semibold text-[#242424] mb-1">Applicant Full Name *</label>
                <input
                  type="text"
                  placeholder="e.g. Rahul Sharma"
                  value={newVolunteerForm.fullName}
                  onChange={(e) =>
                    setNewVolunteerForm({ ...newVolunteerForm, fullName: e.target.value })
                  }
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-[#242424] focus:outline-none focus:border-[#FB7336]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-[#242424] mb-1">Email Address *</label>
                  <input
                    type="email"
                    placeholder="name@example.com"
                    value={newVolunteerForm.email}
                    onChange={(e) =>
                      setNewVolunteerForm({ ...newVolunteerForm, email: e.target.value })
                    }
                    required
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-[#242424] focus:outline-none focus:border-[#FB7336]"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#242424] mb-1">Phone Number</label>
                  <input
                    type="tel"
                    placeholder="+91 98765 43210"
                    value={newVolunteerForm.phone}
                    onChange={(e) =>
                      setNewVolunteerForm({ ...newVolunteerForm, phone: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-[#242424] focus:outline-none focus:border-[#FB7336]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-[#242424] mb-1">City / Region</label>
                  <input
                    type="text"
                    placeholder="e.g. New Delhi, Mumbai"
                    value={newVolunteerForm.city}
                    onChange={(e) =>
                      setNewVolunteerForm({ ...newVolunteerForm, city: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-[#242424] focus:outline-none focus:border-[#FB7336]"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#242424] mb-1">Preferred Cause</label>
                  <select
                    value={newVolunteerForm.preferredInitiative}
                    onChange={(e) =>
                      setNewVolunteerForm({
                        ...newVolunteerForm,
                        preferredInitiative: e.target.value,
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-[#242424] focus:outline-none focus:border-[#FB7336]"
                  >
                    <option value="Free Education">Free Education</option>
                    <option value="Visually Impaired Support">Visually Impaired Support</option>
                    <option value="Elderly Care">Elderly Care</option>
                    <option value="Clean Environment">Clean Environment</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-[#242424] mb-1">Availability</label>
                <select
                  value={newVolunteerForm.availability}
                  onChange={(e) =>
                    setNewVolunteerForm({
                      ...newVolunteerForm,
                      availability: e.target.value,
                    })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-[#242424] focus:outline-none focus:border-[#FB7336]"
                >
                  <option value="Weekends">Weekends Only</option>
                  <option value="Full Time">Full Time (Field Work)</option>
                  <option value="Part Time">Part Time (10-15 hrs/week)</option>
                  <option value="Flexible / On-Call">Flexible / Emergency On-Call</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-[#242424] mb-1">Applicant Note / Experience</label>
                <textarea
                  rows={2}
                  placeholder="Notes about skills, past volunteer experience, or motivation..."
                  value={newVolunteerForm.message}
                  onChange={(e) =>
                    setNewVolunteerForm({ ...newVolunteerForm, message: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-[#242424] focus:outline-none focus:border-[#FB7336] resize-none"
                />
              </div>

              <div className="pt-3 border-t border-[#EEEEEE] flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsAddVolunteerModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-[#EEEEEE] font-semibold text-[#666666] hover:bg-[#F5F5F5] transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#FB7336] to-[#FCC241] text-[#242424] font-bold shadow-sm hover:opacity-90 transition-opacity cursor-pointer"
                >
                  Register Volunteer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Edit Participation Card */}
      {editingParticipationCard && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 sm:p-6 bg-[#242424]/45 backdrop-blur-md animate-fade-in transition-all">
          <div className="bg-[#FFFFFF] max-w-md w-full rounded-2xl border border-[#EEEEEE] shadow-2xl p-6 relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setEditingParticipationCard(null)}
              className="absolute top-4 right-4 p-1.5 rounded-xl text-gray-400 hover:text-[#242424] hover:bg-[#F5F5F5] transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="font-['Arial',_Helvetica,_sans-serif] font-bold text-lg text-[#242424] mb-1">
              Edit Participation Card
            </h3>
            <p className="text-xs text-[#666666] mb-4">
              Update headline and description rendered on public /get-involved cards
            </p>

            <form onSubmit={handleSaveParticipationCardSubmit} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-semibold text-[#242424] mb-1">Card Title</label>
                <input
                  type="text"
                  value={editingParticipationCard.title || ''}
                  onChange={(e) =>
                    setEditingParticipationCard({
                      ...editingParticipationCard,
                      title: e.target.value,
                    })
                  }
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-[#242424] focus:outline-none focus:border-[#FB7336]"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#242424] mb-1">Subtitle / Description</label>
                <textarea
                  rows={3}
                  value={editingParticipationCard.subtitle || ''}
                  onChange={(e) =>
                    setEditingParticipationCard({
                      ...editingParticipationCard,
                      subtitle: e.target.value,
                    })
                  }
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-[#242424] focus:outline-none focus:border-[#FB7336] resize-none"
                />
              </div>

              <div className="pt-3 border-t border-[#EEEEEE] flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setEditingParticipationCard(null)}
                  className="px-4 py-2.5 rounded-xl border border-[#EEEEEE] font-semibold text-[#666666] hover:bg-[#F5F5F5] transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#FB7336] to-[#FCC241] text-[#242424] font-bold shadow-sm hover:opacity-90 transition-opacity cursor-pointer"
                >
                  Save Card
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: View & Reply to Inquiry */}
      {selectedInquiry && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 sm:p-6 bg-[#242424]/45 backdrop-blur-md animate-fade-in transition-all">
          <div className="bg-[#FFFFFF] max-w-lg w-full rounded-2xl border border-[#EEEEEE] shadow-2xl p-6 relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setSelectedInquiry(null)}
              className="absolute top-4 right-4 p-1.5 rounded-xl text-gray-400 hover:text-[#242424] hover:bg-[#F5F5F5] transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 mb-4">
              <div
                className={`w-11 h-11 rounded-full font-bold text-sm flex items-center justify-center shrink-0 ${
                  selectedInquiry.avatarBg || 'bg-[#FFF0E8] text-[#FB7336]'
                }`}
              >
                {selectedInquiry.initials}
              </div>
              <div>
                <h3 className="font-['Arial',_Helvetica,_sans-serif] font-bold text-lg text-[#242424]">
                  {selectedInquiry.name}
                </h3>
                <span className="text-xs text-[#FB7336] font-semibold">
                  {selectedInquiry.topic || selectedInquiry.initiative || 'General Enquiry'}
                </span>
              </div>
            </div>

            <div className="space-y-3 text-xs text-[#444444] bg-[#FFFDFB] p-4 rounded-xl border border-[#EEEEEE] mb-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pb-2 border-b border-[#EEEEEE]">
                <div>
                  <span className="font-semibold block text-[11px] text-gray-500 uppercase">
                    Email
                  </span>
                  <span className="font-mono text-[#242424] break-all">{selectedInquiry.email}</span>
                </div>
                <div>
                  <span className="font-semibold block text-[11px] text-gray-500 uppercase">
                    Phone
                  </span>
                  <span className="text-[#242424]">{selectedInquiry.phone || 'Not Provided'}</span>
                </div>
                <div>
                  <span className="font-semibold block text-[11px] text-gray-500 uppercase">
                    Date Received
                  </span>
                  <span className="text-[#242424]">{selectedInquiry.date}</span>
                </div>
              </div>

              <div>
                <span className="font-semibold block text-[11px] text-gray-500 uppercase mb-1">
                  Message
                </span>
                <p className="p-3 rounded-lg bg-white border border-[#EEEEEE] leading-relaxed text-[#242424] whitespace-pre-wrap">
                  "{selectedInquiry.message}"
                </p>
              </div>
            </div>

            {/* Reply Form */}
            <form onSubmit={handleReplyToInquiry} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-[#242424] mb-1">
                  Write Reply Message
                </label>
                <textarea
                  rows={3}
                  placeholder={`Type reply to ${selectedInquiry.email}...`}
                  value={replyDraft}
                  onChange={(e) => setReplyDraft(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-[#242424] focus:outline-none focus:border-[#FB7336] resize-none"
                />
              </div>

              <div className="pt-3 border-t border-[#EEEEEE] flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => toggleInquiryStatus(selectedInquiry, 'read')}
                    className="px-3 py-1.5 rounded-xl border border-sky-200 bg-sky-50 text-sky-700 hover:bg-sky-100 font-semibold text-xs transition-colors cursor-pointer"
                  >
                    Mark Read
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleInquiryStatus(selectedInquiry, 'replied')}
                    className="px-3 py-1.5 rounded-xl border border-[#BBF7D0] bg-[#DCFCE7]/60 text-[#16A34A] hover:bg-[#DCFCE7] font-semibold text-xs transition-colors cursor-pointer"
                  >
                    Mark Replied
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleInquiryStatus(selectedInquiry, 'archived')}
                    className="px-3 py-1.5 rounded-xl border border-gray-200 bg-gray-100 text-gray-700 hover:bg-gray-200 font-semibold text-xs transition-colors cursor-pointer"
                  >
                    Archive
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleInquiryStatus(selectedInquiry, 'unread')}
                    className="px-3 py-1.5 rounded-xl border border-[#FDE68A] bg-[#FEF3C7]/60 text-[#D97706] hover:bg-[#FEF3C7] font-semibold text-xs transition-colors cursor-pointer"
                  >
                    Mark Unread
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedInquiry(null)}
                    className="px-3.5 py-2 rounded-xl border border-[#EEEEEE] font-semibold text-[#666666] hover:bg-[#F5F5F5] transition-colors cursor-pointer"
                  >
                    Close
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#FB7336] to-[#FCC241] text-[#242424] font-bold shadow-sm hover:opacity-90 transition-opacity cursor-pointer inline-flex items-center gap-1.5"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Send Reply</span>
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Update Map Pin */}
      {isMapPinModalOpen && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 sm:p-6 bg-[#242424]/45 backdrop-blur-md animate-fade-in transition-all">
          <div className="bg-[#FFFFFF] max-w-md w-full rounded-2xl border border-[#EEEEEE] shadow-2xl p-6 relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setIsMapPinModalOpen(false)}
              className="absolute top-4 right-4 p-1.5 rounded-xl text-gray-400 hover:text-[#242424] hover:bg-[#F5F5F5] transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="font-['Arial',_Helvetica,_sans-serif] font-bold text-lg text-[#242424] mb-1">
              Update Public Map Pin
            </h3>
            <p className="text-xs text-[#666666] mb-4">
              Configure coordinates and headquarters badge shown on the public contact map
            </p>

            <form onSubmit={handleSaveMapPin} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-semibold text-[#242424] mb-1">
                  GPS Coordinates Display
                </label>
                <input
                  type="text"
                  value={mapPinForm.coordinates}
                  onChange={(e) =>
                    setMapPinForm({ ...mapPinForm, coordinates: e.target.value })
                  }
                  required
                  placeholder="28.4817° N, 77.0815° E (Delhi NCR HQ)"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-[#242424] focus:outline-none focus:border-[#FB7336]"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#242424] mb-1">
                  Landmark / Office Label
                </label>
                <textarea
                  rows={2}
                  value={mapPinForm.landmark}
                  onChange={(e) =>
                    setMapPinForm({ ...mapPinForm, landmark: e.target.value })
                  }
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#EEEEEE] bg-[#FFFDFB] text-[#242424] focus:outline-none focus:border-[#FB7336] resize-none"
                />
              </div>

              <div className="pt-3 border-t border-[#EEEEEE] flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsMapPinModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-[#EEEEEE] font-semibold text-[#666666] hover:bg-[#F5F5F5] transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#FB7336] to-[#FCC241] text-[#242424] font-bold shadow-sm hover:opacity-90 transition-opacity cursor-pointer"
                >
                  Save Map Pin
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
