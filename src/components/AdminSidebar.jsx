import React from 'react';
import { Link } from 'react-router-dom';
import {
  RiDashboardLine,
  RiFileList3Line,
  RiShoppingBag3Line,
  RiGridLine,
  RiCoupon3Line,
  RiPaletteLine,
  RiLayoutTop2Line,
  RiShieldCheckLine,
  RiPriceTag3Line,
  RiShareLine,
  RiFileTextLine,
  RiGlobalLine,
  RiMailLine,
  RiStarLine,
  RiTeamLine,
  RiCloseLine,
  RiLogoutBoxRLine,
  RiExternalLinkLine,
  RiPagesLine,
  RiNotification3Line,
  RiImage2Line,
  RiLinksLine
} from 'react-icons/ri';

// Sidebar menu, grouped like a standard store admin. `count` keys come from the `counts` prop.
const NAV_GROUPS = [
  {
    title: 'Store',
    items: [
      { id: 'overview', label: 'Dashboard', icon: RiDashboardLine },
      { id: 'orders', label: 'Orders', icon: RiFileList3Line, count: 'orders', badge: 'pendingOrders' },
      { id: 'products', label: 'Products', icon: RiShoppingBag3Line, count: 'products' },
      { id: 'media', label: 'Media Library', icon: RiImage2Line },
      { id: 'categories', label: 'Categories', icon: RiGridLine, count: 'categories' },
      { id: 'coupons', label: 'Coupons', icon: RiCoupon3Line, count: 'coupons' }
    ]
  },
  {
    title: 'Website',
    items: [
      { id: 'branding', label: 'Logo & Branding', icon: RiPaletteLine },
      { id: 'announcement', label: 'Top Ad Ticker', icon: RiNotification3Line, superOnly: true },
      { id: 'hero', label: 'Hero Slides', icon: RiLayoutTop2Line, count: 'heroSlides' },
      { id: 'features', label: 'Features Bar', icon: RiShieldCheckLine, count: 'features' },
      { id: 'promo', label: 'Promo Banner', icon: RiPriceTag3Line },
      { id: 'pages', label: 'Pages (About, FAQ, Contact)', icon: RiPagesLine },
      { id: 'social', label: 'Social Links', icon: RiShareLine, count: 'socials' }
    ]
  },
  {
    title: 'Content & SEO',
    items: [
      { id: 'blogs', label: 'Blogs & Journal', icon: RiFileTextLine, count: 'blogs' },
      { id: 'seo', label: 'SEO & Meta Tags', icon: RiGlobalLine },
      { id: 'canonicals', label: 'Canonical URLs', icon: RiLinksLine, count: 'canonicals', superOnly: true }
    ]
  },
  {
    title: 'Customers',
    items: [
      { id: 'messages', label: 'Messages', icon: RiMailLine, count: 'messages', badge: 'unreadMessages' },
      { id: 'reviews', label: 'Reviews', icon: RiStarLine, count: 'reviews' },
      { id: 'users', label: 'Users & Roles', icon: RiTeamLine, count: 'users', superOnly: true }
    ]
  }
];

export const ADMIN_TAB_TITLES = Object.fromEntries(
  NAV_GROUPS.flatMap((g) => g.items.map((i) => [i.id, i.label]))
);

export const ALL_ADMIN_PAGES = NAV_GROUPS.flatMap((g) =>
  g.items.map((i) => ({ id: i.id, label: i.label, group: g.title, superOnly: Boolean(i.superOnly) }))
);

const SUPER_ONLY_IDS = new Set(ALL_ADMIN_PAGES.filter((p) => p.superOnly).map((p) => p.id));

// SEO / editor accounts default tools when no custom allowedPages is assigned
const SEO_ITEM_IDS = ['overview', 'blogs', 'seo'];

export const canUserAccessTab = (user, tabId) => {
  if (!user) return false;
  const role = user.role || 'customer';
  if (role === 'superadmin') return true;
  if (Array.isArray(user.allowedPages)) {
    return user.allowedPages.includes(tabId);
  }
  if (role === 'supermanager') return true;
  if (role === 'seo' || role === 'editor') return SEO_ITEM_IDS.includes(tabId);
  if (role === 'admin') return !SUPER_ONLY_IDS.has(tabId);
  return false;
};

