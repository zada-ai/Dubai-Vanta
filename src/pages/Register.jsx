import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { loadGoogleIdentity } from '../utils/googleIdentity';
import { RiUser3Line, RiMailLine, RiLockPasswordLine, RiPhoneLine, RiGoogleFill } from 'react-icons/ri';

const Register = () => {
  // Google sign-in script loads only on this page (see utils/googleIdentity.js)
  useEffect(() => {
    loadGoogleIdentity();
  }, []);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirectUrl = searchParams.get('redirect') || '/';

  const { register, user, triggerToast, setAccessToken } = useApp();

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: ''
  });
  const [isLoading, setIsLoading] = useState(false);

  // Redirect if user is already logged in
  if (user) {
    setTimeout(() => navigate(redirectUrl), 0);
    return null;
  }

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validations
    if (!formData.fullName || !formData.email || !formData.password || !formData.confirmPassword) {
      triggerToast('Please fill out all required fields.', 'warning');
      return;
    }

    if (formData.password.length < 6) {
      triggerToast('Password must be at least 6 characters long.', 'warning');
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      triggerToast('Passwords do not match.', 'error');
      return;
    }

    setIsLoading(true);
    try {
      const success = await register(formData.fullName, formData.email, formData.phone, formData.password);
      if (success) {
        navigate(redirectUrl === '/' ? '/welcome?mode=signup' : redirectUrl);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleRegister = () => {
    const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
    if (clientId && window.google?.accounts?.oauth2) {
      try {
        const client = window.google.accounts.oauth2.initTokenClient({
          client_id: clientId,
          scope: 'email profile openid',
          callback: async (tokenResponse) => {
            if (tokenResponse?.access_token) {
              try {
                // The server verifies this token with Google itself
                const apiRes = await fetch('/api/auth/google', {
                  method: 'POST',
                  credentials: 'include',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ accessToken: tokenResponse.access_token })
                }).then((r) => r.json());

                if (apiRes?.success && apiRes.user) {
                  if (apiRes.accessToken && setAccessToken) setAccessToken(apiRes.accessToken);
                  localStorage.setItem('user', JSON.stringify(apiRes.user));
                  triggerToast(`Welcome to Vanta Dubai, ${apiRes.user.name}!`, 'success');
                  navigate(redirectUrl === '/' ? '/welcome?mode=signup' : redirectUrl);
                  return;
                }
                triggerToast(apiRes?.message || 'Google sign-up failed. Please try again.', 'error');
              } catch (err) {
                console.error('Google register error:', err);
              }
            }
          }
        });
        client.requestAccessToken();
        return;
      } catch (err) {
        console.error('GIS init error:', err);
      }
    }

    triggerToast('Google OAuth: Please add VITE_GOOGLE_CLIENT_ID to your .env file to enable live Google Sign-up.', 'info');
  };

  return (
    <div className="flex items-center justify-center py-10 sm:py-16">
      <div className="max-w-md w-full bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/80 rounded-3xl p-8 shadow-md text-left">
        {/* Header */}
        <h1 className="text-2xl font-black text-slate-900 dark:text-white mb-1">
          Create Account
        </h1>
        <p className="text-sm text-slate-450 dark:text-slate-400 mb-8">
          Join us today to manage your preferences and save orders.
        </p>

        {/* Form */}
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {/* Full Name */}
          <div className="flex flex-col gap-1">
            <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Full Name</label>
            <div className="relative">
              <input
                type="text"
                name="fullName"
                required
                value={formData.fullName}
                onChange={handleChange}
                placeholder="Jane Doe"
                className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-850 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-primary-500"
              />
              <RiUser3Line className="absolute left-3.5 top-3.5 text-slate-400 w-4 h-4" />
            </div>
          </div>

          {/* Email */}
          <div className="flex flex-col gap-1">
            <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Email Address</label>
            <div className="relative">
              <input
                type="email"
                name="email"
                required
                value={formData.email}
                onChange={handleChange}
                placeholder="jane@example.com"
                className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-850 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-primary-500"
              />
              <RiMailLine className="absolute left-3.5 top-3.5 text-slate-400 w-4 h-4" />
            </div>
          </div>

          {/* Phone */}
          <div className="flex flex-col gap-1">
            <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Phone Number (Optional)</label>
            <div className="relative">
              <input
                type="text"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                placeholder="+1 (555) 000-0000"
                className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-850 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-primary-500"
              />
              <RiPhoneLine className="absolute left-3.5 top-3.5 text-slate-400 w-4 h-4" />
            </div>
          </div>

          {/* Password */}
          <div className="flex flex-col gap-1">
            <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Password</label>
            <div className="relative">
              <input
                type="password"
                name="password"
                required
                value={formData.password}
                onChange={handleChange}
                placeholder="•••••••• (Min 6 chars)"
                className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-850 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-primary-500"
              />
              <RiLockPasswordLine className="absolute left-3.5 top-3.5 text-slate-400 w-4 h-4" />
            </div>
          </div>

          {/* Confirm Password */}
          <div className="flex flex-col gap-1">
            <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Confirm Password</label>
            <div className="relative">
              <input
                type="password"
                name="confirmPassword"
                required
                value={formData.confirmPassword}
                onChange={handleChange}
                placeholder="••••••••"
                className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-855 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-primary-500"
              />
              <RiLockPasswordLine className="absolute left-3.5 top-3.5 text-slate-400 w-4 h-4" />
            </div>
          </div>

          {/* Register Button */}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3 rounded-xl bg-[#35152F] text-white font-bold hover:bg-[#A83E68] transition-all shadow-md mt-4 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {isLoading ? (
              <span className="inline-flex items-center justify-center gap-2">
                <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                <span>Creating Account...</span>
              </span>
            ) : (
              'Create Account'
            )}
          </button>
        </form>

        {/* Divider */}
        <div className="relative flex items-center justify-center my-6">
          <div className="absolute inset-x-0 border-t border-slate-100 dark:border-slate-800/80" />
          <span className="relative px-3 bg-white dark:bg-slate-900 text-xs font-bold text-slate-400">
            OR SIGN UP WITH
          </span>
        </div>

        {/* Google Sign Up */}
        <div>
          <button
            onClick={handleGoogleRegister}
            type="button"
            className="w-full flex items-center justify-center gap-2.5 py-3 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-sm font-bold text-slate-700 dark:text-slate-300 transition-colors cursor-pointer shadow-xs"
          >
            <RiGoogleFill className="w-5 h-5 text-rose-500" />
            Sign Up with Google
          </button>
        </div>

        {/* Sign in prompt */}
        <p className="text-center text-xs text-slate-400 mt-6">
          Already have an account?{' '}
          <Link
            to={`/login?redirect=${encodeURIComponent(redirectUrl)}`}
            className="font-bold text-primary-600 hover:underline"
          >
            Sign In
          </Link>
        </p>

      </div>
    </div>
  );
};

export default Register;
