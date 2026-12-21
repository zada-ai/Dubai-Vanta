import React, { createContext, useContext, useState, useEffect } from 'react';
import { coupons, products, categories as defaultCategories, testimonials as defaultTestimonials } from '../data/mockData';
import { getProductRatingSummary } from '../utils/reviewsGenerator';
import { mergePageContent } from '../data/pageContentDefaults';
import { getSiteOrigin, DEFAULT_SITE_ORIGIN } from '../utils/siteUrl';
import { productHeroSlides } from '../data/heroSlides';

const AppContext = createContext();

// Checkout charges (switchable per product in Admin > Products)
export const DELIVERY_CHARGE_PER_ITEM = 15; // AED for every unit
export const TAX_RATE = 0.08; // 8%

// Task D10: the default hero shows three real products (see src/data/heroSlides.js)
export const defaultHeroSlides = productHeroSlides;

export const defaultSocialLinks = [
  { id: 'facebook', platform: 'facebook', label: 'Facebook', altText: 'Follow us on Facebook', href: 'https://facebook.com', enabled: true },
  { id: 'tiktok', platform: 'tiktok', label: 'TikTok', altText: 'Follow us on TikTok', href: 'https://tiktok.com', enabled: true },
  { id: 'whatsapp', platform: 'whatsapp', label: 'WhatsApp', altText: 'Chat with us on WhatsApp', href: 'https://wa.me', enabled: true },
  { id: 'linkedin', platform: 'linkedin', label: 'LinkedIn', altText: 'Connect with us on LinkedIn', href: 'https://linkedin.com', enabled: true },
  { id: 'instagram', platform: 'instagram', label: 'Instagram', altText: 'Follow us on Instagram', href: 'https://instagram.com', enabled: false },
  { id: 'youtube', platform: 'youtube', label: 'YouTube', altText: 'Subscribe to our YouTube channel', href: 'https://youtube.com', enabled: false }
];

export const defaultAnnouncementTicker = {
  isVisible: true,
  speedSeconds: 28,
  bgColor: '',
  textColor: '',
  separator: '+',
  items: [
    { id: 'ad-1', text: '👋 Welcome to Vanta Dubai', link: '/shop' },
    { id: 'ad-2', text: '🚚 Fast delivery across UAE', link: '/shop' },
    { id: 'ad-3', text: '💵 Cash on delivery available', link: '/shop' }
  ]
};

export const defaultPromoBanner = {
  badge: 'LIMITED TIME OFFER',
  title: 'Enjoy 20% Off Your First Purchase',
  description: 'Register your account today and use code WELCOME20 during checkout to unlock discount rates.',
  couponCode: 'WELCOME20',
  btnText: 'Claim Discount',
  btnLink: '/shop',
  image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&auto=format&fit=crop&q=80',
  imageAlt: 'Nike red shoe discount promotional graphic',
  bgGradient: 'from-[#35152F] via-[#A83E68] to-[#D9A441]',
  isVisible: true
};

// Homepage and About meta from the SEO team's sheets (2 Dec 2026)
export const defaultSeoSettings = {
  metaTitle: 'Online Shopping in Dubai | UAE Essentials | Vanta Dubai',
  metaDescription: 'Explore online shopping in Dubai with Vanta Dubai. Shop electronics, health and beauty products, and home essentials for everyday living.',
  metaKeywords: 'online shopping dubai, cash on delivery uae, electronics, home living, beauty, vanta dubai',
  siteUrl: DEFAULT_SITE_ORIGIN,
  canonicalUrl: DEFAULT_SITE_ORIGIN,
  ogTitle: 'Online Shopping in Dubai | UAE Essentials | Vanta Dubai',
  ogDescription: 'Explore online shopping in Dubai with Vanta Dubai. Shop electronics, health and beauty products, and home essentials for everyday living.',
  ogImageUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=1200&auto=format&fit=crop&q=80',
  ogImageAlt: 'Vanta Dubai Luxury Essentials Collection',
  twitterCard: 'summary_large_image',
  robotsDirective: 'index, follow',
  schemaOrgName: 'Vanta Dubai',
  schemaCategory: 'OnlineStore',
  schemaCurrency: 'AED',
  schemaPhone: '',
  schemaEmail: '',
  schemaAddressLocality: 'Dubai',
  schemaAddressCountry: 'AE',
  pages: {
    home: {
      name: 'Home',
      path: '/',
      metaTitle: 'Online Shopping in Dubai | UAE Essentials | Vanta Dubai',
      metaDescription: 'Explore online shopping in Dubai with Vanta Dubai. Shop electronics, health and beauty products, and home essentials for everyday living.',
      metaKeywords: 'online shopping in dubai, smart gadgets, wireless audio, mobile accessories, skincare, grooming essentials, beauty tools, personal care, kitchen accessories, home decor, storage solutions',
      canonicalUrl: DEFAULT_SITE_ORIGIN + '/',
      ogTitle: 'Online Shopping in Dubai | UAE Essentials | Vanta Dubai',
      ogDescription: 'Explore online shopping in Dubai with Vanta Dubai. Shop electronics, health and beauty products, and home essentials for everyday living.',
      ogImageUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=1200&auto=format&fit=crop&q=80'
    },
    shop: {
      name: 'Shop',
      path: '/shop',
      metaTitle: 'Shop All Products & Luxury Collections | Vanta Dubai',
      metaDescription: 'Explore our complete catalogue of premium headphones, smart watches, luxury fashion, and designer living essentials.',
      metaKeywords: 'online shopping dubai, buy electronics uae, luxury apparel, fast delivery uae',
      canonicalUrl: DEFAULT_SITE_ORIGIN + '/shop',
      ogTitle: 'Shop All Collections | Vanta Dubai',
      ogDescription: 'Explore our complete catalogue of premium electronics, fashion, and designer living essentials.',
      ogImageUrl: 'https://images.unsplash.com/photo-1483985988355-763728e1935b?w=1200&auto=format&fit=crop&q=80'
    },
    about: {
      name: 'About Us',
      path: '/about',
      metaTitle: 'About Vanta Dubai Online Store | Our Story & Values',
      metaDescription: 'Discover the Vanta Dubai online store for electronics, health and beauty, and home essentials. Learn about our story and approach to everyday living.',
      metaKeywords: 'vanta dubai online store, online shopping in dubai',
      canonicalUrl: DEFAULT_SITE_ORIGIN + '/about',
      ogTitle: 'About Vanta Dubai Online Store | Our Story & Values',
      ogDescription: 'Discover the Vanta Dubai online store for electronics, health and beauty, and home essentials. Learn about our story and approach to everyday living.',
      ogImageUrl: 'https://images.unsplash.com/photo-1524758631624-e2822e304c36?w=1200&auto=format&fit=crop&q=80'
    },
    contact: {
      name: 'Contact',
      path: '/contact',
      metaTitle: 'Contact Us & Concierge Support | Vanta Dubai',
      metaDescription: 'Get in touch with our Dubai concierge team for product assistance, orders, corporate inquiries, or store visits.',
      metaKeywords: 'contact vanta dubai, customer support dubai, help center uae',
      canonicalUrl: DEFAULT_SITE_ORIGIN + '/contact',
      ogTitle: 'Contact Vanta Dubai Concierge | Dubai',
      ogDescription: 'Get in touch with our Dubai concierge team for product assistance, orders, or store visits.',
      ogImageUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=1200&auto=format&fit=crop&q=80'
    },
    faq: {
      name: 'FAQ',
      path: '/faq',
      metaTitle: 'Frequently Asked Questions (FAQ) | Vanta Dubai',
      metaDescription: 'Find answers about order tracking, Cash on Delivery in UAE, returns, warranties, and international shipping.',
      metaKeywords: 'faq, questions, shipping uae, cash on delivery, returns policy',
      canonicalUrl: DEFAULT_SITE_ORIGIN + '/faq',
      ogTitle: 'Frequently Asked Questions | Vanta Dubai',
      ogDescription: 'Find answers about order tracking, Cash on Delivery in UAE, returns, and warranties.',
      ogImageUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=1200&auto=format&fit=crop&q=80'
    }
  },
  robotsTxt: `User-agent: *
Allow: /

# Private, account and checkout pages
Disallow: /admin
Disallow: /api/
Disallow: /cart
Disallow: /checkout
Disallow: /order-success
Disallow: /orders
Disallow: /profile
Disallow: /wishlist
Disallow: /login
Disallow: /register

# Internal search result pages
Disallow: /*?search=
Disallow: /*&search=`
};

export const defaultFeatures = [
  {
    id: 1,
    title: 'UAE-Wide Delivery',
    description: 'Flat AED 15 delivery per item',
    iconPreset: 'truck',
    customSvg: '',
    customIconUrl: ''
  },
  {
    id: 2,
    title: 'Secure Payment',
    description: '100% encrypted checkout',
    iconPreset: 'shield',
    customSvg: '',
    customIconUrl: ''
  },
  {
    id: 3,
    title: '30-Day Returns',
    description: 'Hassle-free return policy',
    iconPreset: 'exchange',
    customSvg: '',
    customIconUrl: ''
  },
  {
    id: 4,
    title: '24/7 Support',
    description: 'Dedicated client assistance',
    iconPreset: 'support',
    customSvg: '',
    customIconUrl: ''
  }
];