const AdminSidebar = ({
  activeTab,
  onSelect,
  counts = {},
  isSeoUser = false,
  canManageUsers = false,
  user,
  storeLogo,
  storeName,
  isOpen,
  onClose,
  onLogout
}) => {
  const groups = NAV_GROUPS.map((group) => ({
    ...group,
    items: group.items.filter((item) => {
      if (user) return canUserAccessTab(user, item.id);
      if (isSeoUser) return SEO_ITEM_IDS.includes(item.id);
      if (item.superOnly) return canManageUsers;
      return true;
    })
  })).filter((group) => group.items.length > 0);

  const roleLabel =
    user?.role === 'superadmin' ? 'Super Admin' :
    user?.role === 'supermanager' ? 'Super Manager' :
    user?.role === 'seo' ? 'SEO Specialist' :
    user?.role === 'editor' ? 'Editor' : 'Admin';

  return (
    <>
      {/* Mobile backdrop */}
      <div
        onClick={onClose}
        className={`fixed inset-0 z-40 bg-black/50 backdrop-blur-xs lg:hidden transition-opacity ${
          isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
        aria-hidden="true"
      />

      <aside
        className={`fixed top-0 left-0 z-50 h-screen w-64 shrink-0 flex flex-col bg-[#170814] text-slate-300 border-r border-white/5 transition-transform duration-200 lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
        aria-label="Admin navigation"
      >
        {/* Brand */}
        <div className="h-16 shrink-0 flex items-center justify-between px-5 border-b border-white/5">
          <Link to="/" className="flex items-center gap-2 min-w-0" title="View store">
            {storeLogo ? (
              <img src={storeLogo} alt={storeName || 'Store logo'} className="h-7 w-auto max-w-[130px] object-contain invert hue-rotate-180" />
            ) : (
              <span className="font-display text-base font-semibold tracking-[0.12em] text-white uppercase truncate">
                {storeName || 'VANTA DUBAI'}
              </span>
            )}
          </Link>
          <button
            type="button"
            onClick={onClose}
            className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer"
            aria-label="Close menu"
          >
            <RiCloseLine className="w-5 h-5" />
          </button>
        </div>

        {/* Menu */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
          {groups.map((group) => (
            <div key={group.title}>
              <p className="px-3 mb-1.5 text-[10px] font-black uppercase tracking-[0.14em] text-slate-500">
                {group.title}
              </p>
              <ul className="space-y-0.5">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.id;
                  const count = item.count ? counts[item.count] : undefined;
                  const badge = item.badge ? counts[item.badge] : 0;
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => onSelect(item.id)}
                        aria-current={isActive ? 'page' : undefined}
                        className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-semibold transition cursor-pointer ${
                          isActive
                            ? 'bg-[#D9A441] text-[#35152F] shadow-sm'
                            : 'text-slate-300 hover:bg-white/5 hover:text-white'
                        }`}
                      >
                        <Icon className="w-[18px] h-[18px] shrink-0" />
                        <span className="flex-1 text-left truncate">{item.label}</span>
                        {badge > 0 ? (
                          <span className="min-w-5 h-5 px-1.5 rounded-full bg-[#A83E68] text-white text-[10px] font-black flex items-center justify-center">
                            {badge}
                          </span>
                        ) : count !== undefined ? (
                          <span className={`text-[11px] font-bold tabular-nums ${isActive ? 'text-[#35152F]/70' : 'text-slate-500'}`}>
                            {count}
                          </span>
                        ) : null}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        {/* Account */}
        <div className="shrink-0 border-t border-white/5 p-3 space-y-1">
          <Link
            to="/"
            className="flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-semibold text-slate-300 hover:bg-white/5 hover:text-white transition"
          >
            <RiExternalLinkLine className="w-[18px] h-[18px]" /> View Store
          </Link>
          <div className="flex items-center gap-3 px-3 py-2">
            <div className="w-8 h-8 rounded-full bg-[#A83E68] text-white flex items-center justify-center text-sm font-black shrink-0">
              {(user?.name || 'A').charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold text-white truncate">{user?.name || 'Admin'}</p>
              <p className="text-[11px] text-[#D9A441] font-semibold">{roleLabel}</p>
            </div>
            <button
              type="button"
              onClick={onLogout}
              className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer"
              title="Log out"
              aria-label="Log out"
            >
              <RiLogoutBoxRLine className="w-[18px] h-[18px]" />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};

export default AdminSidebar;
