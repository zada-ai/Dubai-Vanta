import React, { useState, useMemo } from 'react';
import {
  RiLinksLine,
  RiAddLine,
  RiEditLine,
  RiDeleteBinLine,
  RiSaveLine,
  RiCloseLine,
  RiSearchLine,
  RiShieldCheckLine,
  RiExternalLinkLine,
  RiSparkling2Line
} from 'react-icons/ri';
import { normalizePath, DEFAULT_SITE_ORIGIN } from '../utils/siteUrl';

const CORE_PAGE_PRESETS = [
  { path: '/', label: 'Home Page', notes: 'Homepage canonical' },
  { path: '/shop', label: 'Shop Catalog', notes: 'Main catalog page' },
  { path: '/blogs', label: 'Blogs & Journal', notes: 'Blog listing page' },
  { path: '/about', label: 'About Us', notes: 'About page' },
  { path: '/contact', label: 'Contact Us', notes: 'Contact page' },
  { path: '/faq', label: 'FAQ', notes: 'FAQ page' },
  { path: '/shipping', label: 'Shipping Policy', notes: 'Shipping info page' },
  { path: '/privacy', label: 'Privacy Policy', notes: 'Privacy policy page' },
  { path: '/terms', label: 'Terms of Service', notes: 'Terms page' },
  { path: '/returns', label: 'Returns & Refunds', notes: 'Returns policy page' }
];

