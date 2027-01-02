import React, { Suspense, useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import ToastContainer from '../components/Toast';
import { canonicalFor } from '../utils/siteUrl';
import OrderChatbot from '../components/OrderChatbot';

const setMetaTag = (attr, key, val) => {
  if (!val) return;
  let el = document.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', val);
};

const MainLayout = () => {
  const location = useLocation();
  const { seoSettings, storeName, pageContent, categories } = useApp();

  // Dynamic route-specific SEO synchronization
  useEffect(() => {
    const path = location.pathname;

    // Skip product detail page (ProductDetails component sets individual product SEO & schema)
    if (path.startsWith('/product/')) return;
    // Blog articles set their own title, description, canonical and schema (BlogDetails)
    if (path.startsWith('/blog/')) return;

    // Determine current route key
    let pageKey = null;
    if (path === '/' || path === '') pageKey = 'home';
    else if (path === '/shop') pageKey = 'shop';
    else if (path === '/about') pageKey = 'about';
    else if (path === '/contact') pageKey = 'contact';
    else if (path === '/faq') pageKey = 'faq';

    const pageSeo = (pageKey && seoSettings?.pages?.[pageKey]) || null;

    // Category pages /category/:id (task D6): their own title and description
    const categoryMatch = path.match(/^\/category\/([^/]+)/);
    const category = categoryMatch
      ? (categories || []).find((c) => String(c.id) === decodeURIComponent(categoryMatch[1]))
      : null;
    const pageNumber = Math.max(1, parseInt(new URLSearchParams(location.search).get('page') || '1', 10) || 1);

    // 1. Meta Title
    const activeTitle = category
      ? (category.seoTitle
        ? `${category.seoTitle}${pageNumber > 1 ? ` - Page ${pageNumber}` : ''}`
        : `${category.name}${pageNumber > 1 ? ` - Page ${pageNumber}` : ''} | Shop Online in the UAE | Vanta Dubai`)
      : pageSeo?.metaTitle || (
      pageKey === 'home'
        ? seoSettings?.metaTitle || 'Vanta Dubai - Handcrafted Luxury & Modern Essentials | Dubai'
        : path === '/cart'
        ? `Shopping Bag | ${storeName || 'Vanta Dubai'}`
        : path === '/checkout'
        ? `Checkout | ${storeName || 'Vanta Dubai'}`
        : path === '/orders'
        ? `My Orders | ${storeName || 'Vanta Dubai'}`
        : path.startsWith('/admin')
        ? `Admin Dashboard | ${storeName || 'Vanta Dubai'}`
        : path === '/blogs'
        ? 'Blog: Buying Guides & Tips for UAE Shoppers | Vanta Dubai'
        : ['/privacy', '/terms', '/shipping', '/returns'].includes(path)
        ? `${pageContent?.[path.slice(1)]?.bannerTitle || 'Policy'} | Vanta Dubai`
        : `${storeName || 'Vanta Dubai'} | Handcrafted Luxury`
    );
    document.title = activeTitle;

    // 2. Meta Description
    const policyPage = ['/privacy', '/terms', '/shipping', '/returns'].includes(path) ? pageContent?.[path.slice(1)] : null;
    const activeDesc = category
      ? category.seoDescription || category.description || `Shop ${category.name} at Vanta Dubai with delivery across the UAE and Cash on Delivery.`
      : policyPage?.bannerSubtitle
      ? policyPage.bannerSubtitle
      : path === '/blogs' && !pageSeo?.metaDescription
      ? 'Practical buying guides for shoppers in Dubai and the UAE: car accessories, home and kitchen gadgets, smartwatches, beauty tools, gifts and kids toys.'
      : pageSeo?.metaDescription || seoSettings?.metaDescription || 'Discover handcrafted luxury and modern essentials at Vanta Dubai.';
    setMetaTag('name', 'description', activeDesc);

    // 3. Meta Keywords
    const activeKeywords = pageSeo?.metaKeywords || seoSettings?.metaKeywords || 'ecommerce, luxury, electronics, uae, dubai';
    setMetaTag('name', 'keywords', activeKeywords);

    // 4. Canonical URL
    // Self-referencing, non-www canonical for every page (stored template canonicals pointed at aerostore.com)
    // Page 2+ of a listing keeps its own canonical (?page=N); everything else drops the query string
    const listing = path === '/shop' || Boolean(categoryMatch);
    const activeCanonical = canonicalFor(seoSettings, path) + (listing && pageNumber > 1 ? `?page=${pageNumber}` : '');
    let canonicalTag = document.querySelector('link[rel="canonical"]');
    if (!canonicalTag) {
      canonicalTag = document.createElement('link');
      canonicalTag.setAttribute('rel', 'canonical');
      document.head.appendChild(canonicalTag);
    }
    canonicalTag.setAttribute('href', activeCanonical);

    // 5. OpenGraph Tags
    const activeOgTitle = pageSeo?.ogTitle || pageSeo?.metaTitle || activeTitle;
    const activeOgDesc = pageSeo?.ogDescription || pageSeo?.metaDescription || activeDesc;
    const activeOgImage = pageSeo?.ogImageUrl || seoSettings?.ogImageUrl || 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=1200&auto=format&fit=crop&q=80';

    setMetaTag('property', 'og:title', activeOgTitle);
    setMetaTag('property', 'og:description', activeOgDesc);
    setMetaTag('property', 'og:url', activeCanonical);
    setMetaTag('property', 'og:image', activeOgImage);

    // 6. Twitter Card Tags
    setMetaTag('name', 'twitter:title', activeOgTitle);
    setMetaTag('name', 'twitter:description', activeOgDesc);
    setMetaTag('name', 'twitter:image', activeOgImage);

    // 7. Robots meta (private routes -> noindex, nofollow; public -> index, follow)
    const isPrivateRoute = /^\/(cart|wishlist|checkout|order-success|orders|profile|login|register|welcome|admin)(\/|$)/.test(path);
    setMetaTag('name', 'robots', isPrivateRoute ? 'noindex, nofollow' : 'index, follow');
  }, [location.pathname, location.search, seoSettings, storeName, pageContent, categories]);

  const loadingFallback = (
    <div className="flex flex-col items-center justify-center min-h-[300px] gap-3">
      <div className="w-8 h-8 border-3 border-[#35152F]/20 border-t-[#35152F] dark:border-[#D9A441]/20 dark:border-t-[#D9A441] rounded-full animate-spin" />
      <span className="text-xs font-semibold text-slate-400 tracking-wider">Loading...</span>
    </div>
  );

  // The admin panel has its own full-screen layout (sidebar + top bar): no shop header/footer/chat
  if (location.pathname.startsWith('/admin')) {
    return (
      <div className="min-h-screen w-full">
        <Suspense fallback={loadingFallback}>
          <Outlet />
        </Suspense>
        <ToastContainer />
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen relative overflow-x-clip w-full max-w-full">
      {/* Sticky header navbar */}
      <Navbar />

      {/* Main page content shell with loading Suspense boundary */}
      <main className="flex-grow max-w-7xl w-full mx-auto px-3 sm:px-6 lg:px-8 py-3 sm:py-6">
        <Suspense
          fallback={
            <div className="flex flex-col items-center justify-center min-h-[300px] gap-3">
              <div className="w-8 h-8 border-3 border-[#35152F]/20 border-t-[#35152F] dark:border-[#D9A441]/20 dark:border-t-[#D9A441] rounded-full animate-spin" />
              <span className="text-xs font-semibold text-slate-400 tracking-wider">Loading...</span>
            </div>
          }
        >
          <Outlet />
        </Suspense>
      </main>

      {/* Structured Footer */}
      <Footer />

      {/* Float Toasts Portal Container */}
      <ToastContainer />

      {/* Floating Order Tracking Chatbot */}
      <OrderChatbot />
    </div>
  );
};

export default MainLayout;