export const AppProvider = ({ children }) => {
  // Theme state
  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem('darkMode');
    return saved ? JSON.parse(saved) : false;
  });

  // Cart state
  const [cart, setCart] = useState(() => {
    const saved = localStorage.getItem('cart');
    return saved ? JSON.parse(saved) : [];
  });

  // Wishlist state
  const [wishlist, setWishlist] = useState(() => {
    const saved = localStorage.getItem('wishlist');
    return saved ? JSON.parse(saved) : [];
  });

  // Auth / User state
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('user');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed) {
          if (!parsed.uid && parsed.id) parsed.uid = String(parsed.id);
          if (parsed.avatar && parsed.avatar.includes('photo-1534528741775-53994a69daeb')) {
            parsed.avatar = null;
          }
          localStorage.setItem('user', JSON.stringify(parsed));
        }
        return parsed;
      } catch (_) {
        return null;
      }
    }
    return null;
  });
  const [accessToken, _setAccessTokenState] = useState(() => {
    try {
      return localStorage.getItem('accessToken') || null;
    } catch (_) {
      return null;
    }
  });

  const setAccessToken = (token) => {
    _setAccessTokenState(token);
    try {
      if (token) {
        localStorage.setItem('accessToken', token);
      } else {
        localStorage.removeItem('accessToken');
      }
    } catch (_) {}
  };

  // Products state (Clean database synchronization with 10-12 verified reviews)
  const [productsList, setProductsList] = useState(() => {
    const saved = localStorage.getItem('products');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.map((p) => {
            if (!p.reviews || !Array.isArray(p.reviews) || p.reviews.length === 0) {
              const summary = getProductRatingSummary(p);
              return { ...p, rating: summary.rating, reviewsCount: summary.reviewsCount, reviews: summary.reviews };
            }
            return p;
          });
        }
      } catch (_) {}
    }
    return (products || []).map((p) => {
      const summary = getProductRatingSummary(p);
      return { ...p, rating: summary.rating, reviewsCount: summary.reviewsCount, reviews: summary.reviews };
    });
  });

  const [productsLoaded, setProductsLoaded] = useState(() => {
    try {
      const saved = localStorage.getItem('products');
      const parsed = saved ? JSON.parse(saved) : null;
      return Array.isArray(parsed) && parsed.length > 0;
    } catch (_) {
      return false;
    }
  });

  // Categories state (Dynamic Store Categories)
  const [categories, setCategories] = useState(() => {
    const saved = localStorage.getItem('categories');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const cleaned = parsed.filter(c => c && !['groceries', 'sneakers', 'gaming-vr'].includes(c.id) && (c.count === undefined || Number(c.count) > 0));
          if (cleaned.length > 0) return cleaned;
        }
      } catch (_) {}
    }
    return defaultCategories.filter(c => c && !['groceries', 'sneakers', 'gaming-vr'].includes(c.id));
  });

  // Orders state
  const [orders, setOrders] = useState(() => {
    const saved = localStorage.getItem('orders');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const clean = parsed.filter((o) => o.orderId !== 'ORD-752183');
          if (clean.length > 0) return clean;
        }
      } catch (_) {}
    }
    return [];
  });

  // Customer Reviews / Testimonials State
  const [reviews, setReviews] = useState(() => {
    const saved = localStorage.getItem('user_reviews');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      } catch (_) {}
    }
    return defaultTestimonials;
  });

  const addReview = (reviewData) => {
    const newReview = {
      id: 'rev-' + Date.now(),
      name: reviewData.name?.trim() || (user?.name || 'Verified Buyer'),
      role: reviewData.role?.trim() || 'Verified Buyer',
      rating: Number(reviewData.rating) || 5,
      comment: reviewData.comment?.trim() || '',
      avatar: reviewData.avatar || user?.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(reviewData.name || 'Buyer')}`,
      date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
    };
    setReviews((prev) => {
      const updated = [newReview, ...prev];
      try {
        localStorage.setItem('user_reviews', JSON.stringify(updated));
      } catch (_) {}
      return updated;
    });
    triggerToast('Thank you! Your review has been submitted successfully.', 'success');
    return newReview;
  };

  // Coupons state
  const [activeCoupon, setActiveCoupon] = useState(null);

  // Cash on Delivery Modal State
  const [codModalProduct, setCodModalProduct] = useState(null);

  const openCodModal = (product, quantity = 1, color = null, size = null) => {
    setCodModalProduct({
      ...product,
      selectedQuantity: quantity,
      selectedColor: color || (product.colors && product.colors[0]) || 'Standard',
      selectedSize: size || (product.sizes && product.sizes[0]) || 'Standard'
    });
  };

  const closeCodModal = () => {
    setCodModalProduct(null);
  };

  // Toast notifications state
  const [toasts, setToasts] = useState([]);

  const removeToast = (id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Toast trigger function with duplicate suppression and auto-trimming
  const triggerToast = (message, type = 'success') => {
    if (!message) return;
    const id = Date.now() + Math.random().toString(36).substr(2, 9);
    setToasts((prev) => {
      // If identical message is already active, do not duplicate it
      if (prev.some((t) => t.message === message)) {
        return prev;
      }
      // Keep maximum 2 toasts at any time so it never covers mobile screens
      const trimmed = prev.length >= 2 ? prev.slice(prev.length - 1) : prev;
      return [...trimmed, { id, message, type }];
    });
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 2800);
  };

  // Sync theme
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('darkMode', JSON.stringify(darkMode));
  }, [darkMode]);

  // Sync cart
  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(cart));
  }, [cart]);

  // Sync wishlist
  useEffect(() => {
    localStorage.setItem('wishlist', JSON.stringify(wishlist));
  }, [wishlist]);

  // Sync user
  useEffect(() => {
    if (user) {
      localStorage.setItem('user', JSON.stringify(user));
    } else {
      localStorage.removeItem('user');
    }
  }, [user]);

  // Silent Auth Verification & Session Refresh Helper (With Cooldown & Guest Protection)
  let lastRefreshTime = 0;
  const silentRefresh = async (force = false) => {
    const now = Date.now();
    // Cooldown: prevent duplicate calls within 15 seconds unless forced
    if (!force && (now - lastRefreshTime < 15000)) {
      return accessToken;
    }
    lastRefreshTime = now;

    try {
      let storedEmail = user?.email || '';
      if (!storedEmail) {
        try {
          const parsed = JSON.parse(localStorage.getItem('user'));
          if (parsed && parsed.email) storedEmail = parsed.email;
        } catch (_) {}
      }

      const res = await fetch('/api/auth/refresh', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email: storedEmail })
      });
      if (!res.ok) return null;
      const data = await res.json();
      if (data.success && data.user) {
        setUser(data.user);
        if (data.accessToken) setAccessToken(data.accessToken);
        localStorage.setItem('user', JSON.stringify(data.user));
        return data.accessToken;
      }
      return null;
    } catch (_) {
      return null;
    }
  };

  // 1. Session Refresh: Only runs once on initial mount if there was a saved session, plus 10m keep-alive for logged-in users
  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      silentRefresh(true);
    }

    // Keep session alive every 10 minutes only for logged-in users
    const heartbeatTimer = setInterval(() => {
      if (user) {
        silentRefresh();
      }
    }, 10 * 60 * 1000);

    return () => clearInterval(heartbeatTimer);
  }, []);

  // Universal authenticated fetch wrapper with automatic 401 retry
  const authFetch = async (url, options = {}) => {
    const token = accessToken || localStorage.getItem('accessToken') || null;
    const defaultHeaders = {};
    if (token) {
      defaultHeaders['Authorization'] = `Bearer ${token}`;
      defaultHeaders['X-Access-Token'] = token;
    }

    // Attach the token as a query param too, in case a proxy strips the Authorization header
    let finalUrl = url;
    try {
      const parsedUrl = new URL(finalUrl, window.location.origin);
      if (token && !parsedUrl.searchParams.has('access_token')) {
        parsedUrl.searchParams.set('access_token', token);
      }
      finalUrl = parsedUrl.pathname + parsedUrl.search;
    } catch (_) {}

    const finalOptions = {
      ...options,
      credentials: 'include',
      headers: {
        ...defaultHeaders,
        ...(options.headers || {})
      }
    };

    let response = await fetch(finalUrl, finalOptions);

    // If access token expired (401), automatically silent refresh and retry request (Only for logged-in users)
    if (response.status === 401 && user && url !== '/api/auth/refresh') {
      const newToken = await silentRefresh(true);
      if (newToken) {
        finalOptions.headers['Authorization'] = `Bearer ${newToken}`;
        finalOptions.headers['X-Access-Token'] = newToken;
        try {
          const retryUrl = new URL(url, window.location.origin);
          retryUrl.searchParams.set('access_token', newToken);
          finalUrl = retryUrl.pathname + retryUrl.search;
        } catch (_) {}
        response = await fetch(finalUrl, finalOptions);
      }
    }
    return response;
  };

  // Sync orders
  useEffect(() => {
    localStorage.setItem('orders', JSON.stringify(orders));
  }, [orders]);

  // Fetch orders from backend database API & sync (Only for logged-in users)
  const fetchOrdersFromApi = async () => {
    if (!user) return;
    try {
      const emailParam = user?.email ? `?admin_email=${encodeURIComponent(user.email)}` : '';
      const token = accessToken || localStorage.getItem('accessToken');
      const tokenParam = token ? `${emailParam ? '&' : '?'}access_token=${encodeURIComponent(token)}` : '';
      const targetUrl = `/api/orders${emailParam}${tokenParam}`;
      const res = await (authFetch ? authFetch(targetUrl) : fetch(targetUrl, { credentials: 'include' }));
      if (!res.ok) return;
      const text = await res.text();
      if (!text || !text.trim()) return;
      let data;
      try {
        data = JSON.parse(text);
      } catch (_) {
        return;
      }
      if (data.success && Array.isArray(data.orders)) {
        const formattedApiOrders = data.orders.map((ord) => ({
          ...ord,
          orderId: ord.orderId || ord.id,
          totals: ord.totals || {
            total: Number(ord.totalAmount || 0),
            subtotal: Number(ord.totalAmount || 0),
            shipping: 0,
            discount: 0,
            tax: 0
          },
          shippingDetails: ord.shippingDetails || {
            fullName: ord.customerName || 'Valued Customer',
            street: ord.shippingAddress || 'Dubai, UAE',
            city: 'Dubai',
            state: 'Dubai',
            zip: '00000',
            country: 'United Arab Emirates',
            email: ord.customerEmail || '',
            phone: ord.customerPhone || ''
          },
          items: ord.items && Array.isArray(ord.items) ? ord.items : []
        }));

        setOrders(formattedApiOrders);
        try {
          localStorage.setItem('orders', JSON.stringify(formattedApiOrders));
        } catch (_) {}
        return formattedApiOrders;
      }
    } catch (e) {
      console.warn('Error fetching orders from backend:', e);
    }
  };

  useEffect(() => {
    if (user) {
      fetchOrdersFromApi();
    }
  }, [user]);

  // Sync products
  useEffect(() => {
    localStorage.setItem('products', JSON.stringify(productsList));
  }, [productsList]);

  // Store Branding & Logo State
  const [storeLogo, setStoreLogo] = useState(() => {
    return localStorage.getItem('storeLogo') || null;
  });

  const [storeName, setStoreName] = useState(() => {
    return localStorage.getItem('storeName') || 'VANTA DUBAI';
  });

  const [showLogoText, setShowLogoText] = useState(() => {
    const saved = localStorage.getItem('showLogoText');
    return saved !== null ? JSON.parse(saved) : false;
  });

  // Hero Section Slides State
  const [heroSlides, setHeroSlides] = useState(() => {
    const saved = localStorage.getItem('heroSlides');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length >= 2) {
          // Template/demo slides saved by older versions of the site are never reused
          const isOld = parsed.some(s =>
            /Sneakers|Oak Chair|AeroSound|Vanta Chrono|Royal Oud/i.test(s.title || '') ||
            String(s.image || '').includes('images.unsplash.com') ||
            !s.bgColor?.includes('#35152F'));
          if (!isOld) return parsed;
        }
      } catch (_) {}
    }
    return defaultHeroSlides;
  });

  // SEO / Meta Settings State
  const [seoSettings, setSeoSettings] = useState(() => {
    const saved = localStorage.getItem('seoSettings');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed && parsed.metaTitle) {
          return {
            ...defaultSeoSettings,
            ...parsed,
            pages: { ...defaultSeoSettings.pages, ...(parsed.pages || {}) }
          };
        }
      } catch (_) {}
    }
    return defaultSeoSettings;
  });

  // Promotional Banner State (Controlled via Admin)
  const [promoBanner, setPromoBanner] = useState(() => {
    const saved = localStorage.getItem('promoBanner');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === 'object') return { ...defaultPromoBanner, ...parsed };
      } catch (_) {}
    }
    return defaultPromoBanner;
  });

  useEffect(() => {
    localStorage.setItem('promoBanner', JSON.stringify(promoBanner));
  }, [promoBanner]);

  // Top Announcement / Ad Ticker State (Controlled via Super Admin, persisted in DB settings)
  const [announcementTicker, setAnnouncementTicker] = useState(() => {
    const saved = localStorage.getItem('announcementTicker');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === 'object') {
          return {
            ...defaultAnnouncementTicker,
            ...parsed,
            items: Array.isArray(parsed.items) ? parsed.items : defaultAnnouncementTicker.items
          };
        }
      } catch (_) {}
    }
    return defaultAnnouncementTicker;
  });

  useEffect(() => {
    localStorage.setItem('announcementTicker', JSON.stringify(announcementTicker));
  }, [announcementTicker]);

  // Contact Info State (Manageable via Super Admin). Declared before the schema effect, which reads it.
  const defaultContactInfo = {
    // Real values come from Admin > Pages > Contact (saved on the server). Never invent them.
    supportEmail: '',
    phoneHotline: '',
    officeAddress: 'Dubai, United Arab Emirates',
    operationHours: ''
  };

  const [contactInfo, setContactInfo] = useState(defaultContactInfo);

  // Dynamic DOM Meta Tag & Schema Graph Sync
  useEffect(() => {
    if (!seoSettings) return;

    // 1. Page title, description, OG title/description/image and twitter text are set per page
    //    (MainLayout, ProductDetails). Setting them here overwrote every page with the homepage values.

    // Helper to create or update meta tag
    const setMetaTag = (attrName, attrVal, contentVal) => {
      if (!contentVal) return;
      let el = document.querySelector(`meta[${attrName}="${attrVal}"]`);
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attrName, attrVal);
        document.head.appendChild(el);
      }
      el.setAttribute('content', contentVal);
    };

    // 2. Standard Search Meta Tags
    setMetaTag('name', 'keywords', seoSettings.metaKeywords);
    setMetaTag('name', 'robots', seoSettings.robotsDirective || 'index, follow');

    // 3. OpenGraph Social Sharing Tags
    const effectiveSiteUrl = getSiteOrigin(seoSettings);
    const effectiveOgTitle = seoSettings.ogTitle || seoSettings.metaTitle;
    const effectiveOgImg = seoSettings.ogImageUrl || 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=1200&auto=format&fit=crop&q=80';

    setMetaTag('property', 'og:type', 'website');
    setMetaTag('property', 'og:site_name', seoSettings.schemaOrgName || storeName || 'Vanta Dubai');
    setMetaTag('property', 'og:image:alt', seoSettings.ogImageAlt || effectiveOgTitle);

    // 4. Twitter Card Tags
    setMetaTag('name', 'twitter:card', seoSettings.twitterCard || 'summary_large_image');

    // 5. Canonical link: set per page in MainLayout (and ProductDetails), not here

    // 6. Schema.org JSON-LD Structured Graph (only real values: nothing invented)
    const schemaPhone = (seoSettings.schemaPhone || contactInfo?.phoneHotline || '').trim();
    const schemaEmail = (seoSettings.schemaEmail || contactInfo?.supportEmail || '').trim();
    const prices = (productsList || [])
      .map((p) => Number(p.discountPrice || p.price))
      .filter((n) => Number.isFinite(n) && n > 0);
    const priceRange = prices.length
      ? `AED ${Math.floor(Math.min(...prices))} - ${Math.ceil(Math.max(...prices))}`
      : '';
    const schemaGraph = {
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "WebSite",
          "@id": `${effectiveSiteUrl}/#website`,
          "url": effectiveSiteUrl,
          "name": seoSettings.schemaOrgName || storeName || "Vanta Dubai",
          "description": seoSettings.metaDescription,
          "potentialAction": {
            "@type": "SearchAction",
            "target": `${effectiveSiteUrl}/shop?search={search_term_string}`,
            "query-input": "required name=search_term_string"
          }
        },
        {
          "@type": seoSettings.schemaCategory || "OnlineStore",
          "@id": `${effectiveSiteUrl}/#organization`,
          "name": seoSettings.schemaOrgName || storeName || "Vanta Dubai",
          "url": effectiveSiteUrl,
          "logo": storeLogo || `${effectiveSiteUrl}/favicon.svg`,
          "image": effectiveOgImg,
          "description": seoSettings.metaDescription,
          ...(schemaPhone ? { "telephone": schemaPhone } : {}),
          ...(schemaEmail ? { "email": schemaEmail } : {}),
          "currenciesAccepted": seoSettings.schemaCurrency || "AED",
          ...(priceRange ? { "priceRange": priceRange } : {}),
          "address": {
            "@type": "PostalAddress",
            "addressLocality": seoSettings.schemaAddressLocality || "Dubai",
            "addressCountry": seoSettings.schemaAddressCountry || "AE"
          }
        }
      ]
    };

    let schemaScript = document.getElementById('site-schema-graph');
    if (!schemaScript) {
      schemaScript = document.createElement('script');
      schemaScript.setAttribute('type', 'application/ld+json');
      schemaScript.setAttribute('id', 'site-schema-graph');
      document.head.appendChild(schemaScript);
    }
    schemaScript.textContent = JSON.stringify(schemaGraph, null, 2);

    // 7. Dedicated Browser Tab Title Favicon
    const resolvedFavicon = '/vanta-favicon.jpg';
    ['icon', 'shortcut icon', 'apple-touch-icon'].forEach((relType) => {
      let iconEl = document.querySelector(`link[rel="${relType}"]`);
      if (!iconEl) {
        iconEl = document.createElement('link');
        iconEl.setAttribute('rel', relType);
        document.head.appendChild(iconEl);
      }
      iconEl.setAttribute('type', 'image/jpeg');
      iconEl.setAttribute('href', resolvedFavicon);
    });

    localStorage.setItem('seoSettings', JSON.stringify(seoSettings));
  }, [seoSettings, storeName, storeLogo, contactInfo, productsList]);

  // Sync hero slides to localStorage
  useEffect(() => {
    localStorage.setItem('heroSlides', JSON.stringify(heroSlides));
  }, [heroSlides]);

  // Features / Brand Value Grid State
  const [features, setFeatures] = useState(() => {
    const saved = localStorage.getItem('features');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      } catch (_) {}
    }
    return defaultFeatures;
  });

  useEffect(() => {
    localStorage.setItem('features', JSON.stringify(features));
  }, [features]);

  // Social Links State (Footer & Admin controlled)
  const [socialLinks, setSocialLinks] = useState(() => {
    const saved = localStorage.getItem('socialLinks');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          // Filter out twitter if old cache had it
          return parsed.filter((s) => s.platform !== 'twitter' && s.id !== 'twitter');
        }
      } catch (_) {}
    }
    return defaultSocialLinks;
  });

  useEffect(() => {
    localStorage.setItem('socialLinks', JSON.stringify(socialLinks));
  }, [socialLinks]);

  // Sync settings with backend
  useEffect(() => {
    fetch('/api/settings', { cache: 'no-store' })
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.settings) {
          // Favicon chosen in Admin -> Logo & Branding (the server also puts it in the page head)
          if (typeof data.settings.faviconUrl === 'string' && data.settings.faviconUrl) {
            document.querySelectorAll('link[rel="icon"], link[rel="shortcut icon"], link[rel="apple-touch-icon"]').forEach((el) => {
              el.setAttribute('href', data.settings.faviconUrl);
              el.removeAttribute('type');
            });
          }
          if (data.settings.logoUrl) {
            setStoreLogo(data.settings.logoUrl);
            localStorage.setItem('storeLogo', data.settings.logoUrl);
          } else {
            // Server has no custom logo: drop any copy that only ever lived in this browser
            setStoreLogo(null);
            localStorage.removeItem('storeLogo');
          }
          if (data.settings.storeName) {
            setStoreName(data.settings.storeName);
            localStorage.setItem('storeName', data.settings.storeName);
          }
          if (typeof data.settings.showLogoText === 'boolean') {
            setShowLogoText(data.settings.showLogoText);
            localStorage.setItem('showLogoText', JSON.stringify(data.settings.showLogoText));
          }
          if (data.settings.heroSlides && Array.isArray(data.settings.heroSlides) && data.settings.heroSlides.length >= 2) {
            setHeroSlides(data.settings.heroSlides);
            localStorage.setItem('heroSlides', JSON.stringify(data.settings.heroSlides));
          } else {
            setHeroSlides(defaultHeroSlides);
            localStorage.setItem('heroSlides', JSON.stringify(defaultHeroSlides));
          }
          if (data.settings.seo && data.settings.seo.metaTitle) {
            setSeoSettings(data.settings.seo);
            localStorage.setItem('seoSettings', JSON.stringify(data.settings.seo));
          }
          if (data.settings.features && Array.isArray(data.settings.features)) {
            setFeatures(data.settings.features);
            localStorage.setItem('features', JSON.stringify(data.settings.features));
          }
          if (data.settings.promoBanner && typeof data.settings.promoBanner === 'object') {
            setPromoBanner(data.settings.promoBanner);
            localStorage.setItem('promoBanner', JSON.stringify(data.settings.promoBanner));
          }
          if (data.settings.announcementTicker && typeof data.settings.announcementTicker === 'object') {
            const nextTicker = {
              ...defaultAnnouncementTicker,
              ...data.settings.announcementTicker,
              items: Array.isArray(data.settings.announcementTicker.items)
                ? data.settings.announcementTicker.items
                : defaultAnnouncementTicker.items
            };
            setAnnouncementTicker(nextTicker);
            localStorage.setItem('announcementTicker', JSON.stringify(nextTicker));
          }
          if (Array.isArray(data.settings.coupons)) {
            setStoreCoupons(data.settings.coupons);
          }
          if (typeof data.settings.showRatings === 'boolean') {
            setShowRatings(data.settings.showRatings);
          }
          if (data.settings.pageContent && typeof data.settings.pageContent === 'object') {
            setPageContent(mergePageContent(data.settings.pageContent));
          }
          if (data.settings.contactInfo && typeof data.settings.contactInfo === 'object') {
            setContactInfo((prev) => ({ ...prev, ...data.settings.contactInfo }));
          }
          if (data.settings.socialLinks && Array.isArray(data.settings.socialLinks)) {
            const sanitized = data.settings.socialLinks.filter((s) => s.platform !== 'twitter' && s.id !== 'twitter');
            setSocialLinks(sanitized);
            localStorage.setItem('socialLinks', JSON.stringify(sanitized));
          }
          // Old copy of the product list kept in settings: only a fallback when nothing else
          // is loaded. /api/products (the products table) is the source of truth.
          if (data.settings.products && Array.isArray(data.settings.products) && data.settings.products.length > 0) {
            setProductsList((prev) => (prev && prev.length > 0 ? prev : data.settings.products));
          }
        }
      })
      .catch(() => {
        // Offline / fallback to localStorage
      });

    // Fetch categories from backend database
    fetch('/api/categories')
      .then((res) => res.json())
      .then((data) => {
        if (data.success && Array.isArray(data.categories) && data.categories.length > 0) {
          const cleaned = data.categories.filter(c => c && !['groceries', 'sneakers', 'gaming-vr'].includes(c.id) && (c.count === undefined || Number(c.count) > 0));
          setCategories(cleaned);
          localStorage.setItem('categories', JSON.stringify(cleaned));
        }
      })
      .catch(() => {});

    // Fetch products (light list: no long descriptions; product pages and the admin load full data)
    fetch(window.location.pathname.startsWith('/admin') ? '/api/products' : '/api/products?lite=1')
      .then((res) => res.json())
      .then((data) => {
        if (data.success && Array.isArray(data.products) && data.products.length > 0) {
          setProductsList((prev) => {
            // Skip the update only when nothing a shopper sees or pays for has changed
            const signature = (list) =>
              list
                .map((p) =>
                  [p.id, p.name, p.price, p.discountPrice, p.stock, p.image, p.chargeDelivery !== false, p.chargeTax === true, !!p.isFeatured, !!p.isBestSeller, !!p.isNewArrival].join('|')
                )
                .join(';');
            if (prev && prev.length === data.products.length && signature(prev) === signature(data.products)) {
              return prev; // Identical, avoid re-rendering entire app
            }
            const enriched = data.products.map((p) => {
              if (!p.reviews || !Array.isArray(p.reviews) || p.reviews.length === 0) {
                const summary = getProductRatingSummary(p);
                return { ...p, rating: summary.rating, reviewsCount: summary.reviewsCount, reviews: summary.reviews };
              }
              return p;
            });
            try {
              localStorage.setItem('products', JSON.stringify(enriched));
            } catch (_) {}
            return enriched;
          });
        }
      })
      .catch(() => {})
      .finally(() => setProductsLoaded(true));
  }, []);

  const uploadCategoryImage = async (file) => {
    if (!file) return null;
    const formData = new FormData();
    formData.append('image', file);
    try {
      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData
      });
      const data = await res.json();
      if (data.success && data.imageUrl) {
        triggerToast('Category image uploaded to storage!', 'success');
        return data.imageUrl;
      }
      throw new Error(data.message || 'Upload failed');
    } catch (_) {
      return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          resolve(reader.result);
        };
        reader.readAsDataURL(file);
      });
    }
  };

  const addCategory = async (newCatData) => {
    const name = (newCatData.name || '').trim();
    if (!name) {
      triggerToast('Category name is required', 'warning');
      return null;
    }
    const catId = newCatData.id || name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const newCategory = {
      id: catId,
      name,
      icon: newCatData.icon || 'RiShoppingBagLine',
      image: newCatData.image || '',
      description: newCatData.description || `${name} collection.`,
      count: 0
    };

    setCategories((prev) => {
      const updated = [...prev.filter((c) => c.id !== catId), newCategory];
      try {
        localStorage.setItem('categories', JSON.stringify(updated));
      } catch (_) {}
      return updated;
    });

    try {
      await authFetch('/api/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newCategory)
      });
    } catch (_) {}

    triggerToast(`Category "${name}" added successfully!`, 'success');
    return newCategory;
  };

  const deleteCategory = async (catId) => {
    setCategories((prev) => {
      const updated = prev.filter((c) => c.id !== catId);
      try {
        localStorage.setItem('categories', JSON.stringify(updated));
      } catch (_) {}
      return updated;
    });

    try {
      await authFetch(`/api/categories/${catId}`, { method: 'DELETE' });
    } catch (_) {}

    triggerToast('Category deleted.', 'info');
  };

  const updateCategory = async (catId, updatedFields) => {
    setCategories((prev) => {
      const updated = prev.map((c) => (c.id === catId ? { ...c, ...updatedFields } : c));
      try {
        localStorage.setItem('categories', JSON.stringify(updated));
      } catch (_) {}
      return updated;
    });

    try {
      await authFetch('/api/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: catId, ...updatedFields })
      });
    } catch (_) {}

    triggerToast('Category updated successfully!', 'success');
  };


  // Saved on the server so every visitor sees it (not only this browser)
  const updateContactInfo = async (newInfo) => {
    const previous = contactInfo;
    const updated = { ...contactInfo, ...newInfo };
    setContactInfo(updated);
    localStorage.setItem('contactInfo', JSON.stringify(updated));
    try {
      const res = await authFetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contactInfo: updated })
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      triggerToast('Contact details saved. Live for all visitors.', 'success');
    } catch (err) {
      setContactInfo(previous);
      localStorage.setItem('contactInfo', JSON.stringify(previous));
      triggerToast(`Contact details not saved: ${err.message}`, 'error');
    }
  };

  // About / FAQ / Contact page text, edited in Admin > Pages (settings "pageContent")
  const [pageContent, setPageContent] = useState(() => mergePageContent(null));

  // page: 'about' | 'faq' | 'contact'; data replaces that page's saved content
  const savePageContent = async (page, data) => {
    const previous = pageContent;
    const next = { ...pageContent, [page]: { ...pageContent[page], ...data } };
    setPageContent(next);
    try {
      const res = await authFetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pageContent: next })
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      triggerToast('Page saved. Live for all visitors.', 'success');
      return true;
    } catch (err) {
      setPageContent(previous);
      triggerToast(`Page not saved: ${err.message}`, 'error');
      return false;
    }
  };

  // Contact Messages / Inquiries State (Routed to Super Admin)
  // Contact form messages live in the database; the admin inbox loads them from the server.
  const [contactMessages, setContactMessages] = useState([]);

  // Returns true when the server stored the message
  const submitContactMessage = async (msgData) => {
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: msgData.name || '',
          email: msgData.email || '',
          phone: msgData.phone || '',
          subject: msgData.subject || 'Customer Inquiry',
          message: msgData.message || ''
        })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) throw new Error(data.message || `HTTP ${res.status}`);
      triggerToast('Thank you! Your message has been sent. We will get back to you soon.', 'success');
      return true;
    } catch (err) {
      triggerToast(`Message not sent: ${err.message}`, 'error');
      return false;
    }
  };

  const fetchContactMessages = async () => {
    try {
      const res = await authFetch('/api/contact');
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success && Array.isArray(data.messages)) setContactMessages(data.messages);
    } catch (_) {}
  };

  const markContactMessageRead = async (msgId, isRead = true) => {
    setContactMessages((prev) => prev.map((m) => (m.id === msgId ? { ...m, isRead } : m)));
    try {
      await authFetch(`/api/contact/${msgId}/read`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isRead })
      });
    } catch (_) {}
  };

  const deleteContactMessage = async (msgId) => {
    try {
      const res = await authFetch(`/api/contact/${msgId}`, { method: 'DELETE' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      setContactMessages((prev) => prev.filter((m) => m.id !== msgId));
      triggerToast('Message deleted.', 'info');
    } catch (err) {
      triggerToast(`Message not deleted: ${err.message}`, 'error');
    }
  };

  // Admin: remove an order completely
  const deleteOrder = async (orderId) => {
    try {
      const res = await authFetch(`/api/orders/${orderId}`, { method: 'DELETE' });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) throw new Error(data.message || `HTTP ${res.status}`);
      setOrders((prev) => prev.filter((o) => o.orderId !== orderId));
      triggerToast(`Order ${orderId} deleted.`, 'info');
      return true;
    } catch (err) {
      triggerToast(`Order not deleted: ${err.message}`, 'error');
      return false;
    }
  };

  // Coupons: managed in Admin > Coupons and stored in settings ("coupons").
  // Until the admin saves a list, the built-in starter coupons apply.
  const [storeCoupons, setStoreCoupons] = useState(coupons);

  // Task D12: star ratings/reviews can be hidden site-wide until the owner confirms they are real
  const [showRatings, setShowRatings] = useState(true);

  const saveShowRatings = async (value) => {
    const previous = showRatings;
    setShowRatings(value);
    try {
      const res = await authFetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ showRatings: value })
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      triggerToast(value ? 'Star ratings are now shown on the site.' : 'Star ratings are now hidden on the site.', 'success');
    } catch (err) {
      setShowRatings(previous);
      triggerToast(`Setting not saved: ${err.message}`, 'error');
    }
  };

  const saveCoupons = async (list) => {
    const previous = storeCoupons;
    setStoreCoupons(list);
    try {
      const res = await authFetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ coupons: list })
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      triggerToast('Coupons saved.', 'success');
      return true;
    } catch (err) {
      setStoreCoupons(previous);
      triggerToast(`Coupons not saved: ${err.message}`, 'error');
      return false;
    }
  };

  const uploadLogo = async (file) => {
    if (!file) return;

    const formData = new FormData();
    formData.append('logo', file);

    // The logo must be saved on the server, otherwise only this browser would see it.
    // Errors are thrown so the admin page shows what went wrong.
    const response = await authFetch('/api/settings/logo', {
      method: 'POST',
      body: formData
    });
    const data = await response.json().catch(() => ({}));

    if (!response.ok || !data.success || !data.logoUrl) {
      if (response.status === 401 || response.status === 403) {
        throw new Error('Your admin session has expired. Please log in again.');
      }
      throw new Error(data.message || `Server error (${response.status})`);
    }

    setStoreLogo(data.logoUrl);
    localStorage.setItem('storeLogo', data.logoUrl);
    triggerToast('Logo saved! It is now live for all visitors.', 'success');
    return data.logoUrl;
  };

  const resetLogo = async () => {
    try {
      await authFetch('/api/settings/logo', { method: 'DELETE' });
    } catch (_) {}
    setStoreLogo(null);
    localStorage.removeItem('storeLogo');
    triggerToast('Logo reset to default.', 'info');
  };

  const updateStoreName = async (name) => {
    setStoreName(name);
    localStorage.setItem('storeName', name);
    try {
      await authFetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ storeName: name })
      });
    } catch (_) {}
    triggerToast('Store name updated!', 'success');
  };

  const toggleShowLogoText = async (val) => {
    setShowLogoText(val);
    localStorage.setItem('showLogoText', JSON.stringify(val));
    try {
      await authFetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ showLogoText: val })
      });
    } catch (_) {}
  };

  // Hero & SEO operations
  const updateHeroSlide = (slideId, updatedFields) => {
    setHeroSlides((prev) => {
      const next = prev.map((s) => (s.id === slideId ? { ...s, ...updatedFields } : s));
      try {
        authFetch('/api/settings', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ heroSlides: next })
        });
      } catch (_) {}
      return next;
    });
    triggerToast('Hero slide updated!', 'success');
  };

  const addHeroSlide = (newSlide = {}) => {
    const slideWithId = {
      id: Date.now(),
      title: newSlide.title || 'New Highlight Banner',
      subtitle: newSlide.subtitle || 'EXCLUSIVE COLLECTION',
      description: newSlide.description || 'Add an attractive description here.',
      image: newSlide.image || '',
      link: newSlide.link || '/shop',
      btnText: newSlide.btnText || 'Shop Collection',
      bgColor: newSlide.bgColor || 'from-primary-600 to-primary-900',
      textColor: 'text-white'
    };
    setHeroSlides((prev) => {
      const next = [...prev, slideWithId];
      try {
        authFetch('/api/settings', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ heroSlides: next })
        });
      } catch (_) {}
      return next;
    });
    triggerToast('New slide added to Hero section!', 'success');
    return slideWithId;
  };

  const deleteHeroSlide = (slideId) => {
    setHeroSlides((prev) => {
      if (prev.length <= 1) {
        triggerToast('At least one slide must remain.', 'warning');
        return prev;
      }
      const next = prev.filter((s) => s.id !== slideId);
      try {
        authFetch('/api/settings', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ heroSlides: next })
        });
      } catch (_) {}
      triggerToast('Slide deleted.', 'info');
      return next;
    });
  };

  const resetHeroSlides = () => {
    setHeroSlides(defaultHeroSlides);
    localStorage.setItem('heroSlides', JSON.stringify(defaultHeroSlides));
    try {
      authFetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ heroSlides: defaultHeroSlides })
      });
    } catch (_) {}
    triggerToast('Hero slides reset to default.', 'info');
  };

  const updateSeoSettings = (newSeo) => {
    setSeoSettings((prev) => {
      const next = { ...prev, ...newSeo };
      localStorage.setItem('seoSettings', JSON.stringify(next));
      try {
        authFetch('/api/settings', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ seo: next })
        });
      } catch (_) {}
      return next;
    });
    triggerToast('SEO, OpenGraph & Schema settings saved successfully!', 'success');
  };

  const saveCustomCanonicals = async (nextCanonicals, successMsg = 'Canonical URLs saved to database!') => {
    const list = Array.isArray(nextCanonicals) ? nextCanonicals : [];
    let updatedSeo = null;
    setSeoSettings((prev) => {
      updatedSeo = { ...prev, customCanonicals: list };
      localStorage.setItem('seoSettings', JSON.stringify(updatedSeo));
      return updatedSeo;
    });
    try {
      const res = await authFetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ seo: updatedSeo })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        triggerToast(data.message || 'Failed to save canonicals to database.', 'error');
        return false;
      }
      triggerToast(successMsg, 'success');
      return true;
    } catch (_) {
      triggerToast('Saved locally, but could not reach server.', 'warning');
      return false;
    }
  };

  const updatePageSeo = (pageKey, pageSeoData) => {
    setSeoSettings((prev) => {
      const currentPages = prev.pages || defaultSeoSettings.pages;
      const updatedPages = {
        ...currentPages,
        [pageKey]: {
          ...(currentPages[pageKey] || {}),
          ...pageSeoData
        }
      };
      const next = {
        ...prev,
        pages: updatedPages
      };
      localStorage.setItem('seoSettings', JSON.stringify(next));
      try {
        authFetch('/api/settings', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ seo: next })
        });
      } catch (_) {}
      return next;
    });
    const pageDisplayName = (prev) => {
      const names = { home: 'Home', shop: 'Shop', about: 'About', contact: 'Contact', faq: 'FAQ' };
      return names[pageKey] || pageKey.toUpperCase();
    };
    triggerToast(`SEO for "${pageKey.toUpperCase()}" page updated!`, 'success');
  };

  const updatePromoBanner = (updates) => {
    setPromoBanner((prev) => {
      const next = { ...prev, ...updates };
      localStorage.setItem('promoBanner', JSON.stringify(next));
      try {
        authFetch('/api/settings', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ promoBanner: next })
        });
      } catch (_) {}
      return next;
    });
    triggerToast('Promotional banner updated successfully!', 'success');
  };

  const uploadPromoImage = async (file) => {
    if (!file) return null;
    const formData = new FormData();
    formData.append('image', file);
    try {
      const res = await authFetch('/api/settings/upload-image', {
        method: 'POST',
        body: formData
      });
      const data = await res.json();
      if (data.success && data.imageUrl) {
        triggerToast('Promo banner image uploaded!', 'success');
        return data.imageUrl;
      }
      throw new Error(data.message || 'Upload failed');
    } catch (_) {
      return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          resolve(reader.result);
        };
        reader.readAsDataURL(file);
      });
    }
  };

  const resetPromoBanner = () => {
    setPromoBanner(defaultPromoBanner);
    localStorage.setItem('promoBanner', JSON.stringify(defaultPromoBanner));
    try {
      authFetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ promoBanner: defaultPromoBanner })
      });
    } catch (_) {}
    triggerToast('Promotional banner reset to default.', 'info');
  };

  const updateAnnouncementTicker = async (updates) => {
    const next = {
      ...announcementTicker,
      ...updates,
      items: Array.isArray(updates?.items) ? updates.items : announcementTicker.items
    };
    setAnnouncementTicker(next);
    localStorage.setItem('announcementTicker', JSON.stringify(next));
    try {
      const res = await authFetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ announcementTicker: next })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        triggerToast(data.message || 'Failed to save ticker to database.', 'error');
        return false;
      }
      triggerToast('Top ad ticker saved to database!', 'success');
      return true;
    } catch (_) {
      triggerToast('Saved locally, but could not reach server.', 'warning');
      return false;
    }
  };

  const resetAnnouncementTicker = async () => {
    setAnnouncementTicker(defaultAnnouncementTicker);
    localStorage.setItem('announcementTicker', JSON.stringify(defaultAnnouncementTicker));
    try {
      await authFetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ announcementTicker: defaultAnnouncementTicker })
      });
    } catch (_) {}
    triggerToast('Top ad ticker reset to default.', 'info');
  };

  const uploadOgImage = async (file) => {
    if (!file) return null;
    const formData = new FormData();
    formData.append('image', file);
    try {
      const res = await authFetch('/api/settings/upload-image', {
        method: 'POST',
        body: formData
      });
      const data = await res.json();
      if (data.success && data.imageUrl) {
        triggerToast('OpenGraph social image uploaded!', 'success');
        return data.imageUrl;
      }
      throw new Error(data.message || 'Upload failed');
    } catch (_) {
      return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          resolve(reader.result);
        };
        reader.readAsDataURL(file);
      });
    }
  };

  const uploadHeroImage = async (file) => {
    if (!file) return;
    const formData = new FormData();
    formData.append('image', file);
    try {
      const res = await authFetch('/api/settings/upload-image', {
        method: 'POST',
        body: formData
      });
      const data = await res.json();
      if (data.success && data.imageUrl) {
        triggerToast('Slide image uploaded to server!', 'success');
        return data.imageUrl;
      }
      throw new Error(data.message || 'Upload failed');
    } catch (_) {
      return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          resolve(reader.result);
        };
        reader.readAsDataURL(file);
      });
    }
  };

  // Features banner operations
  const updateFeature = (featureId, updatedFields) => {
    setFeatures((prev) => {
      const next = prev.map((f) => (f.id === featureId ? { ...f, ...updatedFields } : f));
      try {
        authFetch('/api/settings', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ features: next })
        });
      } catch (_) {}
      return next;
    });
    triggerToast('Feature banner updated!', 'success');
  };

  const resetFeatures = () => {
    setFeatures(defaultFeatures);
    localStorage.setItem('features', JSON.stringify(defaultFeatures));
    try {
      authFetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ features: defaultFeatures })
      });
    } catch (_) {}
    triggerToast('Features banner reset to defaults.', 'info');
  };

  const updateSocialLinks = async (nextLinks) => {
    setSocialLinks(nextLinks);
    localStorage.setItem('socialLinks', JSON.stringify(nextLinks));
    try {
      await authFetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ socialLinks: nextLinks })
      });
    } catch (_) {}
    triggerToast('Social links updated successfully!', 'success');
  };

  const resetSocialLinks = async () => {
    setSocialLinks(defaultSocialLinks);
    localStorage.setItem('socialLinks', JSON.stringify(defaultSocialLinks));
    try {
      await authFetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ socialLinks: defaultSocialLinks })
      });
    } catch (_) {}
    triggerToast('Social links reset to default.', 'info');
  };

  const uploadFeatureIcon = async (file) => {
    if (!file) return null;
    const formData = new FormData();
    formData.append('image', file);
    try {
      const res = await authFetch('/api/settings/upload-image', {
        method: 'POST',
        body: formData
      });
      const data = await res.json();
      if (data.success && data.imageUrl) {
        triggerToast('Icon uploaded successfully!', 'success');
        return data.imageUrl;
      }
      throw new Error(data.message || 'Upload failed');
    } catch (_) {
      return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          resolve(reader.result);
        };
        reader.readAsDataURL(file);
      });
    }
  };

  // Admin product operations
  const uploadProductImage = async (file) => {
    if (!file) return null;
    const formData = new FormData();
    formData.append('image', file);
    try {
      const res = await authFetch('/api/settings/upload-image', {
        method: 'POST',
        body: formData
      });
      const data = await res.json();
      if (data.success && data.imageUrl) {
        triggerToast('Product image uploaded successfully!', 'success');
        return data.imageUrl;
      }
      throw new Error(data.message || 'Upload failed');
    } catch (_) {
      return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          resolve(reader.result);
        };
        reader.readAsDataURL(file);
      });
    }
  };

  const addProduct = async (newProduct) => {
    const rawImages = Array.isArray(newProduct.images) && newProduct.images.length > 0
      ? newProduct.images.filter(Boolean)
      : (newProduct.image ? [newProduct.image] : []);
    const rawImage = rawImages[0] || '';
    const generatedId = newProduct.id || (typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : ('vnt-' + Date.now()));
    const catCode = (newProduct.category || 'GEN').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4) || 'GEN';
    const generatedSku = (newProduct.sku && newProduct.sku.trim())
      ? newProduct.sku.trim().toUpperCase()
      : `VNT-${catCode}-${Math.floor(1000 + Math.random() * 9000)}`;

    const productWithId = {
      ...newProduct,
      id: generatedId,
      sku: generatedSku,
      rating: newProduct.rating || 5.0,
      reviewsCount: newProduct.reviewsCount || 0,
      isFeatured: !!newProduct.isFeatured,
      isBestSeller: !!newProduct.isBestSeller,
      isNewArrival: typeof newProduct.isNewArrival === 'boolean' ? newProduct.isNewArrival : true,
      image: rawImage,
      images: rawImages,
      colorImages: newProduct.colorImages && typeof newProduct.colorImages === 'object' ? newProduct.colorImages : {}
    };
    setProductsList((prev) => {
      const next = [productWithId, ...prev];
      localStorage.setItem('products', JSON.stringify(next));
      try {
        authFetch('/api/settings', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ products: next })
        });
      } catch (_) {}
      return next;
    });

    // Persist directly into MySQL products table; the server confirms the final unique URL slug
    try {
      const res = await authFetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(productWithId)
      });
      const data = await res.json().catch(() => null);
      if (data && data.success && data.slug) {
        productWithId.slug = data.slug;
        setProductsList((prev) => prev.map((p) => (String(p.id) === String(generatedId) ? { ...p, slug: data.slug } : p)));
      }
    } catch (_) {}

    triggerToast(`Product "${productWithId.name}" (${generatedSku}) added successfully!`, 'success');
    return productWithId;
  };

  // Saves to the products table first; the list only changes when the server accepted the save,
  // so a refused URL or a conflicting edit never shows as saved. Returns { success, message }.
  const updateProduct = async (productId, updatedFields) => {
    let data = null;
    try {
      const res = await authFetch(`/api/products/${productId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedFields)
      });
      data = await res.json().catch(() => null);
      if (!res.ok || !data || data.success === false) {
        const message = (data && data.message) || 'The product could not be saved. Please try again.';
        triggerToast(message, 'error');
        return { success: false, message, code: data && data.code };
      }
    } catch (_) {
      const message = 'Could not reach the server. The product was not saved.';
      triggerToast(message, 'error');
      return { success: false, message };
    }

    const { expectedUpdatedAt: _ignored, ...fields } = updatedFields;
    const saved = { ...fields, ...(data.slug ? { slug: data.slug } : {}), ...(data.updatedAt ? { updatedAt: data.updatedAt } : {}) };
    setProductsList((prev) => {
      const next = prev.map((p) => (String(p.id) === String(productId) ? { ...p, ...saved } : p));
      try {
        localStorage.setItem('products', JSON.stringify(next));
      } catch (_) {}
      return next;
    });

    triggerToast('Product updated successfully!', 'success');
    return { success: true, slug: data.slug, updatedAt: data.updatedAt };
  };

  const toggleProductBadge = (productId, badgeKey) => {
    setProductsList((prev) => {
      let updatedName = '';
      let newState = false;
      const next = prev.map((p) => {
        if (String(p.id) === String(productId)) {
          updatedName = p.name;
          newState = !p[badgeKey];
          return { ...p, [badgeKey]: newState };
        }
        return p;
      });
      localStorage.setItem('products', JSON.stringify(next));
      // Save to the products table (the storefront's source of truth)
      authFetch(`/api/products/${productId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ [badgeKey]: newState })
      })
        .then((res) => {
          if (!res.ok) triggerToast('Could not save this change on the server. Please log in again and retry.', 'error');
        })
        .catch(() => triggerToast('Could not reach the server. The change was not saved.', 'error'));
      const badgeLabel =
        badgeKey === 'isFeatured'
          ? 'Featured'
          : badgeKey === 'isBestSeller'
          ? 'Best Seller'
          : 'New Arrival';
      triggerToast(
        `${badgeLabel} ${newState ? 'ON' : 'OFF'} for "${updatedName}"`,
        newState ? 'success' : 'info'
      );
      return next;
    });
  };

  // field: 'chargeDelivery' | 'chargeTax'
  const setProductCharge = async (productId, field, value) => {
    const previous = productsList;
    const apply = (list) => {
      const next = list.map((p) => (String(p.id) === String(productId) ? { ...p, [field]: value } : p));
      try {
        localStorage.setItem('products', JSON.stringify(next));
      } catch (_) {}
      return next;
    };
    setProductsList(apply);

    const label = field === 'chargeDelivery' ? 'Delivery charge' : 'Tax';
    try {
      const res = await authFetch(`/api/products/${productId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ [field]: value })
      });
      if (!res.ok) throw new Error((await res.json().catch(() => ({}))).message || `HTTP ${res.status}`);
      triggerToast(`${label} ${value ? 'ON' : 'OFF'}`, value ? 'success' : 'info');
    } catch (err) {
      setProductsList(previous);
      triggerToast(`${label} not saved: ${err.message}`, 'error');
    }
  };

  // Apply delivery / tax ON or OFF to every product at once
  const setAllProductsCharge = async (field, value) => {
    const previous = productsList;
    setProductsList((list) => list.map((p) => ({ ...p, [field]: value })));

    const label = field === 'chargeDelivery' ? 'Delivery charge' : 'Tax';
    try {
      const res = await authFetch('/api/products/charges', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ [field]: value })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) throw new Error(data.message || `HTTP ${res.status}`);
      triggerToast(`${label} turned ${value ? 'ON' : 'OFF'} for all ${data.changed} products`, 'success');
    } catch (err) {
      setProductsList(previous);
      triggerToast(`${label} not saved: ${err.message}`, 'error');
    }
  };

  const deleteProduct = async (productId) => {
    setProductsList((prev) => {
      const next = prev.filter((p) => String(p.id) !== String(productId));
      localStorage.setItem('products', JSON.stringify(next));
      try {
        authFetch('/api/settings', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ products: next })
        });
      } catch (_) {}
      return next;
    });

    // Delete from MySQL products table
    try {
      await authFetch(`/api/products/${productId}`, { method: 'DELETE' });
    } catch (_) {}

    triggerToast('Product deleted.', 'info');
  };

  const clearAllProducts = async () => {
    try {
      await authFetch('/api/products', { method: 'DELETE' });
    } catch (_) {}
    setProductsList([]);
    try {
      localStorage.setItem('products', JSON.stringify([]));
    } catch (_) {}
    triggerToast('All dummy products removed successfully.', 'success');
  };

  const fetchProductsFromApi = async () => {
    try {
      const res = await fetch('/api/products');
      const data = await res.json();
      if (data.success && Array.isArray(data.products)) {
        setProductsList(data.products);
        try {
          localStorage.setItem('products', JSON.stringify(data.products));
        } catch (_) {}
        return data.products;
      }
    } catch (_) {}
    return [];
  };
  const updateOrderStatus = async (orderId, newStatus) => {
    setOrders((prev) =>
      prev.map((ord) => (ord.orderId === orderId ? { ...ord, status: newStatus } : ord))
    );
    try {
      const res = await authFetch(`/api/orders/${orderId}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.message || `HTTP ${res.status}`);
      }
      triggerToast(`Order ${orderId} updated to ${newStatus}`, 'success');
    } catch (err) {
      triggerToast(`Order ${orderId} status not saved: ${err.message}`, 'error');
    }
  };

  // Cart operations
  const addToCart = (product, color, size, quantity = 1, showToast = true) => {
    const selectedColor = color || (product.colors && product.colors[0]) || 'Standard';
    const selectedSize = size || (product.sizes && product.sizes[0]) || 'Standard';
    const cartItemId = `${product.id}-${selectedColor}-${selectedSize}`;

    const existingItem = cart.find((item) => item.cartItemId === cartItemId);
    const currentQty = existingItem ? existingItem.quantity : 0;
    const newQty = currentQty + quantity;

    if (newQty > product.stock) {
      triggerToast(`Cannot add more. Only ${product.stock} items in stock.`, 'warning');
      return;
    }

    setCart((prevCart) => {
      const existingItemIndex = prevCart.findIndex((item) => item.cartItemId === cartItemId);
      if (existingItemIndex > -1) {
        const updatedCart = [...prevCart];
        updatedCart[existingItemIndex] = {
          ...updatedCart[existingItemIndex],
          quantity: updatedCart[existingItemIndex].quantity + quantity
        };
        return updatedCart;
      } else {
        return [...prevCart, {
          cartItemId,
          id: product.id,
          name: product.name,
          brand: product.brand,
          price: product.price,
          discountPrice: product.discountPrice,
          image: product.images && product.images[0] ? product.images[0] : '',
          color: selectedColor,
          size: selectedSize,
          quantity,
          stock: product.stock
        }];
      }
    });

    if (showToast) {
      if (existingItem) {
        triggerToast(`Updated ${product.name} quantity in your cart!`, 'success');
      } else {
        triggerToast(`${product.name} added to your cart!`, 'success');
      }
    }
  };

  const removeFromCart = (cartItemId) => {
    const item = cart.find((i) => i.cartItemId === cartItemId);
    if (item) {
      triggerToast(`${item.name} removed from your cart.`, 'info');
    }
    setCart((prevCart) => prevCart.filter((i) => i.cartItemId !== cartItemId));
  };

  const updateQuantity = (cartItemId, newQuantity) => {
    if (newQuantity < 1) return;
    setCart((prevCart) =>
      prevCart.map((item) => {
        if (item.cartItemId === cartItemId) {
          if (newQuantity > item.stock) {
            triggerToast(`Sorry, only ${item.stock} units available in stock.`, 'warning');
            return item;
          }
          return { ...item, quantity: newQuantity };
        }
        return item;
      })
    );
  };

  const applyCoupon = (code) => {
    const coupon = storeCoupons.find(
      (c) => c.active !== false && String(c.code).toUpperCase() === String(code).trim().toUpperCase()
    );
    if (!coupon) {
      triggerToast('Invalid coupon code.', 'error');
      return false;
    }
    
    const subtotal = getCartSubtotal();
    if (subtotal < coupon.minSpend) {
      triggerToast(`Coupon requires a minimum purchase of AED ${coupon.minSpend}.`, 'warning');
      return false;
    }

    setActiveCoupon(coupon);
    triggerToast(`Coupon "${coupon.code}" applied!`, 'success');
    return true;
  };

  const removeCoupon = () => {
    setActiveCoupon(null);
    triggerToast('Coupon removed.', 'info');
  };

  // Cart helper calculations
  const getCartCount = () => cart.reduce((total, item) => total + item.quantity, 0);
  
  const getCartSubtotal = () => cart.reduce((total, item) => {
    const activePrice = item.discountPrice || item.price;
    return total + activePrice * item.quantity;
  }, 0);

  const getCartDiscount = () => {
    if (!activeCoupon) return 0;
    const subtotal = getCartSubtotal();
    if (activeCoupon.discountType === 'percentage') {
      return (subtotal * activeCoupon.value) / 100;
    } else if (activeCoupon.discountType === 'fixed') {
      return activeCoupon.value;
    }
    return 0;
  };

  // Admin can switch delivery / tax off per product. Read the live product so a change in the
  // admin also applies to items already sitting in a customer's cart.
  const getChargeFlags = (item) => {
    const live = productsList.find((p) => String(p.id) === String(item.id));
    const source = live || item;
    return {
      delivery: source.chargeDelivery !== false,
      tax: source.chargeTax === true
    };
  };

  // Delivery: fixed AED 15 for every unit of a product that has delivery charges on.
  const calculateShipping = (items) =>
    items.reduce((total, item) => {
      return getChargeFlags(item).delivery ? total + DELIVERY_CHARGE_PER_ITEM * (item.quantity || 1) : total;
    }, 0);

  // Tax: only on products with tax on. A coupon discount is shared across items by value.
  const calculateTax = (items, discount = 0) => {
    let subtotal = 0;
    let taxable = 0;
    items.forEach((item) => {
      const line = (item.discountPrice || item.price || 0) * (item.quantity || 1);
      subtotal += line;
      if (getChargeFlags(item).tax) taxable += line;
    });
    if (subtotal <= 0 || taxable <= 0) return 0;
    const taxableDiscount = Math.min(discount, subtotal) * (taxable / subtotal);
    return Math.max(0, (taxable - taxableDiscount) * TAX_RATE);
  };

  const getShippingCost = () => calculateShipping(cart);

  const getTaxAmount = () => calculateTax(cart, getCartDiscount());

  const getCartTotal = () => {
    const subtotal = getCartSubtotal();
    const discount = getCartDiscount();
    const shipping = getShippingCost();
    const tax = getTaxAmount();
    return Math.max(0, subtotal - discount + shipping + tax);
  };

  // Wishlist operations
  const toggleWishlist = (product) => {
    setWishlist((prevWishlist) => {
      const isAlreadyIn = prevWishlist.some((item) => item.id === product.id);
      if (isAlreadyIn) {
        triggerToast(`${product.name} removed from your wishlist.`, 'info');
        return prevWishlist.filter((item) => item.id !== product.id);
      } else {
        triggerToast(`${product.name} added to your wishlist!`, 'success');
        return [...prevWishlist, {
          id: product.id,
          name: product.name,
          brand: product.brand,
          price: product.price,
          discountPrice: product.discountPrice,
          image: product.images[0],
          rating: product.rating,
          stock: product.stock
        }];
      }
    });
  };

  // Registered Users list from localStorage (sync for local authentication)
  const getRegisteredUsers = () => {
    try {
      const saved = localStorage.getItem('registeredUsers');
      return saved ? JSON.parse(saved) : [];
    } catch (_) {
      return [];
    }
  };

  const saveRegisteredUser = (userData) => {
    try {
      const users = getRegisteredUsers();
      const updated = [...users.filter((u) => u.email.toLowerCase() !== userData.email.toLowerCase()), userData];
      localStorage.setItem('registeredUsers', JSON.stringify(updated));
    } catch (_) {}
  };

  // Authentication operations with SQLite Backend
  const login = async (email, password) => {
    if (!email || !password) {
      triggerToast('Email and password are required.', 'warning');
      return false;
    }
    const normalizedEmail = email.trim().toLowerCase();

    // 1. Authenticate with Backend API (Sets httpOnly refreshToken cookie)
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email: normalizedEmail, password })
      });
      const data = await response.json();

      if (response.ok && data.success && data.user) {
        setUser(data.user);
        if (data.accessToken) setAccessToken(data.accessToken);
        localStorage.setItem('user', JSON.stringify(data.user));
        triggerToast(data.message || 'Logged in successfully!', 'success');
        return true;
      } else {
        triggerToast(data.message || 'Invalid email or password.', 'error');
        return false;
      }
    } catch (_) {
      // No offline login: without the server nobody can be verified
      triggerToast('Cannot reach the server. Please check your connection and try again.', 'error');
      return false;
    }
  };

  const register = async (fullName, email, phone, password) => {
    if (!fullName || !email || !password) {
      triggerToast('All required fields must be filled.', 'warning');
      return false;
    }
    const normalizedEmail = email.trim().toLowerCase();

    // Check if email already registered locally
    const existingLocally = getRegisteredUsers().find((u) => u.email.toLowerCase() === normalizedEmail);
    if (existingLocally) {
      triggerToast('An account with this email already exists. Please sign in.', 'error');
      return false;
    }

    // 1. Register with Backend API (Sets httpOnly refreshToken cookie)
    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ name: fullName, email: normalizedEmail, phone, password })
      });
      const data = await response.json();

      if (response.ok && data.success && data.user) {
        setUser(data.user);
        if (data.accessToken) setAccessToken(data.accessToken);
        localStorage.setItem('user', JSON.stringify(data.user));
        saveRegisteredUser({ name: fullName, email: normalizedEmail, phone, password, role: data.user.role || 'customer' });
        triggerToast(data.message || 'Account registered successfully!', 'success');
        return true;
      } else {
        triggerToast(data.message || 'Registration failed.', 'error');
        return false;
      }
    } catch (_) {
      // 2. Offline / Local fallback: Save user to registeredUsers
      const isSuper = normalizedEmail === 'superadmin@gmail.com';
      const isAdmin = isSuper || normalizedEmail.includes('admin');
      const userUid = typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : ('usr_' + Date.now());
      const newUser = {
        id: userUid,
        uid: userUid,
        name: fullName,
        email: normalizedEmail,
        password: password,
        role: isSuper ? 'superadmin' : isAdmin ? 'admin' : 'customer',
        phone: phone || '',
        avatar: null,
        joinedDate: new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
        addresses: []
      };
      saveRegisteredUser(newUser);
      const { password: _newPwd, ...safeUser } = newUser;
      setUser(safeUser);
      localStorage.setItem('user', JSON.stringify(safeUser));
      triggerToast('Account registered successfully! Welcome to VANTA DUBAI.', 'success');
      return true;
    }
  };

  const logout = async () => {
    try {
      await fetch('/api/auth/logout', {
        method: 'POST',
        credentials: 'include'
      });
    } catch (_) {}
    setUser(null);
    setAccessToken(null);
    localStorage.removeItem('user');
    setCart([]);
    setWishlist([]);
    setActiveCoupon(null);
    triggerToast('Logged out successfully.', 'info');
    if (window.location.pathname.startsWith('/admin') || window.location.pathname.startsWith('/profile')) {
      window.location.href = '/';
    }
  };

  const updateProfile = (updatedData) => {
    setUser((prevUser) => {
      if (!prevUser) return null;
      triggerToast('Profile updated!', 'success');
      return { ...prevUser, ...updatedData };
    });
  };

  // Checkout / Create Order (Supports cart orders and direct Cash on Delivery modal orders)
  const createOrder = async (shippingDetails, paymentMethod, directItems = null, customTotal = null) => {
    const isDirectOrder = Array.isArray(directItems) && directItems.length > 0;
    const orderItems = isDirectOrder ? directItems : [...cart];

    let subtotalVal = 0;
    let shippingVal = 0;
    let taxVal = 0;
    let discountVal = 0;
    let finalTotalVal = 0;

    if (isDirectOrder) {
      subtotalVal = orderItems.reduce((acc, item) => {
        const p = item.discountPrice || item.price || 0;
        return acc + p * (item.quantity || 1);
      }, 0);
      shippingVal = calculateShipping(orderItems);
      taxVal = calculateTax(orderItems);
      discountVal = 0;
      finalTotalVal = customTotal !== null ? customTotal : (subtotalVal + shippingVal + taxVal);
    } else {
      subtotalVal = getCartSubtotal();
      shippingVal = getShippingCost();
      taxVal = getTaxAmount();
      discountVal = getCartDiscount();
      finalTotalVal = getCartTotal();
    }

    const newOrder = {
      orderId: 'ORD-' + Math.floor(100000 + Math.random() * 900000),
      date: new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }),
      items: orderItems,
      totals: {
        subtotal: subtotalVal,
        discount: discountVal,
        shipping: shippingVal,
        tax: taxVal,
        total: finalTotalVal
      },
      shippingDetails,
      paymentMethod,
      status: 'Processing'
    };

    setOrders((prevOrders) => {
      const updated = [newOrder, ...prevOrders];
      try {
        localStorage.setItem('orders', JSON.stringify(updated));
      } catch (_) {}
      return updated;
    });

    if (!isDirectOrder) {
      setCart([]);
      setActiveCoupon(null);
    }

    // Sync order to backend database with auto-refresh protection (401 retry)
    try {
      await authFetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderId: newOrder.orderId,
          userId: user?.id || null,
          customerName: shippingDetails.fullName || user?.name || 'Customer',
          customerEmail: shippingDetails.email || user?.email || '',
          customerPhone: shippingDetails.phone || user?.phone || '',
          shippingAddress: `${shippingDetails.street || ''}, ${shippingDetails.area || shippingDetails.city || ''}, ${shippingDetails.emirate || shippingDetails.state || ''} ${shippingDetails.country || 'United Arab Emirates'}`.trim(),
          items: newOrder.items,
          totalAmount: newOrder.totals.total,
          currency: 'AED',
          paymentMethod: typeof paymentMethod === 'string' ? paymentMethod : (paymentMethod?.method || 'Cash on Delivery'),
          paymentStatus: (typeof paymentMethod === 'string' ? paymentMethod : paymentMethod?.method) === 'Cash on Delivery'
            ? 'Pending (Pay upon arrival)'
            : 'Paid',
          orderStatus: 'Processing',
          shippingDetails,
          totals: newOrder.totals
        })
      }).catch(() => {});
    } catch (_) {}

    triggerToast('Order placed successfully!', 'success');
    return newOrder.orderId;
  };

  const currency = 'AED';
  const formatPrice = (amount) => `AED ${Number(amount || 0).toFixed(2)}`;

  return (
    <AppContext.Provider
      value={{
        currency,
        formatPrice,
        darkMode,
        setDarkMode,
        productsList,
        productsLoaded,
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
        submitContactMessage,
        deleteContactMessage,
        fetchContactMessages,
        markContactMessageRead,
        deleteOrder,
        storeCoupons,
        saveCoupons,
        showRatings,
        saveShowRatings,
        addProduct,
        updateProduct,
        deleteProduct,
        clearAllProducts,
        fetchProductsFromApi,
        toggleProductBadge,
        setProductCharge,
        setAllProductsCharge,
        uploadProductImage,
        updateOrderStatus,
        storeLogo,
        storeName,
        uploadLogo,
        resetLogo,
        updateStoreName,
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
        socialLinks,
        updateSocialLinks,
        resetSocialLinks,
        defaultSocialLinks,
        cart,
        addToCart,
        removeFromCart,
        updateQuantity,
        wishlist,
        toggleWishlist,
        user,
        accessToken,
        silentRefresh,
        authFetch,
        login,
        register,
        logout,
        updateProfile,
        orders,
        fetchOrdersFromApi,
        createOrder,
        reviews,
        addReview,
        codModalProduct,
        openCodModal,
        closeCodModal,
        toasts,
        triggerToast,
        removeToast,
        activeCoupon,
        applyCoupon,
        removeCoupon,
        getCartCount,
        getCartSubtotal,
        getCartDiscount,
        getShippingCost,
        getTaxAmount,
        calculateShipping,
        calculateTax,
        getCartTotal
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
