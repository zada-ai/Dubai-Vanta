import React, { useState, useRef, useEffect } from 'react';
import { Link, useParams, useSearchParams, useLocation } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { productPath } from '../utils/productUrl';
import FeatureIcon, { PRESET_ICONS } from '../components/FeatureIcon';
import AdminSidebar, { ADMIN_TAB_TITLES, ALL_ADMIN_PAGES, canUserAccessTab } from '../components/AdminSidebar';
import AdminCoupons from '../components/AdminCoupons';
import AdminReviews from '../components/AdminReviews';
import AdminPages from '../components/AdminPages';
import AdminCanonicals from '../components/AdminCanonicals';
import ProductUrlField, { slugifyTitle } from '../components/ProductUrlField';
import { MediaLibrary, MediaPicker, ProductGallery } from '../components/AdminMedia';
import AnnouncementTicker from '../components/AnnouncementTicker';
import {
  RiMenuLine,
  RiSunLine,
  RiMoonLine,
  RiDashboardLine,
  RiShoppingBag3Line,
  RiFileList3Line,
  RiAddLine,
  RiDeleteBinLine,
  RiShieldCheckLine,
  RiSearchLine,
  RiCloseLine,
  RiMoneyDollarCircleLine,
  RiArrowRightLine,
  RiTimeLine,
  RiCheckboxCircleLine,
  RiTruckLine,
  RiPercentLine,
  RiCloseCircleLine,
  RiUploadCloud2Line,
  RiRefreshLine,
  RiUser3Line,
  RiStore2Line,
  RiImageAddLine,
  RiDownload2Line,
  RiLayoutTop2Line,
  RiGlobalLine,
  RiSaveLine,
  RiPaletteLine,
  RiGoogleFill,
  RiEdit2Line,
  RiStarFill,
  RiStarLine,
  RiFireFill,
  RiFireLine,
  RiSparklingFill,
  RiSparklingLine,
  RiEyeLine,
  RiCheckLine,
  RiFilter3Line,
  RiPriceTag3Line,
  RiLinksLine,
  RiCodeSSlashLine,
  RiShareLine,
  RiSmartphoneLine,
  RiFileCopyLine,
  RiExternalLinkLine,
  RiPagesLine,
  RiFileTextLine,
  RiPencilLine,
  RiDeleteBin6Line,
  RiGridFill,
  RiMailLine,
  RiFacebookFill,
  RiTiktokFill,
  RiWhatsappFill,
  RiLinkedinBoxFill,
  RiInstagramFill,
  RiYoutubeFill
} from 'react-icons/ri';

export const PRESET_PRODUCT_COLORS = [
  { name: 'Black', hex: '#000000' },
  { name: 'White', hex: '#FFFFFF' },
  { name: 'Blue', hex: '#2563EB' },
  { name: 'Green', hex: '#16A34A' },
  { name: 'Red', hex: '#DC2626' },
  { name: 'Grey', hex: '#64748B' },
  { name: 'Gold/Amber', hex: '#D97706' },
  { name: 'Purple', hex: '#9333EA' },
  { name: 'Rose', hex: '#E11D48' }
];

// Product titles: at most 75 characters (owner rule, Dec 2026)
const PRODUCT_TITLE_MAX = 75;

