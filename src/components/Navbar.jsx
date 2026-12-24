import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { categories as defaultCategories } from '../data/mockData';
import AnnouncementTicker from './AnnouncementTicker';
import LanguageSwitcher from './LanguageSwitcher';
import { 
  RiShoppingBagLine, 
  RiHeartLine, 
  RiUser3Line, 
  RiSunLine, 
  RiMoonLine, 
  RiMenuLine, 
  RiCloseLine, 
  RiSearchLine,
  RiFileList3Line,
  RiLogoutBoxRLine,
  RiArrowDownSLine,
  RiShieldCheckLine,
  RiGridFill
} from 'react-icons/ri';

const Navbar = () => {
  const { 
    darkMode, 
    setDarkMode, 
    getCartCount, 
    wishlist, 
    user, 
    logout,
    storeLogo,
    storeName,
    categories: appCategories,
    announcementTicker,
    orders = []
  } = useApp();
  
  const navigate = useNavigate();
  const location = useLocation();
  const [searchQuery, setSearchQuery] = useState('');
  const [searchCategory, setSearchCategory] = useState('all');
  const [showSearch, setShowSearch] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileCatOpen, setMobileCatOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [logoError, setLogoError] = useState(false);
  const [navHidden, setNavHidden] = useState(false);
  const [navFloating, setNavFloating] = useState(false);

  // References for outside click and hover handling
  const mobileMenuRef = useRef(null);
  const mobileMenuButtonRef = useRef(null);
  const searchBarRef = useRef(null);
  const searchButtonRef = useRef(null);
  const mouseLeaveTimeoutRef = useRef(null);
  const lastScrollYRef = useRef(0);

  // Smart scroll behavior (Desktop & Mobile): hide on scroll down, floating pill on scroll up
  useEffect(() => {
    const handleScroll = () => {
      const currentY = window.scrollY || window.pageYOffset || 0;
      const lastY = lastScrollYRef.current;

      if (currentY <= 40) {
        setNavFloating(false);
        setNavHidden(false);
      } else {
        setNavFloating(true);
        if (mobileMenuOpen || showSearch || userDropdownOpen) {
          setNavHidden(false);
        } else if (currentY > lastY + 5) {
          setNavHidden(true);
        } else if (currentY < lastY - 2) {
          setNavHidden(false);
        }
      }
      lastScrollYRef.current = currentY;
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [mobileMenuOpen, showSearch, userDropdownOpen]);

  const rawCategories = (appCategories && appCategories.length > 0) ? appCategories : defaultCategories;
  const categories = useMemo(() => {
    return rawCategories.filter(c => c && !['groceries', 'sneakers', 'gaming-vr'].includes(c.id) && (c.count === undefined || Number(c.count) > 0));
  }, [rawCategories]);

  // Reset logo error when storeLogo changes
  useEffect(() => {
    setLogoError(false);
  }, [storeLogo]);

  // Auto-close all menus and drawers on route change
  useEffect(() => {
    setMobileMenuOpen(false);
    setShowSearch(false);
    setUserDropdownOpen(false);
    setMobileCatOpen(false);
  }, [location.pathname, location.search]);

  // Outside click & Escape key listener for Mobile Menu Drawer
  useEffect(() => {
    if (!mobileMenuOpen) return;

    const handleOutsideClick = (e) => {
      // Don't close if clicked inside the drawer or toggle button
      if (
        mobileMenuRef.current?.contains(e.target) ||
        mobileMenuButtonRef.current?.contains(e.target)
      ) {
        return;
      }
      setMobileMenuOpen(false);
    };

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setMobileMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('touchstart', handleOutsideClick, { passive: true });
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('touchstart', handleOutsideClick);
      window.removeEventListener('keydown', handleKeyDown);
      if (mouseLeaveTimeoutRef.current) {
        clearTimeout(mouseLeaveTimeoutRef.current);
      }
    };
  }, [mobileMenuOpen]);

  // Smooth hover-out / mouse-leave handlers for mobile menu drawer
  const handleDrawerMouseEnter = () => {
    if (mouseLeaveTimeoutRef.current) {
      clearTimeout(mouseLeaveTimeoutRef.current);
      mouseLeaveTimeoutRef.current = null;
    }
  };

  const handleDrawerMouseLeave = () => {
    if (mouseLeaveTimeoutRef.current) {
      clearTimeout(mouseLeaveTimeoutRef.current);
    }
    mouseLeaveTimeoutRef.current = setTimeout(() => {
      setMobileMenuOpen(false);
    }, 200);
  };

  // Outside click listener for mobile search bar
  useEffect(() => {
    if (!showSearch) return;

    const handleSearchOutsideClick = (e) => {
      if (
        searchBarRef.current?.contains(e.target) ||
        searchButtonRef.current?.contains(e.target)
      ) {
        return;
      }
      setShowSearch(false);
    };

    document.addEventListener('mousedown', handleSearchOutsideClick);
    document.addEventListener('touchstart', handleSearchOutsideClick, { passive: true });

    return () => {
      document.removeEventListener('mousedown', handleSearchOutsideClick);
      document.removeEventListener('touchstart', handleSearchOutsideClick);
    };
  }, [showSearch]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchQuery.trim()) {
      params.set('search', searchQuery.trim());
    }
    if (searchCategory && searchCategory !== 'all') {
      params.set('category', searchCategory);
    }
    const qs = params.toString();
    navigate(qs ? `/shop?${qs}` : '/shop');
    setSearchQuery('');
    setShowSearch(false);
    setMobileMenuOpen(false);
  };

  const cartCount = getCartCount();
  const wishlistCount = wishlist.length;

  // Resolve logo path ensuring /storage/ link compatibility
  const resolvedLogo = storeLogo 
    ? (storeLogo.startsWith('/uploads/') ? storeLogo.replace('/uploads/', '/storage/') : storeLogo) 
    : null;

  return (
    <>
    <header
      className={`sticky z-40 w-full transition-all duration-300 ${
        navHidden
          ? 'top-0 -translate-y-full opacity-0 pointer-events-none'
          : navFloating
          ? 'top-2.5 sm:top-3.5 px-2.5 sm:px-6 pointer-events-none translate-y-0 opacity-100'
          : 'top-0 backdrop-blur-md bg-white/95 dark:bg-slate-950/95 border-b border-slate-200/60 dark:border-slate-800/60 translate-y-0 opacity-100'
      }`}
    >
      {!navFloating && <AnnouncementTicker ticker={announcementTicker} />}
      <div
        className={
          navFloating
            ? 'pointer-events-auto max-w-6xl mx-auto px-3.5 sm:px-6 rounded-full bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border border-slate-200/80 dark:border-slate-800 shadow-[0_12px_36px_rgba(23,8,20,0.14)] transition-all duration-300'
            : 'max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 transition-all duration-300'
        }
      >
        <div className={`flex items-center justify-between gap-2 sm:gap-4 ${navFloating ? 'h-14 sm:h-15' : 'h-16'}`}>
          
          {/* Left: Mobile Menu Toggle + Logo / Brand */}
          <div className="shrink-0 flex items-center gap-1.5 sm:gap-2 min-w-0">
            {/* Mobile Menu Toggle Button (Left Side on Mobile) */}
            <button
              ref={mobileMenuButtonRef}
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-1.5 sm:p-2 rounded-full text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all md:hidden cursor-pointer shrink-0"
              aria-label="Toggle mobile menu"
            >
              {mobileMenuOpen ? <RiCloseLine className="w-6 h-6" /> : <RiMenuLine className="w-6 h-6" />}
            </button>

            <Link to="/" className="flex items-center group">
              {resolvedLogo && !logoError ? (
                <img
                  src={resolvedLogo}
                  alt={storeName || "Store Logo"}
                  onError={() => setLogoError(true)}
                  className="h-9 sm:h-12 md:h-13 w-auto max-w-[130px] sm:max-w-[200px] object-contain dark:invert dark:hue-rotate-180"
                />
              ) : (
                <div className="flex items-center gap-1.5 sm:gap-2">
                  <span className="w-7 h-7 sm:w-9 sm:h-9 rounded-lg sm:rounded-xl bg-primary-800 dark:bg-primary-400 flex items-center justify-center font-display font-semibold text-white dark:text-slate-950 text-xs sm:text-lg shadow-sm group-hover:scale-105 transition-transform shrink-0">
                    {(storeName || 'A').charAt(0).toUpperCase()}
                  </span>
                  <span className="font-display text-xs sm:text-lg md:text-xl font-semibold tracking-[0.1em] sm:tracking-[0.12em] text-slate-900 dark:text-white uppercase truncate max-w-[115px] sm:max-w-none">
                    {storeName || 'VANTA DUBAI'}
                  </span>
                </div>
              )}
            </Link>
          </div>

          {/* Desktop & Tablet Navigation Links (Always visible >= md) */}
          <nav className="hidden md:flex nav-desktop-links items-center gap-3 lg:gap-5 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 shrink-0">
            <Link to="/shop" className="hover:text-primary-600 dark:hover:text-primary-400 transition-colors">
              Shop
            </Link>
            <Link to="/about" className="hover:text-primary-600 dark:hover:text-primary-400 transition-colors">
              About
            </Link>
            <Link to="/blogs" className="hover:text-primary-600 dark:hover:text-primary-400 transition-colors">
              Blogs
            </Link>
            <Link to="/contact" className="hover:text-primary-600 dark:hover:text-primary-400 transition-colors">
              Contact
            </Link>
            <Link to="/faq" className="hover:text-primary-600 dark:hover:text-primary-400 transition-colors">
              FAQ
            </Link>
            {(user?.role === 'admin' || user?.role === 'superadmin' || user?.role === 'supermanager' || user?.role === 'seo' || user?.role === 'editor') && (
              <Link 
                to={user?.role === 'seo' || user?.role === 'editor' ? '/admin?tab=blogs' : '/admin'} 
                className={`px-2.5 sm:px-3 py-1 rounded-full font-bold transition-all flex items-center gap-1.5 text-xs ${
                  user?.role === 'superadmin'
                    ? 'bg-primary-500/20 text-primary-700 dark:text-primary-300 border border-primary-500/30 shadow-xs hover:bg-primary-500/30'
                    : user?.role === 'supermanager'
                    ? 'bg-primary-500/20 text-primary-700 dark:text-primary-300 border border-primary-500/30 shadow-xs hover:bg-primary-500/30'
                    : user?.role === 'seo' || user?.role === 'editor'
                    ? 'bg-amber-500/20 text-amber-700 dark:text-amber-300 border border-amber-500/30 shadow-xs hover:bg-amber-500/30'
                    : 'bg-primary-500/15 text-primary-600 dark:text-primary-400 hover:bg-primary-500/25'
                }`}
              >
                <RiShieldCheckLine className="w-3.5 h-3.5" />
                {user?.role === 'superadmin' ? 'Super Admin' : user?.role === 'supermanager' ? 'Super Manager' : user?.role === 'seo' ? 'SEO Studio' : user?.role === 'editor' ? 'Editorial Studio' : 'Admin'}
              </Link>
            )}
          </nav>

          {/* Desktop Search Bar with Category Selector (Always visible >= sm) */}
          <form 
            onSubmit={handleSearchSubmit} 
            className="hidden sm:flex nav-desktop-search items-center flex-1 max-w-xs md:max-w-sm lg:max-w-md xl:max-w-lg min-w-0 mx-2"
          >
            <div className="flex items-center w-full h-9 lg:h-10 rounded-full border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 focus-within:ring-2 focus-within:ring-primary-500 focus-within:border-primary-500 focus-within:bg-white dark:focus-within:bg-slate-950 transition-all overflow-hidden shadow-2xs">
              
              {/* Category Dropdown in Search Bar (real crawlable links) */}
              <div className="relative group shrink-0 border-r border-slate-200 dark:border-slate-800 h-full flex items-center">
                <button
                  type="button"
                  aria-label="Filter category"
                  className="h-full pl-2.5 pr-5 text-[11px] lg:text-xs font-bold text-slate-700 dark:text-slate-200 bg-slate-100/90 dark:bg-slate-800/90 hover:bg-slate-200/80 dark:hover:bg-slate-700/80 transition-colors focus:outline-hidden cursor-pointer max-w-[95px] lg:max-w-[125px] truncate leading-9 lg:leading-10 py-0 flex items-center"
                >
                  <span className="truncate">
                    {searchCategory === 'all'
                      ? 'Categories'
                      : categories.find((c) => c.id === searchCategory)?.name || 'Categories'}
                  </span>
                  <RiArrowDownSLine className="absolute right-1 text-slate-400 pointer-events-none w-3 h-3" />
                </button>
                <div className="invisible opacity-0 group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100 transition-all duration-150 absolute left-0 top-full mt-1 w-56 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xl py-1.5 z-50">
                  <Link
                    to="/shop"
                    onClick={() => setSearchCategory('all')}
                    className={`block px-3.5 py-2 text-xs font-semibold transition-colors ${
                      searchCategory === 'all'
                        ? 'text-primary-600 dark:text-primary-400 bg-primary-50/60 dark:bg-primary-950/30'
                        : 'text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    All Categories
                  </Link>
                  {categories.map((cat) => (
                    <Link
                      key={cat.id}
                      to={`/category/${encodeURIComponent(cat.id)}`}
                      onClick={() => setSearchCategory(cat.id)}
                      className={`block px-3.5 py-2 text-xs font-semibold transition-colors truncate ${
                        searchCategory === cat.id
                          ? 'text-primary-600 dark:text-primary-400 bg-primary-50/60 dark:bg-primary-950/30'
                          : 'text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
                      }`}
                    >
                      {cat.name}
                    </Link>
                  ))}
                </div>
              </div>

              {/* Search Input Field */}
              <div className="relative flex-1 flex items-center h-full min-w-0">
                <RiSearchLine className="absolute left-2.5 lg:left-3 text-slate-400 w-3.5 h-3.5 pointer-events-none" />
                <input
                  type="text"
                  placeholder="Search products, SKU..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full h-full pl-8 lg:pl-9 pr-2 text-xs lg:text-sm bg-transparent text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-hidden font-medium"
                />
              </div>

              {/* Search Button */}
              <button
                type="submit"
                className="px-3 lg:px-4 h-full bg-slate-900 hover:bg-slate-800 dark:bg-primary-600 dark:hover:bg-primary-500 text-white font-bold text-xs flex items-center justify-center transition-colors cursor-pointer shrink-0"
                title="Search"
              >
                Search
              </button>
            </div>
          </form>

          {/* Action Icons */}
          <div className="flex items-center gap-0.5 sm:gap-2 shrink-0">
            {/* Search SVG Toggle Icon Button (Visible on mobile screens) */}
            <button
              ref={searchButtonRef}
              type="button"
              onClick={() => {
                setShowSearch((prev) => !prev);
                if (mobileMenuOpen) setMobileMenuOpen(false);
              }}
              className={`p-1.5 sm:p-2.5 rounded-full transition-all sm:hidden cursor-pointer ${
                showSearch
                  ? 'bg-primary-500/15 text-primary-600 dark:text-primary-400'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
              aria-label="Toggle search"
              title="Search products"
            >
              {showSearch ? <RiCloseLine className="w-5 h-5" /> : <RiSearchLine className="w-5 h-5" />}
            </button>

            {/* Language Switcher (Auto-detected by IP, manually switchable) */}
            <LanguageSwitcher compact />

            {/* Theme Toggle (Hidden on mobile) */}
            <button
              onClick={() => setDarkMode(!darkMode)}
              className="hidden sm:flex nav-desktop-action p-2 sm:p-2.5 rounded-full text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all cursor-pointer items-center justify-center"
              aria-label="Toggle theme"
            >
              {darkMode ? <RiSunLine className="w-5 h-5" /> : <RiMoonLine className="w-5 h-5" />}
            </button>

            {/* Cart Link */}
            <Link
              to="/cart"
              className="p-1.5 sm:p-2.5 rounded-full text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all relative"
              aria-label="Cart"
            >
              <RiShoppingBagLine className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="absolute top-0.5 right-0.5 sm:top-1.5 sm:right-1.5 w-3.5 h-3.5 sm:w-4 sm:h-4 rounded-full bg-[#35152F] dark:bg-[#F7F5F1] text-white dark:text-[#35152F] font-bold text-[8px] sm:text-[9px] flex items-center justify-center leading-none shadow-xs">
                  {cartCount}
                </span>
              )}
            </Link>

            {/* User Dropdown / Login (Hidden on mobile) */}
            {user ? (
              <div className="hidden sm:flex nav-desktop-action relative items-center">
                {user.role === 'admin' || user.role === 'superadmin' || user.role === 'supermanager' ? (
                  <>
                    <Link
                      to="/admin"
                      className="flex items-center p-1 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-all cursor-pointer"
                      title="Admin Dashboard"
                    >
                      {user.avatar && !user.avatar.includes('photo-1534528741775-53994a69daeb') ? (
                        <img
                          src={user.avatar}
                          alt={user.name}
                          className="w-7 h-7 sm:w-8 sm:h-8 rounded-full object-cover shadow-xs border border-primary-500/40"
                        />
                      ) : (
                        <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-primary-100 dark:bg-primary-950/60 text-primary-600 dark:text-primary-400 border border-primary-200 dark:border-primary-800 flex items-center justify-center font-bold text-xs shadow-xs">
                          <RiShieldCheckLine className="w-4 h-4" />
                        </div>
                      )}
                    </Link>
                    <button
                      onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                      className="p-1 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-all cursor-pointer text-slate-500"
                      aria-label="User account menu"
                    >
                      <RiArrowDownSLine className="w-4 h-4" />
                    </button>
                  </>
                ) : (
                  <button
                    onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                    className="flex items-center gap-1 p-1 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-all cursor-pointer"
                    aria-label="User account menu"
                  >
                    {user.avatar && !user.avatar.includes('photo-1534528741775-53994a69daeb') ? (
                      <img
                        src={user.avatar}
                        alt={user.name}
                        className="w-7 h-7 sm:w-8 sm:h-8 rounded-full object-cover shadow-xs border border-slate-200 dark:border-slate-700"
                      />
                    ) : (
                      <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-primary-100 dark:bg-primary-950/60 text-primary-700 dark:text-primary-300 border border-primary-200 dark:border-primary-800 flex items-center justify-center font-bold text-xs shadow-xs">
                        <RiUser3Line className="w-4 h-4" />
                      </div>
                    )}
                    <RiArrowDownSLine className="w-4 h-4 text-slate-500 hidden sm:block" />
                  </button>
                )}

                {userDropdownOpen && (
                  <>
                    <div 
                      className="fixed inset-0 z-10 cursor-default" 
                      onClick={() => setUserDropdownOpen(false)}
                    />
                    <div className="absolute right-0 mt-2.5 w-48 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xl py-2 z-20">
                      <div className="px-4 py-2 border-b border-slate-100 dark:border-slate-800">
                        <p className="text-xs text-slate-400">Signed in as</p>
                        <p className="text-sm font-bold text-slate-800 dark:text-slate-200 truncate mt-0.5">{user.name}</p>
                        {(user.role === 'admin' || user.role === 'superadmin' || user.role === 'supermanager' || user.role === 'seo' || user.role === 'editor') && (
                          <span className={`inline-block mt-1 text-[10px] uppercase font-black px-2 py-0.5 rounded-md ${
                            user.role === 'superadmin'
                              ? 'bg-primary-500/10 text-primary-600 dark:text-primary-400'
                              : user.role === 'supermanager'
                              ? 'bg-primary-500/10 text-primary-600 dark:text-primary-400'
                              : user.role === 'seo' || user.role === 'editor'
                              ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400'
                              : 'bg-amber-500/10 text-amber-600 dark:text-amber-400'
                          }`}>
                            {user.role === 'superadmin' ? 'Super Admin' : user.role === 'supermanager' ? 'Super Manager' : user.role === 'seo' ? 'SEO & Content' : user.role === 'editor' ? 'Editorial Writer' : 'Administrator'}
                          </span>
                        )}
                      </div>
                      {(user.role === 'admin' || user.role === 'superadmin' || user.role === 'supermanager' || user.role === 'seo' || user.role === 'editor') && (
                        <>
                          <Link
                            to={user.role === 'seo' || user.role === 'editor' ? '/admin?tab=blogs' : '/admin'}
                            onClick={() => setUserDropdownOpen(false)}
                            className="flex items-center gap-2.5 px-4 py-2.5 text-sm font-bold text-primary-600 dark:text-primary-400 bg-primary-50/50 dark:bg-primary-950/20 hover:bg-primary-50 dark:hover:bg-primary-950/40"
                          >
                            <RiShieldCheckLine className="w-4 h-4" />
                            {user.role === 'seo' || user.role === 'editor' ? 'Blogs & SEO Studio' : 'Admin Dashboard'}
                          </Link>
                          {(user.role === 'admin' || user.role === 'superadmin' || user.role === 'supermanager') && (
                            <Link
                              to="/admin/orders"
                              onClick={() => setUserDropdownOpen(false)}
                              className="flex items-center justify-between px-4 py-2.5 text-sm font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50/50 dark:bg-emerald-950/20 hover:bg-emerald-50 dark:hover:bg-emerald-950/40"
                            >
                              <span className="flex items-center gap-2.5">
                                <RiFileList3Line className="w-4 h-4 text-emerald-500" />
                                Customer Orders
                              </span>
                              <span className="px-2 py-0.5 rounded-full text-[10px] bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 font-bold">
                                {orders?.length || 0}
                              </span>
                            </Link>
                          )}
                        </>
                      )}
                      <Link
                        to="/profile"
                        onClick={() => setUserDropdownOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                      >
                        <RiUser3Line className="w-4 h-4 text-slate-400" />
                        My Profile
                      </Link>
                      <Link
                        to="/orders"
                        onClick={() => setUserDropdownOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                      >
                        <RiFileList3Line className="w-4 h-4 text-slate-400" />
                        My Orders
                      </Link>
                      <button
                        onClick={() => {
                          setUserDropdownOpen(false);
                          logout();
                        }}
                        className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-left text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/20 border-t border-slate-100 dark:border-slate-800 mt-1 cursor-pointer"
                      >
                        <RiLogoutBoxRLine className="w-4 h-4" />
                        Logout
                      </button>
                    </div>
                  </>
                )}
              </div>
            ) : (
              <Link
                to="/login"
                className="hidden sm:flex nav-desktop-action p-2 sm:p-2.5 rounded-full text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all items-center"
                aria-label="Login"
                title="Sign In"
              >
                <RiUser3Line className="w-5 h-5" />
              </Link>
            )}
          </div>

        </div>
      </div>

      {/* Mobile Search Bar (Only visible when clicking the Search SVG icon) */}
      {showSearch && (
        <div 
          ref={searchBarRef}
          className="sm:hidden px-3 pb-2.5 pt-1 border-t border-slate-100 dark:border-slate-800/80 animate-fade-in bg-white dark:bg-slate-950"
        >
          <form onSubmit={handleSearchSubmit} className="flex items-center w-full">
            <div className="flex items-center w-full h-9 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 focus-within:ring-2 focus-within:ring-primary-500 focus-within:border-primary-500 focus-within:bg-white dark:focus-within:bg-slate-950 transition-all overflow-hidden shadow-2xs">
              <div className="relative shrink-0 border-r border-slate-200 dark:border-slate-800 h-full flex items-center">
                <select
                  value={searchCategory}
                  onChange={(e) => setSearchCategory(e.target.value)}
                  style={{
                    appearance: 'none',
                    WebkitAppearance: 'none',
                    MozAppearance: 'none',
                    backgroundImage: 'none'
                  }}
                  className="h-full pl-2.5 pr-6 text-[11px] font-bold text-slate-700 dark:text-slate-200 bg-transparent focus:outline-hidden cursor-pointer max-w-[95px] truncate leading-9 py-0"
                  aria-label="Filter category"
                >
                  <option value="all">All</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
                <RiArrowDownSLine className="absolute right-1 text-slate-400 pointer-events-none w-3 h-3" />
              </div>
              <div className="relative flex-1 flex items-center h-full">
                <RiSearchLine className="absolute left-2.5 text-slate-400 w-3.5 h-3.5 pointer-events-none" />
                <input
                  type="text"
                  autoFocus
                  placeholder="Search products, brands..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full h-full pl-8 pr-2 text-xs bg-transparent text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-hidden font-medium"
                />
              </div>
              <button
                type="submit"
                className="px-3 h-full bg-slate-900 hover:bg-slate-800 dark:bg-primary-600 dark:hover:bg-primary-500 text-white font-bold text-xs flex items-center justify-center transition-colors cursor-pointer shrink-0"
                title="Search"
              >
                Search
              </button>
            </div>
          </form>
        </div>
      )}
    </header>

      {/* Left-to-Right Slide-In Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-black/45 backdrop-blur-[2px] transition-opacity"
            onClick={() => setMobileMenuOpen(false)}
          />

          {/* Left Slide-in Panel */}
          <div
            ref={mobileMenuRef}
            onMouseEnter={handleDrawerMouseEnter}
            onMouseLeave={handleDrawerMouseLeave}
            className="relative z-10 w-[82%] max-w-[320px] h-full bg-white dark:bg-slate-950 shadow-2xl flex flex-col justify-between animate-slide-in-left overflow-hidden"
          >
            {/* Top Header: Close + Brand Logo */}
            <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800/80 flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="p-1.5 -ml-1.5 rounded-xl text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                aria-label="Close menu"
              >
                <RiCloseLine className="w-6 h-6" />
              </button>
              <Link to="/" onClick={() => setMobileMenuOpen(false)} className="flex items-center">
                {resolvedLogo && !logoError ? (
                  <img
                    src={resolvedLogo}
                    alt={storeName || 'Store Logo'}
                    className="h-9 w-auto max-w-[140px] object-contain dark:invert dark:hue-rotate-180"
                  />
                ) : (
                  <span className="font-display text-sm font-bold tracking-[0.12em] text-slate-900 dark:text-white uppercase">
                    {storeName || 'VANTA DUBAI'}
                  </span>
                )}
              </Link>
            </div>

            {/* Scrollable Navigation Links */}
            <div className="flex-1 overflow-y-auto py-3 px-3 flex flex-col gap-0.5 text-[14px] font-medium text-slate-700 dark:text-slate-200">
              <Link
                to="/"
                onClick={() => setMobileMenuOpen(false)}
                className={`px-3.5 py-3 rounded-xl transition-colors flex items-center justify-between ${
                  location.pathname === '/'
                    ? 'bg-slate-100 dark:bg-slate-800/80 font-bold text-[#35152F] dark:text-[#D9A441]'
                    : 'hover:bg-slate-50 dark:hover:bg-slate-900'
                }`}
              >
                <span>Home</span>
              </Link>

              {/* Categories Accordion */}
              <div>
                <button
                  type="button"
                  onClick={() => setMobileCatOpen(!mobileCatOpen)}
                  className="w-full px-3.5 py-3 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-900 transition-colors flex items-center justify-between cursor-pointer"
                >
                  <span>Categories</span>
                  <RiArrowDownSLine
                    className={`w-4 h-4 text-slate-400 transition-transform duration-200 ${
                      mobileCatOpen ? 'rotate-180 text-[#A83E68]' : '-rotate-90'
                    }`}
                  />
                </button>
                {mobileCatOpen && (
                  <div className="pl-4 pr-2 py-1.5 flex flex-col gap-0.5 border-l-2 border-[#A83E68]/30 ml-4 mb-1">
                    <Link
                      to="/shop"
                      onClick={() => setMobileMenuOpen(false)}
                      className="py-2 px-2 rounded-lg text-xs font-bold text-[#A83E68] dark:text-[#D9A441] hover:bg-slate-50 dark:hover:bg-slate-900"
                    >
                      All Categories
                    </Link>
                    {categories.map((cat) => (
                      <Link
                        key={cat.id}
                        to={`/category/${encodeURIComponent(cat.id)}`}
                        onClick={() => setMobileMenuOpen(false)}
                        className="py-2 px-2 rounded-lg text-xs text-slate-600 dark:text-slate-400 hover:text-[#35152F] dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-900 flex items-center justify-between"
                      >
                        <span>{cat.name}</span>
                        {cat.count ? <span className="font-mono text-[10px] text-slate-400">{cat.count}</span> : null}
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              <Link
                to="/shop"
                onClick={() => setMobileMenuOpen(false)}
                className={`px-3.5 py-3 rounded-xl transition-colors flex items-center justify-between ${
                  location.pathname === '/shop'
                    ? 'bg-slate-100 dark:bg-slate-800/80 font-bold text-[#35152F] dark:text-[#D9A441]'
                    : 'hover:bg-slate-50 dark:hover:bg-slate-900'
                }`}
              >
                <span>Shop All</span>
              </Link>

              <Link
                to="/about"
                onClick={() => setMobileMenuOpen(false)}
                className={`px-3.5 py-3 rounded-xl transition-colors ${
                  location.pathname === '/about'
                    ? 'bg-slate-100 dark:bg-slate-800/80 font-bold text-[#35152F] dark:text-[#D9A441]'
                    : 'hover:bg-slate-50 dark:hover:bg-slate-900'
                }`}
              >
                About Us
              </Link>

              <Link
                to="/blogs"
                onClick={() => setMobileMenuOpen(false)}
                className={`px-3.5 py-3 rounded-xl transition-colors ${
                  location.pathname.startsWith('/blog')
                    ? 'bg-slate-100 dark:bg-slate-800/80 font-bold text-[#35152F] dark:text-[#D9A441]'
                    : 'hover:bg-slate-50 dark:hover:bg-slate-900'
                }`}
              >
                Journal &amp; Blogs
              </Link>

              <Link
                to="/contact"
                onClick={() => setMobileMenuOpen(false)}
                className={`px-3.5 py-3 rounded-xl transition-colors ${
                  location.pathname === '/contact'
                    ? 'bg-slate-100 dark:bg-slate-800/80 font-bold text-[#35152F] dark:text-[#D9A441]'
                    : 'hover:bg-slate-50 dark:hover:bg-slate-900'
                }`}
              >
                Contact Us
              </Link>

              <Link
                to="/faq"
                onClick={() => setMobileMenuOpen(false)}
                className={`px-3.5 py-3 rounded-xl transition-colors ${
                  location.pathname === '/faq'
                    ? 'bg-slate-100 dark:bg-slate-800/80 font-bold text-[#35152F] dark:text-[#D9A441]'
                    : 'hover:bg-slate-50 dark:hover:bg-slate-900'
                }`}
              >
                FAQ
              </Link>

              <Link
                to="/wishlist"
                onClick={() => setMobileMenuOpen(false)}
                className={`px-3.5 py-3 rounded-xl transition-colors flex items-center justify-between ${
                  location.pathname === '/wishlist'
                    ? 'bg-slate-100 dark:bg-slate-800/80 font-bold text-[#35152F] dark:text-[#D9A441]'
                    : 'hover:bg-slate-50 dark:hover:bg-slate-900'
                }`}
              >
                <span className="flex items-center gap-2">
                  <RiHeartLine className="w-4 h-4 text-[#A83E68]" />
                  Wishlist
                </span>
                {wishlistCount > 0 && (
                  <span className="px-2 py-0.5 rounded-full bg-[#A83E68] text-white text-[10px] font-bold">
                    {wishlistCount}
                  </span>
                )}
              </Link>

              {(user?.role === 'admin' || user?.role === 'superadmin' || user?.role === 'supermanager' || user?.role === 'seo' || user?.role === 'editor') && (
                <Link
                  to={user?.role === 'seo' || user?.role === 'editor' ? '/admin?tab=blogs' : '/admin'}
                  onClick={() => setMobileMenuOpen(false)}
                  className="mt-1 px-3.5 py-3 rounded-xl text-[#35152F] dark:text-[#D9A441] bg-[#35152F]/5 dark:bg-[#D9A441]/10 flex items-center gap-2 font-bold"
                >
                  <RiShieldCheckLine className="w-4 h-4" />
                  {user?.role === 'superadmin'
                    ? 'Super Admin Dashboard'
                    : user?.role === 'supermanager'
                    ? 'Super Manager Dashboard'
                    : user?.role === 'seo'
                    ? 'Blogs & SEO Studio'
                    : user?.role === 'editor'
                    ? 'Editorial Studio'
                    : 'Admin Panel'}
                </Link>
              )}
            </div>

            {/* Pinned Bottom Footer: Account + Theme */}
            <div className="bg-slate-50/90 dark:bg-slate-900/90 border-t border-slate-100 dark:border-slate-800 px-4 py-4 space-y-3 shrink-0">
              {user ? (
                <div className="flex items-center justify-between gap-2">
                  <Link
                    to="/profile"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-2.5 min-w-0"
                  >
                    {user.avatar && !user.avatar.includes('photo-1534528741775-53994a69daeb') ? (
                      <img src={user.avatar} alt={user.name} className="w-9 h-9 rounded-full object-cover border border-slate-200 dark:border-slate-700 shrink-0" />
                    ) : (
                      <div className="w-9 h-9 rounded-full bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 flex items-center justify-center font-bold text-sm shrink-0">
                        <RiUser3Line className="w-4 h-4" />
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate">{user.name}</p>
                      <p className="text-[11px] text-slate-400 truncate">{user.email}</p>
                    </div>
                  </Link>
                  <button
                    onClick={() => {
                      logout();
                      setMobileMenuOpen(false);
                    }}
                    className="p-2 rounded-xl bg-[#A83E68]/10 text-[#A83E68] cursor-pointer shrink-0"
                    aria-label="Logout"
                  >
                    <RiLogoutBoxRLine className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-2.5 px-2 py-1.5 text-sm font-semibold text-slate-800 dark:text-slate-100 hover:text-[#A83E68] transition-colors"
                >
                  <RiUser3Line className="w-4 h-4 text-slate-500" />
                  <span>Log in</span>
                </Link>
              )}

              <div className="flex items-center justify-between pt-2 border-t border-slate-200/70 dark:border-slate-800">
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                  {darkMode ? <RiSunLine className="w-4 h-4 text-[#D9A441]" /> : <RiMoonLine className="w-4 h-4 text-[#A83E68]" />}
                  {darkMode ? 'Dark Mode' : 'Light Mode'}
                </span>
                <button
                  type="button"
                  onClick={() => setDarkMode(!darkMode)}
                  className="px-3 py-1 text-[11px] font-bold rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 cursor-pointer"
                >
                  {darkMode ? 'Light' : 'Dark'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Navbar;