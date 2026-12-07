import React, { useState } from 'react';
import { Link, useSearchParams, Navigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import {
  RiSparkling2Line,
  RiShoppingBag3Line,
  RiFileList3Line,
  RiUser3Line,
  RiArrowRightLine,
  RiHome4Line,
  RiCoupon3Line,
  RiFileCopyLine,
  RiCheckLine,
  RiShieldCheckLine
} from 'react-icons/ri';

const Welcome = () => {
  const { user, storeName, triggerToast } = useApp();
  const [searchParams] = useSearchParams();
  const mode = searchParams.get('mode') || 'login';
  const isSignup = mode === 'signup';
  const [copiedCoupon, setCopiedCoupon] = useState(false);

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const firstName = (user.name || 'Friend').trim().split(' ')[0];

  const handleCopyCoupon = async () => {
    try {
      await navigator.clipboard.writeText('WELCOME20');
      setCopiedCoupon(true);
      if (triggerToast) triggerToast('Coupon code WELCOME20 copied!', 'success');
      setTimeout(() => setCopiedCoupon(false), 2000);
    } catch (_) {}
  };

  return (
    <div className="w-full max-w-4xl mx-auto px-3 sm:px-6 py-6 sm:py-12">
      {/* Main Welcome Hero Card */}
      <div className="relative overflow-hidden rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm p-5 sm:p-10 text-center">
        <div className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-[#35152F] via-[#A83E68] to-[#D9A441]" />

        {/* Subtle decorative glow */}
        <div className="pointer-events-none absolute -top-24 -right-24 w-56 h-56 rounded-full bg-[#D9A441]/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 w-56 h-56 rounded-full bg-[#A83E68]/10 blur-3xl" />

        {/* Avatar / Welcome Badge */}
        <div className="relative mx-auto mb-4 sm:mb-5 w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-gradient-to-br from-[#35152F] to-[#A83E68] text-white flex items-center justify-center shadow-lg border-4 border-[#D9A441]/40">
          {user.avatar && !user.avatar.includes('photo-1534528741775-53994a69daeb') ? (
            <img
              src={user.avatar}
              alt={user.name}
              className="w-full h-full rounded-full object-cover"
            />
          ) : (
            <span className="text-2xl sm:text-3xl font-black">
              {(user.name || 'V').charAt(0).toUpperCase()}
            </span>
          )}
          <span className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-[#D9A441] text-[#35152F] flex items-center justify-center shadow-sm border-2 border-white dark:border-slate-900">
            <RiSparkling2Line className="w-3.5 h-3.5" />
          </span>
        </div>

        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#35152F]/5 dark:bg-[#D9A441]/10 text-[#A83E68] dark:text-[#D9A441] text-[10px] sm:text-[11px] font-black uppercase tracking-[0.18em] mb-2">
          <RiShieldCheckLine className="w-3.5 h-3.5" />
          {isSignup ? 'Account Created Successfully' : 'Signed In Successfully'}
        </span>

        <h1 className="text-2xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight">
          {isSignup
            ? `Welcome to ${storeName || 'Vanta Dubai'}, ${firstName}!`
            : `Welcome back, ${firstName}!`}
        </h1>

        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-lg mx-auto mt-2.5 leading-relaxed">
          {isSignup
            ? 'Your account is ready. Enjoy fast UAE-wide delivery, Cash on Delivery, and curated everyday essentials.'
            : 'Great to see you again. Pick up right where you left off, track your orders, or explore our latest arrivals.'}
        </p>

        {/* Signed in email pill */}
        <div className="mt-4 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-300 font-medium max-w-full">
          <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
          <span className="truncate">{user.email}</span>
        </div>

        {/* Welcome Gift / Coupon Strip */}
        <div className="mt-6 sm:mt-8 p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-[#35152F] via-[#5a1f47] to-[#A83E68] text-white flex flex-col sm:flex-row items-center justify-between gap-3 text-left shadow-md">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#D9A441]/20 text-[#D9A441] flex items-center justify-center shrink-0">
              <RiCoupon3Line className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs sm:text-sm font-black">
                {isSignup ? 'Special Welcome Gift: 20% Off!' : 'Member Perk Available'}
              </p>
              <p className="text-[11px] text-white/80">
                Use code <strong className="text-[#D9A441] font-mono">WELCOME20</strong> at checkout on your order.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleCopyCoupon}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-white text-[#35152F] text-xs font-extrabold hover:bg-[#F7F5F1] transition cursor-pointer shrink-0"
          >
            {copiedCoupon ? (
              <>
                <RiCheckLine className="w-4 h-4 text-emerald-600" />
                Copied!
              </>
            ) : (
              <>
                <RiFileCopyLine className="w-4 h-4" />
                Copy WELCOME20
              </>
            )}
          </button>
        </div>

        {/* Quick Navigation Grid */}
        <div className="mt-6 sm:mt-8 grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 text-left">
          <Link
            to="/shop"
            className="group p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 hover:border-[#A83E68]/50 hover:bg-white dark:hover:bg-slate-900 transition-all flex items-start gap-3"
          >
            <div className="w-9 h-9 rounded-xl bg-[#35152F] text-[#D9A441] flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
              <RiShoppingBag3Line className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">Explore Catalog</h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                Browse Electronics, Beauty &amp; Home essentials
              </p>
            </div>
          </Link>

          <Link
            to="/orders"
            className="group p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 hover:border-[#A83E68]/50 hover:bg-white dark:hover:bg-slate-900 transition-all flex items-start gap-3"
          >
            <div className="w-9 h-9 rounded-xl bg-[#A83E68]/15 text-[#A83E68] dark:text-[#D9A441] flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
              <RiFileList3Line className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">My Orders</h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                Track deliveries &amp; view order receipts
              </p>
            </div>
          </Link>

          <Link
            to="/profile"
            className="group p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 hover:border-[#A83E68]/50 hover:bg-white dark:hover:bg-slate-900 transition-all flex items-start gap-3"
          >
            <div className="w-9 h-9 rounded-xl bg-[#D9A441]/20 text-[#96661c] dark:text-[#D9A441] flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
              <RiUser3Line className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">My Profile</h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                Update your phone &amp; UAE address
              </p>
            </div>
          </Link>
        </div>

        {/* Primary CTA Row */}
        <div className="mt-6 sm:mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link
            to="/shop"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-2xl bg-[#35152F] hover:bg-[#A83E68] dark:bg-[#A83E68] dark:hover:bg-[#35152F] text-white font-bold text-sm transition-colors shadow-sm"
          >
            <span>Start Shopping</span>
            <RiArrowRightLine className="w-4 h-4" />
          </Link>
          <Link
            to="/"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 font-bold text-sm hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
          >
            <RiHome4Line className="w-4 h-4" />
            <span>Back to Home</span>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Welcome;