const Admin = () => {
  const location = useLocation();
  const { 
    user, 
    login, 
    orders = [], 
    updateOrderStatus, 
    fetchOrdersFromApi,
    productsList = [], 
    addProduct, 
    updateProduct,
    deleteProduct, 
    clearAllProducts,
    toggleProductBadge,
    fetchProductsFromApi,
    setProductCharge,
    setAllProductsCharge,
    uploadProductImage,
    triggerToast,
    authFetch,
    storeLogo,
    uploadLogo,
    resetLogo,
    heroSlides,
    updateHeroSlide,
    addHeroSlide,
    deleteHeroSlide,
    resetHeroSlides,
    uploadHeroImage,
    seoSettings,
    updateSeoSettings,
    updatePageSeo,
    saveCustomCanonicals,
    uploadOgImage,
    promoBanner,
    updatePromoBanner,
    uploadPromoImage,
    resetPromoBanner,
    announcementTicker,
    updateAnnouncementTicker,
    resetAnnouncementTicker,
    features,
    updateFeature,
    resetFeatures,
    uploadFeatureIcon,
    categories,
    addCategory,
    updateCategory,
    deleteCategory,
    uploadCategoryImage,
    contactInfo,
    updateContactInfo,
    pageContent,
    savePageContent,
    contactMessages,
    deleteContactMessage,
    fetchContactMessages,
    markContactMessageRead,
    deleteOrder,
    socialLinks = [],
    updateSocialLinks,
    resetSocialLinks,
    defaultSocialLinks = [],
    darkMode,
    setDarkMode,
    logout,
    storeName,
    storeCoupons = [],
    saveCoupons,
    showRatings,
    saveShowRatings
  } = useApp();

  // Mobile sidebar drawer
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Reviews moderation (loaded from the server)
  const [adminReviews, setAdminReviews] = useState([]);
  const [reviewsLoading, setReviewsLoading] = useState(false);

  const fetchAdminReviews = async () => {
    setReviewsLoading(true);
    try {
      const res = await authFetch('/api/admin/reviews');
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success && Array.isArray(data.reviews)) setAdminReviews(data.reviews);
    } catch (_) {
    } finally {
      setReviewsLoading(false);
    }
  };

  const deleteAdminReview = async (reviewId) => {
    if (!window.confirm('Delete this review permanently?')) return;
    try {
      const res = await authFetch(`/api/reviews/${reviewId}`, { method: 'DELETE' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      setAdminReviews((prev) => prev.filter((r) => r.id !== reviewId));
      triggerToast('Review deleted.', 'info');
    } catch (err) {
      triggerToast(`Review not deleted: ${err.message}`, 'error');
    }
  };

  // Social Links Management State
  const [adminSocials, setAdminSocials] = useState(socialLinks || []);
  const [newSocialPlatform, setNewSocialPlatform] = useState('instagram');
  const [newSocialLabel, setNewSocialLabel] = useState('Instagram');
  const [newSocialHref, setNewSocialHref] = useState('https://instagram.com/');
  const [newSocialAlt, setNewSocialAlt] = useState('Follow us on Instagram');
  const [isAddingSocial, setIsAddingSocial] = useState(false);

  useEffect(() => {
    if (socialLinks && socialLinks.length > 0) {
      setAdminSocials(socialLinks);
    }
  }, [socialLinks]);

  const [editingContactInfo, setEditingContactInfo] = useState({
    supportEmail: '',
    phoneHotline: '',
    officeAddress: '',
    operationHours: ''
  });

  useEffect(() => {
    if (contactInfo) {
      setEditingContactInfo({ ...contactInfo });
    }
  }, [contactInfo]);

  // Edit Existing Category State
  const [editingCategory, setEditingCategory] = useState(null);
  const [isEditCategoryModalOpen, setIsEditCategoryModalOpen] = useState(false);
  const [isUploadingEditCatImg, setIsUploadingEditCatImg] = useState(false);
  const editCatImgInputRef = useRef(null);

  const handleEditCatImgUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploadingEditCatImg(true);
    try {
      const url = await uploadCategoryImage(file);
      if (url && editingCategory) {
        setEditingCategory((prev) => ({ ...prev, image: url }));
      }
    } finally {
      setIsUploadingEditCatImg(false);
    }
  };

  const handleSaveEditCategory = async (e) => {
    e.preventDefault();
    if (!editingCategory) return;
    await updateCategory(editingCategory.id, {
      name: editingCategory.name,
      image: editingCategory.image,
      description: editingCategory.description,
      seoTitle: editingCategory.seoTitle || '',
      seoDescription: editingCategory.seoDescription || '',
      intro: editingCategory.intro || ''
    });
    setIsEditCategoryModalOpen(false);
    setEditingCategory(null);
  };

  const routeParams = useParams();
  const [searchParams] = useSearchParams();
  const isSeoUser = user?.role === 'seo' || user?.role === 'editor';
  const requestedTab = routeParams.tab || searchParams.get('tab');
  const initialTab = requestedTab || (isSeoUser ? 'blogs' : 'overview');
  const [activeTab, setActiveTabState] = useState(initialTab);

  const setActiveTab = (tabName) => {
    setActiveTabState(tabName);
    try {
      window.history.pushState(null, '', `/admin/${tabName}`);
    } catch (_) {}
  };

  useEffect(() => {
    if (routeParams.tab && routeParams.tab !== activeTab) {
      setActiveTabState(routeParams.tab);
    }
  }, [routeParams.tab]);

  // Enforce per-user page access permissions
  useEffect(() => {
    if (!user) return;
    if (!canUserAccessTab(user, activeTab)) {
      const firstAllowed = ALL_ADMIN_PAGES.find((p) => canUserAccessTab(user, p.id))?.id || 'overview';
      if (firstAllowed !== activeTab) {
        setActiveTabState(firstAllowed);
      }
    }
  }, [user, activeTab]);

  // Sync database orders on mount and tab switch
  useEffect(() => {
    if (fetchOrdersFromApi) {
      fetchOrdersFromApi();
    }
  }, [activeTab]);

  // Inbox + reviews come from the server (also feed the sidebar counts)
  useEffect(() => {
    if (!user || isSeoUser) return;
    fetchContactMessages();
    fetchAdminReviews();
    // The storefront keeps a light product list; the admin needs full descriptions to edit
    fetchProductsFromApi?.();
  }, [user?.id]);
  const [productSearch, setProductSearch] = useState('');
  const [orderFilter, setOrderFilter] = useState('All');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [newCatForm, setNewCatForm] = useState({
    name: '',
    image: '',
    description: ''
  });
  const [isUploadingCatImg, setIsUploadingCatImg] = useState(false);
  const catImgInputRef = useRef(null);

  const handleCatImgUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 8 * 1024 * 1024) {
      triggerToast('Category image must be under 8MB', 'warning');
      return;
    }
    setIsUploadingCatImg(true);
    try {
      const url = await uploadCategoryImage(file);
      if (url) {
        setNewCatForm((prev) => ({ ...prev, image: url }));
      }
    } catch (err) {
      triggerToast('Upload failed: ' + err.message, 'error');
    } finally {
      setIsUploadingCatImg(false);
      if (catImgInputRef.current) catImgInputRef.current.value = '';
    }
  };

  const [isUploadingLogo, setIsUploadingLogo] = useState(false);
  const fileInputRef = useRef(null);

  const handleCreateCategory = async (e) => {
    e.preventDefault();
    if (!newCatForm.name.trim()) {
      triggerToast('Category name is required', 'warning');
      return;
    }
    const created = await addCategory(newCatForm);
    if (created) {
      if (isAddModalOpen) {
        setNewProd((prev) => ({ ...prev, category: created.id }));
      }
      if (isEditModalOpen && editingProduct) {
        setEditingProduct((prev) => ({ ...prev, category: created.id }));
      }
      setNewCatForm({ name: '', image: '', description: '' });
      setIsCategoryModalOpen(false);
    }
  };

  // Features Bar Editing State
  const [selectedFeatureId, setSelectedFeatureId] = useState(1);
  const [editingFeature, setEditingFeature] = useState(null);
  const [isUploadingFeatureIcon, setIsUploadingFeatureIcon] = useState(false);
  const featureIconFileRef = useRef(null);

  // Hero Section Slide Editing State
  const [selectedSlideIdx, setSelectedSlideIdx] = useState(0);
  const [editingSlide, setEditingSlide] = useState(null);
  const [isUploadingSlideImg, setIsUploadingSlideImg] = useState(false);
  const slideImgInputRef = useRef(null);

  // Product Section & Badge Filter & Edit State
  const [productBadgeFilter, setProductBadgeFilter] = useState('all'); // 'all' | 'featured' | 'bestsellers' | 'newarrivals'
  const [productPage, setProductPage] = useState(1);
  const productsPerPage = 25;

  useEffect(() => {
    setProductPage(1);
  }, [productSearch, productBadgeFilter]);
  const [editingProduct, setEditingProduct] = useState(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isUploadingEditImg, setIsUploadingEditImg] = useState(false);
  const [isUploadingAddImg, setIsUploadingAddImg] = useState(false);
  const editImgInputRef = useRef(null);
  const addImgInputRef = useRef(null);

  // Promo Banner Editing State
  const [editingPromo, setEditingPromo] = useState(null);
  const [isUploadingPromoImg, setIsUploadingPromoImg] = useState(false);
  const promoImgInputRef = useRef(null);

  useEffect(() => {
    if (promoBanner) {
      setEditingPromo({ ...promoBanner });
    }
  }, [promoBanner]);

  // Top Announcement / Ad Ticker Editing State (Super Admin Only)
  const [editingTicker, setEditingTicker] = useState(null);
  const [isSavingTicker, setIsSavingTicker] = useState(false);

  useEffect(() => {
    if (announcementTicker) {
      setEditingTicker({
        ...announcementTicker,
        items: Array.isArray(announcementTicker.items)
          ? announcementTicker.items.map((item) => ({ ...item }))
          : []
      });
    }
  }, [announcementTicker]);

  const handleAddTickerItem = () => {
    setEditingTicker((prev) => ({
      ...(prev || {}),
      items: [
        ...((prev && prev.items) || []),
        { id: `ad-${Date.now()}`, text: '✨ New announcement or offer', link: '/shop' }
      ]
    }));
  };

  const handleRemoveTickerItem = (index) => {
    setEditingTicker((prev) => ({
      ...prev,
      items: (prev?.items || []).filter((_, i) => i !== index)
    }));
  };

  const handleTickerItemChange = (index, field, value) => {
    setEditingTicker((prev) => ({
      ...prev,
      items: (prev?.items || []).map((item, i) =>
        i === index ? { ...item, [field]: value } : item
      )
    }));
  };

  const handleSaveTicker = async (e) => {
    e.preventDefault();
    if (!editingTicker) return;
    setIsSavingTicker(true);
    try {
      await updateAnnouncementTicker(editingTicker);
    } finally {
      setIsSavingTicker(false);
    }
  };

  // Per-Page SEO & Global SEO State
  const [activeSeoPage, setActiveSeoPage] = useState('home'); // 'home' | 'shop' | 'about' | 'contact' | 'faq' | 'categories' | 'global'
  const [categorySeoDrafts, setCategorySeoDrafts] = useState({});
  useEffect(() => {
    if (!Array.isArray(categories)) return;
    const next = {};
    categories.forEach((c) => {
      next[c.id] = {
        seoTitle: c.seoTitle || '',
        seoDescription: c.seoDescription || '',
        intro: c.intro || ''
      };
    });
    setCategorySeoDrafts(next);
  }, [categories]);
  const [pageSeoForm, setPageSeoForm] = useState({
    metaTitle: '',
    metaDescription: '',
    metaKeywords: '',
    canonicalUrl: '',
    ogTitle: '',
    ogDescription: '',
    ogImageUrl: ''
  });
  const [globalSeoForm, setGlobalSeoForm] = useState({
    metaTitle: '',
    metaDescription: '',
    metaKeywords: '',
    robotsDirective: 'index, follow',
    robotsTxt: '',
    schemaOrgName: '',
    schemaPhone: '',
    schemaEmail: '',
    schemaAddressLocality: 'Dubai',
    schemaAddressCountry: 'AE',
    schemaCurrency: 'AED'
  });
  const [isUploadingOgImg, setIsUploadingOgImg] = useState(false);
  const ogImgInputRef = useRef(null);

  // Sync editing slide when heroSlides or selectedSlideIdx changes
  useEffect(() => {
    if (heroSlides && heroSlides.length > 0) {
      const idx = Math.min(selectedSlideIdx, heroSlides.length - 1);
      setEditingSlide({ ...heroSlides[idx] });
    }
  }, [heroSlides, selectedSlideIdx]);

  // Sync SEO form when activeSeoPage or seoSettings changes
  useEffect(() => {
    if (!seoSettings) return;
    if (activeSeoPage === 'global') {
      setGlobalSeoForm({
        metaTitle: seoSettings.metaTitle || '',
        metaDescription: seoSettings.metaDescription || '',
        metaKeywords: seoSettings.metaKeywords || '',
        robotsDirective: seoSettings.robotsDirective || 'index, follow',
        robotsTxt: seoSettings.robotsTxt || '',
        schemaOrgName: seoSettings.schemaOrgName || '',
        schemaPhone: seoSettings.schemaPhone || '',
        schemaEmail: seoSettings.schemaEmail || '',
        schemaAddressLocality: seoSettings.schemaAddressLocality || 'Dubai',
        schemaAddressCountry: seoSettings.schemaAddressCountry || 'AE',
        schemaCurrency: seoSettings.schemaCurrency || 'AED'
      });
    } else if (activeSeoPage !== 'categories') {
      const pageData = seoSettings.pages?.[activeSeoPage] || {};
      setPageSeoForm({
        metaTitle: pageData.metaTitle || '',
        metaDescription: pageData.metaDescription || '',
        metaKeywords: pageData.metaKeywords || '',
        canonicalUrl: pageData.canonicalUrl || '',
        ogTitle: pageData.ogTitle || pageData.metaTitle || '',
        ogDescription: pageData.ogDescription || pageData.metaDescription || '',
        ogImageUrl: pageData.ogImageUrl || seoSettings.ogImageUrl || ''
      });
    }
  }, [activeSeoPage, seoSettings]);

  // Super Admin: Database Users & Role Management
  const [dbUsers, setDbUsers] = useState([]);
  const [isLoadingUsers, setIsLoadingUsers] = useState(false);

  // Create Account + Role + Page Permissions Modal
  const [createUserModalOpen, setCreateUserModalOpen] = useState(false);
  const [isCreatingUser, setIsCreatingUser] = useState(false);
  const [newUserForm, setNewUserForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    role: 'admin',
    useCustomPages: false,
    allowedPages: ['overview', 'orders', 'products', 'categories']
  });

  // Edit Permissions Modal
  const [permModalUser, setPermModalUser] = useState(null);
  const [isSavingPerms, setIsSavingPerms] = useState(false);
  const [permForm, setPermForm] = useState({
    role: 'admin',
    useCustomPages: false,
    allowedPages: []
  });

  const handleOpenPermissions = (u) => {
    setPermModalUser(u);
    const hasCustom = Array.isArray(u.allowedPages);
    setPermForm({
      role: u.role || 'customer',
      useCustomPages: hasCustom,
      allowedPages: hasCustom
        ? [...u.allowedPages]
        : ALL_ADMIN_PAGES.filter((p) => canUserAccessTab({ role: u.role }, p.id)).map((p) => p.id)
    });
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    if (!newUserForm.name.trim() || !newUserForm.email.trim() || newUserForm.password.length < 6) {
      triggerToast('Name, valid email, and password (min 6 chars) are required.', 'warning');
      return;
    }
    setIsCreatingUser(true);
    try {
      const payload = {
        name: newUserForm.name.trim(),
        email: newUserForm.email.trim(),
        phone: newUserForm.phone.trim(),
        password: newUserForm.password,
        role: newUserForm.role,
        allowedPages:
          newUserForm.role === 'superadmin' || !newUserForm.useCustomPages
            ? null
            : newUserForm.allowedPages
      };
      const res = await authFetch('/api/auth/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (data.success) {
        triggerToast(data.message || 'Account created successfully!', 'success');
        setCreateUserModalOpen(false);
        setNewUserForm({
          name: '',
          email: '',
          phone: '',
          password: '',
          role: 'admin',
          useCustomPages: false,
          allowedPages: ['overview', 'orders', 'products', 'categories']
        });
        fetchUsers();
      } else {
        triggerToast(data.message || 'Failed to create account.', 'error');
      }
    } catch (err) {
      triggerToast('Error: ' + err.message, 'error');
    } finally {
      setIsCreatingUser(false);
    }
  };

  const handleSavePermissions = async (e) => {
    e.preventDefault();
    if (!permModalUser) return;
    setIsSavingPerms(true);
    try {
      const payload = {
        role: permForm.role,
        allowedPages:
          permForm.role === 'superadmin' || !permForm.useCustomPages
            ? null
            : permForm.allowedPages
      };
      const res = await authFetch(`/api/auth/users/${permModalUser.id}/permissions`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (data.success) {
        triggerToast(data.message || 'Permissions updated!', 'success');
        setPermModalUser(null);
        fetchUsers();
      } else {
        triggerToast(data.message || 'Failed to update permissions.', 'error');
      }
    } catch (err) {
      triggerToast('Error: ' + err.message, 'error');
    } finally {
      setIsSavingPerms(false);
    }
  };

  const fetchUsers = async () => {
    setIsLoadingUsers(true);
    try {
      // authFetch attaches the login token (header + query param) and retries after a refresh
      const res = await authFetch('/api/auth/users');
      const data = await res.json();
      if (data.success && Array.isArray(data.users)) {
        setDbUsers(data.users);
      } else if (!data.success && data.message) {
        console.warn('Could not fetch users:', data.message);
      }
    } catch (err) {
      console.error('Fetch users error:', err);
    }
    finally {
      setIsLoadingUsers(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'users' || user?.role === 'superadmin' || user?.role === 'supermanager' || user?.role === 'admin') {
      fetchUsers();
    }
  }, [activeTab, user?.role, user?.email]);

  const handleChangeRole = async (userId, newRole) => {
    try {
      const emailParam = user?.email ? `?admin_email=${encodeURIComponent(user.email)}` : '';
      const targetUrl = `/api/auth/users/${userId}/role${emailParam}`;
      const res = await (authFetch ? authFetch(targetUrl, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role: newRole })
      }) : fetch(targetUrl, {
        method: 'PUT',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role: newRole })
      }));
      const data = await res.json();
      if (data.success) {
        triggerToast(`User role updated to ${newRole}!`, 'success');
        fetchUsers();
      } else {
        triggerToast(data.message || 'Failed to update role', 'error');
      }
    } catch (err) {
      triggerToast('Error: ' + err.message, 'error');
    }
  };

  const handleDeleteUser = async (userId, userName, targetRole) => {
    if (user?.role === 'supermanager' && targetRole === 'superadmin') {
      triggerToast('Super Manager cannot remove Super Admin!', 'warning');
      return;
    }
    if (!window.confirm(`Are you sure you want to remove user "${userName}"?`)) {
      return;
    }
    try {
      const emailParam = user?.email ? `?admin_email=${encodeURIComponent(user.email)}` : '';
      const targetUrl = `/api/auth/users/${userId}${emailParam}`;
      const res = await (authFetch ? authFetch(targetUrl, {
        method: 'DELETE'
      }) : fetch(targetUrl, {
        method: 'DELETE',
        credentials: 'include'
      }));
      const data = await res.json();
      if (data.success) {
        triggerToast(`User "${userName}" removed successfully!`, 'success');
        fetchUsers();
      } else {
        triggerToast(data.message || 'Failed to remove user', 'error');
      }
    } catch (err) {
      triggerToast('Error: ' + err.message, 'error');
    }
  };

  // ==========================================
  // Super Admin & Super Manager: Blogs Management State & Handlers
  // ==========================================
  const [blogsList, setBlogsList] = useState(() => {
    try {
      const cached = localStorage.getItem('admin_blogs_cache');
      return cached ? JSON.parse(cached) : [];
    } catch {
      return [];
    }
  });
  const [isLoadingBlogs, setIsLoadingBlogs] = useState(false);
  const [blogModalOpen, setBlogModalOpen] = useState(false);
  const [editingBlog, setEditingBlog] = useState(null);
  const [isUploadingBlogImg, setIsUploadingBlogImg] = useState(false);
  const blogImgInputRef = useRef(null);
  const [inArticleImgUrl, setInArticleImgUrl] = useState('');
  const [inArticleImgAlt, setInArticleImgAlt] = useState('');
  const [isUploadingArticleImg, setIsUploadingArticleImg] = useState(false);
  const articleImgInputRef = useRef(null);
  const [blogFilterCategory, setBlogFilterCategory] = useState('all');
  const [blogSearchQuery, setBlogSearchQuery] = useState('');

  const initialBlogForm = {
    title: '',
    slug: '',
    category: 'Lifestyle',
    author: user?.name || 'Vanta Dubai Editorial',
    read_time: '5 min read',
    excerpt: '',
    content: '',
    image: '',
    tags: '',
    seo_title: '',
    meta_description: '',
    is_published: 1
  };
  const [blogForm, setBlogForm] = useState(initialBlogForm);

  // Favicon (Logo & Branding): stored on the server as settings.faviconUrl
  const [faviconUrl, setFaviconUrl] = useState('');
  const [isUploadingFavicon, setIsUploadingFavicon] = useState(false);
  const faviconInputRef = useRef(null);
  useEffect(() => {
    fetch('/api/settings', { cache: 'no-store' })
      .then((r) => r.json())
      .then((d) => { if (d && d.success && d.settings && typeof d.settings.faviconUrl === 'string') setFaviconUrl(d.settings.faviconUrl); })
      .catch(() => {});
  }, []);
  const applyFaviconToPage = (url) => {
    document.querySelectorAll('link[rel="icon"], link[rel="shortcut icon"], link[rel="apple-touch-icon"]').forEach((el) => {
      el.setAttribute('href', url);
      el.removeAttribute('type');
    });
  };
  const handleFaviconFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploadingFavicon(true);
    try {
      const fd = new FormData();
      fd.append('favicon', file);
      const res = await authFetch('/api/settings/favicon', { method: 'POST', body: fd });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success || !data.faviconUrl) throw new Error(data.message || `Server error (${res.status})`);
      setFaviconUrl(data.faviconUrl);
      applyFaviconToPage(data.faviconUrl);
      triggerToast('Favicon saved! It is now live for all visitors.', 'success');
    } catch (err) {
      triggerToast('Favicon not saved: ' + err.message, 'error');
    } finally {
      setIsUploadingFavicon(false);
      if (faviconInputRef.current) faviconInputRef.current.value = '';
    }
  };
  const handleResetFavicon = async () => {
    try {
      const res = await authFetch('/api/settings/favicon', { method: 'DELETE' });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) throw new Error(data.message || `Server error (${res.status})`);
      setFaviconUrl('');
      applyFaviconToPage('/vanta-favicon.jpg');
      triggerToast('Favicon reset to default.', 'info');
    } catch (err) {
      triggerToast('Favicon not reset: ' + err.message, 'error');
    }
  };

  const fetchBlogs = async () => {
    setIsLoadingBlogs(true);
    try {
      const res = await (authFetch ? authFetch(`/api/blogs?all=true&_=${Date.now()}`, { cache: 'no-store' }) : fetch(`/api/blogs?all=true&_=${Date.now()}`, { cache: 'no-store' }));
      const data = await res.json();
      if (data.success && Array.isArray(data.blogs)) {
        setBlogsList(data.blogs);
        try { localStorage.setItem('admin_blogs_cache', JSON.stringify(data.blogs)); } catch (_) {}
      }
    } catch (err) {
      triggerToast('Failed to load blogs: ' + err.message, 'error');
    } finally {
      setIsLoadingBlogs(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'blogs' || activeTab === 'overview') {
      fetchBlogs();
    }
  }, [activeTab]);

  const handleOpenCreateBlog = () => {
    setEditingBlog(null);
    setBlogForm({
      ...initialBlogForm,
      author: user?.name || 'Vanta Dubai Editorial'
    });
    setBlogModalOpen(true);
  };

  const handleOpenEditBlog = (blog) => {
    setEditingBlog(blog);
    setBlogForm({
      title: blog.title || '',
      slug: blog.slug || '',
      category: blog.category || 'Lifestyle',
      author: blog.author || user?.name || 'Vanta Dubai Editorial',
      read_time: blog.read_time || '5 min read',
      excerpt: blog.excerpt || '',
      content: blog.content || '',
      image: blog.image || '',
      tags: blog.tags || '',
      seo_title: blog.seo_title || '',
      meta_description: blog.meta_description || '',
      is_published: blog.is_published ? 1 : 0
    });
    setBlogModalOpen(true);
  };

  const handleBlogTitleChange = (val) => {
    if (!editingBlog) {
      const autoSlug = val.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
      setBlogForm((prev) => ({ ...prev, title: val, slug: autoSlug }));
    } else {
      setBlogForm((prev) => ({ ...prev, title: val }));
    }
  };

  const handleBlogImgUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 8 * 1024 * 1024) {
      triggerToast('File size must be under 8MB', 'warning');
      return;
    }
    setIsUploadingBlogImg(true);
    try {
      const formData = new FormData();
      formData.append('image', file);
      const res = await (authFetch ? authFetch('/api/upload', { method: 'POST', body: formData }) : fetch('/api/upload', { method: 'POST', body: formData }));
      const data = await res.json();
      if (data.success && (data.imageUrl || data.url)) {
        const url = data.imageUrl || data.url;
        setBlogForm((prev) => ({ ...prev, image: url }));
        triggerToast('Cover image uploaded successfully!', 'success');
      } else {
        triggerToast(data.message || 'Image upload failed', 'error');
      }
    } catch (err) {
      triggerToast('Error: ' + err.message, 'error');
    } finally {
      setIsUploadingBlogImg(false);
      if (blogImgInputRef.current) blogImgInputRef.current.value = '';
    }
  };

  const handleArticleImgUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 8 * 1024 * 1024) {
      triggerToast('File size must be under 8MB', 'warning');
      return;
    }
    setIsUploadingArticleImg(true);
    try {
      const formData = new FormData();
      formData.append('image', file);
      const res = await (authFetch ? authFetch('/api/upload', { method: 'POST', body: formData }) : fetch('/api/upload', { method: 'POST', body: formData }));
      const data = await res.json();
      if (data.success && (data.imageUrl || data.url)) {
        const url = data.imageUrl || data.url;
        setInArticleImgUrl(url);
        triggerToast('Image uploaded! Click "Insert into Article" to embed it.', 'success');
      } else {
        triggerToast(data.message || 'Image upload failed', 'error');
      }
    } catch (err) {
      triggerToast('Error: ' + err.message, 'error');
    } finally {
      setIsUploadingArticleImg(false);
      if (articleImgInputRef.current) articleImgInputRef.current.value = '';
    }
  };

  const handleInsertImageIntoContent = () => {
    if (!inArticleImgUrl.trim()) {
      triggerToast('Please upload an image or enter an image URL first', 'warning');
      return;
    }
    const alt = inArticleImgAlt.trim() || 'Dubai Vanta article illustration';
    const mdSnippet = `\n\n![${alt}](${inArticleImgUrl.trim()})\n\n`;
    setBlogForm((prev) => ({
      ...prev,
      content: (prev.content || '') + mdSnippet
    }));
    triggerToast('Image embedded into article body!', 'success');
    setInArticleImgUrl('');
    setInArticleImgAlt('');
  };

  const handleSaveBlogSubmit = async (e) => {
    e.preventDefault();
    if (!blogForm.title.trim()) {
      triggerToast('Blog article title is required', 'warning');
      return;
    }

    if (blogForm.content) {
      const words = blogForm.content.trim().split(/\s+/).filter(Boolean);
      if (words.length > 5000) {
        triggerToast(`Article content cannot exceed 5000 words. (Currently ${words.length} words)`, 'error');
        return;
      }
    }

    try {
      if (editingBlog) {
        const res = await (authFetch ? authFetch(`/api/blogs/${editingBlog.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(blogForm)
        }) : fetch(`/api/blogs/${editingBlog.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(blogForm)
        }));
        const data = await res.json();
        if (data.success) {
          triggerToast('Blog article updated successfully!', 'success');
          setBlogModalOpen(false);
          fetchBlogs();
        } else {
          triggerToast(data.message || 'Failed to update blog', 'error');
        }
      } else {
        const res = await (authFetch ? authFetch('/api/blogs', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(blogForm)
        }) : fetch('/api/blogs', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(blogForm)
        }));
        const data = await res.json();
        if (data.success) {
          triggerToast('Blog article created successfully!', 'success');
          setBlogModalOpen(false);
          fetchBlogs();
        } else {
          triggerToast(data.message || 'Failed to create blog', 'error');
        }
      }
    } catch (err) {
      triggerToast('Error: ' + err.message, 'error');
    }
  };

  const handleDeleteBlog = async (blogId, blogTitle) => {
    if (!window.confirm(`Are you sure you want to delete article "${blogTitle}"? This action cannot be undone.`)) {
      return;
    }
    try {
      const res = await (authFetch ? authFetch(`/api/blogs/${blogId}`, {
        method: 'DELETE'
      }) : fetch(`/api/blogs/${blogId}`, {
        method: 'DELETE'
      }));
      const data = await res.json();
      if (data.success) {
        triggerToast(`Article "${blogTitle}" deleted successfully!`, 'success');
        setBlogsList((prev) => {
          const next = prev.filter((b) => b.id !== blogId);
          try { localStorage.setItem('admin_blogs_cache', JSON.stringify(next)); } catch (_) {}
          return next;
        });
        fetchBlogs();
      } else {
        triggerToast(data.message || 'Failed to delete article', 'error');
      }
    } catch (err) {
      triggerToast('Error: ' + err.message, 'error');
    }
  };

  const handleToggleBlogPublish = async (blog) => {
    const nextVal = blog.is_published ? 0 : 1;
    try {
      const res = await (authFetch ? authFetch(`/api/blogs/${blog.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ is_published: nextVal })
      }) : fetch(`/api/blogs/${blog.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ is_published: nextVal })
      }));
      const data = await res.json();
      if (data.success) {
        triggerToast(`Article ${nextVal ? 'Published' : 'Moved to Drafts'}!`, 'success');
        fetchBlogs();
      } else {
        triggerToast(data.message || 'Failed to update status', 'error');
      }
    } catch (err) {
      triggerToast('Error: ' + err.message, 'error');
    }
  };

  // Sync editing feature when features or selectedFeatureId changes
  useEffect(() => {
    if (features && features.length > 0) {
      const current = features.find((f) => f.id === selectedFeatureId) || features[0];
      setEditingFeature({ ...current });
      if (current) setSelectedFeatureId(current.id);
    }
  }, [features, selectedFeatureId]);

  const handleSaveFeature = (e) => {
    e.preventDefault();
    if (!editingFeature) return;
    updateFeature(editingFeature.id, editingFeature);
  };

  const handleFeatureIconFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      triggerToast('Icon file size must be under 5MB', 'warning');
      return;
    }
    setIsUploadingFeatureIcon(true);
    try {
      const url = await uploadFeatureIcon(file);
      if (url && editingFeature) {
        setEditingFeature((prev) => ({ ...prev, customIconUrl: url, customSvg: '' }));
      }
    } catch (err) {
      triggerToast('Icon upload failed: ' + err.message, 'error');
    } finally {
      setIsUploadingFeatureIcon(false);
      if (featureIconFileRef.current) featureIconFileRef.current.value = '';
    }
  };

  const gradientPresets = [
    { label: 'Royal Plum to Gold (Brand)', value: 'from-[#35152F] via-[#A83E68] to-[#D9A441]', bg: 'from-[#35152F] via-[#A83E68] to-[#D9A441]' },
    { label: 'Royal Plum & Berry', value: 'from-[#35152F] via-[#551A32] to-[#A83E68]', bg: 'from-[#35152F] via-[#551A32] to-[#A83E68]' },
    { label: 'Deep Plum & Berry', value: 'from-[#230D1F] via-[#35152F] to-[#A83E68]', bg: 'from-[#230D1F] via-[#35152F] to-[#A83E68]' },
    { label: 'Berry & Champagne Gold', value: 'from-[#A83E68] via-[#ba8629] to-[#D9A441]', bg: 'from-[#A83E68] via-[#ba8629] to-[#D9A441]' },
    { label: 'Champagne Warmth', value: 'from-[#35152F] to-[#D9A441]', bg: 'from-[#35152F] to-[#D9A441]' },
    { label: 'Deep Vanta Night', value: 'from-[#170814] to-[#35152F]', bg: 'from-[#170814] to-[#35152F]' }
  ];

  const handleSlideImgChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 8 * 1024 * 1024) {
      triggerToast('File size must be under 8MB', 'warning');
      return;
    }
    setIsUploadingSlideImg(true);
    try {
      const url = await uploadHeroImage(file);
      if (url && editingSlide) {
        setEditingSlide((prev) => ({ ...prev, image: url }));
      }
    } catch (err) {
      triggerToast('Slide image upload failed: ' + err.message, 'error');
    } finally {
      setIsUploadingSlideImg(false);
      if (slideImgInputRef.current) slideImgInputRef.current.value = '';
    }
  };

  const handleSaveSlide = (e) => {
    e.preventDefault();
    if (!editingSlide) return;
    updateHeroSlide(editingSlide.id, editingSlide);
  };

  const handleAddNewSlide = () => {
    const newSlide = addHeroSlide();
    if (newSlide && heroSlides) {
      setSelectedSlideIdx(heroSlides.length);
    }
  };

  const handleDeleteCurrentSlide = () => {
    if (!editingSlide) return;
    if (heroSlides.length <= 1) {
      triggerToast('At least one hero slide must remain.', 'warning');
      return;
    }
    deleteHeroSlide(editingSlide.id);
    setSelectedSlideIdx(0);
  };

  // Promo Banner Handlers
  const handlePromoImgChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 8 * 1024 * 1024) {
      triggerToast('Banner image must be under 8MB', 'warning');
      return;
    }
    setIsUploadingPromoImg(true);
    try {
      const url = await uploadPromoImage(file);
      if (url && editingPromo) {
        setEditingPromo((prev) => ({ ...prev, image: url }));
      }
    } catch (err) {
      triggerToast('Promo image upload failed: ' + err.message, 'error');
    } finally {
      setIsUploadingPromoImg(false);
      if (promoImgInputRef.current) promoImgInputRef.current.value = '';
    }
  };

  const handleSavePromoBanner = (e) => {
    e.preventDefault();
    if (!editingPromo) return;
    updatePromoBanner(editingPromo);
  };

  // SEO Handlers
  const handleSavePageSeo = (e) => {
    e.preventDefault();
    updatePageSeo(activeSeoPage, pageSeoForm);
  };

  const handleSaveGlobalSeo = (e) => {
    e.preventDefault();
    updateSeoSettings(globalSeoForm);
  };

  const handleOgImgUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 8 * 1024 * 1024) {
      triggerToast('Image file size must be under 8MB', 'warning');
      return;
    }
    setIsUploadingOgImg(true);
    try {
      const url = await uploadOgImage(file);
      if (url) {
        setPageSeoForm((prev) => ({ ...prev, ogImageUrl: url }));
      }
    } catch (err) {
      triggerToast('OG image upload failed: ' + err.message, 'error');
    } finally {
      setIsUploadingOgImg(false);
      if (ogImgInputRef.current) ogImgInputRef.current.value = '';
    }
  };

  // Specifications are stored as a JSON object; the editor shows them as "Label: value" lines
  const specsToText = (specs) => {
    let obj = specs;
    if (typeof obj === 'string') {
      try { obj = obj.trim() ? JSON.parse(obj) : null; } catch { return obj; }
    }
    if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return '';
    return Object.entries(obj).map(([k, v]) => `${k}: ${v}`).join('\n');
  };

  // New product form state
  const [addColorInput, setAddColorInput] = useState('#2563EB');
  const [editColorInput, setEditColorInput] = useState('#2563EB');

  const [newProd, setNewProd] = useState({
    name: '',
    sku: '',
    brand: '',
    category: 'electronics',
    price: '',
    discountPrice: '',
    stock: 50,
    colors: ['#000000', '#FFFFFF', '#2563EB', '#16A34A', '#DC2626'],
    colorImages: {},
    image: '',
    images: [],
    description: '',
    keyFeatures: '',
    specsText: '',
    metaDescription: '',
    altText: '',
    isFeatured: false,
    isBestSeller: false,
    isNewArrival: true
  });
  const [addGalleryUrlInput, setAddGalleryUrlInput] = useState('');
  const [editGalleryUrlInput, setEditGalleryUrlInput] = useState('');
  // Media Library picker for the product forms: 'add' | 'edit' | null
  const [mediaPickerFor, setMediaPickerFor] = useState(null);
  const attachFromLibrary = (item, { featured }) => {
    const apply = (prev) => {
      if (!prev) return prev;
      const existing = Array.isArray(prev.images) ? prev.images.filter(Boolean) : [];
      const images = existing.includes(item.url) ? existing : [...existing, item.url];
      return { ...prev, images, image: featured || !prev.image ? item.url : prev.image };
    };
    if (mediaPickerFor === 'edit') setEditingProduct(apply);
    else setNewProd(apply);
  };
  // Remove one image from a product form; if it was the featured one, the next image takes over
  const removeGalleryImage = (setter) => (index, imgUrl) =>
    setter((prev) => {
      const next = (prev.images || []).filter((_, idx) => idx !== index);
      return { ...prev, images: next, image: prev.image === imgUrl ? next[0] || '' : prev.image };
    });
  // Download every product's current URL, old ID URL and earlier slugs (Admin Access R05)
  const downloadProductUrls = async () => {
    try {
      const res = await authFetch('/api/admin/product-urls');
      if (!res.ok) throw new Error('Could not create the URL list.');
      const blob = await res.blob();
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `vanta-dubai-product-urls-${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    } catch (err) {
      triggerToast(err.message, 'error');
    }
  };
  const [linkColorsAdd, setLinkColorsAdd] = useState(false);
  const [linkColorsEdit, setLinkColorsEdit] = useState(false);

  const handleAddImgUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 8 * 1024 * 1024) {
      triggerToast('Product image must be under 8MB', 'warning');
      return;
    }
    setIsUploadingAddImg(true);
    try {
      const url = await uploadProductImage(file);
      if (url) {
        setNewProd((prev) => {
          const existing = Array.isArray(prev.images) ? prev.images.filter(Boolean) : [];
          const nextImages = existing.includes(url) ? existing : [...existing, url];
          return { ...prev, image: prev.image || url, images: nextImages };
        });
      }
    } catch (err) {
      triggerToast('Upload failed: ' + err.message, 'error');
    } finally {
      setIsUploadingAddImg(false);
      if (addImgInputRef.current) addImgInputRef.current.value = '';
    }
  };

  const handleEditImgUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 8 * 1024 * 1024) {
      triggerToast('Product image must be under 8MB', 'warning');
      return;
    }
    setIsUploadingEditImg(true);
    try {
      const url = await uploadProductImage(file);
      if (url && editingProduct) {
        setEditingProduct((prev) => {
          const existing = Array.isArray(prev.images) ? prev.images.filter(Boolean) : [];
          const nextImages = existing.includes(url) ? existing : [...existing, url];
          return { ...prev, image: prev.image || url, images: nextImages };
        });
      }
    } catch (err) {
      triggerToast('Upload failed: ' + err.message, 'error');
    } finally {
      setIsUploadingEditImg(false);
      if (editImgInputRef.current) editImgInputRef.current.value = '';
    }
  };

  const handleOpenEditProduct = (prod) => {
    let prodColors = ['#000000', '#FFFFFF'];
    if (Array.isArray(prod.colors) && prod.colors.length > 0) {
      prodColors = prod.colors;
    } else if (typeof prod.colors === 'string' && prod.colors.trim()) {
      try {
        const parsed = JSON.parse(prod.colors);
        if (Array.isArray(parsed)) prodColors = parsed;
        else prodColors = prod.colors.split(',').map((c) => c.trim()).filter(Boolean);
      } catch {
        prodColors = prod.colors.split(',').map((c) => c.trim()).filter(Boolean);
      }
    }

    let prodColorImages = {};
    if (prod.colorImages && typeof prod.colorImages === 'object' && !Array.isArray(prod.colorImages)) {
      prodColorImages = { ...prod.colorImages };
    } else if (typeof prod.colorImages === 'string' && prod.colorImages.trim()) {
      try {
        const parsed = JSON.parse(prod.colorImages);
        if (parsed && typeof parsed === 'object') prodColorImages = parsed;
      } catch {}
    }

    const prodImages = Array.isArray(prod.images) && prod.images.length > 0
      ? prod.images.filter(Boolean)
      : (prod.image ? [prod.image] : []);

    setLinkColorsEdit(Object.keys(prodColorImages).length > 0);
    setEditGalleryUrlInput('');
    setEditingProduct({
      ...prod,
      sku: prod.sku || '',
      stock: prod.stock !== undefined ? prod.stock : 20,
      colors: prodColors,
      colorImages: prodColorImages,
      image: prod.image || prodImages[0] || '',
      images: prodImages,
      isFeatured: !!prod.isFeatured,
      isBestSeller: !!prod.isBestSeller,
      isNewArrival: !!prod.isNewArrival,
      chargeDelivery: prod.chargeDelivery !== false,
      chargeTax: prod.chargeTax === true,
      slug: prod.slug || '',
      savedSlug: prod.slug || '',
      savedImage: prod.image || prodImages[0] || '',
      keyFeatures: prod.keyFeatures || '',
      specsText: specsToText(prod.specs),
      metaDescription: prod.metaDescription || '',
      altText: prod.altText && prod.altText !== prod.name ? prod.altText : '',
      seoLoaded: prod.keyFeatures !== undefined && !prod.lite,
      editStamp: null
    });
    setIsEditModalOpen(true);
    fetch(`/api/products/${encodeURIComponent(prod.id)}`, { cache: 'no-store' })
      .then((res) => res.json())
      .then((data) => {
        if (!data || !data.success || !data.product) return;
        const fresh = data.product;
        setEditingProduct((prev) =>
          prev && String(prev.id) === String(prod.id)
            ? {
                ...prev,
                editStamp: fresh.updatedAt || null,
                savedSlug: fresh.slug || prev.savedSlug,
                slug: prev.slug === prev.savedSlug ? fresh.slug || prev.slug : prev.slug,
                ...(prev.lite ? { description: fresh.description || '', lite: false } : {}),
                ...(!prev.seoLoaded
                  ? {
                      keyFeatures: fresh.keyFeatures || '',
                      specsText: specsToText(fresh.specs),
                      metaDescription: fresh.metaDescription || '',
                      altText: fresh.altText && fresh.altText !== fresh.name ? fresh.altText : '',
                      seoLoaded: true
                    }
                  : {})
              }
            : prev
        );
      })
      .catch(() => {});
  };

  const handleSaveEditProduct = async (e) => {
    e.preventDefault();
    if (!editingProduct) return;
    const wantedSlug = slugifyTitle(editingProduct.slug || '');
    if (editingProduct.savedSlug && !wantedSlug) {
      triggerToast('The product URL cannot be empty.', 'warning');
      return;
    }
    if ((editingProduct.name || '').trim().length > PRODUCT_TITLE_MAX) {
      triggerToast(`Product title must be ${PRODUCT_TITLE_MAX} characters or less (now ${editingProduct.name.trim().length}).`, 'warning');
      return;
    }
    const priceNum = parseFloat(editingProduct.price);
    const discountNum = editingProduct.discountPrice ? parseFloat(editingProduct.discountPrice) : priceNum;
    const rawColorImages = linkColorsEdit && editingProduct.colorImages ? editingProduct.colorImages : {};
    const cleanColorImages = {};
    Object.entries(rawColorImages).forEach(([c, url]) => {
      if (url && typeof url === 'string' && url.trim() && (editingProduct.colors || []).includes(c)) {
        cleanColorImages[c] = url.trim();
      }
    });

    const mergedImages = [];
    if (editingProduct.image && editingProduct.image.trim()) mergedImages.push(editingProduct.image.trim());
    (editingProduct.images || []).forEach((img) => {
      if (img && img.trim() && !mergedImages.includes(img.trim())) mergedImages.push(img.trim());
    });
    Object.values(cleanColorImages).forEach((img) => {
      if (img && !mergedImages.includes(img)) mergedImages.push(img);
    });

    const result = await updateProduct(editingProduct.id, {
      name: editingProduct.name,
      sku: editingProduct.sku ? editingProduct.sku.trim().toUpperCase() : undefined,
      brand: editingProduct.brand || 'VANTA DUBAI',
      category: editingProduct.category,
      price: priceNum,
      discountPrice: discountNum,
      stock: parseInt(editingProduct.stock) >= 0 ? parseInt(editingProduct.stock) : 0,
      colors: Array.isArray(editingProduct.colors) ? editingProduct.colors : ['#000000', '#FFFFFF'],
      colorImages: cleanColorImages,
      // Never send a description from the light list (it is empty there); keep the saved one
      description: editingProduct.lite ? undefined : editingProduct.description || '',
      image: mergedImages[0] || '',
      images: mergedImages,
      isFeatured: !!editingProduct.isFeatured,
      isBestSeller: !!editingProduct.isBestSeller,
      isNewArrival: !!editingProduct.isNewArrival,
      chargeDelivery: editingProduct.chargeDelivery !== false,
      chargeTax: editingProduct.chargeTax === true,
      slug: wantedSlug && wantedSlug !== editingProduct.savedSlug ? wantedSlug : undefined,
      // Only once loaded from the server, so a failed load never clears saved values
      ...(editingProduct.seoLoaded
        ? {
            keyFeatures: editingProduct.keyFeatures || '',
            specs: editingProduct.specsText || '',
            metaDescription: editingProduct.metaDescription || '',
            altText: (editingProduct.altText || '').trim() || editingProduct.name
          }
        : {}),
      expectedUpdatedAt: editingProduct.editStamp || undefined
    });
    if (!result || !result.success) return; // the reason is shown in a message; the form stays open
    setIsEditModalOpen(false);
    setEditingProduct(null);
  };

  // Access check: Administrator, Super Admin, Super Manager, SEO & Editorial Specialists
  const isAuthorizedAdmin = user && (
    user.role === 'admin' ||
    user.role === 'superadmin' ||
    user.role === 'supermanager' ||
    user.role === 'seo' ||
    user.role === 'editor'
  );

  if (!user || !isAuthorizedAdmin) {
    const redirectTarget = location?.pathname ? encodeURIComponent(location.pathname + (location.search || '')) : '%2Fadmin';
    return (
      <div className="min-h-[70vh] flex items-center justify-center py-12 px-4">
        <div className="max-w-md w-full bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-8 shadow-xl text-center">
          <div className="w-16 h-16 rounded-2xl bg-[#D9A441]/10 text-[#D9A441] flex items-center justify-center mx-auto mb-5">
            <RiShieldCheckLine className="w-8 h-8" />
          </div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white mb-2">
            Admin Access Required
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-6 leading-relaxed">
            This area is restricted to authorized administrators. Please sign in with your administrative credentials to continue.
          </p>

          <div className="space-y-3">
            <Link
              to={`/login?redirect=${redirectTarget}`}
              className="inline-flex items-center justify-center gap-2 w-full py-3.5 px-5 bg-[#35152F] hover:bg-[#A83E68] text-[#D9A441] font-bold rounded-2xl transition-all shadow-md text-sm cursor-pointer"
            >
              Sign In to Admin Dashboard
              <RiArrowRightLine className="w-4 h-4" />
            </Link>
            <Link
              to="/"
              className="block w-full py-2.5 px-4 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-semibold rounded-2xl hover:bg-slate-200 dark:hover:bg-slate-700 transition text-sm text-center"
            >
              Back to Store
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Calculations for stats
  const totalRevenue = orders.reduce((sum, ord) => sum + Number(ord.totals?.total ?? ord.totalAmount ?? 0), 0);
  const totalOrdersCount = orders.length;
  const totalProductsCount = productsList?.length || 0;
  const pendingOrders = orders.filter((o) => (o.status || '').toLowerCase() === 'processing').length;

  // Numbers shown next to each sidebar menu item
  const sidebarCounts = {
    orders: totalOrdersCount,
    pendingOrders,
    products: totalProductsCount,
    categories: categories?.length || 0,
    coupons: storeCoupons?.length || 0,
    heroSlides: heroSlides?.length || 0,
    features: features?.length || 0,
    socials: adminSocials.filter((s) => s.enabled !== false).length,
    blogs: blogsList.length,
    canonicals: Array.isArray(seoSettings?.customCanonicals) ? seoSettings.customCanonicals.length : 0,
    messages: contactMessages?.length || 0,
    unreadMessages: (contactMessages || []).filter((m) => !m.isRead && !m.is_read).length,
    reviews: adminReviews.length,
    users: dbUsers.length
  };

  // Counts for home display sections
  const featuredCount = (productsList || []).filter((p) => p.isFeatured).length;
  const noDeliveryCount = (productsList || []).filter((p) => p.chargeDelivery === false).length;
  const noTaxCount = (productsList || []).filter((p) => p.chargeTax !== true).length;
  const longTitleCount = (productsList || []).filter((p) => (p.name || '').length > PRODUCT_TITLE_MAX).length;

  const handleBulkCharge = (field, value) => {
    const label = field === 'chargeDelivery' ? 'delivery charge (AED 15 per item)' : 'tax (8%)';
    const count = (productsList || []).length;
    if (!window.confirm(`Turn ${value ? 'ON' : 'OFF'} the ${label} for ALL ${count} products?`)) return;
    setAllProductsCharge(field, value);
  };
  const bestSellerCount = (productsList || []).filter((p) => p.isBestSeller).length;
  const newArrivalCount = (productsList || []).filter((p) => p.isNewArrival).length;

  // Filtered products with badge & SKU/UUID search + pagination
  const filteredProducts = (productsList || []).filter((p) => {
    const term = productSearch.toLowerCase();
    const matchesSearch =
      p.name.toLowerCase().includes(term) ||
      (p.sku && p.sku.toLowerCase().includes(term)) ||
      (p.id && String(p.id).toLowerCase().includes(term)) ||
      p.category.toLowerCase().includes(term) ||
      (p.brand && p.brand.toLowerCase().includes(term));
    if (!matchesSearch) return false;
    if (productBadgeFilter === 'featured') return !!p.isFeatured;
    if (productBadgeFilter === 'bestsellers') return !!p.isBestSeller;
    if (productBadgeFilter === 'newarrivals') return !!p.isNewArrival;
    if (productBadgeFilter === 'nodelivery') return p.chargeDelivery === false;
    if (productBadgeFilter === 'notax') return p.chargeTax !== true;
    if (productBadgeFilter === 'longtitle') return (p.name || '').length > PRODUCT_TITLE_MAX;
    return true;
  });

  const totalProductPages = Math.max(1, Math.ceil(filteredProducts.length / productsPerPage));
  const safeProductPage = Math.min(productPage, totalProductPages);
  const paginatedProducts = filteredProducts.slice(
    (safeProductPage - 1) * productsPerPage,
    safeProductPage * productsPerPage
  );

  // Filtered orders
  const filteredOrders =
    orderFilter === 'All'
      ? orders
      : orders.filter((o) => (o.status || '').toLowerCase() === orderFilter.toLowerCase());

  const handleAddProductSubmit = (e) => {
    e.preventDefault();
    if (!newProd.name || !newProd.price) {
      triggerToast('Please provide at least product name and price.', 'warning');
      return;
    }
    if (newProd.name.trim().length > PRODUCT_TITLE_MAX) {
      triggerToast(`Product title must be ${PRODUCT_TITLE_MAX} characters or less.`, 'warning');
      return;
    }

    const priceNum = parseFloat(newProd.price);
    const discountNum = newProd.discountPrice ? parseFloat(newProd.discountPrice) : priceNum;

    const rawColorImages = linkColorsAdd && newProd.colorImages ? newProd.colorImages : {};
    const cleanColorImages = {};
    Object.entries(rawColorImages).forEach(([c, url]) => {
      if (url && typeof url === 'string' && url.trim() && (newProd.colors || []).includes(c)) {
        cleanColorImages[c] = url.trim();
      }
    });

    const mergedImages = [];
    if (newProd.image && newProd.image.trim()) mergedImages.push(newProd.image.trim());
    (newProd.images || []).forEach((img) => {
      if (img && img.trim() && !mergedImages.includes(img.trim())) mergedImages.push(img.trim());
    });
    Object.values(cleanColorImages).forEach((img) => {
      if (img && !mergedImages.includes(img)) mergedImages.push(img);
    });

    addProduct({
      name: newProd.name,
      sku: newProd.sku ? newProd.sku.trim().toUpperCase() : undefined,
      brand: newProd.brand || 'VANTA DUBAI',
      category: newProd.category,
      price: priceNum,
      discountPrice: discountNum,
      stock: parseInt(newProd.stock) >= 0 ? parseInt(newProd.stock) : 50,
      description: newProd.description || 'Premium quality product curated for Vanta Dubai customers.',
      image: mergedImages[0] || '',
      images: mergedImages,
      colors: (newProd.colors && newProd.colors.length > 0) ? newProd.colors : ['#000000', '#FFFFFF'],
      colorImages: cleanColorImages,
      sizes: ['Standard'],
      isFeatured: !!newProd.isFeatured,
      isBestSeller: !!newProd.isBestSeller,
      isNewArrival: !!newProd.isNewArrival,
      chargeDelivery: newProd.chargeDelivery !== false,
      chargeTax: newProd.chargeTax === true,
      slug: slugifyTitle(newProd.slug || newProd.name) || undefined,
      keyFeatures: newProd.keyFeatures || '',
      specs: newProd.specsText || '',
      metaDescription: newProd.metaDescription || '',
      altText: (newProd.altText || '').trim() || newProd.name
    });

    setLinkColorsAdd(false);
    setAddGalleryUrlInput('');
    setNewProd({
      name: '',
      sku: '',
      brand: '',
      category: 'electronics',
      price: '',
      discountPrice: '',
      stock: 50,
      colors: ['#000000', '#FFFFFF', '#2563EB', '#16A34A', '#DC2626'],
      colorImages: {},
      image: '',
      images: [],
      description: '',
      keyFeatures: '',
      specsText: '',
      metaDescription: '',
      altText: '',
      isFeatured: false,
      isBestSeller: false,
      isNewArrival: true,
      slug: '',
      slugTouched: false
    });
    setIsAddModalOpen(false);
  };

  const handleLogoFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      triggerToast('File size must be under 5MB', 'warning');
      return;
    }

    setIsUploadingLogo(true);
    try {
      await uploadLogo(file);
    } catch (err) {
      triggerToast('Upload failed: ' + err.message, 'error');
    } finally {
      setIsUploadingLogo(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Delivered':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
            <RiCheckboxCircleLine className="w-3.5 h-3.5" /> Delivered
          </span>
        );
      case 'Shipped':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-sky-500/10 text-sky-600 dark:text-sky-400">
            <RiTruckLine className="w-3.5 h-3.5" /> Shipped
          </span>
        );
      case 'Cancelled':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-500/10 text-rose-600 dark:text-rose-400">
            <RiCloseCircleLine className="w-3.5 h-3.5" /> Cancelled
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-600 dark:text-amber-400">
            <RiTimeLine className="w-3.5 h-3.5" /> Processing
          </span>
        );
    }
  };

  return (
    <div className="min-h-screen flex text-left bg-slate-50 dark:bg-[#0f050d]">
      <AdminSidebar
        activeTab={activeTab}
        onSelect={(tab) => { setActiveTab(tab); setIsSidebarOpen(false); }}
        counts={sidebarCounts}
        isSeoUser={isSeoUser}
        canManageUsers={user?.role === 'superadmin' || user?.role === 'supermanager'}
        user={user}
        storeLogo={storeLogo}
        storeName={storeName}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        onLogout={logout}
      />

      <div className="flex-1 min-w-0 flex flex-col lg:pl-64">
        {/* Top bar */}
        <header className="fixed top-0 right-0 left-0 lg:left-64 z-30 h-16 flex items-center gap-3 px-4 sm:px-6 lg:px-8 bg-white/90 dark:bg-[#170814]/90 backdrop-blur-md border-b border-slate-200/70 dark:border-white/5">
          <button
            type="button"
            onClick={() => setIsSidebarOpen(true)}
            className="lg:hidden p-2 -ml-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5 cursor-pointer"
            aria-label="Open menu"
          >
            <RiMenuLine className="w-5 h-5" />
          </button>
          <h1 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white truncate">
            {ADMIN_TAB_TITLES[activeTab] || 'Dashboard'}
          </h1>
          <div className="ml-auto flex items-center gap-2">
            {!isSeoUser && (
              <button
                onClick={() => setIsAddModalOpen(true)}
                className="hidden sm:flex items-center gap-1.5 px-3.5 py-2 bg-primary-600 hover:bg-primary-700 text-white text-xs font-bold rounded-xl shadow-sm transition cursor-pointer"
              >
                <RiAddLine className="w-4 h-4" /> Product
              </button>
            )}
            <button
              onClick={handleOpenCreateBlog}
              className="hidden sm:flex items-center gap-1.5 px-3.5 py-2 bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold rounded-xl shadow-sm transition cursor-pointer"
            >
              <RiFileTextLine className="w-4 h-4" /> Blog
            </button>
            <button
              type="button"
              onClick={() => setDarkMode(!darkMode)}
              className="p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5 cursor-pointer"
              aria-label="Toggle theme"
              title={darkMode ? 'Light theme' : 'Dark theme'}
            >
              {darkMode ? <RiSunLine className="w-5 h-5" /> : <RiMoonLine className="w-5 h-5" />}
            </button>
          </div>
        </header>

        <main className="flex-1 w-full max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 pt-22 pb-6 space-y-8">
      {/* Store Logo Management - SVG & Pure Logo Only */}
      {activeTab === 'branding' && (
      <section className="bg-gradient-to-br from-white to-slate-50 dark:from-slate-900 dark:to-slate-950 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 sm:p-7 shadow-xs">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          
          {/* Info & Live Preview */}
          <div className="space-y-4 max-w-xl">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="p-1.5 rounded-lg bg-primary-500/10 text-primary-600 dark:text-primary-400">
                  <RiStore2Line className="w-4 h-4" />
                </span>
                <h3 className="text-lg font-black text-slate-900 dark:text-white">
                  Header SVG / Logo Branding
                </h3>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Apna SVG ya Image logo upload karein. Jab aap custom logo upload karenge to header mein se extra text (VANTA DUBAI) khud remove ho jayega aur sirf aapka original logo <strong className="text-slate-700 dark:text-slate-300">exact same height (32px / h-8)</strong> par display hoga.
              </p>
            </div>

            {/* Exact Header Preview Box */}
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                Live Header Preview:
              </span>
              <div className="flex items-center px-4 py-2 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm min-h-[48px]">
                {storeLogo ? (
                  <img
                    src={storeLogo}
                    alt="Store Logo"
                    className="h-8 max-h-8 w-auto max-w-[180px] object-contain dark:invert dark:hue-rotate-180"
                  />
                ) : (
                  <div className="flex items-center gap-2">
                    <span className="w-8 h-8 rounded-xl bg-slate-900 dark:bg-white flex items-center justify-center font-black text-white dark:text-slate-950 text-base shadow-sm">
                      A
                    </span>
                    <span className="text-lg font-black tracking-wider text-slate-900 dark:text-white uppercase">
                      VANTA DUBAI
                    </span>
                  </div>
                )}
              </div>
              <span className="text-[11px] font-mono text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-full font-bold">
                ✓ Height: 32px (h-8) - Pure Logo Only
              </span>
            </div>
          </div>

          {/* Action Controls */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full lg:w-auto">
            {/* Hidden File Input supporting SVG */}
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleLogoFileChange}
              accept=".svg,image/svg+xml,image/png,image/jpeg,image/webp"
              className="hidden"
            />

            <button
              type="button"
              disabled={isUploadingLogo}
              onClick={() => fileInputRef.current && fileInputRef.current.click()}
              className="flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 text-white dark:text-slate-950 text-xs font-black transition shadow-sm cursor-pointer disabled:opacity-50"
            >
              <RiUploadCloud2Line className="w-4 h-4" />
              {isUploadingLogo ? 'Uploading SVG...' : 'Upload SVG / Logo'}
            </button>

            {storeLogo && (
              <button
                type="button"
                onClick={resetLogo}
                className="flex items-center justify-center gap-1.5 px-4 py-3 rounded-2xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-bold transition cursor-pointer"
                title="Reset to default Vanta Dubai logo"
              >
                <RiRefreshLine className="w-4 h-4" /> Reset to Default
              </button>
            )}
          </div>
        </div>

        {/* Favicon: browser tab + Google search result icon */}
        <div className="mt-6 pt-6 border-t border-slate-200 dark:border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-center shadow-sm">
              <img src={faviconUrl || '/vanta-favicon.jpg'} alt="Favicon preview" className="w-8 h-8 object-contain rounded" />
            </div>
            <div>
              <h3 className="text-base font-black text-slate-900 dark:text-white">Favicon</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md">
                Browser tab aur Google search result mein dikhne wala icon. Square image (kam az kam 48x48, behtar 192x192 ya 512x512) PNG, JPG, WEBP ya SVG upload karein.
              </p>
            </div>
          </div>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <input
              type="file"
              ref={faviconInputRef}
              onChange={handleFaviconFileChange}
              accept=".svg,image/svg+xml,image/png,image/jpeg,image/webp"
              className="hidden"
            />
            <button
              type="button"
              disabled={isUploadingFavicon}
              onClick={() => faviconInputRef.current && faviconInputRef.current.click()}
              className="flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 text-white dark:text-slate-950 text-xs font-black transition shadow-sm cursor-pointer disabled:opacity-50"
            >
              <RiUploadCloud2Line className="w-4 h-4" />
              {isUploadingFavicon ? 'Uploading...' : 'Upload Favicon'}
            </button>
            {faviconUrl && (
              <button
                type="button"
                onClick={handleResetFavicon}
                className="flex items-center justify-center gap-1.5 px-4 py-3 rounded-2xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-bold transition cursor-pointer"
              >
                <RiRefreshLine className="w-4 h-4" /> Reset to Default
              </button>
            )}
          </div>
        </div>
      </section>
      )}

      {/* Stats Cards */}
      {activeTab === 'overview' && (
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs">
          <div className="flex items-center justify-between text-slate-400 mb-3">
            <span className="text-xs font-bold uppercase tracking-wider">Total Sales</span>
            <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-600">
              <RiMoneyDollarCircleLine className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-900 dark:text-white">
            AED {totalRevenue.toFixed(2)}
          </div>
          <p className="text-xs text-slate-400 mt-1">From live & recent orders</p>
        </div>

        <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs">
          <div className="flex items-center justify-between text-slate-400 mb-3">
            <span className="text-xs font-bold uppercase tracking-wider">Total Orders</span>
            <div className="p-2 rounded-xl bg-primary-500/10 text-primary-600">
              <RiFileList3Line className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-900 dark:text-white">{totalOrdersCount}</div>
          <p className="text-xs text-slate-400 mt-1">{pendingOrders} pending fulfillment</p>
        </div>

        <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs">
          <div className="flex items-center justify-between text-slate-400 mb-3">
            <span className="text-xs font-bold uppercase tracking-wider">Total Products</span>
            <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-600">
              <RiShoppingBag3Line className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-900 dark:text-white">{totalProductsCount}</div>
          <p className="text-xs text-slate-400 mt-1">Across all categories</p>
        </div>

        <div 
          onClick={() => setActiveTab('blogs')}
          className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs cursor-pointer hover:border-amber-500/50 hover:shadow-md transition group"
        >
          <div className="flex items-center justify-between text-slate-400 mb-3">
            <span className="text-xs font-bold uppercase tracking-wider group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors">Blogs & Journal</span>
            <div className="p-2 rounded-xl bg-amber-500/10 text-amber-600">
              <RiFileTextLine className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-900 dark:text-white">{blogsList.length}</div>
          <p className="text-xs text-amber-600 dark:text-amber-400 mt-1 font-semibold flex items-center gap-1">
            Write & upload stories <RiArrowRightLine className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
          </p>
        </div>

        <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs">
          <div className="flex items-center justify-between text-slate-400 mb-3">
            <span className="text-xs font-bold uppercase tracking-wider">Admin Status</span>
            <div className="p-2 rounded-xl bg-amber-500/10 text-amber-600">
              <RiShieldCheckLine className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-900 dark:text-white">
            {user.role === 'superadmin' ? 'Super Admin' : user.role === 'supermanager' ? 'Super Manager' : 'Admin'}
          </div>
          <p className="text-xs text-emerald-600 dark:text-emerald-400 mt-1 font-semibold">
            {user.role === 'superadmin' ? 'Root Super Admin Privileges' : 'Full Permissions'}
          </p>
        </div>
      </div>
      )}


      {/* TAB CONTENT: OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-black text-slate-900 dark:text-white">Recent Customer Orders</h3>
              <button
                onClick={() => setActiveTab('orders')}
                className="text-xs font-bold text-primary-600 hover:underline flex items-center gap-1 cursor-pointer"
              >
                View all orders <RiArrowRightLine className="w-3.5 h-3.5" />
              </button>
            </div>

            {orders.length === 0 ? (
              <p className="text-sm text-slate-400 py-6 text-center">No orders placed yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-100 dark:border-slate-800 text-[11px] font-black uppercase text-slate-400">
                      <th className="py-3 px-4">Order ID</th>
                      <th className="py-3 px-4">Customer</th>
                      <th className="py-3 px-4">Date</th>
                      <th className="py-3 px-4">Total</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 font-medium">
                    {orders.slice(0, 5).map((ord) => (
                      <tr key={ord.orderId} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                        <td className="py-3 px-4 font-mono font-bold text-slate-900 dark:text-white">
                          {ord.orderId || ord.id}
                        </td>
                        <td className="py-3 px-4 text-slate-700 dark:text-slate-300">
                          {ord.shippingDetails?.fullName || 
                           (ord.shippingDetails?.firstName ? `${ord.shippingDetails.firstName} ${ord.shippingDetails.lastName || ''}`.trim() : null) || 
                           ord.customerName || 
                           'Valued Customer'}
                        </td>
                        <td className="py-3 px-4 text-slate-500">
                          {ord.date || (ord.created_at ? new Date(ord.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'Recent')}
                        </td>
                        <td className="py-3 px-4 font-bold text-slate-900 dark:text-white">
                          AED {Number(ord.totals?.total ?? ord.totalAmount ?? 0).toFixed(2)}
                        </td>
                        <td className="py-3 px-4">{getStatusBadge(ord.status)}</td>
                        <td className="py-3 px-4 text-right">
                          <button
                            onClick={() => setActiveTab('orders')}
                            className="text-xs font-bold text-primary-600 hover:underline cursor-pointer"
                          >
                            Manage
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Home Showcase Sections Status */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-black text-slate-900 dark:text-white">
                  Home Page Showcase Sections Status
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Ye products live homepage par featured aur highlight ho rahe hain
                </p>
              </div>
              <button
                onClick={() => setActiveTab('products')}
                className="text-xs font-bold text-primary-600 hover:underline flex items-center gap-1 cursor-pointer"
              >
                Manage Badges <RiArrowRightLine className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Featured Card */}
              <div className="p-4 rounded-2xl bg-amber-500/5 border border-amber-500/20 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black text-amber-700 dark:text-amber-400 flex items-center gap-1.5">
                    <RiStarFill className="w-4 h-4 text-amber-500" /> Featured Products
                  </span>
                  <span className="text-xs font-mono font-bold bg-amber-500/20 text-amber-800 dark:text-amber-300 px-2 py-0.5 rounded-full">
                    {featuredCount} items
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Home page ke 'Featured Products' grid mein first 4 items show hote hain.
                </p>
                <div className="flex items-center gap-1 pt-1 overflow-x-auto">
                  {(productsList || []).filter((p) => p.isFeatured).slice(0, 4).map((p) => (
                    <img
                      key={p.id}
                      src={p.images?.[0]}
                      alt={p.name}
                      title={p.name}
                      className="w-8 h-8 rounded-lg object-cover border border-amber-300 dark:border-amber-700 shrink-0"
                    />
                  ))}
                </div>
              </div>

              {/* Best Sellers Card */}
              <div className="p-4 rounded-2xl bg-rose-500/5 border border-rose-500/20 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black text-rose-700 dark:text-rose-400 flex items-center gap-1.5">
                    <RiFireFill className="w-4 h-4 text-rose-500" /> Best Sellers
                  </span>
                  <span className="text-xs font-mono font-bold bg-rose-500/20 text-rose-800 dark:text-rose-300 px-2 py-0.5 rounded-full">
                    {bestSellerCount} items
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Home page ke 'Best Selling Products' grid mein first 4 items show hote hain.
                </p>
                <div className="flex items-center gap-1 pt-1 overflow-x-auto">
                  {(productsList || []).filter((p) => p.isBestSeller).slice(0, 4).map((p) => (
                    <img
                      key={p.id}
                      src={p.images?.[0]}
                      alt={p.name}
                      title={p.name}
                      className="w-8 h-8 rounded-lg object-cover border border-rose-300 dark:border-rose-700 shrink-0"
                    />
                  ))}
                </div>
              </div>

              {/* New Arrivals Card */}
              <div className="p-4 rounded-2xl bg-indigo-500/5 border border-indigo-500/20 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black text-indigo-700 dark:text-indigo-400 flex items-center gap-1.5">
                    <RiSparklingFill className="w-4 h-4 text-indigo-500" /> New Arrivals
                  </span>
                  <span className="text-xs font-mono font-bold bg-indigo-500/20 text-indigo-800 dark:text-indigo-300 px-2 py-0.5 rounded-full">
                    {newArrivalCount} items
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Home page ke 'New Arrivals' grid mein first 4 items show hote hain.
                </p>
                <div className="flex items-center gap-1 pt-1 overflow-x-auto">
                  {(productsList || []).filter((p) => p.isNewArrival).slice(0, 4).map((p) => (
                    <img
                      key={p.id}
                      src={p.images?.[0]}
                      alt={p.name}
                      title={p.name}
                      className="w-8 h-8 rounded-lg object-cover border border-indigo-300 dark:border-indigo-700 shrink-0"
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Blogs & Editorial Journal Overview Widget */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="p-1.5 rounded-lg bg-amber-500/10 text-amber-600">
                    <RiFileTextLine className="w-4 h-4" />
                  </span>
                  <h3 className="text-lg font-black text-slate-900 dark:text-white">
                    Blogs & Journal Articles ({blogsList.length})
                  </h3>
                </div>
                <p className="text-xs text-slate-400">
                  Write stories, upload cover photos, and publish content directly to <Link to="/blogs" target="_blank" className="text-primary-600 dark:text-primary-400 hover:underline font-bold">/blogs</Link>.
                </p>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                <button
                  type="button"
                  onClick={handleOpenCreateBlog}
                  className="flex items-center gap-1.5 px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold rounded-xl shadow-xs transition cursor-pointer"
                >
                  <RiAddLine className="w-4 h-4" /> Write New Article
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('blogs')}
                  className="flex items-center gap-1.5 px-3.5 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold rounded-xl transition cursor-pointer"
                >
                  Manage All Articles <RiArrowRightLine className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {blogsList.length === 0 ? (
              <p className="text-xs text-slate-400 py-6 text-center">No articles created yet. Click "+ Write New Article" to publish your first story.</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-1">
                {blogsList.slice(0, 4).map((b) => (
                  <div
                    key={b.id}
                    onClick={() => handleOpenEditBlog(b)}
                    className="p-3.5 rounded-2xl border border-slate-100 dark:border-slate-800/80 bg-slate-50/50 dark:bg-slate-950/40 hover:border-amber-500/40 hover:shadow-xs transition cursor-pointer group"
                  >
                    <div className="relative aspect-video rounded-xl overflow-hidden mb-2.5 bg-slate-200 dark:bg-slate-800">
                      <img
                        src={b.image || 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&auto=format&fit=crop&q=80'}
                        alt={b.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      <span className={`absolute top-2 right-2 text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        b.is_published ? 'bg-emerald-500 text-white' : 'bg-slate-700 text-slate-200'
                      }`}>
                        {b.is_published ? 'Published' : 'Draft'}
                      </span>
                    </div>
                    <p className="text-xs font-bold text-slate-900 dark:text-white line-clamp-1 group-hover:text-amber-600 transition-colors">
                      {b.title}
                    </p>
                    <div className="flex items-center justify-between text-[11px] text-slate-400 mt-2">
                      <span className="truncate max-w-[100px]">{b.category || 'Article'}</span>
                      <span className="font-bold text-primary-600 dark:text-primary-400 group-hover:underline">Edit →</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB CONTENT: HERO SECTION */}
      {activeTab === 'hero' && (
        <div className="space-y-6">
          {/* Top Info & Slide Selector Bar */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 shadow-xs space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="p-1.5 rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
                    <RiLayoutTop2Line className="w-4 h-4" />
                  </span>
                  <h3 className="text-lg font-black text-slate-900 dark:text-white">
                    Hero Section Carousel Slides
                  </h3>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Homepage ke main slider ka har ek element yahan se customize karein (Title, Subtitle, Description, Button CTA & Link, Image Upload, Gradient).
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleAddNewSlide}
                  className="flex items-center gap-1.5 px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white text-xs font-bold rounded-2xl shadow-xs transition cursor-pointer"
                >
                  <RiAddLine className="w-4 h-4" /> Add Slide
                </button>
                <button
                  type="button"
                  onClick={resetHeroSlides}
                  className="flex items-center gap-1.5 px-3 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-bold rounded-2xl transition cursor-pointer"
                  title="Reset to default slides"
                >
                  <RiRefreshLine className="w-4 h-4" /> Reset Defaults
                </button>
              </div>
            </div>

            {/* Slide Navigation Pills */}
            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800/60">
              {heroSlides?.map((slide, idx) => (
                <button
                  key={slide.id}
                  onClick={() => setSelectedSlideIdx(idx)}
                  className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                    selectedSlideIdx === idx
                      ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-950 shadow-xs'
                      : 'bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  <span className={`w-2 h-2 rounded-full ${selectedSlideIdx === idx ? 'bg-emerald-400 dark:bg-emerald-600' : 'bg-slate-400'}`} />
                  Slide {idx + 1}: {slide.title ? (slide.title.length > 18 ? slide.title.slice(0, 18) + '...' : slide.title) : 'Untitled'}
                </button>
              ))}
            </div>
          </div>

          {editingSlide && (
            <div className="space-y-6">
              {/* Live Mini Preview */}
              <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 shadow-xs space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black uppercase tracking-wider text-slate-400">
                    Live Home Page Slide Preview (Slide {selectedSlideIdx + 1})
                  </span>
                  <span className="text-[11px] font-mono text-indigo-600 dark:text-indigo-400 bg-indigo-500/10 px-2.5 py-0.5 rounded-full font-bold">
                    Interactive Preview
                  </span>
                </div>

                <div
                  className={`w-full min-h-[260px] sm:min-h-[300px] rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden bg-gradient-to-br ${
                    editingSlide.bgColor || 'from-violet-600 to-indigo-900'
                  } text-white shadow-md transition-all duration-300`}
                >
                  {/* Left Content */}
                  <div className="w-full md:w-3/5 text-left space-y-2 z-10">
                    {editingSlide.subtitle && (
                      <p className="text-[10px] sm:text-xs font-bold tracking-widest text-primary-200 uppercase">
                        {editingSlide.subtitle}
                      </p>
                    )}
                    <h2 className="text-2xl sm:text-4xl font-black leading-tight drop-shadow-xs">
                      {editingSlide.title || 'Slide Title'}
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-200 max-w-md line-clamp-3 leading-relaxed">
                      {editingSlide.description || 'Slide description here...'}
                    </p>
                    <div className="pt-2">
                      <span className="inline-block px-5 py-2 text-xs font-bold rounded-full bg-white text-slate-900 shadow-md">
                        {editingSlide.btnText || 'Shop Collection'} →
                      </span>
                    </div>
                  </div>

                  {/* Right Image */}
                  <div className="w-full md:w-2/5 flex items-center justify-center relative z-10">
                    {editingSlide.image ? (
                      <img
                        src={editingSlide.image}
                        alt={editingSlide.title}
                        className="max-h-44 sm:max-h-56 max-w-full object-contain rounded-xl shadow-lg transform rotate-2 hover:rotate-0 transition-transform duration-300"
                      />
                    ) : (
                      <div className="w-36 h-36 rounded-2xl bg-white/10 border border-white/20 flex flex-col items-center justify-center text-xs text-white/60">
                        <RiImageAddLine className="w-8 h-8 mb-1" /> No Image
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Editing Form */}
              <form onSubmit={handleSaveSlide} className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 sm:p-7 shadow-xs space-y-6">
                <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
                  <h4 className="text-base font-black text-slate-900 dark:text-white">
                    Edit Slide #{selectedSlideIdx + 1} Content & Styling
                  </h4>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleDeleteCurrentSlide}
                      disabled={heroSlides?.length <= 1}
                      className="flex items-center gap-1 px-3 py-1.5 rounded-xl text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 text-xs font-bold transition disabled:opacity-40 cursor-pointer"
                      title="Delete this slide"
                    >
                      <RiDeleteBinLine className="w-3.5 h-3.5" /> Delete Slide
                    </button>
                    <button
                      type="submit"
                      className="flex items-center gap-1.5 px-5 py-2 bg-primary-600 hover:bg-primary-700 text-white text-xs font-bold rounded-xl shadow-xs transition cursor-pointer"
                    >
                      <RiSaveLine className="w-4 h-4" /> Save Slide
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 text-left">
                  {/* Left Column: Text & Links */}
                  <div className="space-y-4">
                    <div>
                      <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                        Subtitle / Eyebrow Tag
                      </label>
                      <input
                        type="text"
                        value={editingSlide.subtitle || ''}
                        onChange={(e) => setEditingSlide({ ...editingSlide, subtitle: e.target.value })}
                        placeholder="e.g. THE FUTURE OF ACOUSTICS"
                        className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-primary-500"
                      />
                    </div>

                    <div>
                      <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                        Main Title *
                      </label>
                      <input
                        type="text"
                        required
                        value={editingSlide.title || ''}
                        onChange={(e) => setEditingSlide({ ...editingSlide, title: e.target.value })}
                        placeholder="e.g. AeroSound Max"
                        className="w-full px-3.5 py-2.5 text-sm font-bold rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-primary-500"
                      />
                    </div>

                    <div>
                      <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                        Description *
                      </label>
                      <textarea
                        rows="3"
                        required
                        value={editingSlide.description || ''}
                        onChange={(e) => setEditingSlide({ ...editingSlide, description: e.target.value })}
                        placeholder="e.g. Experience pure acoustic bliss with active noise cancellation..."
                        className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-primary-500"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                          Button CTA Text
                        </label>
                        <input
                          type="text"
                          value={editingSlide.btnText || ''}
                          onChange={(e) => setEditingSlide({ ...editingSlide, btnText: e.target.value })}
                          placeholder="e.g. Shop Collection"
                          className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-primary-500"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                          Button Target Link
                        </label>
                        <input
                          type="text"
                          value={editingSlide.link || ''}
                          onChange={(e) => setEditingSlide({ ...editingSlide, link: e.target.value })}
                          placeholder="e.g. /shop or /product/1"
                          className="w-full px-3.5 py-2.5 text-sm font-mono rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-primary-500"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Right Column: Visuals & Media */}
                  <div className="space-y-4">
                    {/* Slide Image */}
                    <div>
                      <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                        Slide Image (URL ya Computer se Upload)
                      </label>
                      <div className="space-y-2">
                        <div className="flex gap-2">
                          <input
                            type="url"
                            value={editingSlide.image || ''}
                            onChange={(e) => setEditingSlide({ ...editingSlide, image: e.target.value })}
                            placeholder="https://images.unsplash.com/..."
                            className="flex-1 px-3.5 py-2.5 text-xs font-mono rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-primary-500"
                          />
                          <input
                            type="file"
                            ref={slideImgInputRef}
                            onChange={handleSlideImgChange}
                            accept="image/png,image/jpeg,image/webp,image/svg+xml"
                            className="hidden"
                          />
                          <button
                            type="button"
                            disabled={isUploadingSlideImg}
                            onClick={() => slideImgInputRef.current && slideImgInputRef.current.click()}
                            className="flex items-center gap-1.5 px-4 py-2.5 bg-slate-900 dark:bg-white text-white dark:text-slate-950 text-xs font-bold rounded-xl hover:opacity-90 transition cursor-pointer disabled:opacity-50 shrink-0"
                          >
                            <RiUploadCloud2Line className="w-4 h-4" />
                            {isUploadingSlideImg ? 'Uploading...' : 'Upload File'}
                          </button>
                        </div>
                        <p className="text-[11px] text-slate-400">
                          Supports PNG, JPG, WEBP, SVG (Transparent PNGs or product shots work best).
                        </p>
                      </div>
                    </div>

                    {/* Background Gradient */}
                    <div>
                      <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-2">
                        Background Gradient Preset
                      </label>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                        {gradientPresets.map((preset) => (
                          <button
                            key={preset.value}
                            type="button"
                            onClick={() => setEditingSlide({ ...editingSlide, bgColor: preset.value })}
                            className={`p-2.5 rounded-xl border flex items-center gap-2 text-xs font-bold transition cursor-pointer text-left ${
                              editingSlide.bgColor === preset.value
                                ? 'border-primary-500 ring-2 ring-primary-500/20 bg-slate-50 dark:bg-slate-800'
                                : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                            }`}
                          >
                            <span className={`w-5 h-5 rounded-lg shrink-0 bg-gradient-to-r ${preset.bg}`} />
                            <span className="truncate text-slate-700 dark:text-slate-300 text-[11px]">
                              {preset.label}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                        Custom Gradient Tailwind Classes
                      </label>
                      <input
                        type="text"
                        value={editingSlide.bgColor || ''}
                        onChange={(e) => setEditingSlide({ ...editingSlide, bgColor: e.target.value })}
                        placeholder="e.g. from-violet-600 to-indigo-900"
                        className="w-full px-3.5 py-2.5 text-xs font-mono rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-primary-500"
                      />
                      <p className="text-[11px] text-slate-400 mt-1">
                        Tailwind gradient classes: e.g. <code className="text-primary-500">from-amber-600 to-amber-900</code>
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
                  <button
                    type="submit"
                    className="flex items-center gap-2 px-6 py-2.5 bg-primary-600 hover:bg-primary-700 text-white text-sm font-bold rounded-2xl shadow-sm transition cursor-pointer"
                  >
                    <RiSaveLine className="w-4 h-4" /> Save Slide Changes
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      )}

      {/* TAB CONTENT: FEATURES BAR */}
      {activeTab === 'features' && (
        <div className="space-y-6 text-left">
          {/* Top Info & Actions */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                  <RiShieldCheckLine className="w-4 h-4" />
                </span>
                <h3 className="text-lg font-black text-slate-900 dark:text-white">
                  Brand Value & Features Bar
                </h3>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Home page ke hero section ke niche wale 4 feature boxes ko customize karein (SVG icon, Title, aur Description paragraph &lt;p&gt;).
              </p>
            </div>

            <button
              type="button"
              onClick={resetFeatures}
              className="flex items-center gap-1.5 px-4 py-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-bold rounded-2xl transition cursor-pointer self-start sm:self-auto"
            >
              <RiRefreshLine className="w-4 h-4" /> Reset to Defaults
            </button>
          </div>

          {/* Live Preview of the exact Homepage Grid */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black uppercase tracking-wider text-slate-400">
                Live Store Appearance (Home Page View)
              </span>
              <span className="text-[11px] font-mono text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2.5 py-0.5 rounded-full font-bold">
                ✓ 4-Badge Value Banner
              </span>
            </div>

            {/* Exact rendered grid from Home.jsx */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6 p-4 sm:p-6 bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800/80 rounded-2xl sm:rounded-3xl shadow-xs">
              {features?.map((feat) => {
                const isSelected = selectedFeatureId === feat.id;
                return (
                  <div
                    key={feat.id}
                    onClick={() => setSelectedFeatureId(feat.id)}
                    className={`flex items-center gap-2.5 sm:gap-4 p-2.5 rounded-2xl transition cursor-pointer ${
                      isSelected
                        ? 'bg-primary-500/10 ring-2 ring-primary-500/40'
                        : 'hover:bg-white dark:hover:bg-slate-900 shadow-2xs'
                    }`}
                  >
                    <div className="shrink-0 p-2 sm:p-3 bg-primary-50 dark:bg-primary-950/40 text-primary-600 dark:text-primary-400 rounded-xl sm:rounded-2xl flex items-center justify-center">
                      <FeatureIcon feature={feat} className="w-5 h-5 sm:w-6 sm:h-6" />
                    </div>
                    <div className="min-w-0">
                      <h4 className="text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-100 truncate">
                        {feat.title}
                      </h4>
                      <p className="text-[11px] sm:text-xs leading-snug text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-1">
                        {feat.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
            <p className="text-[11px] text-slate-400 text-center sm:text-left">
              Click any badge above to edit its Title, Description, and Icon below.
            </p>
          </div>

          {/* Feature Selector Pills */}
          <div className="flex flex-wrap items-center gap-2">
            {features?.map((feat, idx) => (
              <button
                key={feat.id}
                onClick={() => setSelectedFeatureId(feat.id)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-bold transition cursor-pointer ${
                  selectedFeatureId === feat.id
                    ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-950 shadow-xs'
                    : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                <FeatureIcon feature={feat} className="w-3.5 h-3.5" />
                <span>Badge {idx + 1}: {feat.title}</span>
              </button>
            ))}
          </div>

          {/* Edit Form */}
          {editingFeature && (
            <form onSubmit={handleSaveFeature} className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 sm:p-7 shadow-xs space-y-6">
              <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-xl bg-primary-50 dark:bg-primary-950/40 text-primary-600 dark:text-primary-400">
                    <FeatureIcon feature={editingFeature} className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-base font-black text-slate-900 dark:text-white">
                      Edit Badge #{editingFeature.id}: {editingFeature.title}
                    </h4>
                    <p className="text-xs text-slate-400">Update title, subtitle paragraph (&lt;p&gt;), and icon / SVG.</p>
                  </div>
                </div>

                <button
                  type="submit"
                  className="flex items-center gap-1.5 px-5 py-2.5 bg-primary-600 hover:bg-primary-700 text-white text-xs font-bold rounded-xl shadow-xs transition cursor-pointer"
                >
                  <RiSaveLine className="w-4 h-4" /> Save Feature #{editingFeature.id}
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Column 1: Title & Paragraph (p) */}
                <div className="space-y-4">
                  <div>
                    <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                      Feature Title (&lt;h4&gt;) *
                    </label>
                    <input
                      type="text"
                      required
                      value={editingFeature.title || ''}
                      onChange={(e) => setEditingFeature({ ...editingFeature, title: e.target.value })}
                      placeholder="e.g. Free Shipping"
                      className="w-full px-4 py-2.5 text-sm font-bold rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-primary-500"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                      Feature Subtitle / Description (&lt;p&gt;) *
                    </label>
                    <input
                      type="text"
                      required
                      value={editingFeature.description || ''}
                      onChange={(e) => setEditingFeature({ ...editingFeature, description: e.target.value })}
                      placeholder="e.g. On all orders over AED 150"
                      className="w-full px-4 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-primary-500"
                    />
                  </div>

                  {/* File Upload for custom SVG or Icon Image */}
                  <div>
                    <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                      Upload Custom SVG / Icon File
                    </label>
                    <input
                      type="file"
                      ref={featureIconFileRef}
                      onChange={handleFeatureIconFileChange}
                      accept=".svg,image/svg+xml,image/png,image/webp,image/jpeg"
                      className="hidden"
                    />
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        disabled={isUploadingFeatureIcon}
                        onClick={() => featureIconFileRef.current && featureIconFileRef.current.click()}
                        className="flex items-center gap-2 px-4 py-2.5 bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 text-white dark:text-slate-950 text-xs font-bold rounded-xl transition cursor-pointer disabled:opacity-50"
                      >
                        <RiUploadCloud2Line className="w-4 h-4" />
                        {isUploadingFeatureIcon ? 'Uploading...' : 'Choose SVG / Image File'}
                      </button>

                      {editingFeature.customIconUrl && (
                        <button
                          type="button"
                          onClick={() => setEditingFeature({ ...editingFeature, customIconUrl: '' })}
                          className="text-xs text-rose-500 hover:underline font-bold cursor-pointer"
                        >
                          Remove uploaded file
                        </button>
                      )}
                    </div>
                    {editingFeature.customIconUrl && (
                      <p className="text-[11px] text-emerald-600 dark:text-emerald-400 font-mono mt-1">
                        Active file: {editingFeature.customIconUrl}
                      </p>
                    )}
                  </div>
                </div>

                {/* Column 2: Icon Options */}
                <div className="space-y-4">
                  {/* Preset Icons Selection */}
                  <div>
                    <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-2">
                      Or Choose Preset Icon:
                    </label>
                    <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                      {PRESET_ICONS.map((preset) => {
                        const Icon = preset.Icon;
                        const isPresetSelected =
                          editingFeature.iconPreset === preset.id &&
                          !editingFeature.customIconUrl &&
                          !editingFeature.customSvg;

                        return (
                          <button
                            key={preset.id}
                            type="button"
                            onClick={() =>
                              setEditingFeature({
                                ...editingFeature,
                                iconPreset: preset.id,
                                customIconUrl: '',
                                customSvg: ''
                              })
                            }
                            className={`p-2 rounded-xl border flex flex-col items-center gap-1 text-[11px] font-medium transition cursor-pointer ${
                              isPresetSelected
                                ? 'border-primary-500 ring-2 ring-primary-500/20 bg-primary-500/10 text-primary-600 dark:text-primary-400 font-bold'
                                : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 text-slate-700 dark:text-slate-300'
                            }`}
                          >
                            <Icon className="w-4 h-4" />
                            <span className="truncate max-w-[70px]">{preset.id}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Raw SVG Markup Code */}
                  <div>
                    <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                      Raw SVG Code (Optional Direct Vector Markup)
                    </label>
                    <textarea
                      rows="3"
                      value={editingFeature.customSvg || ''}
                      onChange={(e) =>
                        setEditingFeature({
                          ...editingFeature,
                          customSvg: e.target.value,
                          customIconUrl: ''
                        })
                      }
                      placeholder="<svg viewBox='0 0 24 24'>...</svg>"
                      className="w-full px-3.5 py-2 text-xs font-mono rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-primary-500"
                    />
                    <p className="text-[11px] text-slate-400 mt-1">
                      Aap kisi bhi SVG ka raw XML code yahan direct paste kar sakte hain.
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="submit"
                  className="flex items-center gap-2 px-6 py-2.5 bg-primary-600 hover:bg-primary-700 text-white text-sm font-bold rounded-2xl shadow-sm transition cursor-pointer"
                >
                  <RiSaveLine className="w-4 h-4" /> Save Feature #{editingFeature.id}
                </button>
              </div>
            </form>
          )}
        </div>
      )}

      {/* TAB CONTENT: TOP ANNOUNCEMENT / AD TICKER (SUPER ADMIN ONLY) */}
      {activeTab === 'announcement' && (user?.role === 'superadmin' || user?.role === 'supermanager') && editingTicker && (
        <div className="space-y-6 text-left">
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-purple-500/10 text-purple-600 dark:text-purple-400 text-[10px] font-black uppercase tracking-wider">
                  <RiShieldCheckLine className="w-3 h-3" /> Super Admin Access
                </span>
                <h3 className="text-lg font-black text-slate-900 dark:text-white">
                  Top Navbar Announcement &amp; Ads Ticker
                </h3>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Navbar ke bilkul upar chalne wali scrolling ads strip yahan se edit karein. Tamam changes database mein save hoti hain aur live visitors ko turant show hoti hain.
              </p>
            </div>

            <button
              type="button"
              onClick={resetAnnouncementTicker}
              className="flex items-center gap-1.5 px-4 py-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-bold rounded-2xl transition cursor-pointer self-start sm:self-auto"
            >
              <RiRefreshLine className="w-4 h-4" /> Reset Default
            </button>
          </div>

          {/* Live Preview */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black uppercase tracking-wider text-slate-400">
                Live Preview
              </span>
              {!editingTicker.isVisible && (
                <span className="text-[11px] font-mono text-rose-600 dark:text-rose-400 bg-rose-500/10 px-2.5 py-0.5 rounded-full font-bold">
                  Hidden on Storefront
                </span>
              )}
            </div>
            {editingTicker.isVisible ? (
              <AnnouncementTicker ticker={editingTicker} isPreview />
            ) : (
              <div className="rounded-xl border border-dashed border-slate-200 dark:border-slate-800 py-4 text-center text-xs text-slate-400">
                Top Ad Ticker is currently turned off. Enable the toggle below to display it above the navbar.
              </div>
            )}
          </div>

          {/* Editor Form */}
          <form onSubmit={handleSaveTicker} className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 shadow-xs space-y-6">
            {/* Visibility & Display Settings */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 pb-5 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200/70 dark:border-slate-800">
                <div>
                  <span className="block text-xs font-bold text-slate-900 dark:text-white">Show Top Ad Bar</span>
                  <span className="text-[11px] text-slate-400">Display above navbar</span>
                </div>
                <button
                  type="button"
                  onClick={() => setEditingTicker({ ...editingTicker, isVisible: !editingTicker.isVisible })}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors cursor-pointer ${
                    editingTicker.isVisible ? 'bg-primary-600' : 'bg-slate-300 dark:bg-slate-700'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      editingTicker.isVisible ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                  Separator Symbol
                </label>
                <input
                  type="text"
                  maxLength={5}
                  value={editingTicker.separator ?? '+'}
                  onChange={(e) => setEditingTicker({ ...editingTicker, separator: e.target.value })}
                  placeholder="+"
                  className="w-full px-3.5 py-2.5 text-sm font-bold rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-primary-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                  Scroll Speed (Seconds: {editingTicker.speedSeconds || 28}s)
                </label>
                <input
                  type="range"
                  min={10}
                  max={60}
                  step={2}
                  value={editingTicker.speedSeconds || 28}
                  onChange={(e) => setEditingTicker({ ...editingTicker, speedSeconds: Number(e.target.value) })}
                  className="w-full accent-primary-600 mt-2 cursor-pointer"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                    Bg Color
                  </label>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="color"
                      value={editingTicker.bgColor || '#ffffff'}
                      onChange={(e) => setEditingTicker({ ...editingTicker, bgColor: e.target.value })}
                      className="h-9 w-10 rounded-lg border border-slate-200 dark:border-slate-800 cursor-pointer bg-transparent"
                    />
                    {editingTicker.bgColor && (
                      <button
                        type="button"
                        onClick={() => setEditingTicker({ ...editingTicker, bgColor: '' })}
                        className="text-[10px] font-bold text-slate-400 hover:text-rose-500 cursor-pointer"
                        title="Reset to theme default"
                      >
                        Reset
                      </button>
                    )}
                  </div>
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                    Text Color
                  </label>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="color"
                      value={editingTicker.textColor || '#1e1b18'}
                      onChange={(e) => setEditingTicker({ ...editingTicker, textColor: e.target.value })}
                      className="h-9 w-10 rounded-lg border border-slate-200 dark:border-slate-800 cursor-pointer bg-transparent"
                    />
                    {editingTicker.textColor && (
                      <button
                        type="button"
                        onClick={() => setEditingTicker({ ...editingTicker, textColor: '' })}
                        className="text-[10px] font-bold text-slate-400 hover:text-rose-500 cursor-pointer"
                        title="Reset to theme default"
                      >
                        Reset
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Ticker Items */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-black text-slate-900 dark:text-white">
                  Running Ad Messages ({editingTicker.items?.length || 0})
                </h4>
                <button
                  type="button"
                  onClick={handleAddTickerItem}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-primary-600 hover:bg-primary-700 text-white text-xs font-bold transition cursor-pointer"
                >
                  <RiAddLine className="w-4 h-4" /> Add Ad Item
                </button>
              </div>

              <div className="space-y-3">
                {(editingTicker.items || []).map((item, idx) => (
                  <div
                    key={item.id || idx}
                    className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800"
                  >
                    <div className="md:col-span-7">
                      <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                        Ad Text / Emoji #{idx + 1}
                      </label>
                      <input
                        type="text"
                        required
                        value={item.text || ''}
                        onChange={(e) => handleTickerItemChange(idx, 'text', e.target.value)}
                        placeholder="e.g. 🚚 Fast delivery across UAE"
                        className="w-full px-3.5 py-2 text-sm font-semibold rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-primary-500"
                      />
                    </div>
                    <div className="md:col-span-4">
                      <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                        Link URL (Optional)
                      </label>
                      <input
                        type="text"
                        value={item.link || ''}
                        onChange={(e) => handleTickerItemChange(idx, 'link', e.target.value)}
                        placeholder="/shop or https://..."
                        className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-primary-500"
                      />
                    </div>
                    <div className="md:col-span-1 flex justify-end md:pt-4">
                      <button
                        type="button"
                        onClick={() => handleRemoveTickerItem(idx)}
                        disabled={(editingTicker.items || []).length <= 1}
                        className="p-2 rounded-xl text-rose-500 hover:bg-rose-500/10 disabled:opacity-30 disabled:cursor-not-allowed transition cursor-pointer"
                        title="Remove item"
                      >
                        <RiDeleteBinLine className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
              <button
                type="submit"
                disabled={isSavingTicker}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-primary-600 hover:bg-primary-700 disabled:opacity-60 text-white text-sm font-bold shadow-md transition cursor-pointer"
              >
                <RiSaveLine className="w-4 h-4" />
                {isSavingTicker ? 'Saving to Database...' : 'Save Top Ad Ticker'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* TAB CONTENT: PROMOTIONAL OFFER BANNER */}
      {activeTab === 'promo' && editingPromo && (
        <div className="space-y-6 text-left">
          {/* Top Info & Actions */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="p-1.5 rounded-lg bg-violet-500/10 text-violet-600 dark:text-violet-400">
                  <RiPriceTag3Line className="w-4 h-4" />
                </span>
                <h3 className="text-lg font-black text-slate-900 dark:text-white">
                  Homepage Promotional Offer Banner
                </h3>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Home page par display hone wale 20% discount promotional banner ko yahan se customize karein (Badge, Heading, Coupon Code, Button, Image upload aur Background gradient).
              </p>
            </div>

            <button
              type="button"
              onClick={resetPromoBanner}
              className="flex items-center gap-1.5 px-4 py-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-bold rounded-2xl transition cursor-pointer self-start sm:self-auto"
            >
              <RiRefreshLine className="w-4 h-4" /> Reset to Defaults
            </button>
          </div>

          {/* Live Preview of Promotional Banner matching Homepage exactly */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black uppercase tracking-wider text-slate-400">
                Live Store Appearance (Home Page Promotional Section)
              </span>
              <div className="flex items-center gap-2">
                {editingPromo.isVisible === false ? (
                  <span className="text-[11px] font-mono text-rose-600 dark:text-rose-400 bg-rose-500/10 px-2.5 py-0.5 rounded-full font-bold">
                    ⚠️ Hidden on Homepage
                  </span>
                ) : (
                  <span className="text-[11px] font-mono text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2.5 py-0.5 rounded-full font-bold">
                    ✓ Active on Homepage
                  </span>
                )}
              </div>
            </div>

            {/* Rendered Live Banner */}
            <div className={`relative overflow-hidden rounded-3xl bg-gradient-to-r ${editingPromo.bgGradient || 'from-violet-600 to-indigo-850'} p-6 md:p-10 text-white shadow-xl flex flex-col md:flex-row items-center justify-between gap-6 md:gap-8`}>
              <div className="absolute inset-0 bg-black/10 pointer-events-none" />
              <div className="w-full md:w-3/5 text-left relative z-10 flex flex-col items-start">
                {editingPromo.badge && (
                  <span className="text-[10px] font-extrabold tracking-widest text-white bg-white/15 px-3 py-1 rounded-full uppercase mb-3">
                    {editingPromo.badge}
                  </span>
                )}
                <h2 className="text-xl md:text-3xl font-black leading-tight mb-3">
                  {editingPromo.title || 'Enjoy 20% Off Your First Purchase'}
                </h2>
                <div className="text-xs text-slate-200 mb-5 leading-relaxed max-w-md">
                  <span>{editingPromo.description}</span>
                  {editingPromo.couponCode && (
                    <span className="block mt-2">
                      Use code <strong className="text-white bg-slate-950/45 px-2 py-0.5 rounded font-mono font-bold tracking-wider">{editingPromo.couponCode}</strong> during checkout.
                    </span>
                  )}
                </div>
                <div className="px-5 py-2.5 bg-white text-slate-900 text-xs font-bold rounded-full shadow-md flex items-center gap-2">
                  {editingPromo.btnText || 'Claim Discount'}
                  <RiArrowRightLine className="w-3.5 h-3.5 animate-pulse" />
                </div>
              </div>

              {editingPromo.image && (
                <div className="w-full md:w-2/5 flex justify-center relative">
                  <div className="absolute inset-0 bg-white/5 rounded-full filter blur-2xl" />
                  <img
                    src={editingPromo.image}
                    alt={editingPromo.imageAlt || editingPromo.title}
                    className="max-h-[140px] md:max-h-[170px] max-w-full object-contain rounded-2xl drop-shadow-2xl transform -rotate-6 hover:rotate-0 transition-transform duration-500 z-10"
                  />
                </div>
              )}
            </div>
          </div>

          {/* Edit Form */}
          <form onSubmit={handleSavePromoBanner} className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 sm:p-7 shadow-xs space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
              <h4 className="text-base font-black text-slate-900 dark:text-white">
                Customize Promo Banner Content & Design
              </h4>
              <button
                type="submit"
                className="flex items-center gap-1.5 px-5 py-2.5 bg-primary-600 hover:bg-primary-700 text-white text-xs font-bold rounded-xl shadow-xs transition cursor-pointer"
              >
                <RiSaveLine className="w-4 h-4" /> Save Banner Changes
              </button>
            </div>

            {/* Visibility Toggle */}
            <div className="flex items-center justify-between p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
              <div>
                <div className="text-sm font-bold text-slate-900 dark:text-white">
                  Show Promotional Banner on Homepage
                </div>
                <p className="text-xs text-slate-400">
                  Enable ya disable karein agar aap temporary tor par banner ko chupana chahte hain.
                </p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={editingPromo.isVisible !== false}
                  onChange={(e) => setEditingPromo({ ...editingPromo, isVisible: e.target.checked })}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-slate-300 peer-focus:outline-none rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-slate-600 peer-checked:bg-primary-600"></div>
              </label>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* Badge Text */}
              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                  Top Pill Badge Text *
                </label>
                <input
                  type="text"
                  required
                  value={editingPromo.badge || ''}
                  onChange={(e) => setEditingPromo({ ...editingPromo, badge: e.target.value })}
                  placeholder="e.g. LIMITED TIME OFFER"
                  className="w-full px-4 py-2.5 text-sm font-bold rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-primary-500"
                />
              </div>

              {/* Coupon Code */}
              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                  Coupon / Promo Code (e.g. WELCOME20)
                </label>
                <input
                  type="text"
                  value={editingPromo.couponCode || ''}
                  onChange={(e) => setEditingPromo({ ...editingPromo, couponCode: e.target.value.toUpperCase() })}
                  placeholder="e.g. WELCOME20"
                  className="w-full px-4 py-2.5 text-sm font-mono font-bold rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-primary-500"
                />
              </div>

              {/* Main Headline */}
              <div className="md:col-span-2">
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                  Main Headline / Title *
                </label>
                <input
                  type="text"
                  required
                  value={editingPromo.title || ''}
                  onChange={(e) => setEditingPromo({ ...editingPromo, title: e.target.value })}
                  placeholder="e.g. Enjoy 20% Off Your First Purchase"
                  className="w-full px-4 py-2.5 text-sm font-black rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-primary-500"
                />
              </div>

              {/* Description */}
              <div className="md:col-span-2">
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                  Description Text *
                </label>
                <textarea
                  rows="3"
                  required
                  value={editingPromo.description || ''}
                  onChange={(e) => setEditingPromo({ ...editingPromo, description: e.target.value })}
                  placeholder="e.g. Register your account today and use code WELCOME20 during checkout to unlock discount rates."
                  className="w-full px-4 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-primary-500"
                />
              </div>

              {/* Button Text */}
              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                  Call-to-Action Button Label
                </label>
                <input
                  type="text"
                  value={editingPromo.btnText || ''}
                  onChange={(e) => setEditingPromo({ ...editingPromo, btnText: e.target.value })}
                  placeholder="e.g. Claim Discount"
                  className="w-full px-4 py-2.5 text-sm font-bold rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-primary-500"
                />
              </div>

              {/* Button Target Link */}
              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                  Button Target URL / Route
                </label>
                <input
                  type="text"
                  value={editingPromo.btnLink || ''}
                  onChange={(e) => setEditingPromo({ ...editingPromo, btnLink: e.target.value })}
                  placeholder="e.g. /shop or /product/1"
                  className="w-full px-4 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-primary-500"
                />
              </div>

              {/* Background Gradient Selection */}
              <div className="md:col-span-2 space-y-2">
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
                  Background Color Gradient
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
                  {[
                    { label: 'Royal Plum to Gold (Brand)', val: 'from-[#35152F] via-[#A83E68] to-[#D9A441]', preview: 'from-[#35152F] via-[#A83E68] to-[#D9A441]' },
                    { label: 'Royal Plum & Berry', val: 'from-[#35152F] via-[#551A32] to-[#A83E68]', preview: 'from-[#35152F] via-[#551A32] to-[#A83E68]' },
                    { label: 'Deep Plum & Berry', val: 'from-[#230D1F] via-[#35152F] to-[#A83E68]', preview: 'from-[#230D1F] via-[#35152F] to-[#A83E68]' },
                    { label: 'Berry & Champagne Gold', val: 'from-[#A83E68] via-[#ba8629] to-[#D9A441]', preview: 'from-[#A83E68] via-[#ba8629] to-[#D9A441]' },
                    { label: 'Champagne Warmth', val: 'from-[#35152F] to-[#D9A441]', preview: 'from-[#35152F] to-[#D9A441]' },
                    { label: 'Deep Vanta Night', val: 'from-[#170814] to-[#35152F]', preview: 'from-[#170814] to-[#35152F]' }
                  ].map((grad) => (
                    <button
                      key={grad.val}
                      type="button"
                      onClick={() => setEditingPromo({ ...editingPromo, bgGradient: grad.val })}
                      className={`h-11 rounded-xl bg-gradient-to-r ${grad.preview} text-white text-[11px] font-bold shadow-xs transition flex items-center justify-center cursor-pointer ${
                        editingPromo.bgGradient === grad.val ? 'ring-2 ring-primary-500 ring-offset-2 dark:ring-offset-slate-900' : 'opacity-85 hover:opacity-100'
                      }`}
                    >
                      {grad.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Banner Graphic Image */}
              <div className="md:col-span-2 space-y-2">
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
                  Promotional Graphic Image (URL ya Computer se Upload)
                </label>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="url"
                    value={editingPromo.image || ''}
                    onChange={(e) => setEditingPromo({ ...editingPromo, image: e.target.value })}
                    placeholder="https://images.unsplash.com/..."
                    className="flex-1 px-4 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-primary-500"
                  />
                  <input
                    type="file"
                    ref={promoImgInputRef}
                    onChange={handlePromoImgChange}
                    accept="image/*"
                    className="hidden"
                  />
                  <button
                    type="button"
                    disabled={isUploadingPromoImg}
                    onClick={() => promoImgInputRef.current?.click()}
                    className="flex items-center justify-center gap-1.5 px-4 py-2.5 bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-bold rounded-xl transition cursor-pointer shrink-0 disabled:opacity-50 shadow-xs"
                  >
                    <RiUploadCloud2Line className="w-4 h-4" />
                    {isUploadingPromoImg ? 'Uploading...' : 'Upload Image'}
                  </button>
                </div>
              </div>

              {/* Image Alt Text for SEO */}
              <div className="md:col-span-2">
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                  Image Alt Text (SEO Accessibility Requirement) *
                </label>
                <input
                  type="text"
                  value={editingPromo.imageAlt || ''}
                  onChange={(e) => setEditingPromo({ ...editingPromo, imageAlt: e.target.value })}
                  placeholder="e.g. Nike red shoe discount promotional graphic"
                  className="w-full px-4 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-primary-500"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
              <button
                type="submit"
                className="flex items-center gap-2 px-6 py-2.5 bg-primary-600 hover:bg-primary-700 text-white text-sm font-bold rounded-2xl shadow-sm transition cursor-pointer"
              >
                <RiSaveLine className="w-4 h-4" /> Save Promo Banner
              </button>
            </div>
          </form>
        </div>
      )}

      {/* TAB CONTENT: CANONICAL URLS CRUD (SUPER ADMIN ONLY) */}
      {activeTab === 'canonicals' && (user?.role === 'superadmin' || user?.role === 'supermanager') && (
        <AdminCanonicals
          seoSettings={seoSettings}
          onSaveCanonicals={saveCustomCanonicals}
          triggerToast={triggerToast}
        />
      )}

      {/* TAB CONTENT: SEO & META TAGS SUITE */}
      {activeTab === 'seo' && (
        <div className="space-y-6 text-left">
          {/* Top Info */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                  <RiGlobalLine className="w-4 h-4" />
                </span>
                <h3 className="text-lg font-black text-slate-900 dark:text-white">
                  Per-Page Search Engine Optimization (SEO) & Social Meta Suite
                </h3>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Vanta Dubai ke har individual page (Home, Shop, About, Contact, FAQ) ka <strong>Meta Title</strong>, <strong>Meta Description</strong>, <strong>Keywords</strong>, <strong>Canonical URL</strong>, aur <strong>OpenGraph / Social Image</strong> yahan se manage karein. Changes live DOM aur browser tabs par dynamic apply hotay hain.
              </p>
            </div>
          </div>

          {/* Page Selector Tabs */}
          <div className="flex flex-wrap items-center gap-2 p-1.5 bg-slate-100 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700/60">
            {[
              { key: 'home', label: 'Home Page (/)', path: '/' },
              { key: 'shop', label: 'Shop Catalog (/shop)', path: '/shop' },
              { key: 'about', label: 'About Us (/about)', path: '/about' },
              { key: 'contact', label: 'Contact Us (/contact)', path: '/contact' },
              { key: 'faq', label: 'FAQ (/faq)', path: '/faq' },
              { key: 'categories', label: 'Category Pages (/category/*)', path: 'Categories' },
              { key: 'global', label: '⚙️ Global, Robots & Sitemap', path: 'Technical SEO' }
            ].map((page) => (
              <button
                key={page.key}
                type="button"
                onClick={() => setActiveSeoPage(page.key)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                  activeSeoPage === page.key
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <span>{page.label}</span>
              </button>
            ))}
          </div>

          {/* PAGE-SPECIFIC SEO FORM & PREVIEWS */}
          {activeSeoPage !== 'global' && activeSeoPage !== 'categories' && (
            <div className="space-y-6">
              {/* Dual Previews: Google SERP + WhatsApp / Social Card */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                {/* 1. Google SERP Snippet Preview */}
                <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-5 sm:p-6 shadow-xs space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <RiGoogleFill className="w-5 h-5 text-amber-500" />
                      <span className="text-xs font-black uppercase tracking-wider text-slate-400">
                        Google Search SERP Preview
                      </span>
                    </div>
                    <span className="text-[10px] font-mono font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full">
                      {activeSeoPage.toUpperCase()}
                    </span>
                  </div>

                  <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-1.5">
                    <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <span className="w-4 h-4 rounded-full bg-slate-900 text-white dark:bg-white dark:text-slate-900 text-[10px] flex items-center justify-center font-bold">
                        A
                      </span>
                      <span className="text-xs text-slate-700 dark:text-slate-300 font-medium">
                        {pageSeoForm.canonicalUrl || `https://vantadubai.com${activeSeoPage === 'home' ? '/' : '/' + activeSeoPage}`}
                      </span>
                    </div>
                    <h4 className="text-base sm:text-lg font-normal text-[#1a0dab] dark:text-[#8ab4f8] hover:underline cursor-pointer leading-snug line-clamp-1">
                      {pageSeoForm.metaTitle || `${activeSeoPage.toUpperCase()} - Vanta Dubai`}
                    </h4>
                    <p className="text-xs sm:text-sm text-[#4d5156] dark:text-[#bdc1c6] leading-relaxed line-clamp-2">
                      {pageSeoForm.metaDescription || 'Experience pure acoustic bliss, designer furniture, and timeless apparel.'}
                    </p>
                  </div>

                  <div className="pt-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                      Browser Tab Preview:
                    </span>
                    <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-slate-200 dark:bg-slate-800 rounded-t-lg border-t border-x border-slate-300 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-200 font-medium max-w-sm truncate shadow-2xs">
                      <span className="w-3 h-3 rounded-full bg-primary-600 flex items-center justify-center text-[7px] text-white font-bold">⚡</span>
                      <span className="truncate">{pageSeoForm.metaTitle || 'Vanta Dubai'}</span>
                      <RiCloseLine className="w-3 h-3 text-slate-400 ml-auto shrink-0" />
                    </div>
                  </div>
                </div>

                {/* 2. OpenGraph WhatsApp / Social Share Card Preview */}
                <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-5 sm:p-6 shadow-xs space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <RiShareLine className="w-5 h-5 text-indigo-500" />
                      <span className="text-xs font-black uppercase tracking-wider text-slate-400">
                        Social Share & WhatsApp Card Preview
                      </span>
                    </div>
                    <span className="text-[10px] font-mono font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded-full">
                      OpenGraph
                    </span>
                  </div>

                  <div className="rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950">
                    <div className="h-32 sm:h-36 bg-slate-200 dark:bg-slate-800 overflow-hidden relative">
                      {pageSeoForm.ogImageUrl ? (
                        <img
                          src={pageSeoForm.ogImageUrl}
                          alt="OpenGraph Social Thumbnail"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-xs text-slate-400">
                          No Social Image Selected
                        </div>
                      )}
                    </div>
                    <div className="p-3.5 space-y-1">
                      <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400 block">
                        VANTA DUBAI.COM
                      </span>
                      <h5 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white line-clamp-1">
                        {pageSeoForm.ogTitle || pageSeoForm.metaTitle || 'Vanta Dubai'}
                      </h5>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
                        {pageSeoForm.ogDescription || pageSeoForm.metaDescription}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Page SEO Editing Form */}
              <form onSubmit={handleSavePageSeo} className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 sm:p-7 shadow-xs space-y-6">
                <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
                  <div className="flex items-center gap-2">
                    <RiPagesLine className="w-5 h-5 text-primary-600" />
                    <h4 className="text-base font-black text-slate-900 dark:text-white">
                      Edit SEO Tags for {activeSeoPage.toUpperCase()} Page
                    </h4>
                  </div>
                  <button
                    type="submit"
                    className="flex items-center gap-1.5 px-5 py-2.5 bg-primary-600 hover:bg-primary-700 text-white text-xs font-bold rounded-xl shadow-xs transition cursor-pointer"
                  >
                    <RiSaveLine className="w-4 h-4" /> Save {activeSeoPage.toUpperCase()} SEO
                  </button>
                </div>

                <div className="space-y-5">
                  {/* Meta Title */}
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                        Meta Title (&lt;title&gt;) *
                      </label>
                      <span className={`text-[11px] font-mono font-bold ${
                        pageSeoForm.metaTitle?.length > 60 ? 'text-amber-500' : 'text-emerald-500'
                      }`}>
                        {pageSeoForm.metaTitle?.length || 0} / 60 chars (Recommended)
                      </span>
                    </div>
                    <input
                      type="text"
                      required
                      value={pageSeoForm.metaTitle || ''}
                      onChange={(e) => setPageSeoForm({ ...pageSeoForm, metaTitle: e.target.value })}
                      placeholder="e.g. Shop Luxury Collections | Vanta Dubai"
                      className="w-full px-4 py-2.5 text-sm font-semibold rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-primary-500"
                    />
                  </div>

                  {/* Meta Description */}
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                        Meta Description (&lt;meta name="description"&gt;) *
                      </label>
                      <span className={`text-[11px] font-mono font-bold ${
                        pageSeoForm.metaDescription?.length > 160 ? 'text-amber-500' : 'text-emerald-500'
                      }`}>
                        {pageSeoForm.metaDescription?.length || 0} / 160 chars (Recommended)
                      </span>
                    </div>
                    <textarea
                      rows="3"
                      required
                      value={pageSeoForm.metaDescription || ''}
                      onChange={(e) => setPageSeoForm({ ...pageSeoForm, metaDescription: e.target.value })}
                      placeholder="e.g. Explore our complete catalogue of premium headphones, smart watches, luxury fashion, and designer living essentials."
                      className="w-full px-4 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-primary-500"
                    />
                  </div>

                  {/* Meta Keywords & Canonical URL */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div>
                      <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                        Meta Keywords (Comma separated)
                      </label>
                      <input
                        type="text"
                        value={pageSeoForm.metaKeywords || ''}
                        onChange={(e) => setPageSeoForm({ ...pageSeoForm, metaKeywords: e.target.value })}
                        placeholder="e.g. online shopping dubai, buy electronics uae"
                        className="w-full px-4 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-primary-500"
                      />
                    </div>

                    <div>
                      <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                        Canonical URL (&lt;link rel="canonical"&gt;)
                      </label>
                      <input
                        type="url"
                        value={pageSeoForm.canonicalUrl || ''}
                        onChange={(e) => setPageSeoForm({ ...pageSeoForm, canonicalUrl: e.target.value })}
                        placeholder="https://vantadubai.com/shop"
                        className="w-full px-4 py-2.5 text-xs font-mono rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-primary-500"
                      />
                    </div>
                  </div>

                  {/* OpenGraph Social Meta Tags */}
                  <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-4">
                    <span className="text-xs font-black uppercase tracking-wider text-slate-400 block">
                      OpenGraph Social Sharing Customization (og:title, og:desc, og:image)
                    </span>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                      <div>
                        <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                          Social Title (og:title)
                        </label>
                        <input
                          type="text"
                          value={pageSeoForm.ogTitle || ''}
                          onChange={(e) => setPageSeoForm({ ...pageSeoForm, ogTitle: e.target.value })}
                          placeholder="Defaults to Meta Title if blank"
                          className="w-full px-4 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-primary-500"
                        />
                      </div>

                      <div>
                        <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                          Social Description (og:description)
                        </label>
                        <input
                          type="text"
                          value={pageSeoForm.ogDescription || ''}
                          onChange={(e) => setPageSeoForm({ ...pageSeoForm, ogDescription: e.target.value })}
                          placeholder="Defaults to Meta Description if blank"
                          className="w-full px-4 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-primary-500"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                        Social Share Thumbnail Image (og:image)
                      </label>
                      <div className="flex flex-col sm:flex-row gap-2">
                        <input
                          type="url"
                          value={pageSeoForm.ogImageUrl || ''}
                          onChange={(e) => setPageSeoForm({ ...pageSeoForm, ogImageUrl: e.target.value })}
                          placeholder="https://images.unsplash.com/..."
                          className="flex-1 px-4 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-primary-500"
                        />
                        <input
                          type="file"
                          ref={ogImgInputRef}
                          onChange={handleOgImgUpload}
                          accept="image/*"
                          className="hidden"
                        />
                        <button
                          type="button"
                          disabled={isUploadingOgImg}
                          onClick={() => ogImgInputRef.current?.click()}
                          className="flex items-center justify-center gap-1.5 px-4 py-2.5 bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-bold rounded-xl transition cursor-pointer shrink-0 disabled:opacity-50 shadow-xs"
                        >
                          <RiUploadCloud2Line className="w-4 h-4" />
                          {isUploadingOgImg ? 'Uploading...' : 'Upload Image'}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
                  <button
                    type="submit"
                    className="flex items-center gap-2 px-6 py-2.5 bg-primary-600 hover:bg-primary-700 text-white text-sm font-bold rounded-2xl shadow-sm transition cursor-pointer"
                  >
                    <RiSaveLine className="w-4 h-4" /> Save {activeSeoPage.toUpperCase()} SEO
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* GLOBAL TECHNICAL SEO, ROBOTS.TXT & SITEMAP.XML */}
          {activeSeoPage === 'categories' && (
            <div className="space-y-4">
              <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 shadow-xs">
                <h4 className="text-base font-black text-slate-900 dark:text-white">
                  Category Pages SEO Title, Meta Description & Intro Content
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Har category page (<code>/category/:id</code>) ke liye custom SEO Title, Meta Description aur On-Page Intro yahan save karein.
                </p>
              </div>

              {(categories || []).map((cat) => {
                const draft = categorySeoDrafts[cat.id] || { seoTitle: '', seoDescription: '', intro: '' };
                const setDraftField = (field, val) => {
                  setCategorySeoDrafts((prev) => ({
                    ...prev,
                    [cat.id]: { ...(prev[cat.id] || {}), [field]: val }
                  }));
                };
                return (
                  <div
                    key={cat.id}
                    className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 shadow-xs space-y-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
                      <div>
                        <h5 className="text-sm font-black text-slate-900 dark:text-white">
                          {cat.name} <span className="text-xs font-mono font-normal text-slate-400">(/category/{cat.id})</span>
                        </h5>
                        <p className="text-[11px] text-slate-400 mt-0.5">
                          Tagline: {cat.description || '—'} • {cat.count || 0} products
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          updateCategory(cat.id, {
                            name: cat.name,
                            image: cat.image || '',
                            description: cat.description || '',
                            seoTitle: draft.seoTitle || '',
                            seoDescription: draft.seoDescription || '',
                            intro: draft.intro || ''
                          })
                        }
                        className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary-600 hover:bg-primary-500 text-white font-bold text-xs shadow-xs cursor-pointer"
                      >
                        <RiSaveLine className="w-3.5 h-3.5" /> Save {cat.name}
                      </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                            SEO Title
                          </label>
                          <span className={`text-[11px] font-mono ${(draft.seoTitle || '').length > 60 ? 'text-amber-500' : 'text-slate-400'}`}>
                            {(draft.seoTitle || '').length}/60
                          </span>
                        </div>
                        <input
                          type="text"
                          value={draft.seoTitle || ''}
                          onChange={(e) => setDraftField('seoTitle', e.target.value)}
                          placeholder={`${cat.name} | Shop Online in the UAE | Vanta Dubai`}
                          className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-primary-500"
                        />
                      </div>

                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                            Meta Description
                          </label>
                          <span className={`text-[11px] font-mono ${(draft.seoDescription || '').length > 160 ? 'text-amber-500' : 'text-slate-400'}`}>
                            {(draft.seoDescription || '').length}/160
                          </span>
                        </div>
                        <textarea
                          rows="2"
                          value={draft.seoDescription || ''}
                          onChange={(e) => setDraftField('seoDescription', e.target.value)}
                          placeholder={cat.description || `Shop ${cat.name} at Vanta Dubai with delivery across the UAE and Cash on Delivery.`}
                          className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-primary-500"
                        />
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                          Category Page Intro (On-Page Content)
                        </label>
                        <span className="text-[11px] font-mono text-slate-400">
                          {(draft.intro || '').trim() ? `${(draft.intro || '').trim().split(/\s+/).length} words` : '0 words'}
                        </span>
                      </div>
                      <textarea
                        rows="3"
                        value={draft.intro || ''}
                        onChange={(e) => setDraftField('intro', e.target.value)}
                        placeholder={`Write 1-2 paragraphs introducing ${cat.name} for UAE shoppers...`}
                        className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-primary-500"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {activeSeoPage === 'global' && (
            <div className="space-y-6">
              <form onSubmit={handleSaveGlobalSeo} className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 sm:p-7 shadow-xs space-y-6">
                <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
                  <div className="flex items-center gap-2">
                    <RiGlobalLine className="w-5 h-5 text-emerald-600" />
                    <h4 className="text-base font-black text-slate-900 dark:text-white">
                      Global Search Engine & Technical SEO Configuration
                    </h4>
                  </div>
                  <button
                    type="submit"
                    className="flex items-center gap-1.5 px-5 py-2.5 bg-primary-600 hover:bg-primary-700 text-white text-xs font-bold rounded-xl shadow-xs transition cursor-pointer"
                  >
                    <RiSaveLine className="w-4 h-4" /> Save Technical SEO
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                      Organization / Brand Name (Schema.org)
                    </label>
                    <input
                      type="text"
                      value={globalSeoForm.schemaOrgName || ''}
                      onChange={(e) => setGlobalSeoForm({ ...globalSeoForm, schemaOrgName: e.target.value })}
                      placeholder="e.g. Vanta Dubai"
                      className="w-full px-4 py-2.5 text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-primary-500"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                      Search Engine Robots Directive (&lt;meta name="robots"&gt;)
                    </label>
                    <select
                      value={globalSeoForm.robotsDirective || 'index, follow'}
                      onChange={(e) => setGlobalSeoForm({ ...globalSeoForm, robotsDirective: e.target.value })}
                      className="w-full px-4 py-2.5 text-xs font-bold rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-primary-500 cursor-pointer"
                    >
                      <option value="index, follow">index, follow (Default - Allow full Google indexing)</option>
                      <option value="noindex, follow">noindex, follow (Hide from search, follow links)</option>
                      <option value="noindex, nofollow">noindex, nofollow (Complete privacy blocking)</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                      Concierge Support Phone (Schema)
                    </label>
                    <input
                      type="text"
                      value={globalSeoForm.schemaPhone || ''}
                      onChange={(e) => setGlobalSeoForm({ ...globalSeoForm, schemaPhone: e.target.value })}
                      placeholder="+971 4 123 4567"
                      className="w-full px-4 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-primary-500"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                      Support Email (Schema)
                    </label>
                    <input
                      type="email"
                      value={globalSeoForm.schemaEmail || ''}
                      onChange={(e) => setGlobalSeoForm({ ...globalSeoForm, schemaEmail: e.target.value })}
                      placeholder="support@vantadubai.com"
                      className="w-full px-4 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-primary-500"
                    />
                  </div>
                </div>

                {/* Robots.txt Live Editor */}
                <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-xs font-black uppercase tracking-wider text-slate-900 dark:text-white flex items-center gap-1.5">
                        <RiFileTextLine className="w-4 h-4 text-primary-600" />
                        Live robots.txt Configuration
                      </span>
                      <p className="text-[11px] text-slate-400">
                        Bots aur crawlers ke liye rules define karein.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard?.writeText(globalSeoForm.robotsTxt || seoSettings.robotsTxt);
                        triggerToast('robots.txt copied to clipboard!', 'info');
                      }}
                      className="flex items-center gap-1 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-bold rounded-xl transition cursor-pointer"
                    >
                      <RiFileCopyLine className="w-3.5 h-3.5" /> Copy robots.txt
                    </button>
                  </div>

                  <textarea
                    rows="6"
                    value={globalSeoForm.robotsTxt || ''}
                    onChange={(e) => setGlobalSeoForm({ ...globalSeoForm, robotsTxt: e.target.value })}
                    className="w-full p-4 font-mono text-xs rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-950 text-emerald-400 focus:outline-hidden focus:ring-2 focus:ring-primary-500"
                  />
                </div>

                {/* Sitemap.xml Live Inspector */}
                <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-xs font-black uppercase tracking-wider text-slate-900 dark:text-white flex items-center gap-1.5">
                        <RiCodeSSlashLine className="w-4 h-4 text-emerald-600" />
                        Dynamic XML Sitemap (sitemap.xml)
                      </span>
                      <p className="text-[11px] text-slate-400">
                        All application routes, products, categories, change frequencies, and priorities automatically indexed.
                      </p>
                    </div>
                    <a
                      href="/sitemap.xml"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1 px-3 py-1.5 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-bold rounded-xl hover:bg-emerald-500/20 transition"
                    >
                      <RiExternalLinkLine className="w-3.5 h-3.5" /> Open /sitemap.xml
                    </a>
                  </div>

                  <pre className="p-4 rounded-2xl bg-slate-950 text-slate-300 font-mono text-[11px] overflow-x-auto border border-slate-800 max-h-56">
{`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>https://vantadubai.com/</loc>
    <changefreq>daily</changefreq>
    <priority>1.0</priority>
  </url>
  <url>
    <loc>https://vantadubai.com/shop</loc>
    <changefreq>daily</changefreq>
    <priority>0.9</priority>
  </url>
  <url>
    <loc>https://vantadubai.com/about</loc>
    <changefreq>monthly</changefreq>
    <priority>0.7</priority>
  </url>
  <url>
    <loc>https://vantadubai.com/contact</loc>
    <changefreq>monthly</changefreq>
    <priority>0.7</priority>
  </url>
  <url>
    <loc>https://vantadubai.com/faq</loc>
    <changefreq>monthly</changefreq>
    <priority>0.6</priority>
  </url>
  <!-- Plus all dynamic store products & categories -->
</urlset>`}
                  </pre>
                </div>

                <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
                  <button
                    type="submit"
                    className="flex items-center gap-2 px-6 py-2.5 bg-primary-600 hover:bg-primary-700 text-white text-sm font-bold rounded-2xl shadow-sm transition cursor-pointer"
                  >
                    <RiSaveLine className="w-4 h-4" /> Save Technical SEO
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      )}

      {/* TAB CONTENT: SOCIAL MEDIA LINKS */}
      {activeTab === 'social' && (
        <div className="space-y-6 text-left">
          {/* Header Card */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="p-1.5 rounded-lg bg-sky-500/10 text-sky-600 dark:text-sky-400">
                  <RiShareLine className="w-4 h-4" />
                </span>
                <h3 className="text-lg font-black text-slate-900 dark:text-white">
                  Footer Social Media Profiles & Links Management
                </h3>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 max-w-2xl">
                Control website footer social icons. Set custom destination URLs (<code className="text-primary-600 font-bold">href</code>), accessible hover titles & SEO alt labels (<code className="text-primary-600 font-bold">alt / aria-label</code>), toggle visibility, or add new platforms. Twitter is disabled.
              </p>
            </div>

            <div className="flex items-center gap-2.5 flex-wrap">
              <button
                type="button"
                onClick={resetSocialLinks}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
              >
                <RiRefreshLine className="w-3.5 h-3.5" /> Reset Defaults
              </button>

              <button
                type="button"
                onClick={() => setIsAddingSocial(!isAddingSocial)}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-primary-600 hover:bg-primary-700 text-white shadow-xs transition cursor-pointer"
              >
                <RiAddLine className="w-4 h-4" /> {isAddingSocial ? 'Close Form' : '+ Add Social Link'}
              </button>
            </div>
          </div>

          {/* Inline Add Social Form */}
          {isAddingSocial && (
            <div className="bg-white dark:bg-slate-900 border-2 border-dashed border-primary-500/40 rounded-3xl p-6 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2">
                  <RiAddLine className="w-4 h-4 text-primary-600" /> Add New Social Media Profile
                </h4>
                <span className="text-xs text-slate-400">Configure URL & Alt tag</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                <div>
                  <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                    Platform / Type
                  </label>
                  <select
                    value={newSocialPlatform}
                    onChange={(e) => {
                      const p = e.target.value;
                      setNewSocialPlatform(p);
                      const presets = {
                        facebook: { label: 'Facebook', href: 'https://facebook.com/', alt: 'Follow us on Facebook' },
                        tiktok: { label: 'TikTok', href: 'https://tiktok.com/@', alt: 'Follow us on TikTok' },
                        whatsapp: { label: 'WhatsApp', href: 'https://wa.me/971XXXXXXXX', alt: 'Chat with us on WhatsApp' },
                        linkedin: { label: 'LinkedIn', href: 'https://linkedin.com/company/', alt: 'Connect on LinkedIn' },
                        instagram: { label: 'Instagram', href: 'https://instagram.com/', alt: 'Follow us on Instagram' },
                        youtube: { label: 'YouTube', href: 'https://youtube.com/@', alt: 'Subscribe on YouTube' },
                        snapchat: { label: 'Snapchat', href: 'https://snapchat.com/add/', alt: 'Add us on Snapchat' },
                        pinterest: { label: 'Pinterest', href: 'https://pinterest.com/', alt: 'Follow us on Pinterest' },
                        other: { label: 'Custom Platform', href: 'https://', alt: 'Visit our social profile' }
                      };
                      if (presets[p]) {
                        setNewSocialLabel(presets[p].label);
                        setNewSocialHref(presets[p].href);
                        setNewSocialAlt(presets[p].alt);
                      }
                    }}
                    className="w-full px-3.5 py-2.5 text-xs font-bold rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100"
                  >
                    <option value="instagram">Instagram</option>
                    <option value="youtube">YouTube</option>
                    <option value="whatsapp">WhatsApp</option>
                    <option value="facebook">Facebook</option>
                    <option value="tiktok">TikTok</option>
                    <option value="linkedin">LinkedIn</option>
                    <option value="snapchat">Snapchat</option>
                    <option value="pinterest">Pinterest</option>
                    <option value="other">Other / Custom</option>
                  </select>
                </div>

                <div>
                  <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                    Display Label *
                  </label>
                  <input
                    type="text"
                    required
                    value={newSocialLabel}
                    onChange={(e) => setNewSocialLabel(e.target.value)}
                    placeholder="e.g. Instagram"
                    className="w-full px-3.5 py-2.5 text-xs font-bold rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                    Target URL (href) *
                  </label>
                  <input
                    type="url"
                    required
                    value={newSocialHref}
                    onChange={(e) => setNewSocialHref(e.target.value)}
                    placeholder="https://..."
                    className="w-full px-3.5 py-2.5 text-xs font-mono rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                    Alt Text / SEO Title (alt / aria-label) *
                  </label>
                  <input
                    type="text"
                    required
                    value={newSocialAlt}
                    onChange={(e) => setNewSocialAlt(e.target.value)}
                    placeholder="e.g. Follow Vanta Dubai on Instagram"
                    className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddingSocial(false)}
                  className="px-4 py-2 text-xs font-bold text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (!newSocialHref.trim()) {
                      triggerToast('Please provide a valid URL for the social link', 'warning');
                      return;
                    }
                    const newItem = {
                      id: `${newSocialPlatform}-${Date.now()}`,
                      platform: newSocialPlatform,
                      label: newSocialLabel.trim() || newSocialPlatform,
                      href: newSocialHref.trim(),
                      altText: newSocialAlt.trim() || `Visit our ${newSocialLabel} page`,
                      enabled: true
                    };
                    const updated = [...adminSocials, newItem];
                    setAdminSocials(updated);
                    updateSocialLinks(updated);
                    setIsAddingSocial(false);
                  }}
                  className="px-5 py-2 rounded-xl text-xs font-bold bg-primary-600 hover:bg-primary-700 text-white shadow-xs cursor-pointer"
                >
                  + Save & Add to Footer
                </button>
              </div>
            </div>
          )}

          {/* Social Links List */}
          <div className="space-y-3">
            {adminSocials
              .filter((s) => s.platform !== 'twitter' && s.id !== 'twitter')
              .map((item, idx) => {
                const getPlatformColor = (p) => {
                  switch (p?.toLowerCase()) {
                    case 'facebook': return 'bg-blue-600 text-white';
                    case 'tiktok': return 'bg-slate-950 text-white';
                    case 'whatsapp': return 'bg-emerald-600 text-white';
                    case 'linkedin': return 'bg-sky-700 text-white';
                    case 'instagram': return 'bg-gradient-to-tr from-amber-500 via-rose-500 to-purple-600 text-white';
                    case 'youtube': return 'bg-red-600 text-white';
                    default: return 'bg-primary-600 text-white';
                  }
                };

                const renderPlatformIcon = (p) => {
                  switch (p?.toLowerCase()) {
                    case 'facebook': return <RiFacebookFill className="w-5 h-5" />;
                    case 'tiktok': return <RiTiktokFill className="w-5 h-5" />;
                    case 'whatsapp': return <RiWhatsappFill className="w-5 h-5" />;
                    case 'linkedin': return <RiLinkedinBoxFill className="w-5 h-5" />;
                    case 'instagram': return <RiInstagramFill className="w-5 h-5" />;
                    case 'youtube': return <RiYoutubeFill className="w-5 h-5" />;
                    default: return <RiGlobalLine className="w-5 h-5" />;
                  }
                };

                return (
                  <div
                    key={item.id || idx}
                    className={`bg-white dark:bg-slate-900 border rounded-2xl p-4 sm:p-5 shadow-xs transition-all ${
                      item.enabled !== false
                        ? 'border-slate-200/90 dark:border-slate-800'
                        : 'border-slate-200/50 dark:border-slate-800/50 opacity-60 bg-slate-50/50 dark:bg-slate-950/30'
                    }`}
                  >
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                      {/* Left: Icon, Platform & Enable toggle */}
                      <div className="flex items-center gap-3.5 min-w-[200px]">
                        <div className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 shadow-xs ${getPlatformColor(item.platform)}`}>
                          {renderPlatformIcon(item.platform)}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-black text-slate-900 dark:text-white capitalize">
                              {item.label || item.platform}
                            </span>
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                              item.enabled !== false
                                ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20'
                                : 'bg-slate-200 dark:bg-slate-800 text-slate-500'
                            }`}>
                              {item.enabled !== false ? 'Active' : 'Hidden'}
                            </span>
                          </div>
                          <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400 mt-1 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={item.enabled !== false}
                              onChange={(e) => {
                                const next = adminSocials.map((s, i) =>
                                  (s.id === item.id || i === idx) ? { ...s, enabled: e.target.checked } : s
                                );
                                setAdminSocials(next);
                              }}
                              className="rounded text-primary-600 focus:ring-primary-500"
                            />
                            <span>Show in Footer</span>
                          </label>
                        </div>
                      </div>

                      {/* Middle: Editable Fields (href, altText, label) */}
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 flex-1">
                        <div>
                          <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                            Link URL (href)
                          </label>
                          <input
                            type="url"
                            value={item.href || ''}
                            onChange={(e) => {
                              const next = adminSocials.map((s, i) =>
                                (s.id === item.id || i === idx) ? { ...s, href: e.target.value } : s
                              );
                              setAdminSocials(next);
                            }}
                            placeholder="https://..."
                            className="w-full px-3 py-2 text-xs font-mono rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-primary-500"
                          />
                        </div>

                        <div>
                          <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                            Alt Text / Tooltip (alt / aria-label)
                          </label>
                          <input
                            type="text"
                            value={item.altText || ''}
                            onChange={(e) => {
                              const next = adminSocials.map((s, i) =>
                                (s.id === item.id || i === idx) ? { ...s, altText: e.target.value } : s
                              );
                              setAdminSocials(next);
                            }}
                            placeholder="e.g. Follow Vanta Dubai on Facebook"
                            className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-primary-500"
                          />
                        </div>

                        <div>
                          <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                            Display Label
                          </label>
                          <input
                            type="text"
                            value={item.label || ''}
                            onChange={(e) => {
                              const next = adminSocials.map((s, i) =>
                                (s.id === item.id || i === idx) ? { ...s, label: e.target.value } : s
                              );
                              setAdminSocials(next);
                            }}
                            placeholder="e.g. Facebook"
                            className="w-full px-3 py-2 text-xs font-bold rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-primary-500"
                          />
                        </div>
                      </div>

                      {/* Right: Actions */}
                      <div className="flex items-center justify-end gap-2 shrink-0">
                        {item.href && (
                          <a
                            href={item.href}
                            target="_blank"
                            rel="noreferrer"
                            className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-400 hover:text-primary-600 dark:hover:text-primary-400 hover:bg-slate-50 dark:hover:bg-slate-800 transition"
                            title="Test Link in New Tab"
                          >
                            <RiExternalLinkLine className="w-4 h-4" />
                          </a>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            const next = adminSocials.filter((s, i) => s.id !== item.id && i !== idx);
                            setAdminSocials(next);
                          }}
                          className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition cursor-pointer"
                          title="Delete Social Profile"
                        >
                          <RiDeleteBinLine className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
          </div>

          {/* Bottom Save Bar */}
          <div className="sticky bottom-4 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border border-slate-200/90 dark:border-slate-800 rounded-2xl p-4 shadow-lg flex items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>
                <strong>{adminSocials.filter((s) => s.enabled !== false).length}</strong> social profiles enabled for footer
              </span>
            </div>

            <button
              type="button"
              onClick={() => updateSocialLinks(adminSocials)}
              className="flex items-center gap-2 px-6 py-2.5 bg-primary-600 hover:bg-primary-700 active:scale-98 text-white text-xs sm:text-sm font-bold rounded-xl shadow-md transition cursor-pointer"
            >
              <RiSaveLine className="w-4 h-4" /> Save All Social Links
            </button>
          </div>
        </div>
      )}

      {/* TAB CONTENT: PRODUCTS */}
      {activeTab === 'products' && (
        <div className="space-y-6 text-left">
          {/* Top Banner: Homepage Section Access Control */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="p-1.5 rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400">
                    <RiStarFill className="w-4 h-4" />
                  </span>
                  <h3 className="text-lg font-black text-slate-900 dark:text-white">
                    Home Page Showcase & Product Badges Control
                  </h3>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Home page ke 3 main sections (<strong className="text-amber-600 dark:text-amber-400">⭐ Featured</strong>, <strong className="text-rose-600 dark:text-rose-400">🔥 Best Sellers</strong>, aur <strong className="text-indigo-600 dark:text-indigo-400">✨ New Arrivals</strong>) mein show hone wale products ko yahan se control karein. Neeche table mein kisi bhi badge par 1-click karein to wo instantly enable/disable ho jayega.
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0 flex-wrap">
                {productsList.length > 0 && (
                  <button
                    onClick={() => {
                      if (window.confirm('Kya aap waqai tamam dummy products delete karna chahte hain?')) {
                        clearAllProducts();
                      }
                    }}
                    className="flex items-center justify-center gap-1.5 px-3.5 py-2.5 bg-rose-500/10 text-rose-600 dark:text-rose-400 font-bold text-xs rounded-2xl hover:bg-rose-500/20 transition cursor-pointer border border-rose-500/20"
                    title="Purge all dummy products"
                  >
                    <RiDeleteBin6Line className="w-4 h-4" /> Clear All Products
                  </button>
                )}
                <button
                  onClick={downloadProductUrls}
                  title="Download every product's URL, old ID link and earlier URLs as a spreadsheet (CSV)"
                  className="flex items-center justify-center gap-1.5 px-4 py-2.5 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-bold text-xs rounded-2xl hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
                >
                  <RiDownload2Line className="w-4 h-4" /> Export URLs
                </button>
                <button
                  onClick={() => setIsCategoryModalOpen(true)}
                  className="flex items-center justify-center gap-1.5 px-4 py-2.5 bg-primary-500/10 text-primary-600 dark:text-primary-400 font-bold text-xs rounded-2xl hover:bg-primary-500/20 transition cursor-pointer border border-primary-500/20"
                >
                  <RiAddLine className="w-4 h-4" /> Add Category
                </button>
                <button
                  onClick={() => setIsAddModalOpen(true)}
                  className="flex items-center justify-center gap-2 px-5 py-2.5 bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold text-xs rounded-2xl hover:opacity-90 transition cursor-pointer shadow-xs"
                >
                  <RiAddLine className="w-4 h-4" /> Add New Product
                </button>
              </div>
            </div>

            {/* Filter Pills */}
            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
              <span className="text-[11px] font-black uppercase tracking-wider text-slate-400 mr-2 flex items-center gap-1">
                <RiFilter3Line className="w-3.5 h-3.5" /> Filter by:
              </span>

              <button
                onClick={() => setProductBadgeFilter('all')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                  productBadgeFilter === 'all'
                    ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 shadow-xs'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                All Products ({totalProductsCount})
              </button>

              <button
                onClick={() => setProductBadgeFilter('featured')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                  productBadgeFilter === 'featured'
                    ? 'bg-amber-500 text-white shadow-xs'
                    : 'bg-amber-50 dark:bg-amber-950/30 text-amber-700 dark:text-amber-400 border border-amber-500/20 hover:bg-amber-100'
                }`}
              >
                <RiStarFill className="w-3.5 h-3.5" />
                Featured ({featuredCount})
              </button>

              <button
                onClick={() => setProductBadgeFilter('bestsellers')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                  productBadgeFilter === 'bestsellers'
                    ? 'bg-rose-500 text-white shadow-xs'
                    : 'bg-rose-50 dark:bg-rose-950/30 text-rose-700 dark:text-rose-400 border border-rose-500/20 hover:bg-rose-100'
                }`}
              >
                <RiFireFill className="w-3.5 h-3.5" />
                Best Sellers ({bestSellerCount})
              </button>

              <button
                onClick={() => setProductBadgeFilter('newarrivals')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                  productBadgeFilter === 'newarrivals'
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'bg-indigo-50 dark:bg-indigo-950/30 text-indigo-700 dark:text-indigo-400 border border-indigo-500/20 hover:bg-indigo-100'
                }`}
              >
                <RiSparklingFill className="w-3.5 h-3.5" />
                New Arrivals ({newArrivalCount})
              </button>

              <button
                onClick={() => setProductBadgeFilter('nodelivery')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                  productBadgeFilter === 'nodelivery'
                    ? 'bg-sky-600 text-white shadow-xs'
                    : 'bg-sky-50 dark:bg-sky-950/30 text-sky-700 dark:text-sky-400 border border-sky-500/20 hover:bg-sky-100'
                }`}
              >
                <RiTruckLine className="w-3.5 h-3.5" />
                No Delivery Charge ({noDeliveryCount})
              </button>

              <button
                onClick={() => setProductBadgeFilter('notax')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                  productBadgeFilter === 'notax'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20 hover:bg-emerald-100'
                }`}
              >
                <RiPercentLine className="w-3.5 h-3.5" />
                No Tax ({noTaxCount})
              </button>

              <button
                onClick={() => setProductBadgeFilter('longtitle')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                  productBadgeFilter === 'longtitle'
                    ? 'bg-rose-600 text-white shadow-xs'
                    : 'bg-rose-50 dark:bg-rose-950/30 text-rose-700 dark:text-rose-400 border border-rose-500/20 hover:bg-rose-100'
                }`}
                title={`Product titles longer than ${PRODUCT_TITLE_MAX} characters`}
              >
                Title over {PRODUCT_TITLE_MAX} ({longTitleCount})
              </button>
            </div>

            {/* Checkout charges: apply to every product at once */}
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
              <span className="text-[11px] font-black uppercase tracking-wider text-slate-400 flex items-center gap-1">
                Checkout charges (all products):
              </span>
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-bold text-slate-600 dark:text-slate-300 flex items-center gap-1">
                  <RiTruckLine className="w-3.5 h-3.5 text-sky-600" /> Delivery AED 15/item
                </span>
                <button
                  type="button"
                  onClick={() => handleBulkCharge('chargeDelivery', true)}
                  className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-sky-50 dark:bg-sky-950/30 text-sky-700 dark:text-sky-400 border border-sky-500/20 hover:bg-sky-100 cursor-pointer"
                >
                  All ON
                </button>
                <button
                  type="button"
                  onClick={() => handleBulkCharge('chargeDelivery', false)}
                  className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer"
                >
                  All OFF
                </button>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-bold text-slate-600 dark:text-slate-300 flex items-center gap-1">
                  <RiPercentLine className="w-3.5 h-3.5 text-emerald-600" /> Tax 8%
                </span>
                <button
                  type="button"
                  onClick={() => handleBulkCharge('chargeTax', true)}
                  className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20 hover:bg-emerald-100 cursor-pointer"
                >
                  All ON
                </button>
                <button
                  type="button"
                  onClick={() => handleBulkCharge('chargeTax', false)}
                  className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer"
                >
                  All OFF
                </button>
              </div>
            </div>
          </div>

          {/* Search bar */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="relative w-full sm:w-96">
              <input
                type="text"
                value={productSearch}
                onChange={(e) => setProductSearch(e.target.value)}
                placeholder="Search by title, brand, or category..."
                className="w-full pl-10 pr-4 py-2.5 text-xs sm:text-sm rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-primary-500"
              />
              <RiSearchLine className="absolute left-3.5 top-3 text-slate-400 w-4 h-4" />
            </div>

            <div className="text-xs text-slate-400 font-medium">
              Showing <strong className="text-slate-800 dark:text-slate-200">{filteredProducts.length}</strong> of {totalProductsCount} products
            </div>
          </div>

          {/* Products Table with 1-Click Badge Toggles */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-100 dark:border-slate-800 text-[11px] font-black uppercase text-slate-400 bg-slate-50 dark:bg-slate-950/40">
                    <th className="py-3 px-4">Product</th>
                    <th className="py-3 px-4">Category</th>
                    <th className="py-3 px-4">Price</th>
                    <th className="py-3 px-4">Stock</th>
                    <th className="py-3 px-4 text-center">Checkout Charges</th>
                    <th className="py-3 px-4 text-center">Home Showcase Badges (1-Click Toggle)</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 font-medium">
                  {paginatedProducts.length === 0 ? (
                    <tr>
                      <td colSpan="7" className="py-8 text-center text-slate-400 text-sm">
                        No products found matching your filter or search.
                      </td>
                    </tr>
                  ) : (
                    paginatedProducts.map((p) => (
                      <tr key={p.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition">
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-3">
                            {p.image || p.images?.[0] ? (
                              <img
                                src={p.image || p.images[0]}
                                alt={p.name}
                                className="w-12 h-12 rounded-xl object-cover border border-slate-200 dark:border-slate-700 shrink-0"
                              />
                            ) : (
                              <div className="w-12 h-12 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center border border-slate-200 dark:border-slate-700 shrink-0 text-slate-400">
                                <RiShoppingBag3Line className="w-5 h-5 opacity-40" />
                              </div>
                            )}
                            <div className="min-w-0">
                              <p className="font-bold text-slate-900 dark:text-white leading-tight line-clamp-1">
                                {p.name}
                              </p>
                              <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                                {p.sku && (
                                  <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-primary-50 dark:bg-primary-950/40 text-primary-700 dark:text-primary-300 border border-primary-200/60 dark:border-primary-800/40">
                                    {p.sku}
                                  </span>
                                )}
                                <span className="text-xs text-slate-400">{p.brand || 'VANTA DUBAI'}</span>
                                <span className="text-[10px] text-slate-400 dark:text-slate-500 font-mono" title={p.id}>
                                  UUID: {String(p.id).slice(0, 8)}...
                                </span>
                              </div>
                              {Array.isArray(p.colors) && p.colors.length > 0 && (
                                <div className="flex items-center gap-1 mt-1.5">
                                  {p.colors.slice(0, 6).map((c, i) => (
                                    <span
                                      key={i}
                                      className="w-2.5 h-2.5 rounded-full border border-black/20 inline-block shadow-2xs"
                                      style={{ backgroundColor: c }}
                                      title={c}
                                    />
                                  ))}
                                  {p.colors.length > 6 && (
                                    <span className="text-[10px] text-slate-400 font-medium">+{p.colors.length - 6}</span>
                                  )}
                                </div>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <span className="capitalize px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                            {p.category}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap font-bold text-slate-900 dark:text-white">
                          AED {p.discountPrice || p.price}
                          {p.discountPrice && p.discountPrice < p.price && (
                            <span className="ml-1.5 text-xs text-slate-400 line-through">AED {p.price}</span>
                          )}
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <span
                            className={`text-xs font-bold px-2 py-0.5 rounded-md ${
                              p.stock > 5
                                ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                                : p.stock > 0
                                ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400'
                                : 'bg-rose-500/10 text-rose-600 dark:text-rose-400'
                            }`}
                          >
                            {p.stock} in stock
                          </span>
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="flex items-center justify-center gap-1.5">
                            {/* Toggle Delivery Charge */}
                            <button
                              type="button"
                              onClick={() => setProductCharge(p.id, 'chargeDelivery', p.chargeDelivery === false)}
                              title={p.chargeDelivery !== false ? 'Delivery AED 15 per item is charged. Click to turn OFF' : 'No delivery charge. Click to charge AED 15 per item'}
                              className={`flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer whitespace-nowrap ${
                                p.chargeDelivery !== false
                                  ? 'bg-sky-500/15 text-sky-700 dark:text-sky-400 border border-sky-500/30 hover:bg-sky-500/25 shadow-2xs'
                                  : 'bg-slate-100 dark:bg-slate-800/80 text-slate-400 line-through hover:text-sky-600'
                              }`}
                            >
                              <RiTruckLine className="w-3.5 h-3.5" />
                              <span>Delivery</span>
                            </button>

                            {/* Toggle Tax */}
                            <button
                              type="button"
                              onClick={() => setProductCharge(p.id, 'chargeTax', p.chargeTax !== true)}
                              title={p.chargeTax === true ? 'Tax 8% is charged. Click to turn OFF' : 'No tax. Click to charge 8% tax'}
                              className={`flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer whitespace-nowrap ${
                                p.chargeTax === true
                                  ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/25 shadow-2xs'
                                  : 'bg-slate-100 dark:bg-slate-800/80 text-slate-400 line-through hover:text-emerald-600'
                              }`}
                            >
                              <RiPercentLine className="w-3.5 h-3.5" />
                              <span>Tax</span>
                            </button>
                          </div>
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="flex items-center justify-center gap-1.5">
                            {/* Toggle Featured */}
                            <button
                              type="button"
                              onClick={() => toggleProductBadge(p.id, 'isFeatured')}
                              title={p.isFeatured ? 'Click to remove from Featured section' : 'Click to feature on Home page'}
                              className={`flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                                p.isFeatured
                                  ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30 hover:bg-amber-500/25 shadow-2xs'
                                  : 'bg-slate-100 dark:bg-slate-800/80 text-slate-400 hover:text-amber-600 dark:hover:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-950/20'
                              }`}
                            >
                              {p.isFeatured ? <RiStarFill className="w-3.5 h-3.5 text-amber-500" /> : <RiStarLine className="w-3.5 h-3.5" />}
                              <span>Featured</span>
                            </button>

                            {/* Toggle Best Seller */}
                            <button
                              type="button"
                              onClick={() => toggleProductBadge(p.id, 'isBestSeller')}
                              title={p.isBestSeller ? 'Click to remove from Best Sellers' : 'Click to mark as Best Seller'}
                              className={`flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                                p.isBestSeller
                                  ? 'bg-rose-500/15 text-rose-600 dark:text-rose-400 border border-rose-500/30 hover:bg-rose-500/25 shadow-2xs'
                                  : 'bg-slate-100 dark:bg-slate-800/80 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/20'
                              }`}
                            >
                              {p.isBestSeller ? <RiFireFill className="w-3.5 h-3.5 text-rose-500" /> : <RiFireLine className="w-3.5 h-3.5" />}
                              <span>Best Seller</span>
                            </button>

                            {/* Toggle New Arrival */}
                            <button
                              type="button"
                              onClick={() => toggleProductBadge(p.id, 'isNewArrival')}
                              title={p.isNewArrival ? 'Click to remove from New Arrivals' : 'Click to mark as New Arrival'}
                              className={`flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                                p.isNewArrival
                                  ? 'bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 border border-indigo-500/30 hover:bg-indigo-500/25 shadow-2xs'
                                  : 'bg-slate-100 dark:bg-slate-800/80 text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/20'
                              }`}
                            >
                              {p.isNewArrival ? <RiSparklingFill className="w-3.5 h-3.5 text-indigo-500" /> : <RiSparklingLine className="w-3.5 h-3.5" />}
                              <span>New</span>
                            </button>
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-right whitespace-nowrap">
                          <div className="flex items-center justify-end gap-1">
                            <button
                              type="button"
                              onClick={() => handleOpenEditProduct(p)}
                              className="p-2 text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-950/30 rounded-xl transition cursor-pointer"
                              title="Edit Product & Details"
                            >
                              <RiEdit2Line className="w-4 h-4" />
                            </button>

                            <Link
                              to={productPath(p)}
                              target="_blank"
                              className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition"
                              title="View on Store"
                            >
                              <RiEyeLine className="w-4 h-4" />
                            </Link>

                            <button
                              type="button"
                              onClick={() => deleteProduct(p.id)}
                              className="p-2 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-xl transition cursor-pointer"
                              title="Delete Product"
                            >
                              <RiDeleteBinLine className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Products Pagination Controls */}
            {filteredProducts.length > productsPerPage && (
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-4 py-3.5 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/30 text-xs">
                <span className="text-slate-500 dark:text-slate-400 font-medium">
                  Showing{' '}
                  <strong className="text-slate-800 dark:text-slate-200">
                    {(safeProductPage - 1) * productsPerPage + 1}–{Math.min(safeProductPage * productsPerPage, filteredProducts.length)}
                  </strong>{' '}
                  of <strong className="text-slate-800 dark:text-slate-200">{filteredProducts.length}</strong> products
                </span>

                <div className="flex items-center gap-1.5 flex-wrap">
                  <button
                    type="button"
                    disabled={safeProductPage <= 1}
                    onClick={() => setProductPage((p) => Math.max(1, p - 1))}
                    className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 font-bold disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                  >
                    Prev
                  </button>

                  {Array.from({ length: totalProductPages }, (_, i) => i + 1)
                    .filter((pageNum) => {
                      if (totalProductPages <= 7) return true;
                      if (pageNum === 1 || pageNum === totalProductPages) return true;
                      return Math.abs(pageNum - safeProductPage) <= 1;
                    })
                    .map((pageNum, idx, arr) => {
                      const prevNum = arr[idx - 1];
                      const showEllipsis = prevNum && pageNum - prevNum > 1;
                      return (
                        <React.Fragment key={pageNum}>
                          {showEllipsis && (
                            <span className="px-1.5 text-slate-400 font-bold">...</span>
                          )}
                          <button
                            type="button"
                            onClick={() => setProductPage(pageNum)}
                            className={`w-8 h-8 rounded-xl font-bold transition cursor-pointer ${
                              pageNum === safeProductPage
                                ? 'bg-[#35152F] text-white shadow-xs'
                                : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                            }`}
                          >
                            {pageNum}
                          </button>
                        </React.Fragment>
                      );
                    })}

                  <button
                    type="button"
                    disabled={safeProductPage >= totalProductPages}
                    onClick={() => setProductPage((p) => Math.min(totalProductPages, p + 1))}
                    className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 font-bold disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB CONTENT: ORDERS */}
      {activeTab === 'orders' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-800/80 p-1 rounded-2xl text-xs font-bold">
              {['All', 'Processing', 'Shipped', 'Delivered', 'Cancelled'].map((st) => (
                <button
                  key={st}
                  onClick={() => setOrderFilter(st)}
                  className={`px-3 py-1.5 rounded-xl transition cursor-pointer ${
                    orderFilter.toLowerCase() === st.toLowerCase()
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                      : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={async () => {
                if (fetchOrdersFromApi) {
                  await fetchOrdersFromApi();
                  triggerToast('Orders synced with database', 'success');
                }
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition cursor-pointer shadow-xs"
              title="Sync latest store orders from database"
            >
              <RiRefreshLine className="w-3.5 h-3.5 text-primary-500" />
              Refresh Orders
            </button>
          </div>

          <div className="space-y-3">
            {filteredOrders.length === 0 ? (
              <div className="p-12 text-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl">
                <p className="text-slate-400 text-sm">No orders found matching this filter.</p>
              </div>
            ) : (
              filteredOrders.map((ord) => (
                <div
                  key={ord.orderId}
                  className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono font-bold text-slate-900 dark:text-white">{ord.orderId}</span>
                      <span className="text-xs text-slate-400">• {ord.date}</span>
                      {getStatusBadge(ord.status)}
                      {((typeof ord.paymentMethod === 'string' && ord.paymentMethod.toLowerCase().includes('cash')) || 
                        (typeof ord.paymentMethod === 'object' && ord.paymentMethod?.method?.toLowerCase().includes('cash'))) ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                          💵 Cash on Delivery
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20">
                          💳 Card Payment
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-slate-500">
                      Customer:{' '}
                      <span className="font-semibold text-slate-700 dark:text-slate-300">
                        {ord.customerName || 
                         (ord.shippingDetails 
                           ? (ord.shippingDetails.fullName || `${ord.shippingDetails.firstName || ''} ${ord.shippingDetails.lastName || ''}`.trim() || ord.shippingDetails.email || 'Customer') 
                           : 'Customer')}
                      </span>
                      {ord.shippingDetails?.phone && (
                        <span className="text-slate-400 ml-2 font-mono">({ord.shippingDetails.phone})</span>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-2 text-xs text-slate-600 dark:text-slate-400">
                      {ord.items?.map((it, idx) => (
                        <span key={idx} className="bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-md">
                          {it.quantity}x {it.name}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center justify-between md:justify-end gap-4 border-t md:border-t-0 pt-3 md:pt-0 border-slate-100 dark:border-slate-800">
                    <div className="text-left md:text-right">
                      <p className="text-[10px] uppercase font-bold text-slate-400">Total Amount</p>
                      <p className="text-base font-black text-slate-900 dark:text-white">
                        AED {Number(ord.totals?.total ?? ord.totalAmount ?? 0).toFixed(2)}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <select
                        value={ord.status}
                        onChange={(e) => updateOrderStatus(ord.orderId, e.target.value)}
                        className="text-xs font-semibold px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200 focus:outline-hidden focus:ring-2 focus:ring-primary-500 cursor-pointer"
                      >
                        <option value="Processing">Processing</option>
                        <option value="Shipped">Shipped</option>
                        <option value="Delivered">Delivered</option>
                        <option value="Cancelled">Cancelled</option>
                      </select>
                      <button
                        type="button"
                        onClick={() => window.confirm(`Delete order ${ord.orderId} permanently? This cannot be undone.`) && deleteOrder(ord.orderId)}
                        className="p-2 rounded-xl text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition cursor-pointer"
                        title="Delete order"
                        aria-label={`Delete order ${ord.orderId}`}
                      >
                        <RiDeleteBin6Line className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* TAB CONTENT: CATEGORIES MANAGEMENT (SUPER ADMIN & ADMIN) */}
      {activeTab === 'categories' && (
        <div className="space-y-6 text-left">
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 sm:p-7 shadow-xs">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-5 border-b border-slate-100 dark:border-slate-800">
              <div>
                <h3 className="text-xl font-black text-slate-900 dark:text-white">Store Categories & Display Images</h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Har category ki display image, title aur details yahan se change karein. Changes website aur database mein instantly reflect hoti hain.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsCategoryModalOpen(true)}
                className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-primary-600 hover:bg-primary-500 text-white font-bold text-xs shadow-md transition cursor-pointer shrink-0"
              >
                <RiAddLine className="w-4 h-4" /> Add New Category
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mt-6">
              {categories.map((cat) => (
                <div
                  key={cat.id}
                  className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 overflow-hidden flex flex-col group hover:shadow-md transition"
                >
                  <div className="relative aspect-video w-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                    {cat.image ? (
                      <img
                        src={cat.image.startsWith('/uploads/') ? cat.image.replace('/uploads/', '/storage/uploads/') : cat.image}
                        alt={cat.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center p-4 bg-gradient-to-br from-slate-800 to-slate-950 text-white/50">
                        <RiGridFill className="w-8 h-8 mb-1 text-primary-400 opacity-60" />
                        <span className="text-[11px] font-bold uppercase tracking-wider">No Image Set</span>
                      </div>
                    )}
                    <span className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-black/60 backdrop-blur-xs text-white text-[10px] font-mono">
                      ID: {cat.id}
                    </span>
                  </div>

                  <div className="p-4 flex flex-col flex-1">
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <h4 className="text-base font-bold text-slate-800 dark:text-slate-100">{cat.name}</h4>
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-primary-50 dark:bg-primary-950/40 text-primary-600 dark:text-primary-400">
                        {cat.count || 0} items
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 mb-4">
                      {cat.description || 'No description provided.'}
                    </p>

                    <div className="mt-auto flex items-center gap-2 pt-3 border-t border-slate-200/60 dark:border-slate-800/80">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingCategory({ ...cat });
                          setIsEditCategoryModalOpen(true);
                        }}
                        className="flex-1 py-2 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition cursor-pointer"
                      >
                        <RiPencilLine className="w-3.5 h-3.5" /> Edit / Change Image
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteCategory(cat.id)}
                        className="p-2 rounded-xl text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition cursor-pointer"
                        title="Delete category"
                      >
                        <RiDeleteBin6Line className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB CONTENT: CONTACT INQUIRIES & SETTINGS (SUPER ADMIN) */}
      {activeTab === 'messages' && (
        <div className="space-y-6 text-left">
          {/* 1. Get in Touch Details Editor */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 sm:p-7 shadow-xs">
            <div className="pb-4 border-b border-slate-100 dark:border-slate-800">
              <h3 className="text-xl font-black text-slate-900 dark:text-white">Customer Support & "Get in Touch" Settings</h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Contact page par show hone wala Support Email, Phone Hotline, Office Address aur Operating Hours yahan se live update karein.
              </p>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                updateContactInfo(editingContactInfo);
              }}
              className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-5"
            >
              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                  Customer Support Email
                </label>
                <input
                  type="email"
                  value={editingContactInfo.supportEmail}
                  onChange={(e) => setEditingContactInfo({ ...editingContactInfo, supportEmail: e.target.value })}
                  placeholder="support@vantadubai.com"
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-primary-500"
                />
              </div>

              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                  Phone Hotline
                </label>
                <input
                  type="text"
                  value={editingContactInfo.phoneHotline}
                  onChange={(e) => setEditingContactInfo({ ...editingContactInfo, phoneHotline: e.target.value })}
                  placeholder="+971 4 123 4567"
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-primary-500"
                />
              </div>

              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                  Office Headquarters Address
                </label>
                <input
                  type="text"
                  value={editingContactInfo.officeAddress}
                  onChange={(e) => setEditingContactInfo({ ...editingContactInfo, officeAddress: e.target.value })}
                  placeholder="Downtown Dubai, Boulevard Plaza Tower 1, Level 14, Dubai, UAE"
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-primary-500"
                />
              </div>

              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                  Operating Hours
                </label>
                <input
                  type="text"
                  value={editingContactInfo.operationHours}
                  onChange={(e) => setEditingContactInfo({ ...editingContactInfo, operationHours: e.target.value })}
                  placeholder="Monday – Saturday: 9:00 AM – 8:00 PM (GST)"
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-primary-500"
                />
              </div>

              <div className="sm:col-span-2 flex justify-end pt-2">
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-primary-600 hover:bg-primary-500 text-white font-bold text-xs shadow-md transition cursor-pointer flex items-center gap-1.5"
                >
                  <RiSaveLine className="w-4 h-4" /> Save Contact Details
                </button>
              </div>
            </form>
          </div>

          {/* 2. Received Contact Messages Table */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 sm:p-7 shadow-xs">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
              <div>
                <h3 className="text-xl font-black text-slate-900 dark:text-white">Customer Inquiries Inbox</h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Customers jo Contact form fill karte hain, unka message yahan automatically receive hota hai.
                </p>
              </div>
              <span className="px-3 py-1 rounded-full bg-sky-500/10 text-sky-600 dark:text-sky-400 text-xs font-bold">
                {contactMessages?.length || 0} Inquiries
              </span>
            </div>

            <div className="divide-y divide-slate-100 dark:divide-slate-800/80 mt-2">
              {!contactMessages || contactMessages.length === 0 ? (
                <div className="py-12 text-center text-slate-400 text-sm">
                  Koi contact message receive nahi hua abhi tak.
                </div>
              ) : (
                contactMessages.map((msg) => (
                  <div key={msg.id} className="py-4 flex flex-col sm:flex-row items-start justify-between gap-4">
                    <div className="space-y-1 max-w-2xl">
                      <div className="flex items-center gap-2 flex-wrap">
                        {!msg.isRead && (
                          <span className="px-2 py-0.5 rounded-full bg-[#A83E68] text-white text-[10px] font-black uppercase">New</span>
                        )}
                        <span className="text-sm font-bold text-slate-800 dark:text-slate-100">{msg.name}</span>
                        <a href={`mailto:${msg.email}`} className="text-xs text-primary-600 dark:text-primary-400 font-semibold font-mono hover:underline">
                          &lt;{msg.email}&gt;
                        </a>
                        {msg.phone && <span className="text-xs text-slate-400 font-mono">{msg.phone}</span>}
                      </div>
                      <p className="text-xs font-bold text-slate-700 dark:text-slate-300">{msg.subject}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-950 p-3 rounded-xl border border-slate-200/50 dark:border-slate-800/50 whitespace-pre-line">
                        {msg.message}
                      </p>
                      <p className="text-[10px] text-slate-400">
                        Received: {new Date(msg.createdAt || Date.now()).toLocaleString()}
                      </p>
                    </div>
                    <div className="flex items-center gap-1 self-start sm:self-center">
                      <a
                        href={`mailto:${msg.email}?subject=${encodeURIComponent('Re: ' + (msg.subject || 'Your message to Vanta Dubai'))}`}
                        onClick={() => !msg.isRead && markContactMessageRead(msg.id, true)}
                        className="px-3 py-2 rounded-xl text-xs font-bold text-primary-600 dark:text-primary-400 hover:bg-primary-50 dark:hover:bg-primary-950/30 transition"
                        title="Reply by email"
                      >
                        Reply
                      </a>
                      <button
                        type="button"
                        onClick={() => markContactMessageRead(msg.id, !msg.isRead)}
                        className="px-3 py-2 rounded-xl text-xs font-bold text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
                        title={msg.isRead ? 'Mark as unread' : 'Mark as read'}
                      >
                        {msg.isRead ? 'Unread' : 'Read'}
                      </button>
                      <button
                        type="button"
                        onClick={() => window.confirm('Delete this message permanently?') && deleteContactMessage(msg.id)}
                        className="p-2 rounded-xl text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition cursor-pointer"
                        title="Delete message"
                      >
                        <RiDeleteBin6Line className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* EDIT CATEGORY MODAL */}
      {isEditCategoryModalOpen && editingCategory && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 sm:p-7 shadow-2xl space-y-5 text-left">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div>
                <h3 className="text-lg font-black text-slate-900 dark:text-white">Edit Category</h3>
                <p className="text-xs text-slate-400 mt-0.5">Category image aur display settings update karein</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setIsEditCategoryModalOpen(false);
                  setEditingCategory(null);
                }}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <RiCloseLine className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEditCategory} className="space-y-4">
              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                  Category Name *
                </label>
                <input
                  type="text"
                  required
                  value={editingCategory.name || ''}
                  onChange={(e) => setEditingCategory({ ...editingCategory, name: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm font-semibold rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-primary-500"
                />
              </div>

              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                  Category Image (Storage Upload ya URL)
                </label>
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <input
                      type="file"
                      ref={editCatImgInputRef}
                      onChange={handleEditCatImgUpload}
                      accept="image/*"
                      className="hidden"
                    />
                    <button
                      type="button"
                      disabled={isUploadingEditCatImg}
                      onClick={() => editCatImgInputRef.current?.click()}
                      className="px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-bold transition flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                    >
                      <RiUploadCloud2Line className="w-4 h-4 text-primary-500" />
                      {isUploadingEditCatImg ? 'Uploading...' : 'Upload Image'}
                    </button>
                    <span className="text-[11px] text-slate-400">or paste URL below:</span>
                  </div>
                  <input
                    type="url"
                    value={editingCategory.image || ''}
                    onChange={(e) => setEditingCategory({ ...editingCategory, image: e.target.value })}
                    placeholder="https://images.unsplash.com/... or /storage/..."
                    className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-primary-500"
                  />
                  {editingCategory.image && (
                    <div className="relative aspect-video w-full rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800">
                      <img
                        src={editingCategory.image.startsWith('/uploads/') ? editingCategory.image.replace('/uploads/', '/storage/') : editingCategory.image}
                        alt="Preview"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                </div>
              </div>

              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                  Short Tagline (Banner)
                </label>
                <textarea
                  rows="2"
                  value={editingCategory.description || ''}
                  onChange={(e) => setEditingCategory({ ...editingCategory, description: e.target.value })}
                  className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-primary-500"
                />
              </div>

              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                  SEO Title (Optional)
                </label>
                <input
                  type="text"
                  value={editingCategory.seoTitle || ''}
                  onChange={(e) => setEditingCategory({ ...editingCategory, seoTitle: e.target.value })}
                  placeholder={`${editingCategory.name || 'Category'} | Shop Online in the UAE | Vanta Dubai`}
                  className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-primary-500"
                />
              </div>

              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                  Meta Description (Optional)
                </label>
                <textarea
                  rows="2"
                  value={editingCategory.seoDescription || ''}
                  onChange={(e) => setEditingCategory({ ...editingCategory, seoDescription: e.target.value })}
                  placeholder="SEO meta description for Google search results..."
                  className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-primary-500"
                />
              </div>

              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                  Category Page Intro (On-Page Content)
                </label>
                <textarea
                  rows="3"
                  value={editingCategory.intro || ''}
                  onChange={(e) => setEditingCategory({ ...editingCategory, intro: e.target.value })}
                  placeholder="Detailed intro paragraph shown on the category page..."
                  className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-primary-500"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => {
                    setIsEditCategoryModalOpen(false);
                    setEditingCategory(null);
                  }}
                  className="px-4 py-2 text-xs font-bold rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-bold rounded-xl bg-primary-600 hover:bg-primary-500 text-white shadow-md transition cursor-pointer"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {activeTab === 'users' && (user?.role === 'superadmin' || user?.role === 'supermanager') && (
        <div className="space-y-6 text-left">
          <div className="bg-white dark:bg-slate-900 border border-purple-500/20 rounded-3xl p-6 sm:p-7 shadow-xs">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-5 border-b border-slate-100 dark:border-slate-800">
              <div>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-purple-500/10 text-purple-600 dark:text-purple-300 border border-purple-500/20">
                  {user?.role === 'superadmin' ? '⚡ Super Admin Access' : '🛡️ Super Manager Access'}
                </span>
                <h3 className="text-xl font-black text-slate-900 dark:text-white mt-1">
                  Database Users & Roles Management
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Database ke registered users yahan manage hotay hain. Super Manager sabhi actions perform kar sakta hai lekin Super Admin ko delete/modify nahi kar sakta.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setCreateUserModalOpen(true)}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#35152F] hover:bg-[#A83E68] text-white text-xs font-bold transition cursor-pointer shadow-xs"
                >
                  <RiAddLine className="w-4 h-4" /> Add User / Admin
                </button>
                <button
                  onClick={fetchUsers}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-200 text-xs font-bold transition cursor-pointer"
                >
                  <RiRefreshLine className="w-3.5 h-3.5" /> Refresh Users
                </button>
              </div>
            </div>

            {/* Users Table */}
            <div className="overflow-x-auto mt-4">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 dark:border-slate-800 text-[11px] font-black uppercase text-slate-400">
                    <th className="py-3 px-4">User</th>
                    <th className="py-3 px-4">Email</th>
                    <th className="py-3 px-4">Phone</th>
                    <th className="py-3 px-4">Current Role</th>
                    <th className="py-3 px-4">Assign Role</th>
                    <th className="py-3 px-4">Page Access</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                  {isLoadingUsers ? (
                    <tr>
                      <td colSpan="7" className="py-12 text-center text-slate-400">
                        <div className="flex items-center justify-center gap-2">
                          <RiRefreshLine className="w-5 h-5 animate-spin text-purple-600" />
                          <span>Loading users from database...</span>
                        </div>
                      </td>
                    </tr>
                  ) : dbUsers.length === 0 ? (
                    <tr>
                      <td colSpan="7" className="py-12 text-center text-slate-400">
                        No registered users found. Click &quot;Refresh Users&quot; to load from database.
                      </td>
                    </tr>
                  ) : (
                    dbUsers.map((u) => {
                    const isProtectedSuperAdmin = u.role === 'superadmin';
                    const cannotModify = user?.role === 'supermanager' && isProtectedSuperAdmin;
                    return (
                      <tr key={u.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition">
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-3">
                            {u.avatar && !u.avatar.includes('photo-1534528741775-53994a69daeb') ? (
                              <img
                                src={u.avatar}
                                alt={u.name}
                                className="w-8 h-8 rounded-full object-cover border border-slate-200 dark:border-slate-700"
                              />
                            ) : (
                              <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 flex items-center justify-center border border-slate-200 dark:border-slate-700 font-bold text-xs">
                                {u.role === 'superadmin' || u.role === 'supermanager' || u.role === 'admin' ? (
                                  <RiShieldCheckLine className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                                ) : (
                                  <RiUser3Line className="w-4 h-4" />
                                )}
                              </div>
                            )}
                            <div>
                              <span className="font-bold text-slate-900 dark:text-white block">{u.name}</span>
                              <span className="text-[10px] text-slate-400 font-mono">UID: {u.uid || u.id}</span>
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5 px-4 font-mono text-slate-600 dark:text-slate-300">
                          {u.email}
                        </td>
                        <td className="py-3.5 px-4 text-slate-500">
                          {u.phone || 'N/A'}
                        </td>
                        <td className="py-3.5 px-4">
                          <span className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase ${
                            u.role === 'superadmin'
                              ? 'bg-purple-500/10 text-purple-600 dark:text-purple-300 border border-purple-500/20'
                              : u.role === 'supermanager'
                              ? 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-300 border border-indigo-500/20'
                              : u.role === 'admin'
                              ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20'
                              : u.role === 'seo'
                              ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20'
                              : u.role === 'editor'
                              ? 'bg-sky-500/10 text-sky-600 dark:text-sky-400 border border-sky-500/20'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                          }`}>
                            {u.role === 'superadmin' ? '⚡ Super Admin' : u.role === 'supermanager' ? '🛡️ Super Manager' : u.role === 'admin' ? '👑 Admin' : u.role === 'seo' ? '🔍 SEO & Content' : u.role === 'editor' ? '✍️ Editor' : '👤 Customer'}
                          </span>
                        </td>
                        <td className="py-3.5 px-4">
                          <select
                            disabled={cannotModify}
                            value={u.role}
                            onChange={(e) => handleChangeRole(u.id, e.target.value)}
                            className="text-xs font-semibold px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 focus:ring-2 focus:ring-purple-500 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            <option value="superadmin">⚡ Super Admin</option>
                            <option value="supermanager">🛡️ Super Manager</option>
                            <option value="admin">👑 Admin</option>
                            <option value="seo">🔍 SEO & Content Manager</option>
                            <option value="editor">✍️ Editorial Writer</option>
                            <option value="customer">👤 Customer</option>
                          </select>
                        </td>
                        <td className="py-3.5 px-4">
                          {u.role === 'superadmin' ? (
                            <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-purple-500/10 text-purple-600 dark:text-purple-300">
                              All Pages (Full)
                            </span>
                          ) : Array.isArray(u.allowedPages) ? (
                            <button
                              type="button"
                              disabled={cannotModify}
                              onClick={() => handleOpenPermissions(u)}
                              className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/20 transition cursor-pointer disabled:opacity-50"
                            >
                              {u.allowedPages.length} Pages Custom
                            </button>
                          ) : (
                            <button
                              type="button"
                              disabled={cannotModify}
                              onClick={() => handleOpenPermissions(u)}
                              className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 transition cursor-pointer disabled:opacity-50"
                            >
                              Role Default
                            </button>
                          )}
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          {cannotModify ? (
                            <span className="text-[10px] text-slate-400 italic">Protected</span>
                          ) : (
                            <div className="inline-flex items-center gap-1">
                              {u.role !== 'superadmin' && (
                                <button
                                  type="button"
                                  onClick={() => handleOpenPermissions(u)}
                                  className="px-2.5 py-1 rounded-lg bg-purple-500/10 text-purple-600 dark:text-purple-300 hover:bg-purple-500 hover:text-white text-[11px] font-bold transition cursor-pointer"
                                  title={`Set page permissions for ${u.name}`}
                                >
                                  Pages
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => handleDeleteUser(u.id, u.name, u.role)}
                                className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition cursor-pointer"
                                title={`Delete ${u.name}`}
                              >
                                <RiDeleteBinLine className="w-4 h-4" />
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB CONTENT: BLOGS & JOURNAL (Admin & Editorial Management) */}
      {activeTab === 'blogs' && (
        <div className="space-y-6 text-left">
          <div className="bg-white dark:bg-slate-900 border border-amber-500/20 rounded-3xl p-6 sm:p-7 shadow-xs">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-5 border-b border-slate-100 dark:border-slate-800">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
                    {user?.role === 'superadmin' ? '⚡ Super Admin Portal' : user?.role === 'supermanager' ? '🛡️ Super Manager Access' : '✍️ Editorial Portal'}
                  </span>
                  <span className="text-xs text-slate-400">• Total Articles: {blogsList.length}</span>
                </div>
                <h3 className="text-xl font-black text-slate-900 dark:text-white">
                  Blogs & Journal Management
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Write, edit, and curate luxury lifestyle articles shown on the public /blogs page.
                </p>
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                <Link
                  to="/blogs"
                  target="_blank"
                  className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-bold transition cursor-pointer"
                >
                  <RiExternalLinkLine className="w-3.5 h-3.5" /> View Public Journal
                </Link>
                <button
                  onClick={fetchBlogs}
                  className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold transition cursor-pointer"
                >
                  <RiRefreshLine className={`w-3.5 h-3.5 ${isLoadingBlogs ? 'animate-spin' : ''}`} /> Refresh
                </button>
                <button
                  onClick={handleOpenCreateBlog}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold transition shadow-xs cursor-pointer"
                >
                  <RiAddLine className="w-4 h-4" /> + Write New Article
                </button>
              </div>
            </div>

            {/* Filters Bar */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-4">
              <div className="relative w-full sm:w-72">
                <RiSearchLine className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-3.5 h-3.5 pointer-events-none" />
                <input
                  type="text"
                  placeholder="Filter articles by title, author..."
                  value={blogSearchQuery}
                  onChange={(e) => setBlogSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-amber-500"
                />
              </div>

              <div className="flex items-center gap-2 w-full sm:w-auto">
                <span className="text-xs text-slate-400 font-semibold shrink-0">Category:</span>
                <select
                  value={blogFilterCategory}
                  onChange={(e) => setBlogFilterCategory(e.target.value)}
                  className="px-3 py-1.5 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 cursor-pointer font-medium"
                >
                  <option value="all">All Categories</option>
                  {Array.from(new Set(blogsList.map((b) => b.category).filter(Boolean))).map((cat) => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Articles Table */}
            <div className="overflow-x-auto mt-4">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 dark:border-slate-800 text-[11px] font-black uppercase text-slate-400">
                    <th className="py-3 px-3">Cover</th>
                    <th className="py-3 px-4">Title & Slug</th>
                    <th className="py-3 px-3">Category</th>
                    <th className="py-3 px-3">Author</th>
                    <th className="py-3 px-3">Read Time</th>
                    <th className="py-3 px-3">Status</th>
                    <th className="py-3 px-3">Date</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 text-xs font-medium">
                  {blogsList
                    .filter((b) => {
                      const matchCat = blogFilterCategory === 'all' || b.category?.toLowerCase() === blogFilterCategory.toLowerCase();
                      const matchQ = !blogSearchQuery || b.title?.toLowerCase().includes(blogSearchQuery.toLowerCase()) || b.author?.toLowerCase().includes(blogSearchQuery.toLowerCase());
                      return matchCat && matchQ;
                    })
                    .map((blog) => (
                      <tr key={blog.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition">
                        <td className="py-3 px-3">
                          <img
                            src={blog.image || 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=200'}
                            alt={blog.title}
                            className="w-14 h-10 rounded-lg object-cover bg-slate-800"
                          />
                        </td>
                        <td className="py-3 px-4 max-w-xs">
                          <p className="font-bold text-slate-900 dark:text-white line-clamp-1">{blog.title}</p>
                          <div className="flex items-center gap-1.5 text-[10px] font-mono text-slate-400">
                            <span className="truncate">/{blog.slug || blog.id}</span>
                            <span>•</span>
                            <span className="shrink-0 bg-slate-100 dark:bg-slate-800 px-1 py-0.5 rounded text-[9px]">UID: {String(blog.id).slice(0, 8)}...</span>
                          </div>
                        </td>
                        <td className="py-3 px-3 whitespace-nowrap">
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                            {blog.category || 'General'}
                          </span>
                        </td>
                        <td className="py-3 px-3 whitespace-nowrap text-slate-600 dark:text-slate-300">
                          {blog.author || 'Editorial'}
                        </td>
                        <td className="py-3 px-3 whitespace-nowrap text-slate-400 text-[11px]">
                          {blog.read_time || '5 min read'}
                        </td>
                        <td className="py-3 px-3 whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => handleToggleBlogPublish(blog)}
                            className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider cursor-pointer transition ${
                              blog.is_published
                                ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 hover:bg-emerald-500/20'
                                : 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20 hover:bg-amber-500/20'
                            }`}
                            title="Click to toggle status"
                          >
                            {blog.is_published ? '● Published' : '○ Draft'}
                          </button>
                        </td>
                        <td className="py-3 px-3 whitespace-nowrap text-slate-400 text-[11px]">
                          {new Date(blog.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                        </td>
                        <td className="py-3 px-4 text-right whitespace-nowrap">
                          <div className="flex items-center justify-end gap-1.5">
                            <Link
                              to={`/blog/${blog.slug || blog.id}`}
                              target="_blank"
                              className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                              title="Preview Article"
                            >
                              <RiEyeLine className="w-4 h-4" />
                            </Link>
                            <button
                              type="button"
                              onClick={() => handleOpenEditBlog(blog)}
                              className="p-1.5 rounded-lg text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-950/30 transition cursor-pointer"
                              title="Edit Article"
                            >
                              <RiEdit2Line className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteBlog(blog.id, blog.title)}
                              className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition cursor-pointer"
                              title="Delete Article"
                            >
                              <RiDeleteBinLine className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  {blogsList.length === 0 && (
                    <tr>
                      <td colSpan="8" className="py-8 text-center text-slate-400">
                        No blog articles found. Click "+ Write New Article" to create your first post!
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

        {activeTab === 'media' && canUserAccessTab(user, 'media') && <MediaLibrary />}

        {activeTab === 'pages' && canUserAccessTab(user, 'pages') && (
          <AdminPages
            pageContent={pageContent}
            savePageContent={savePageContent}
            contactInfo={contactInfo}
            updateContactInfo={updateContactInfo}
            authFetch={authFetch}
            triggerToast={triggerToast}
          />
        )}

        {activeTab === 'coupons' && canUserAccessTab(user, 'coupons') && (
          <AdminCoupons coupons={storeCoupons} onSave={saveCoupons} triggerToast={triggerToast} />
        )}

        {activeTab === 'reviews' && canUserAccessTab(user, 'reviews') && (
          <AdminReviews
            reviews={adminReviews}
            loading={reviewsLoading}
            onDelete={deleteAdminReview}
            onRefresh={fetchAdminReviews}
            showRatings={showRatings}
            onToggleRatings={saveShowRatings}
          />
        )}
        </main>
      </div>

      {/* CREATE / EDIT BLOG MODAL */}
      {blogModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-2xl w-full p-6 sm:p-7 shadow-2xl space-y-5 max-h-[92vh] overflow-y-auto text-left">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-amber-500/10 text-amber-600 border border-amber-500/20">
                    {editingBlog ? 'Edit Story' : 'New Story'}
                  </span>
                </div>
                <h3 className="text-lg font-black text-slate-900 dark:text-white">
                  {editingBlog ? 'Update Journal Article' : 'Write New Journal Article'}
                </h3>
              </div>
              <button
                onClick={() => setBlogModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <RiCloseLine className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveBlogSubmit} className="space-y-4">
              {/* Title & Slug */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                    Article Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={blogForm.title}
                    onChange={(e) => handleBlogTitleChange(e.target.value)}
                    placeholder="e.g. The Art of Pure Acoustics"
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-amber-500 font-semibold"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                    URL Slug
                  </label>
                  <input
                    type="text"
                    value={blogForm.slug}
                    onChange={(e) => setBlogForm({ ...blogForm, slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/-{2,}/g, '-') })}
                    onBlur={() => setBlogForm((prev) => ({ ...prev, slug: prev.slug.replace(/^-+|-+$/g, '') }))}
                    placeholder="the-art-of-pure-acoustics"
                    className="w-full px-3.5 py-2.5 text-sm font-mono rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-amber-500"
                  />
                </div>
              </div>

              {/* Category, Author & Read Time */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                    Category
                  </label>
                  <input
                    type="text"
                    value={blogForm.category}
                    onChange={(e) => setBlogForm({ ...blogForm, category: e.target.value })}
                    placeholder="Acoustics, Lifestyle, Tech"
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-amber-500 font-medium"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                    Author
                  </label>
                  <input
                    type="text"
                    value={blogForm.author}
                    onChange={(e) => setBlogForm({ ...blogForm, author: e.target.value })}
                    placeholder="Sohaib Mehmood"
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-amber-500"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                    Read Time
                  </label>
                  <input
                    type="text"
                    value={blogForm.read_time}
                    onChange={(e) => setBlogForm({ ...blogForm, read_time: e.target.value })}
                    placeholder="5 min read"
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-amber-500"
                  />
                </div>
              </div>

              {/* Cover Image Upload & URL */}
              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                  Cover Image URL or File Upload
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={blogForm.image}
                    onChange={(e) => setBlogForm({ ...blogForm, image: e.target.value })}
                    placeholder="https://images.unsplash.com/... or upload file"
                    className="flex-1 px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-amber-500"
                  />
                  <input
                    ref={blogImgInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleBlogImgUpload}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => blogImgInputRef.current?.click()}
                    disabled={isUploadingBlogImg}
                    className="px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shrink-0"
                  >
                    <RiUploadCloud2Line className={`w-4 h-4 ${isUploadingBlogImg ? 'animate-bounce' : ''}`} />
                    {isUploadingBlogImg ? 'Uploading...' : 'Upload Cover'}
                  </button>
                </div>

                {blogForm.image && (
                  <div className="mt-2 relative w-32 h-20 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-900">
                    <img src={blogForm.image} alt="Preview" className="w-full h-full object-cover" />
                  </div>
                )}
              </div>

              {/* Excerpt */}
              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                  Short Excerpt / Summary (shown on cards & previews)
                </label>
                <textarea
                  rows="2"
                  value={blogForm.excerpt}
                  onChange={(e) => setBlogForm({ ...blogForm, excerpt: e.target.value })}
                  placeholder="A concise synopsis of the article..."
                  className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-amber-500"
                />
              </div>

              {/* SEO: meta title + meta description (Google result) */}
              <div className="grid grid-cols-1 gap-3 p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800">
                <div>
                  <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex justify-between mb-1">
                    <span>SEO Meta Title (empty = article title + " | Vanta Dubai")</span>
                    <span className={(blogForm.seo_title || '').length > 60 ? 'text-rose-500' : ''}>{(blogForm.seo_title || '').length}/60</span>
                  </label>
                  <input
                    type="text"
                    value={blogForm.seo_title}
                    onChange={(e) => setBlogForm({ ...blogForm, seo_title: e.target.value })}
                    placeholder="e.g. Best Air Fryer in Dubai 2026: Buying Guide | Vanta Dubai"
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-amber-500"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex justify-between mb-1">
                    <span>SEO Meta Description (empty = excerpt)</span>
                    <span className={(blogForm.meta_description || '').length > 160 ? 'text-rose-500' : ''}>{(blogForm.meta_description || '').length}/160</span>
                  </label>
                  <textarea
                    rows="2"
                    value={blogForm.meta_description}
                    onChange={(e) => setBlogForm({ ...blogForm, meta_description: e.target.value })}
                    placeholder="One or two sentences shown under the title in Google results."
                    className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-amber-500"
                  />
                </div>
              </div>

              {/* Full Content */}
              <div>
                {(() => {
                  const wordsCount = blogForm.content?.trim() ? blogForm.content.trim().split(/\s+/).filter(Boolean).length : 0;
                  const isOverLimit = wordsCount > 5000;
                  return (
                    <>
                      <div className="flex items-center justify-between mb-1">
                        <div className="flex items-center gap-2">
                          <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                            Article Full Content (Markdown Supported)
                          </label>
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            isOverLimit
                              ? 'bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-400 border border-rose-300 dark:border-rose-800 animate-pulse'
                              : wordsCount > 4000
                              ? 'bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-400'
                              : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                          }`}>
                            {wordsCount} / 5000 words
                          </span>
                        </div>
                        <span className="text-[10px] text-slate-400 font-mono">Use ## / ### for headings, - for bullets, | a | b | tables, ![alt](url) for images</span>
                      </div>
                      <textarea
                        rows="9"
                        required
                        value={blogForm.content}
                        onChange={(e) => {
                          const val = e.target.value;
                          setBlogForm({ ...blogForm, content: val });
                        }}
                        placeholder="Write full article here (up to 5000 words). Use paragraphs, ### Subheadings, - bullet points, and embed images using the assistant below..."
                        className={`w-full px-3.5 py-2.5 text-sm font-sans rounded-xl border ${
                          isOverLimit
                            ? 'border-rose-500 focus:ring-rose-500 bg-rose-50/10'
                            : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 focus:ring-amber-500'
                        } text-slate-800 dark:text-slate-100 focus:outline-hidden focus:ring-2 leading-relaxed`}
                      />
                      {isOverLimit && (
                        <div className="flex items-center justify-between mt-1 text-xs text-rose-600 dark:text-rose-400 font-semibold">
                          <span>⚠️ Limit exceeded by {wordsCount - 5000} words! Maximum 5000 words allowed.</span>
                          <button
                            type="button"
                            onClick={() => {
                              const words = blogForm.content.trim().split(/\s+/).filter(Boolean);
                              setBlogForm({ ...blogForm, content: words.slice(0, 5000).join(' ') });
                              triggerToast('Trimmed to 5000 words.', 'info');
                            }}
                            className="underline font-bold text-amber-600 dark:text-amber-400 hover:text-amber-700 cursor-pointer"
                          >
                            Trim to 5000 words
                          </button>
                        </div>
                      )}

                      {/* In-Article Images Assistant */}
                      <div className="mt-3 p-4 rounded-2xl bg-amber-50/50 dark:bg-amber-950/20 border border-amber-500/20">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-xs font-bold text-amber-800 dark:text-amber-300 flex items-center gap-1.5">
                            <RiImageAddLine className="w-4 h-4 text-amber-600" /> Insert Images Into Article Content
                          </span>
                          <span className="text-[10px] text-slate-400 font-mono">
                            Places image anywhere in your story
                          </span>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                          <div className="sm:col-span-5">
                            <input
                              type="text"
                              value={inArticleImgUrl}
                              onChange={(e) => setInArticleImgUrl(e.target.value)}
                              placeholder="Image URL or upload from computer..."
                              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 font-mono"
                            />
                          </div>
                          <div className="sm:col-span-4">
                            <input
                              type="text"
                              value={inArticleImgAlt}
                              onChange={(e) => setInArticleImgAlt(e.target.value)}
                              placeholder="Caption / Description (Optional)"
                              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100"
                            />
                          </div>
                          <div className="sm:col-span-3 flex items-center gap-1.5">
                            <input
                              ref={articleImgInputRef}
                              type="file"
                              accept="image/*"
                              onChange={handleArticleImgUpload}
                              className="hidden"
                            />
                            <button
                              type="button"
                              onClick={() => articleImgInputRef.current?.click()}
                              disabled={isUploadingArticleImg}
                              className="px-2.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold transition flex items-center gap-1 cursor-pointer shrink-0"
                              title="Upload from computer"
                            >
                              <RiUploadCloud2Line className={`w-3.5 h-3.5 ${isUploadingArticleImg ? 'animate-bounce' : ''}`} />
                              {isUploadingArticleImg ? '...' : 'Upload'}
                            </button>
                            <button
                              type="button"
                              onClick={handleInsertImageIntoContent}
                              className="flex-1 px-3 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold transition cursor-pointer flex items-center justify-center gap-1 shadow-xs"
                            >
                              <RiAddLine className="w-3.5 h-3.5" /> + Insert
                            </button>
                          </div>
                        </div>
                        {inArticleImgUrl && (
                          <div className="mt-2 flex items-center gap-3">
                            <div className="w-16 h-12 rounded-lg overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-900 shrink-0">
                              <img src={inArticleImgUrl} alt="Preview" className="w-full h-full object-cover" />
                            </div>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400 font-mono truncate">
                              Ready to embed: {inArticleImgUrl}
                            </p>
                          </div>
                        )}
                      </div>
                    </>
                  );
                })()}
              </div>

              {/* Tags & Published Checkbox */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center pt-2">
                <div>
                  <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                    Tags (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={blogForm.tags}
                    onChange={(e) => setBlogForm({ ...blogForm, tags: e.target.value })}
                    placeholder="AeroSound, Acoustics, Luxury, Dubai"
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-amber-500"
                  />
                </div>

                <div className="flex items-center gap-2 sm:pt-4">
                  <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-slate-800 dark:text-slate-200">
                    <input
                      type="checkbox"
                      checked={Boolean(blogForm.is_published)}
                      onChange={(e) => setBlogForm({ ...blogForm, is_published: e.target.checked ? 1 : 0 })}
                      className="w-4 h-4 rounded text-amber-600 focus:ring-amber-500 cursor-pointer"
                    />
                    <span>Publish Immediately (Visible on /blogs)</span>
                  </label>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setBlogModalOpen(false)}
                  className="px-4 py-2.5 text-xs font-bold rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={Boolean(blogForm.content && blogForm.content.trim().split(/\s+/).filter(Boolean).length > 5000)}
                  className={`px-6 py-2.5 text-xs font-bold rounded-xl text-white shadow-md transition cursor-pointer ${
                    blogForm.content && blogForm.content.trim().split(/\s+/).filter(Boolean).length > 5000
                      ? 'bg-slate-400 cursor-not-allowed opacity-60'
                      : 'bg-amber-600 hover:bg-amber-500'
                  }`}
                >
                  {editingBlog ? 'Save Changes' : 'Publish Article'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ADD PRODUCT MODAL */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-xl w-full p-6 sm:p-7 shadow-2xl space-y-5 max-h-[92vh] overflow-y-auto text-left">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div>
                <h3 className="text-lg font-black text-slate-900 dark:text-white">Add New Product</h3>
                <p className="text-xs text-slate-400 mt-0.5">Naya product add karein aur uski homepage section access set karein</p>
              </div>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <RiCloseLine className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddProductSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                    Product Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={newProd.name}
                    maxLength={PRODUCT_TITLE_MAX}
                    onChange={(e) => {
                      const name = e.target.value;
                      setNewProd((p) => ({ ...p, name, slug: p.slugTouched ? p.slug : slugifyTitle(name) }));
                    }}
                    placeholder="e.g. Wireless Noise Cancelling Headphones"
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-primary-500 font-semibold"
                  />
                  <p className={`mt-1 text-[11px] font-semibold text-right ${(newProd.name || '').length > PRODUCT_TITLE_MAX ? 'text-rose-600' : 'text-slate-400'}`}>
                    {(newProd.name || '').length}/{PRODUCT_TITLE_MAX}{(newProd.name || '').length > PRODUCT_TITLE_MAX ? ' - too long, please shorten' : ''}
                  </p>
                </div>
                <div>
                  <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                    SKU (Stock Keeping Unit)
                  </label>
                  <input
                    type="text"
                    value={newProd.sku || ''}
                    onChange={(e) => setNewProd({ ...newProd, sku: e.target.value.toUpperCase() })}
                    placeholder="e.g. VNT-ELEC-1001 (auto if empty)"
                    className="w-full px-3.5 py-2.5 text-sm font-mono font-bold uppercase rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-primary-500"
                  />
                </div>
              </div>

              <ProductUrlField
                title={newProd.name}
                slug={newProd.slug}
                touched={!!newProd.slugTouched}
                onChange={(slug, touched) => setNewProd((p) => ({ ...p, slug, slugTouched: touched }))}
              />

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                    Brand
                  </label>
                  <input
                    type="text"
                    value={newProd.brand}
                    onChange={(e) => setNewProd({ ...newProd, brand: e.target.value })}
                    placeholder="e.g. AeroSound"
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-primary-500"
                  />
                </div>
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      Category *
                    </label>
                    <button
                      type="button"
                      onClick={() => setIsCategoryModalOpen(true)}
                      className="text-[11px] font-bold text-primary-600 hover:text-primary-700 dark:text-primary-400 flex items-center gap-0.5 cursor-pointer"
                    >
                      <RiAddLine className="w-3.5 h-3.5" /> + Add Category
                    </button>
                  </div>
                  <select
                    value={newProd.category}
                    onChange={(e) => {
                      if (e.target.value === '__add_new__') {
                        setIsCategoryModalOpen(true);
                      } else {
                        setNewProd({ ...newProd, category: e.target.value });
                      }
                    }}
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 capitalize focus:outline-hidden focus:ring-2 focus:ring-primary-500 cursor-pointer font-medium"
                  >
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                    <option value="__add_new__" className="font-bold text-primary-600">
                      + Add New Category...
                    </option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                    Price (AED) *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={newProd.price}
                    onChange={(e) => setNewProd({ ...newProd, price: e.target.value })}
                    placeholder="199.99"
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 font-bold focus:outline-hidden focus:ring-2 focus:ring-primary-500"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                    Discount Price (AED)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={newProd.discountPrice}
                    onChange={(e) => setNewProd({ ...newProd, discountPrice: e.target.value })}
                    placeholder="169.99"
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-primary-500"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                    Stock Units
                  </label>
                  <input
                    type="number"
                    value={newProd.stock}
                    onChange={(e) => setNewProd({ ...newProd, stock: e.target.value })}
                    placeholder="25"
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-primary-500"
                  />
                </div>
              </div>

              {/* Product Image URL & Upload */}
              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                  Product Image (URL ya Computer se File Upload)
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="url"
                    value={newProd.image}
                    onChange={(e) => setNewProd({ ...newProd, image: e.target.value })}
                    placeholder="Storage path (e.g. /storage/...) ya computer se upload karein"
                    className="flex-1 px-3.5 py-2 text-xs font-mono rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-primary-500"
                  />
                  <input
                    type="file"
                    ref={addImgInputRef}
                    onChange={handleAddImgUpload}
                    accept="image/png,image/jpeg,image/webp,image/svg+xml"
                    className="hidden"
                  />
                  <button
                    type="button"
                    disabled={isUploadingAddImg}
                    onClick={() => addImgInputRef.current && addImgInputRef.current.click()}
                    className="flex items-center gap-1.5 px-3.5 py-2 bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-bold rounded-xl hover:opacity-90 transition cursor-pointer disabled:opacity-50 shrink-0"
                  >
                    <RiUploadCloud2Line className="w-4 h-4" />
                    {isUploadingAddImg ? 'Uploading...' : 'Upload Image'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setMediaPickerFor('add')}
                    className="flex items-center gap-1.5 px-3.5 py-2 border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer shrink-0"
                  >
                    <RiImageAddLine className="w-4 h-4" />
                    Choose from Library
                  </button>
                </div>
                {newProd.image && (
                  <div className="flex items-center gap-3 mt-2 p-2 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800">
                    <img
                      src={newProd.image}
                      alt="Preview"
                      className="w-12 h-12 rounded-lg object-cover border border-slate-200 dark:border-slate-700"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-[11px] text-slate-500 truncate">{newProd.image}</p>
                      <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold">✓ Primary Image</span>
                    </div>
                  </div>
                )}

                {/* Additional Gallery Images Manager */}
                <div className="mt-2.5 p-3 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                      Gallery Images ({(newProd.images || []).length}) — Hover/Swipe par show hongi
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="url"
                      value={addGalleryUrlInput}
                      onChange={(e) => setAddGalleryUrlInput(e.target.value)}
                      placeholder="Extra gallery image URL paste karein..."
                      className="flex-1 px-3 py-1.5 text-xs font-mono rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const url = addGalleryUrlInput.trim();
                        if (!url) return;
                        setNewProd((prev) => {
                          const existing = Array.isArray(prev.images) ? prev.images.filter(Boolean) : [];
                          const next = existing.includes(url) ? existing : [...existing, url];
                          return { ...prev, image: prev.image || url, images: next };
                        });
                        setAddGalleryUrlInput('');
                      }}
                      className="px-3 py-1.5 bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-bold rounded-lg hover:opacity-90 cursor-pointer shrink-0"
                    >
                      + Add Image
                    </button>
                  </div>
                  <ProductGallery
                    images={newProd.images || []}
                    featured={newProd.image}
                    onSetFeatured={(url) => setNewProd((prev) => ({ ...prev, image: url }))}
                    onRemove={removeGalleryImage(setNewProd)}
                  />
                </div>
              </div>

              {/* Product Available Colors Manager */}
              <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-[11px] font-black uppercase tracking-wider text-slate-700 dark:text-slate-300">
                    Available Colors ({newProd.colors?.length || 0})
                  </label>
                  <span className="text-[10px] text-slate-400">Click preset to add / remove</span>
                </div>

                {/* Preset Quick Swatches */}
                <div className="flex items-center gap-1.5 flex-wrap">
                  {PRESET_PRODUCT_COLORS.map((pColor) => {
                    const isSelected = newProd.colors?.includes(pColor.hex);
                    return (
                      <button
                        type="button"
                        key={pColor.hex}
                        onClick={() => {
                          const current = newProd.colors || [];
                          if (isSelected) {
                            setNewProd({ ...newProd, colors: current.filter((c) => c !== pColor.hex) });
                          } else {
                            setNewProd({ ...newProd, colors: [...current, pColor.hex] });
                          }
                        }}
                        className={`group relative flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border transition cursor-pointer ${
                          isSelected
                            ? 'border-primary-500 bg-primary-500/10 text-primary-700 dark:text-primary-300 ring-2 ring-primary-500/30'
                            : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:border-slate-400'
                        }`}
                      >
                        <span
                          className="w-3.5 h-3.5 rounded-full border border-black/10 inline-block shrink-0"
                          style={{ backgroundColor: pColor.hex }}
                        />
                        <span>{pColor.name}</span>
                        {isSelected && <span className="text-[10px] font-black">✓</span>}
                      </button>
                    );
                  })}
                </div>

                {/* Custom Color Input */}
                <div className="flex items-center gap-2 pt-1 border-t border-slate-200/60 dark:border-slate-800">
                  <input
                    type="color"
                    value={addColorInput}
                    onChange={(e) => setAddColorInput(e.target.value)}
                    className="w-8 h-8 rounded-lg cursor-pointer border border-slate-300 dark:border-slate-700 p-0.5 bg-transparent"
                    title="Choose custom color"
                  />
                  <input
                    type="text"
                    value={addColorInput}
                    onChange={(e) => setAddColorInput(e.target.value)}
                    placeholder="#HEX or Color name"
                    className="w-32 px-2.5 py-1 text-xs font-mono rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!addColorInput || !addColorInput.trim()) return;
                      const c = addColorInput.trim();
                      const current = newProd.colors || [];
                      if (!current.includes(c)) {
                        setNewProd({ ...newProd, colors: [...current, c] });
                      }
                    }}
                    className="px-3 py-1 bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-bold rounded-lg hover:opacity-90 transition cursor-pointer"
                  >
                    + Add Color
                  </button>
                </div>

                {/* Currently Selected Swatches Display */}
                {newProd.colors && newProd.colors.length > 0 && (
                  <div className="space-y-2.5 pt-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[10px] font-bold text-slate-400 uppercase">Selected:</span>
                      {newProd.colors.map((c, idx) => (
                        <span
                          key={idx}
                          className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-mono font-bold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs"
                        >
                          <span
                            className="w-3 h-3 rounded-full border border-black/10 inline-block"
                            style={{ backgroundColor: c }}
                          />
                          <span>{c}</span>
                          <button
                            type="button"
                            onClick={() => {
                              const nextColorImages = { ...(newProd.colorImages || {}) };
                              delete nextColorImages[c];
                              setNewProd({
                                ...newProd,
                                colors: (newProd.colors || []).filter((_, i) => i !== idx),
                                colorImages: nextColorImages
                              });
                            }}
                            className="text-slate-400 hover:text-rose-500 font-bold ml-0.5 cursor-pointer"
                            title="Remove color"
                          >
                            ×
                          </button>
                        </span>
                      ))}
                    </div>

                    {/* Optional Color-to-Image Linking */}
                    <div className="pt-2 border-t border-slate-200/60 dark:border-slate-800">
                      <label className="flex items-center gap-2 cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={linkColorsAdd}
                          onChange={(e) => setLinkColorsAdd(e.target.checked)}
                          className="w-3.5 h-3.5 rounded accent-[#A83E68]"
                        />
                        <span className="text-[11px] font-bold text-slate-700 dark:text-slate-300">
                          Link specific image to each color (Optional)
                        </span>
                      </label>

                      {linkColorsAdd && (
                        <div className="mt-2 space-y-2">
                          {newProd.colors.map((c) => {
                            const linkedUrl = (newProd.colorImages || {})[c] || '';
                            const allGalleryOpts = Array.from(new Set([newProd.image, ...(newProd.images || [])].filter(Boolean)));
                            return (
                              <div key={c} className="flex items-center gap-2 p-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                                <span className="w-4 h-4 rounded-full border border-black/15 shrink-0" style={{ backgroundColor: c }} title={c} />
                                <span className="text-[11px] font-mono font-bold w-16 truncate shrink-0">{c}</span>
                                {allGalleryOpts.length > 0 && (
                                  <select
                                    value={allGalleryOpts.includes(linkedUrl) ? linkedUrl : ''}
                                    onChange={(e) => {
                                      setNewProd((prev) => ({
                                        ...prev,
                                        colorImages: { ...(prev.colorImages || {}), [c]: e.target.value }
                                      }));
                                    }}
                                    className="px-2 py-1 text-[11px] rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-200 max-w-[130px] cursor-pointer"
                                  >
                                    <option value="">-- Gallery --</option>
                                    {allGalleryOpts.map((url, idx) => (
                                      <option key={idx} value={url}>Image #{idx + 1}</option>
                                    ))}
                                  </select>
                                )}
                                <input
                                  type="url"
                                  value={linkedUrl}
                                  onChange={(e) => {
                                    setNewProd((prev) => ({
                                      ...prev,
                                      colorImages: { ...(prev.colorImages || {}), [c]: e.target.value }
                                    }));
                                  }}
                                  placeholder="Or paste image URL (Optional)"
                                  className="flex-1 min-w-0 px-2.5 py-1 text-[11px] font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100"
                                />
                                {linkedUrl && (
                                  <img src={linkedUrl} alt={c} className="w-7 h-7 rounded object-cover border border-slate-200 shrink-0" />
                                )}
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Home Page Showcase Section Access Badges */}
              <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 space-y-2.5">
                <span className="text-[11px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400 block">
                  Home Page Section Access (Select where this product will appear):
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <label className={`flex items-center gap-2 p-2.5 rounded-xl border cursor-pointer transition ${
                    newProd.isFeatured
                      ? 'border-amber-500 bg-amber-500/10 text-amber-900 dark:text-amber-200'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400'
                  }`}>
                    <input
                      type="checkbox"
                      checked={!!newProd.isFeatured}
                      onChange={(e) => setNewProd({ ...newProd, isFeatured: e.target.checked })}
                      className="rounded text-amber-500 focus:ring-amber-400"
                    />
                    <span className="text-xs font-bold flex items-center gap-1">
                      <RiStarFill className="w-3.5 h-3.5 text-amber-500" /> Featured
                    </span>
                  </label>

                  <label className={`flex items-center gap-2 p-2.5 rounded-xl border cursor-pointer transition ${
                    newProd.isBestSeller
                      ? 'border-rose-500 bg-rose-500/10 text-rose-900 dark:text-rose-200'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400'
                  }`}>
                    <input
                      type="checkbox"
                      checked={!!newProd.isBestSeller}
                      onChange={(e) => setNewProd({ ...newProd, isBestSeller: e.target.checked })}
                      className="rounded text-rose-500 focus:ring-rose-400"
                    />
                    <span className="text-xs font-bold flex items-center gap-1">
                      <RiFireFill className="w-3.5 h-3.5 text-rose-500" /> Best Seller
                    </span>
                  </label>

                  <label className={`flex items-center gap-2 p-2.5 rounded-xl border cursor-pointer transition ${
                    newProd.isNewArrival
                      ? 'border-indigo-500 bg-indigo-500/10 text-indigo-900 dark:text-indigo-200'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400'
                  }`}>
                    <input
                      type="checkbox"
                      checked={!!newProd.isNewArrival}
                      onChange={(e) => setNewProd({ ...newProd, isNewArrival: e.target.checked })}
                      className="rounded text-indigo-500 focus:ring-indigo-400"
                    />
                    <span className="text-xs font-bold flex items-center gap-1">
                      <RiSparklingFill className="w-3.5 h-3.5 text-indigo-500" /> New Arrival
                    </span>
                  </label>
                </div>
              </div>

              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                  Checkout Charges
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <label className={`flex items-center gap-2 p-2.5 rounded-xl border cursor-pointer transition ${
                    newProd.chargeDelivery !== false
                      ? 'border-sky-500 bg-sky-500/10 text-sky-900 dark:text-sky-200'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400'
                  }`}>
                    <input
                      type="checkbox"
                      checked={newProd.chargeDelivery !== false}
                      onChange={(e) => setNewProd({ ...newProd, chargeDelivery: e.target.checked })}
                      className="rounded text-sky-500 focus:ring-sky-400"
                    />
                    <span className="text-xs font-bold flex items-center gap-1">
                      <RiTruckLine className="w-3.5 h-3.5 text-sky-600" /> Delivery charge (AED 15 / item)
                    </span>
                  </label>
                  <label className={`flex items-center gap-2 p-2.5 rounded-xl border cursor-pointer transition ${
                    newProd.chargeTax === true
                      ? 'border-emerald-500 bg-emerald-500/10 text-emerald-900 dark:text-emerald-200'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400'
                  }`}>
                    <input
                      type="checkbox"
                      checked={newProd.chargeTax === true}
                      onChange={(e) => setNewProd({ ...newProd, chargeTax: e.target.checked })}
                      className="rounded text-emerald-500 focus:ring-emerald-400"
                    />
                    <span className="text-xs font-bold flex items-center gap-1">
                      <RiPercentLine className="w-3.5 h-3.5 text-emerald-600" /> Tax (8%)
                    </span>
                  </label>
                </div>
              </div>

              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                  Description
                </label>
                <textarea
                  rows="3"
                  value={newProd.description}
                  onChange={(e) => setNewProd({ ...newProd, description: e.target.value })}
                  placeholder="Describe key features, specs, and materials..."
                  className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-primary-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex justify-between mb-1">
                    <span>Key Features (one per line)</span>
                  </label>
                  <textarea
                    rows="4"
                    value={newProd.keyFeatures || ''}
                    onChange={(e) => setNewProd({ ...newProd, keyFeatures: e.target.value })}
                    placeholder={'Rechargeable 1200 mAh battery\nFoldable, fits in a bag'}
                    className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-primary-500"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex justify-between mb-1">
                    <span>Specifications (Label: value per line)</span>
                  </label>
                  <textarea
                    rows="4"
                    value={newProd.specsText || ''}
                    onChange={(e) => setNewProd({ ...newProd, specsText: e.target.value })}
                    placeholder={'Battery: 1200 mAh\nWeight: 250 g\nIn the box: fan, USB cable'}
                    className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-primary-500 font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex justify-between mb-1">
                  <span>SEO Meta Description (empty = start of the description)</span>
                  <span className={(newProd.metaDescription || '').length > 160 ? 'text-rose-500' : ''}>{(newProd.metaDescription || '').length}/160</span>
                </label>
                <textarea
                  rows="2"
                  value={newProd.metaDescription || ''}
                  onChange={(e) => setNewProd({ ...newProd, metaDescription: e.target.value })}
                  placeholder="One or two sentences shown under the title in Google results."
                  className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-primary-500"
                />
              </div>

              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex justify-between mb-1">
                  <span>Image Alt Text (empty = product title)</span>
                </label>
                <input
                  type="text"
                  value={newProd.altText || ''}
                  onChange={(e) => setNewProd({ ...newProd, altText: e.target.value })}
                  placeholder="e.g. Black portable neck fan with LED display"
                  className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-primary-500"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 text-xs font-bold rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 text-xs font-bold rounded-xl bg-primary-600 hover:bg-primary-700 text-white shadow-xs cursor-pointer"
                >
                  Create Product
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EDIT PRODUCT MODAL */}
      <MediaPicker open={!!mediaPickerFor} onClose={() => setMediaPickerFor(null)} onSelect={attachFromLibrary} />

      {isEditModalOpen && editingProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-xl w-full p-6 sm:p-7 shadow-2xl space-y-5 max-h-[92vh] overflow-y-auto text-left">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div>
                <h3 className="text-lg font-black text-slate-900 dark:text-white">Edit Product Details</h3>
                <p className="text-xs text-slate-400 mt-0.5">Product attributes aur Home page section access modify karein</p>
                <p className="text-[10px] font-mono text-primary-600 dark:text-primary-400 mt-1 font-semibold truncate">
                  UUID: {editingProduct.id}
                </p>
              </div>
              <button
                onClick={() => {
                  setIsEditModalOpen(false);
                  setEditingProduct(null);
                }}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <RiCloseLine className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEditProduct} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                    Product Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={editingProduct.name || ''}
                    onChange={(e) => setEditingProduct({ ...editingProduct, name: e.target.value })}
                    placeholder="e.g. Wireless Noise Cancelling Headphones"
                    className="w-full px-3.5 py-2.5 text-sm font-semibold rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-primary-500"
                  />
                  <p className={`mt-1 text-[11px] font-semibold text-right ${(editingProduct.name || '').length > PRODUCT_TITLE_MAX ? 'text-rose-600' : 'text-slate-400'}`}>
                    {(editingProduct.name || '').length}/{PRODUCT_TITLE_MAX}{(editingProduct.name || '').length > PRODUCT_TITLE_MAX ? ' - too long, please shorten' : ''}
                  </p>
                </div>
                <div>
                  <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                    SKU (Stock Keeping Unit) *
                  </label>
                  <input
                    type="text"
                    required
                    value={editingProduct.sku || ''}
                    onChange={(e) => setEditingProduct({ ...editingProduct, sku: e.target.value.toUpperCase() })}
                    placeholder="e.g. VNT-ELEC-001"
                    className="w-full px-3.5 py-2.5 text-sm font-mono font-bold uppercase rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-primary-500"
                  />
                </div>
              </div>

              <ProductUrlField
                title={editingProduct.name}
                slug={editingProduct.slug}
                savedSlug={editingProduct.savedSlug}
                touched
                onChange={(slug) => setEditingProduct((p) => ({ ...p, slug }))}
              />

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                    Brand
                  </label>
                  <input
                    type="text"
                    value={editingProduct.brand || ''}
                    onChange={(e) => setEditingProduct({ ...editingProduct, brand: e.target.value })}
                    placeholder="e.g. AeroSound"
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-primary-500"
                  />
                </div>
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      Category *
                    </label>
                    <button
                      type="button"
                      onClick={() => setIsCategoryModalOpen(true)}
                      className="text-[11px] font-bold text-primary-600 hover:text-primary-700 dark:text-primary-400 flex items-center gap-0.5 cursor-pointer"
                    >
                      <RiAddLine className="w-3.5 h-3.5" /> + Add Category
                    </button>
                  </div>
                  <select
                    value={editingProduct.category || 'electronics'}
                    onChange={(e) => {
                      if (e.target.value === '__add_new__') {
                        setIsCategoryModalOpen(true);
                      } else {
                        setEditingProduct({ ...editingProduct, category: e.target.value });
                      }
                    }}
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 capitalize focus:outline-hidden focus:ring-2 focus:ring-primary-500 cursor-pointer font-medium"
                  >
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                    <option value="__add_new__" className="font-bold text-primary-600">
                      + Add New Category...
                    </option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                    Price (AED) *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={editingProduct.price || ''}
                    onChange={(e) => setEditingProduct({ ...editingProduct, price: e.target.value })}
                    placeholder="199.99"
                    className="w-full px-3.5 py-2.5 text-sm font-bold rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-primary-500"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                    Discount Price (AED)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={editingProduct.discountPrice || ''}
                    onChange={(e) => setEditingProduct({ ...editingProduct, discountPrice: e.target.value })}
                    placeholder="169.99"
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-primary-500"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                    Stock Units
                  </label>
                  <input
                    type="number"
                    value={editingProduct.stock || 0}
                    onChange={(e) => setEditingProduct({ ...editingProduct, stock: e.target.value })}
                    placeholder="25"
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-primary-500"
                  />
                </div>
              </div>

              {/* Product Image URL & Upload */}
              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                  Product Image (URL ya File Upload)
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="url"
                    value={editingProduct.image || ''}
                    onChange={(e) => setEditingProduct({ ...editingProduct, image: e.target.value })}
                    placeholder="Storage path (e.g. /storage/...) ya computer se upload karein"
                    className="flex-1 px-3.5 py-2 text-xs font-mono rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-primary-500"
                  />
                  <input
                    type="file"
                    ref={editImgInputRef}
                    onChange={handleEditImgUpload}
                    accept="image/png,image/jpeg,image/webp,image/svg+xml"
                    className="hidden"
                  />
                  <button
                    type="button"
                    disabled={isUploadingEditImg}
                    onClick={() => editImgInputRef.current && editImgInputRef.current.click()}
                    className="flex items-center gap-1.5 px-3.5 py-2 bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-bold rounded-xl hover:opacity-90 transition cursor-pointer disabled:opacity-50 shrink-0"
                  >
                    <RiUploadCloud2Line className="w-4 h-4" />
                    {isUploadingEditImg ? 'Uploading...' : 'Upload Image'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setMediaPickerFor('edit')}
                    className="flex items-center gap-1.5 px-3.5 py-2 border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer shrink-0"
                  >
                    <RiImageAddLine className="w-4 h-4" />
                    Choose from Library
                  </button>
                </div>
                {editingProduct.image && (
                  <div className="flex items-center gap-3 mt-2 p-2 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800">
                    <img
                      src={editingProduct.image}
                      alt="Preview"
                      className="w-12 h-12 rounded-lg object-cover border border-slate-200 dark:border-slate-700"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-[11px] text-slate-500 truncate">{editingProduct.image}</p>
                      <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold">✓ Active Primary Image</span>
                    </div>
                  </div>
                )}

                {/* Additional Gallery Images Manager */}
                <div className="mt-2.5 p-3 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                      Gallery Images ({(editingProduct.images || []).length}) — Hover/Swipe par show hongi
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="url"
                      value={editGalleryUrlInput}
                      onChange={(e) => setEditGalleryUrlInput(e.target.value)}
                      placeholder="Extra gallery image URL paste karein..."
                      className="flex-1 px-3 py-1.5 text-xs font-mono rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const url = editGalleryUrlInput.trim();
                        if (!url) return;
                        setEditingProduct((prev) => {
                          const existing = Array.isArray(prev.images) ? prev.images.filter(Boolean) : [];
                          const next = existing.includes(url) ? existing : [...existing, url];
                          return { ...prev, image: prev.image || url, images: next };
                        });
                        setEditGalleryUrlInput('');
                      }}
                      className="px-3 py-1.5 bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-bold rounded-lg hover:opacity-90 cursor-pointer shrink-0"
                    >
                      + Add Image
                    </button>
                  </div>
                  <ProductGallery
                    images={editingProduct.images || []}
                    featured={editingProduct.image}
                    onSetFeatured={(url) => setEditingProduct((prev) => ({ ...prev, image: url }))}
                    onRemove={removeGalleryImage(setEditingProduct)}
                  />
                  {editingProduct.savedImage && editingProduct.image !== editingProduct.savedImage && (
                    <p className="text-[11px] font-semibold text-amber-600 dark:text-amber-400">
                      Featured image changed - click Save Changes to publish it on the website.
                    </p>
                  )}
                </div>
              </div>

              {/* Product Available Colors Manager */}
              <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-[11px] font-black uppercase tracking-wider text-slate-700 dark:text-slate-300">
                    Available Colors ({editingProduct.colors?.length || 0})
                  </label>
                  <span className="text-[10px] text-slate-400">Click preset to add / remove</span>
                </div>

                {/* Preset Quick Swatches */}
                <div className="flex items-center gap-1.5 flex-wrap">
                  {PRESET_PRODUCT_COLORS.map((pColor) => {
                    const isSelected = editingProduct.colors?.includes(pColor.hex);
                    return (
                      <button
                        type="button"
                        key={pColor.hex}
                        onClick={() => {
                          const current = editingProduct.colors || [];
                          if (isSelected) {
                            setEditingProduct({ ...editingProduct, colors: current.filter((c) => c !== pColor.hex) });
                          } else {
                            setEditingProduct({ ...editingProduct, colors: [...current, pColor.hex] });
                          }
                        }}
                        className={`group relative flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border transition cursor-pointer ${
                          isSelected
                            ? 'border-primary-500 bg-primary-500/10 text-primary-700 dark:text-primary-300 ring-2 ring-primary-500/30'
                            : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:border-slate-400'
                        }`}
                      >
                        <span
                          className="w-3.5 h-3.5 rounded-full border border-black/10 inline-block shrink-0"
                          style={{ backgroundColor: pColor.hex }}
                        />
                        <span>{pColor.name}</span>
                        {isSelected && <span className="text-[10px] font-black">✓</span>}
                      </button>
                    );
                  })}
                </div>

                {/* Custom Color Input */}
                <div className="flex items-center gap-2 pt-1 border-t border-slate-200/60 dark:border-slate-800">
                  <input
                    type="color"
                    value={editColorInput}
                    onChange={(e) => setEditColorInput(e.target.value)}
                    className="w-8 h-8 rounded-lg cursor-pointer border border-slate-300 dark:border-slate-700 p-0.5 bg-transparent"
                    title="Choose custom color"
                  />
                  <input
                    type="text"
                    value={editColorInput}
                    onChange={(e) => setEditColorInput(e.target.value)}
                    placeholder="#HEX or Color name"
                    className="w-32 px-2.5 py-1 text-xs font-mono rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!editColorInput || !editColorInput.trim()) return;
                      const c = editColorInput.trim();
                      const current = editingProduct.colors || [];
                      if (!current.includes(c)) {
                        setEditingProduct({ ...editingProduct, colors: [...current, c] });
                      }
                    }}
                    className="px-3 py-1 bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-bold rounded-lg hover:opacity-90 transition cursor-pointer"
                  >
                    + Add Color
                  </button>
                </div>

                {/* Currently Selected Swatches Display */}
                {editingProduct.colors && editingProduct.colors.length > 0 && (
                  <div className="space-y-2.5 pt-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[10px] font-bold text-slate-400 uppercase">Selected:</span>
                      {editingProduct.colors.map((c, idx) => (
                        <span
                          key={idx}
                          className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-mono font-bold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs"
                        >
                          <span
                            className="w-3 h-3 rounded-full border border-black/10 inline-block"
                            style={{ backgroundColor: c }}
                          />
                          <span>{c}</span>
                          <button
                            type="button"
                            onClick={() => {
                              const nextColorImages = { ...(editingProduct.colorImages || {}) };
                              delete nextColorImages[c];
                              setEditingProduct({
                                ...editingProduct,
                                colors: (editingProduct.colors || []).filter((_, i) => i !== idx),
                                colorImages: nextColorImages
                              });
                            }}
                            className="text-slate-400 hover:text-rose-500 font-bold ml-0.5 cursor-pointer"
                            title="Remove color"
                          >
                            ×
                          </button>
                        </span>
                      ))}
                    </div>

                    {/* Optional Color-to-Image Linking */}
                    <div className="pt-2 border-t border-slate-200/60 dark:border-slate-800">
                      <label className="flex items-center gap-2 cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={linkColorsEdit}
                          onChange={(e) => setLinkColorsEdit(e.target.checked)}
                          className="w-3.5 h-3.5 rounded accent-[#A83E68]"
                        />
                        <span className="text-[11px] font-bold text-slate-700 dark:text-slate-300">
                          Link specific image to each color (Optional)
                        </span>
                      </label>

                      {linkColorsEdit && (
                        <div className="mt-2 space-y-2">
                          {editingProduct.colors.map((c) => {
                            const linkedUrl = (editingProduct.colorImages || {})[c] || '';
                            const allGalleryOpts = Array.from(new Set([editingProduct.image, ...(editingProduct.images || [])].filter(Boolean)));
                            return (
                              <div key={c} className="flex items-center gap-2 p-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                                <span className="w-4 h-4 rounded-full border border-black/15 shrink-0" style={{ backgroundColor: c }} title={c} />
                                <span className="text-[11px] font-mono font-bold w-16 truncate shrink-0">{c}</span>
                                {allGalleryOpts.length > 0 && (
                                  <select
                                    value={allGalleryOpts.includes(linkedUrl) ? linkedUrl : ''}
                                    onChange={(e) => {
                                      setEditingProduct((prev) => ({
                                        ...prev,
                                        colorImages: { ...(prev.colorImages || {}), [c]: e.target.value }
                                      }));
                                    }}
                                    className="px-2 py-1 text-[11px] rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-200 max-w-[130px] cursor-pointer"
                                  >
                                    <option value="">-- Gallery --</option>
                                    {allGalleryOpts.map((url, idx) => (
                                      <option key={idx} value={url}>Image #{idx + 1}</option>
                                    ))}
                                  </select>
                                )}
                                <input
                                  type="url"
                                  value={linkedUrl}
                                  onChange={(e) => {
                                    setEditingProduct((prev) => ({
                                      ...prev,
                                      colorImages: { ...(prev.colorImages || {}), [c]: e.target.value }
                                    }));
                                  }}
                                  placeholder="Or paste image URL (Optional)"
                                  className="flex-1 min-w-0 px-2.5 py-1 text-[11px] font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100"
                                />
                                {linkedUrl && (
                                  <img src={linkedUrl} alt={c} className="w-7 h-7 rounded object-cover border border-slate-200 shrink-0" />
                                )}
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Home Page Showcase Section Access Badges */}
              <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 space-y-2.5">
                <span className="text-[11px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400 block">
                  Home Page Section Access (Select where this product will appear):
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <label className={`flex items-center gap-2 p-2.5 rounded-xl border cursor-pointer transition ${
                    editingProduct.isFeatured
                      ? 'border-amber-500 bg-amber-500/10 text-amber-900 dark:text-amber-200'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400'
                  }`}>
                    <input
                      type="checkbox"
                      checked={!!editingProduct.isFeatured}
                      onChange={(e) => setEditingProduct({ ...editingProduct, isFeatured: e.target.checked })}
                      className="rounded text-amber-500 focus:ring-amber-400"
                    />
                    <span className="text-xs font-bold flex items-center gap-1">
                      <RiStarFill className="w-3.5 h-3.5 text-amber-500" /> Featured
                    </span>
                  </label>

                  <label className={`flex items-center gap-2 p-2.5 rounded-xl border cursor-pointer transition ${
                    editingProduct.isBestSeller
                      ? 'border-rose-500 bg-rose-500/10 text-rose-900 dark:text-rose-200'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400'
                  }`}>
                    <input
                      type="checkbox"
                      checked={!!editingProduct.isBestSeller}
                      onChange={(e) => setEditingProduct({ ...editingProduct, isBestSeller: e.target.checked })}
                      className="rounded text-rose-500 focus:ring-rose-400"
                    />
                    <span className="text-xs font-bold flex items-center gap-1">
                      <RiFireFill className="w-3.5 h-3.5 text-rose-500" /> Best Seller
                    </span>
                  </label>

                  <label className={`flex items-center gap-2 p-2.5 rounded-xl border cursor-pointer transition ${
                    editingProduct.isNewArrival
                      ? 'border-indigo-500 bg-indigo-500/10 text-indigo-900 dark:text-indigo-200'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400'
                  }`}>
                    <input
                      type="checkbox"
                      checked={!!editingProduct.isNewArrival}
                      onChange={(e) => setEditingProduct({ ...editingProduct, isNewArrival: e.target.checked })}
                      className="rounded text-indigo-500 focus:ring-indigo-400"
                    />
                    <span className="text-xs font-bold flex items-center gap-1">
                      <RiSparklingFill className="w-3.5 h-3.5 text-indigo-500" /> New Arrival
                    </span>
                  </label>
                </div>
              </div>

              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                  Checkout Charges
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <label className={`flex items-center gap-2 p-2.5 rounded-xl border cursor-pointer transition ${
                    editingProduct.chargeDelivery !== false
                      ? 'border-sky-500 bg-sky-500/10 text-sky-900 dark:text-sky-200'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400'
                  }`}>
                    <input
                      type="checkbox"
                      checked={editingProduct.chargeDelivery !== false}
                      onChange={(e) => setEditingProduct({ ...editingProduct, chargeDelivery: e.target.checked })}
                      className="rounded text-sky-500 focus:ring-sky-400"
                    />
                    <span className="text-xs font-bold flex items-center gap-1">
                      <RiTruckLine className="w-3.5 h-3.5 text-sky-600" /> Delivery charge (AED 15 / item)
                    </span>
                  </label>
                  <label className={`flex items-center gap-2 p-2.5 rounded-xl border cursor-pointer transition ${
                    editingProduct.chargeTax === true
                      ? 'border-emerald-500 bg-emerald-500/10 text-emerald-900 dark:text-emerald-200'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400'
                  }`}>
                    <input
                      type="checkbox"
                      checked={editingProduct.chargeTax === true}
                      onChange={(e) => setEditingProduct({ ...editingProduct, chargeTax: e.target.checked })}
                      className="rounded text-emerald-500 focus:ring-emerald-400"
                    />
                    <span className="text-xs font-bold flex items-center gap-1">
                      <RiPercentLine className="w-3.5 h-3.5 text-emerald-600" /> Tax (8%)
                    </span>
                  </label>
                </div>
              </div>

              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                  Description
                </label>
                <textarea
                  rows="3"
                  value={editingProduct.description || ''}
                  onChange={(e) => setEditingProduct({ ...editingProduct, description: e.target.value })}
                  placeholder="Describe key features, specs, and materials..."
                  className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-primary-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex justify-between mb-1">
                    <span>Key Features (one per line)</span>
                  </label>
                  <textarea
                    rows="4"
                    value={editingProduct.keyFeatures || ''}
                    onChange={(e) => setEditingProduct({ ...editingProduct, keyFeatures: e.target.value })}
                    placeholder={'Rechargeable 1200 mAh battery\nFoldable, fits in a bag'}
                    className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-primary-500"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex justify-between mb-1">
                    <span>Specifications (Label: value per line)</span>
                  </label>
                  <textarea
                    rows="4"
                    value={editingProduct.specsText || ''}
                    onChange={(e) => setEditingProduct({ ...editingProduct, specsText: e.target.value })}
                    placeholder={'Battery: 1200 mAh\nWeight: 250 g\nIn the box: fan, USB cable'}
                    className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-primary-500 font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex justify-between mb-1">
                  <span>SEO Meta Description (empty = start of the description)</span>
                  <span className={(editingProduct.metaDescription || '').length > 160 ? 'text-rose-500' : ''}>{(editingProduct.metaDescription || '').length}/160</span>
                </label>
                <textarea
                  rows="2"
                  value={editingProduct.metaDescription || ''}
                  onChange={(e) => setEditingProduct({ ...editingProduct, metaDescription: e.target.value })}
                  placeholder="One or two sentences shown under the title in Google results."
                  className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-primary-500"
                />
              </div>

              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex justify-between mb-1">
                  <span>Image Alt Text (empty = product title)</span>
                </label>
                <input
                  type="text"
                  value={editingProduct.altText || ''}
                  onChange={(e) => setEditingProduct({ ...editingProduct, altText: e.target.value })}
                  placeholder="e.g. Black portable neck fan with LED display"
                  className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-primary-500"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => {
                    setIsEditModalOpen(false);
                    setEditingProduct(null);
                  }}
                  className="px-4 py-2 text-xs font-bold rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 text-xs font-bold rounded-xl bg-primary-600 hover:bg-primary-700 text-white shadow-xs cursor-pointer"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ADD CATEGORY MODAL */}
      {isCategoryModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 sm:p-7 shadow-2xl space-y-5 text-left">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div>
                <h3 className="text-lg font-black text-slate-900 dark:text-white">Add New Category</h3>
                <p className="text-xs text-slate-400 mt-0.5">Nayi product category create karein</p>
              </div>
              <button
                type="button"
                onClick={() => setIsCategoryModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <RiCloseLine className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateCategory} className="space-y-4">
              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                  Category Name *
                </label>
                <input
                  type="text"
                  required
                  value={newCatForm.name}
                  onChange={(e) => setNewCatForm({ ...newCatForm, name: e.target.value })}
                  placeholder="e.g. Gaming, Perfumes, Smart Home, Watches"
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 font-semibold focus:outline-hidden focus:ring-2 focus:ring-primary-500"
                />
              </div>

              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                  Category Image (Computer se File Upload ya Storage URL)
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={newCatForm.image}
                    onChange={(e) => setNewCatForm({ ...newCatForm, image: e.target.value })}
                    placeholder="/storage/upload-... ya Image URL"
                    className="flex-1 px-3.5 py-2 text-xs font-mono rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-primary-500"
                  />
                  <input
                    type="file"
                    ref={catImgInputRef}
                    onChange={handleCatImgUpload}
                    accept="image/png,image/jpeg,image/webp,image/svg+xml"
                    className="hidden"
                  />
                  <button
                    type="button"
                    disabled={isUploadingCatImg}
                    onClick={() => catImgInputRef.current && catImgInputRef.current.click()}
                    className="flex items-center gap-1.5 px-3.5 py-2 bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-bold rounded-xl hover:opacity-90 transition cursor-pointer disabled:opacity-50 shrink-0"
                  >
                    <RiUploadCloud2Line className="w-4 h-4" />
                    {isUploadingCatImg ? 'Uploading...' : 'Upload Image'}
                  </button>
                </div>
                {newCatForm.image && (
                  <div className="flex items-center gap-3 mt-2 p-2 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800">
                    <img
                      src={newCatForm.image}
                      alt="Category Preview"
                      className="w-12 h-12 rounded-lg object-cover border border-slate-200 dark:border-slate-700"
                    />
                    <div className="min-w-0">
                      <p className="text-[11px] text-slate-500 truncate">{newCatForm.image}</p>
                      <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold">✓ Saved in /storage/</span>
                    </div>
                  </div>
                )}
              </div>

              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                  Description (Optional)
                </label>
                <textarea
                  rows="2"
                  value={newCatForm.description}
                  onChange={(e) => setNewCatForm({ ...newCatForm, description: e.target.value })}
                  placeholder="Short description of this category..."
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-primary-500"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsCategoryModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 font-bold text-xs hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-primary-600 hover:bg-primary-500 text-white font-bold text-xs shadow-md transition cursor-pointer flex items-center gap-1.5"
                >
                  <RiAddLine className="w-4 h-4" /> Save Category
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CREATE ACCOUNT & ROLE + PAGE PERMISSIONS MODAL */}
      {createUserModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-xs overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-2xl w-full p-6 shadow-2xl space-y-5 text-left my-auto max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div>
                <h3 className="text-lg font-black text-slate-900 dark:text-white">
                  Create Account &amp; Assign Page Access
                </h3>
                <p className="text-xs text-slate-400">
                  Naya admin ya staff account banayein, role set karein, aur select karein woh kis kis page ko access kar sakta hai.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCreateUserModalOpen(false)}
                className="p-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
              >
                <RiCloseLine className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateUser} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={newUserForm.name}
                    onChange={(e) => setNewUserForm({ ...newUserForm, name: e.target.value })}
                    placeholder="e.g. Ali Raza"
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-purple-500"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">Email Address *</label>
                  <input
                    type="email"
                    required
                    value={newUserForm.email}
                    onChange={(e) => setNewUserForm({ ...newUserForm, email: e.target.value })}
                    placeholder="staff@vantadubai.com"
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-purple-500"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">Password (min 6 chars) *</label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={newUserForm.password}
                    onChange={(e) => setNewUserForm({ ...newUserForm, password: e.target.value })}
                    placeholder="••••••"
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-purple-500"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">Phone (Optional)</label>
                  <input
                    type="text"
                    value={newUserForm.phone}
                    onChange={(e) => setNewUserForm({ ...newUserForm, phone: e.target.value })}
                    placeholder="+971 50 123 4567"
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-purple-500"
                  />
                </div>
              </div>

              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">Account Role *</label>
                <select
                  value={newUserForm.role}
                  onChange={(e) => setNewUserForm({ ...newUserForm, role: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm font-bold rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-purple-500"
                >
                  {user?.role === 'superadmin' && <option value="superadmin">⚡ Super Admin (Full Access)</option>}
                  <option value="supermanager">🛡️ Super Manager</option>
                  <option value="admin">👑 Admin</option>
                  <option value="seo">🔍 SEO &amp; Content Manager</option>
                  <option value="editor">✍️ Editorial Writer</option>
                  <option value="customer">👤 Customer</option>
                </select>
              </div>

              {newUserForm.role !== 'superadmin' && newUserForm.role !== 'customer' && (
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-800 dark:text-slate-200 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={newUserForm.useCustomPages}
                        onChange={(e) => setNewUserForm({ ...newUserForm, useCustomPages: e.target.checked })}
                        className="rounded accent-purple-600"
                      />
                      Custom Page Permissions (Select specific Admin pages)
                    </label>
                    {newUserForm.useCustomPages && (
                      <div className="flex items-center gap-2 text-[11px] font-bold">
                        <button
                          type="button"
                          onClick={() => setNewUserForm({ ...newUserForm, allowedPages: ALL_ADMIN_PAGES.map((p) => p.id) })}
                          className="text-purple-600 hover:underline cursor-pointer"
                        >
                          Select All
                        </button>
                        <button
                          type="button"
                          onClick={() => setNewUserForm({ ...newUserForm, allowedPages: ['overview'] })}
                          className="text-slate-500 hover:underline cursor-pointer"
                        >
                          Clear
                        </button>
                      </div>
                    )}
                  </div>

                  {newUserForm.useCustomPages ? (
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-1">
                      {ALL_ADMIN_PAGES.map((page) => {
                        const checked = newUserForm.allowedPages.includes(page.id);
                        return (
                          <label
                            key={page.id}
                            className={`flex items-center gap-2 p-2 rounded-xl border text-xs font-semibold cursor-pointer transition ${
                              checked
                                ? 'bg-purple-500/10 border-purple-500/30 text-purple-700 dark:text-purple-300'
                                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={(e) => {
                                const next = e.target.checked
                                  ? [...newUserForm.allowedPages, page.id]
                                  : newUserForm.allowedPages.filter((id) => id !== page.id);
                                setNewUserForm({ ...newUserForm, allowedPages: next });
                              }}
                              className="rounded accent-purple-600"
                            />
                            <span className="truncate">{page.label}</span>
                          </label>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="text-[11px] text-slate-400">
                      Role default permissions apply hongi (ya checkbox on karke custom pages select karein).
                    </p>
                  )}
                </div>
              )}

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setCreateUserModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 font-bold text-xs hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isCreatingUser}
                  className="px-5 py-2.5 rounded-xl bg-[#35152F] hover:bg-[#A83E68] disabled:opacity-60 text-white font-bold text-xs shadow-md transition cursor-pointer flex items-center gap-1.5"
                >
                  <RiAddLine className="w-4 h-4" /> {isCreatingUser ? 'Creating...' : 'Create Account'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EDIT ROLE & PAGE PERMISSIONS MODAL */}
      {permModalUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-xs overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-2xl w-full p-6 shadow-2xl space-y-5 text-left my-auto max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div>
                <h3 className="text-lg font-black text-slate-900 dark:text-white">
                  Page Access Permissions: {permModalUser.name}
                </h3>
                <p className="text-xs text-slate-400 font-mono">{permModalUser.email}</p>
              </div>
              <button
                type="button"
                onClick={() => setPermModalUser(null)}
                className="p-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
              >
                <RiCloseLine className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSavePermissions} className="space-y-4">
              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">Role</label>
                <select
                  value={permForm.role}
                  onChange={(e) => setPermForm({ ...permForm, role: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm font-bold rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-purple-500"
                >
                  {user?.role === 'superadmin' && <option value="superadmin">⚡ Super Admin (Full Access)</option>}
                  <option value="supermanager">🛡️ Super Manager</option>
                  <option value="admin">👑 Admin</option>
                  <option value="seo">🔍 SEO &amp; Content Manager</option>
                  <option value="editor">✍️ Editorial Writer</option>
                  <option value="customer">👤 Customer</option>
                </select>
              </div>

              {permForm.role !== 'superadmin' && (
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-800 dark:text-slate-200 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={permForm.useCustomPages}
                        onChange={(e) => setPermForm({ ...permForm, useCustomPages: e.target.checked })}
                        className="rounded accent-purple-600"
                      />
                      Custom Page Permissions (Override role defaults)
                    </label>
                    {permForm.useCustomPages && (
                      <div className="flex items-center gap-2 text-[11px] font-bold">
                        <button
                          type="button"
                          onClick={() => setPermForm({ ...permForm, allowedPages: ALL_ADMIN_PAGES.map((p) => p.id) })}
                          className="text-purple-600 hover:underline cursor-pointer"
                        >
                          Select All
                        </button>
                        <button
                          type="button"
                          onClick={() => setPermForm({ ...permForm, allowedPages: ['overview'] })}
                          className="text-slate-500 hover:underline cursor-pointer"
                        >
                          Clear
                        </button>
                      </div>
                    )}
                  </div>

                  {permForm.useCustomPages ? (
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-1">
                      {ALL_ADMIN_PAGES.map((page) => {
                        const checked = permForm.allowedPages.includes(page.id);
                        return (
                          <label
                            key={page.id}
                            className={`flex items-center gap-2 p-2 rounded-xl border text-xs font-semibold cursor-pointer transition ${
                              checked
                                ? 'bg-purple-500/10 border-purple-500/30 text-purple-700 dark:text-purple-300'
                                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={(e) => {
                                const next = e.target.checked
                                  ? [...permForm.allowedPages, page.id]
                                  : permForm.allowedPages.filter((id) => id !== page.id);
                                setPermForm({ ...permForm, allowedPages: next });
                              }}
                              className="rounded accent-purple-600"
                            />
                            <span className="truncate">{page.label}</span>
                          </label>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="text-[11px] text-slate-400">
                      Is user ko abhi role ki default pages milengi. Specific pages allow/block karne ke liye upar checkbox ON karein.
                    </p>
                  )}
                </div>
              )}

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setPermModalUser(null)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 font-bold text-xs hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSavingPerms}
                  className="px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 disabled:opacity-60 text-white font-bold text-xs shadow-md transition cursor-pointer flex items-center gap-1.5"
                >
                  <RiSaveLine className="w-4 h-4" /> {isSavingPerms ? 'Saving...' : 'Save Permissions'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Admin;