const AdminCanonicals = ({ seoSettings, onSaveCanonicals, triggerToast }) => {
  const canonicals = useMemo(
    () => (Array.isArray(seoSettings?.customCanonicals) ? seoSettings.customCanonicals : []),
    [seoSettings]
  );

  const [search, setSearch] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [isSaving, setIsSaving] = useState(false);

  const [form, setForm] = useState({
    path: '',
    canonicalUrl: '',
    notes: '',
    enabled: true
  });

  const resetForm = () => {
    setEditingId(null);
    setForm({ path: '', canonicalUrl: '', notes: '', enabled: true });
  };

  const handlePresetClick = (preset) => {
    setForm({
      path: preset.path,
      canonicalUrl: `${DEFAULT_SITE_ORIGIN}${preset.path === '/' ? '/' : preset.path}`,
      notes: preset.notes,
      enabled: true
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const normPath = normalizePath(form.path);
    const cleanUrl = (form.canonicalUrl || '').trim();

    if (!cleanUrl || !/^https?:\/\//i.test(cleanUrl)) {
      if (triggerToast) triggerToast('Please enter a valid full URL starting with https://', 'warning');
      return;
    }

    setIsSaving(true);
    try {
      let nextList;
      if (editingId) {
        nextList = canonicals.map((item) =>
          item.id === editingId
            ? {
                ...item,
                path: normPath,
                canonicalUrl: cleanUrl,
                notes: (form.notes || '').trim(),
                enabled: form.enabled !== false,
                updatedAt: new Date().toISOString()
              }
            : item
        );
      } else {
        const duplicate = canonicals.find((item) => normalizePath(item.path) === normPath);
        if (duplicate) {
          nextList = canonicals.map((item) =>
            item.id === duplicate.id
              ? {
                  ...item,
                  path: normPath,
                  canonicalUrl: cleanUrl,
                  notes: (form.notes || '').trim(),
                  enabled: form.enabled !== false,
                  updatedAt: new Date().toISOString()
                }
              : item
          );
        } else {
          nextList = [
            {
              id: `can-${Date.now()}`,
              path: normPath,
              canonicalUrl: cleanUrl,
              notes: (form.notes || '').trim(),
              enabled: form.enabled !== false,
              updatedAt: new Date().toISOString()
            },
            ...canonicals
          ];
        }
      }

      const ok = await onSaveCanonicals(
        nextList,
        editingId ? `Canonical updated for ${normPath}` : `Canonical added for ${normPath}`
      );
      if (ok) resetForm();
    } finally {
      setIsSaving(false);
    }
  };

  const handleEdit = (item) => {
    setEditingId(item.id);
    setForm({
      path: item.path || '/',
      canonicalUrl: item.canonicalUrl || '',
      notes: item.notes || '',
      enabled: item.enabled !== false
    });
  };

  const handleToggleEnabled = async (item) => {
    const nextList = canonicals.map((c) =>
      c.id === item.id ? { ...c, enabled: c.enabled === false } : c
    );
    await onSaveCanonicals(
      nextList,
      `Canonical ${item.enabled === false ? 'enabled' : 'disabled'} for ${item.path}`
    );
  };

  const handleDelete = async (item) => {
    if (!window.confirm(`Delete canonical rule for "${item.path}"?`)) return;
    const nextList = canonicals.filter((c) => c.id !== item.id);
    await onSaveCanonicals(nextList, `Canonical deleted for ${item.path}`);
    if (editingId === item.id) resetForm();
  };

  const handleSeedCorePages = async () => {
    const existingPaths = new Set(canonicals.map((c) => normalizePath(c.path)));
    const additions = CORE_PAGE_PRESETS.filter((p) => !existingPaths.has(normalizePath(p.path))).map(
      (p, idx) => ({
        id: `can-seed-${Date.now()}-${idx}`,
        path: p.path,
        canonicalUrl: `${DEFAULT_SITE_ORIGIN}${p.path === '/' ? '/' : p.path}`,
        notes: p.notes,
        enabled: true,
        updatedAt: new Date().toISOString()
      })
    );
    if (additions.length === 0) {
      if (triggerToast) triggerToast('All core pages already have canonical rules.', 'info');
      return;
    }
    await onSaveCanonicals([...canonicals, ...additions], `Added ${additions.length} core page canonicals!`);
  };

  const filtered = canonicals.filter((c) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      String(c.path || '').toLowerCase().includes(q) ||
      String(c.canonicalUrl || '').toLowerCase().includes(q) ||
      String(c.notes || '').toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6 text-left">
      {/* Header Banner */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-purple-500/10 text-purple-600 dark:text-purple-400 text-[10px] font-black uppercase tracking-wider">
              <RiShieldCheckLine className="w-3 h-3" /> Super Admin Access
            </span>
            <h3 className="text-lg font-black text-slate-900 dark:text-white">
              Canonical URLs Management (CRUD)
            </h3>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Kisi bhi route (`/`, `/shop`, `/product/...`, `/category/...`, `/blogs`) ke liye custom <strong>&lt;link rel=&quot;canonical&quot;&gt;</strong> add, edit, enable/disable, ya delete karein.
          </p>
        </div>

        <button
          type="button"
          onClick={handleSeedCorePages}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold transition cursor-pointer self-start sm:self-auto shrink-0"
        >
          <RiSparkling2Line className="w-4 h-4 text-[#A83E68]" />
          Load Core Pages
        </button>
      </div>

      {/* Create / Update Form */}
      <form
        onSubmit={handleSubmit}
        className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 shadow-xs space-y-5"
      >
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3.5">
          <h4 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2">
            <RiLinksLine className="w-4 h-4 text-[#A83E68]" />
            {editingId ? 'Edit Canonical Rule' : 'Add New Canonical Rule'}
          </h4>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="inline-flex items-center gap-1 text-xs font-bold text-slate-500 hover:text-rose-500 cursor-pointer"
            >
              <RiCloseLine className="w-4 h-4" /> Cancel Edit
            </button>
          )}
        </div>

        {/* Quick Preset Chips */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mr-1">
            Quick Fill:
          </span>
          {CORE_PAGE_PRESETS.slice(0, 6).map((preset) => (
            <button
              key={preset.path}
              type="button"
              onClick={() => handlePresetClick(preset)}
              className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-slate-100 dark:bg-slate-800 hover:bg-[#35152F] hover:text-white dark:hover:bg-[#A83E68] text-slate-600 dark:text-slate-300 transition cursor-pointer"
            >
              {preset.path}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
          <div className="md:col-span-4">
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
              Route Path *
            </label>
            <input
              type="text"
              required
              value={form.path}
              onChange={(e) => setForm({ ...form, path: e.target.value })}
              placeholder="/shop or /product/watch-pro"
              className="w-full px-3.5 py-2.5 text-sm font-mono rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-primary-500"
            />
          </div>

          <div className="md:col-span-5">
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
              Canonical Target URL *
            </label>
            <input
              type="url"
              required
              value={form.canonicalUrl}
              onChange={(e) => setForm({ ...form, canonicalUrl: e.target.value })}
              placeholder="https://vantadubai.com/shop"
              className="w-full px-3.5 py-2.5 text-sm font-mono rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-primary-500"
            />
          </div>

          <div className="md:col-span-3">
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
              Notes (Optional)
            </label>
            <input
              type="text"
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="e.g. Main catalog"
              className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-primary-500"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-600 dark:text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={form.enabled !== false}
              onChange={(e) => setForm({ ...form, enabled: e.target.checked })}
              className="rounded accent-[#35152F]"
            />
            Active on live storefront
          </label>

          <button
            type="submit"
            disabled={isSaving}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-[#35152F] hover:bg-[#A83E68] disabled:opacity-60 text-white text-xs sm:text-sm font-bold shadow-xs transition cursor-pointer"
          >
            {editingId ? <RiSaveLine className="w-4 h-4" /> : <RiAddLine className="w-4 h-4" />}
            {isSaving ? 'Saving...' : editingId ? 'Update Canonical' : 'Add Canonical'}
          </button>
        </div>
      </form>

      {/* Canonical Rules Table */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h4 className="text-sm font-black text-slate-900 dark:text-white">
            Saved Canonical Rules ({canonicals.length})
          </h4>
          <div className="relative w-full sm:w-64">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search path or URL..."
              className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-primary-500"
            />
            <RiSearchLine className="absolute left-3 top-2.5 w-3.5 h-3.5 text-slate-400" />
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="py-10 text-center border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl text-xs text-slate-400">
            No custom canonical rules yet. Add one above or click <strong>&quot;Load Core Pages&quot;</strong>.
            <br />
            <span className="text-[11px] opacity-80">
              (Pages without a custom rule automatically use self-referencing non-www canonicals.)
            </span>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-800 text-[10px] font-black uppercase tracking-wider text-slate-400">
                  <th className="py-3 px-3">Path</th>
                  <th className="py-3 px-3">Canonical URL</th>
                  <th className="py-3 px-3">Notes</th>
                  <th className="py-3 px-3">Status</th>
                  <th className="py-3 px-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                {filtered.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-950/40">
                    <td className="py-3 px-3 font-mono font-bold text-[#35152F] dark:text-[#D9A441]">
                      {item.path}
                    </td>
                    <td className="py-3 px-3 font-mono text-slate-700 dark:text-slate-300 max-w-xs truncate">
                      <a
                        href={item.canonicalUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 hover:text-[#A83E68] hover:underline"
                      >
                        <span className="truncate">{item.canonicalUrl}</span>
                        <RiExternalLinkLine className="w-3 h-3 shrink-0" />
                      </a>
                    </td>
                    <td className="py-3 px-3 text-slate-500 dark:text-slate-400">
                      {item.notes || '—'}
                    </td>
                    <td className="py-3 px-3">
                      <button
                        type="button"
                        onClick={() => handleToggleEnabled(item)}
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase cursor-pointer ${
                          item.enabled !== false
                            ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                            : 'bg-slate-200 dark:bg-slate-800 text-slate-500'
                        }`}
                      >
                        {item.enabled !== false ? 'Active' : 'Disabled'}
                      </button>
                    </td>
                    <td className="py-3 px-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleEdit(item)}
                          className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-[#35152F] dark:hover:text-[#D9A441] cursor-pointer"
                          title="Edit"
                        >
                          <RiEditLine className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(item)}
                          className="p-1.5 rounded-lg bg-rose-500/10 text-rose-500 hover:bg-rose-500 hover:text-white transition cursor-pointer"
                          title="Delete"
                        >
                          <RiDeleteBinLine className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminCanonicals;
