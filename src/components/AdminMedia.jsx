import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  RiCheckLine,
  RiCloseLine,
  RiDeleteBin6Line,
  RiExternalLinkLine,
  RiImageAddLine,
  RiLinkM,
  RiRefreshLine,
  RiSearchLine,
  RiUploadCloud2Line
} from 'react-icons/ri';
import { useApp } from '../context/AppContext';

// Media Library (Admin Access sheet R08-R10, R19): every image the site uses or the admin uploads.
// "Uploaded" files live on this website (/storage/...); "External" images are hosted elsewhere,
// for example on the supplier's server, and are only referenced here.

const formatSize = (bytes) => {
  if (!bytes) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

const inputClass =
  'w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-primary-500';

// Loads one page of the library with the current filters
const useMediaList = () => {
  const { authFetch } = useApp();
  const [filters, setFilters] = useState({ q: '', source: '', used: '', page: 1 });
  const [state, setState] = useState({ items: [], total: 0, pages: 1, all: 0, loading: true, error: '' });

  const load = useCallback(async () => {
    setState((s) => ({ ...s, loading: true, error: '' }));
    const params = new URLSearchParams({ page: String(filters.page), per: '48' });
    if (filters.q.trim()) params.set('q', filters.q.trim());
    if (filters.source) params.set('source', filters.source);
    if (filters.used) params.set('used', filters.used);
    try {
      const res = await authFetch(`/api/media?${params.toString()}`);
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.message || 'Could not load the Media Library.');
      setState({ items: data.items, total: data.total, pages: data.pages, all: data.all, loading: false, error: '' });
    } catch (err) {
      setState((s) => ({ ...s, loading: false, error: err.message }));
    }
  }, [authFetch, filters]);

  useEffect(() => {
    const t = setTimeout(load, filters.q ? 300 : 0);
    return () => clearTimeout(t);
  }, [load, filters.q]);

  const setFilter = (key, value) => setFilters((f) => ({ ...f, [key]: value, page: key === 'page' ? value : 1 }));
  return { ...state, filters, setFilter, reload: load };
};

// Upload a file or add an image address; calls onAdded(item) for each new library item
const AddMediaBar = ({ onAdded }) => {
  const { authFetch, triggerToast } = useApp();
  const fileRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [url, setUrl] = useState('');

  const upload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    setUploading(true);
    let ok = 0;
    for (const file of files) {
      if (file.size > 8 * 1024 * 1024) {
        triggerToast(`${file.name}: images must be under 8 MB.`, 'warning');
        continue;
      }
      const form = new FormData();
      form.append('image', file);
      try {
        const res = await authFetch('/api/media', { method: 'POST', body: form });
        const data = await res.json();
        if (!res.ok || !data.success) throw new Error(data.message || 'Upload failed');
        ok += 1;
        onAdded(data.item);
      } catch (err) {
        triggerToast(`${file.name}: ${err.message}`, 'error');
      }
    }
    if (ok) triggerToast(`${ok} image${ok > 1 ? 's' : ''} uploaded to the Media Library.`, 'success');
    setUploading(false);
    if (fileRef.current) fileRef.current.value = '';
  };

  const register = async () => {
    const value = url.trim();
    if (!value) return;
    try {
      const res = await authFetch('/api/media/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: value })
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.message || 'Could not add this image.');
      setUrl('');
      onAdded(data.item);
      triggerToast('Image address added to the Media Library.', 'success');
    } catch (err) {
      triggerToast(err.message, 'error');
    }
  };

  return (
    <div className="flex flex-col md:flex-row gap-2">
      <input ref={fileRef} type="file" multiple accept="image/png,image/jpeg,image/webp,image/gif,image/avif,image/svg+xml" onChange={upload} className="hidden" />
      <button
        type="button"
        disabled={uploading}
        onClick={() => fileRef.current && fileRef.current.click()}
        className="flex items-center justify-center gap-1.5 px-4 py-2 bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-bold rounded-xl hover:opacity-90 transition cursor-pointer disabled:opacity-50 shrink-0"
      >
        <RiUploadCloud2Line className="w-4 h-4" /> {uploading ? 'Uploading...' : 'Upload new images'}
      </button>
      <div className="flex flex-1 gap-2">
        <input
          type="url"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              register();
            }
          }}
          placeholder="Or add an existing image address (https://...)"
          className={inputClass}
        />
        <button
          type="button"
          onClick={register}
          className="flex items-center gap-1 px-3 py-2 text-xs font-bold rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer shrink-0"
        >
          <RiLinkM className="w-4 h-4" /> Add
        </button>
      </div>
    </div>
  );
};

const Filters = ({ filters, setFilter, total, all, loading, reload }) => (
  <div className="flex flex-col md:flex-row gap-2 md:items-center">
    <div className="relative flex-1">
      <RiSearchLine className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
      <input
        value={filters.q}
        onChange={(e) => setFilter('q', e.target.value)}
        placeholder="Search by file name, product, page or alt text..."
        className={`${inputClass} pl-9`}
      />
    </div>
    <select value={filters.source} onChange={(e) => setFilter('source', e.target.value)} className={`${inputClass} md:w-40 cursor-pointer`}>
      <option value="">All sources</option>
      <option value="upload">Uploaded (this site)</option>
      <option value="external">External (supplier etc.)</option>
    </select>
    <select value={filters.used} onChange={(e) => setFilter('used', e.target.value)} className={`${inputClass} md:w-36 cursor-pointer`}>
      <option value="">Used and unused</option>
      <option value="used">Used on the site</option>
      <option value="unused">Not used</option>
    </select>
    <button
      type="button"
      onClick={reload}
      title="Reload"
      className="flex items-center justify-center gap-1 px-3 py-2 text-xs font-bold rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
    >
      <RiRefreshLine className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
    </button>
    <span className="text-[11px] font-semibold text-slate-400 whitespace-nowrap">
      {total} of {all} images
    </span>
  </div>
);

const Pager = ({ page, pages, setFilter }) =>
  pages > 1 ? (
    <div className="flex items-center justify-center gap-2 pt-2">
      <button
        type="button"
        disabled={page <= 1}
        onClick={() => setFilter('page', page - 1)}
        className="px-3 py-1.5 text-xs font-bold rounded-lg border border-slate-200 dark:border-slate-700 disabled:opacity-40 cursor-pointer"
      >
        Previous
      </button>
      <span className="text-xs font-semibold text-slate-500">
        Page {page} of {pages}
      </span>
      <button
        type="button"
        disabled={page >= pages}
        onClick={() => setFilter('page', page + 1)}
        className="px-3 py-1.5 text-xs font-bold rounded-lg border border-slate-200 dark:border-slate-700 disabled:opacity-40 cursor-pointer"
      >
        Next
      </button>
    </div>
  ) : null;

const SourceBadge = ({ source }) => (
  <span
    className={`px-1.5 py-0.5 rounded-md text-[9px] font-black uppercase tracking-wider ${
      source === 'upload' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300' : 'bg-sky-100 text-sky-700 dark:bg-sky-950/40 dark:text-sky-300'
    }`}
  >
    {source === 'upload' ? 'Uploaded' : 'External'}
  </span>
);

// Details panel: preview, size, where it is used, alt text, delete when unused
const MediaDetails = ({ item, onClose, onChanged, onDeleted }) => {
  const { authFetch, triggerToast } = useApp();
  const [alt, setAlt] = useState(item.altText || '');
  const [busy, setBusy] = useState(false);
  useEffect(() => setAlt(item.altText || ''), [item]);

  const saveAlt = async () => {
    setBusy(true);
    try {
      const res = await authFetch(`/api/media/${item.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ altText: alt })
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.message || 'Could not save.');
      onChanged(data.item);
      triggerToast('Alt text saved.', 'success');
    } catch (err) {
      triggerToast(err.message, 'error');
    }
    setBusy(false);
  };

  const remove = async () => {
    if (!window.confirm('Delete this image from the Media Library? Uploaded files are removed from the server.')) return;
    setBusy(true);
    try {
      const res = await authFetch(`/api/media/${item.id}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.message || 'Could not delete.');
      onDeleted(item);
      triggerToast('Image deleted.', 'success');
    } catch (err) {
      triggerToast(err.message, 'error');
    }
    setBusy(false);
  };

  return (
    <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-sm font-bold text-slate-900 dark:text-white truncate">{item.filename}</p>
          <div className="flex items-center gap-2 mt-1">
            <SourceBadge source={item.source} />
            <span className="text-[11px] text-slate-400">
              {[item.width && item.height ? `${item.width} × ${item.height}` : '', formatSize(item.size)].filter(Boolean).join(' · ') || 'Size not known (external)'}
            </span>
          </div>
        </div>
        <button type="button" onClick={onClose} className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer" title="Close">
          <RiCloseLine className="w-4 h-4" />
        </button>
      </div>
      <div className="aspect-square max-h-64 rounded-xl overflow-hidden bg-slate-100 dark:bg-slate-950 flex items-center justify-center">
        <img src={item.url} alt={item.altText || ''} className="max-w-full max-h-full object-contain" />
      </div>
      <a href={item.url} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-[11px] font-mono text-primary-600 dark:text-primary-400 break-all">
        <RiExternalLinkLine className="w-3.5 h-3.5 shrink-0" /> {item.url}
      </a>
      <div>
        <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">Default alt text</label>
        <div className="flex gap-2">
          <input value={alt} onChange={(e) => setAlt(e.target.value)} placeholder="Describe the image" className={inputClass} />
          <button
            type="button"
            disabled={busy}
            onClick={saveAlt}
            className="px-3 py-2 text-xs font-bold rounded-xl bg-primary-600 text-white hover:bg-primary-700 cursor-pointer disabled:opacity-50 shrink-0"
          >
            Save
          </button>
        </div>
      </div>
      <div>
        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Used on the site ({item.usedCount})</p>
        {item.usedCount > 0 ? (
          <ul className="space-y-0.5">
            {item.usedBy.map((u) => (
              <li key={u} className="text-[11px] text-slate-600 dark:text-slate-300 truncate">
                • {u}
              </li>
            ))}
            {item.usedCount > item.usedBy.length && <li className="text-[11px] text-slate-400">and {item.usedCount - item.usedBy.length} more</li>}
          </ul>
        ) : (
          <p className="text-[11px] text-slate-400">Not used anywhere yet.</p>
        )}
      </div>
      <button
        type="button"
        disabled={busy || item.usedCount > 0}
        onClick={remove}
        title={item.usedCount > 0 ? 'Images in use cannot be deleted. Remove them from the product or page first.' : 'Delete'}
        className="w-full flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-bold rounded-xl border border-rose-200 dark:border-rose-900 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
      >
        <RiDeleteBin6Line className="w-4 h-4" /> {item.usedCount > 0 ? 'In use - cannot delete' : 'Delete image'}
      </button>
    </div>
  );
};

const Grid = ({ items, selectedUrl, onPick, pickLabel }) => (
  <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-3">
    {items.map((item) => {
      const active = selectedUrl === item.url;
      return (
        <button
          type="button"
          key={item.id}
          onClick={() => onPick(item)}
          title={item.filename}
          className={`group relative text-left rounded-xl overflow-hidden border-2 bg-white dark:bg-slate-900 cursor-pointer transition ${
            active ? 'border-primary-500 ring-2 ring-primary-500/30' : 'border-slate-200 dark:border-slate-800 hover:border-primary-300'
          }`}
        >
          <div className="aspect-square bg-slate-100 dark:bg-slate-950">
            <img src={item.url} alt={item.altText || ''} loading="lazy" className="w-full h-full object-cover" />
          </div>
          <div className="absolute top-1 left-1">
            <SourceBadge source={item.source} />
          </div>
          {item.usedCount === 0 && (
            <span className="absolute top-1 right-1 px-1.5 py-0.5 rounded-md text-[9px] font-black uppercase bg-slate-900/70 text-white">Unused</span>
          )}
          {active && (
            <span className="absolute inset-0 bg-primary-600/20 flex items-center justify-center">
              <RiCheckLine className="w-8 h-8 text-white drop-shadow" />
            </span>
          )}
          {pickLabel && !active && (
            <span className="absolute inset-x-0 bottom-7 mx-auto w-fit px-2 py-0.5 rounded-md bg-primary-600 text-white text-[10px] font-bold opacity-0 group-hover:opacity-100 transition">
              {pickLabel}
            </span>
          )}
          <p className="px-1.5 py-1 text-[10px] text-slate-500 dark:text-slate-400 truncate">{item.usedBy[0] || item.filename}</p>
        </button>
      );
    })}
  </div>
);

// Admin > Media Library page
export const MediaLibrary = () => {
  const list = useMediaList();
  const [selected, setSelected] = useState(null);

  const replaceItem = (item) => {
    setSelected(item);
    list.reload();
  };

  return (
    <div className="space-y-4">
      <div className="p-4 sm:p-5 rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3">
        <div>
          <h2 className="text-lg font-black text-slate-900 dark:text-white">Media Library</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Every image used on the website and every new upload. Pick any of them in the product editor with "Choose from Library" - no need to upload the same image twice.
          </p>
        </div>
        <AddMediaBar onAdded={replaceItem} />
        <Filters {...list} />
      </div>
      {list.error && <p className="text-sm text-rose-600">{list.error}</p>}
      <div className="grid grid-cols-1 xl:grid-cols-[1fr_320px] gap-4 items-start">
        <div className="space-y-3">
          {list.loading && list.items.length === 0 ? (
            <p className="text-sm text-slate-400 py-10 text-center">Loading images...</p>
          ) : list.items.length === 0 ? (
            <p className="text-sm text-slate-400 py-10 text-center">No images match these filters.</p>
          ) : (
            <Grid items={list.items} selectedUrl={selected?.url} onPick={setSelected} />
          )}
          <Pager page={list.filters.page} pages={list.pages} setFilter={list.setFilter} />
        </div>
        {selected ? (
          <div className="xl:sticky xl:top-24">
            <MediaDetails
              item={selected}
              onClose={() => setSelected(null)}
              onChanged={replaceItem}
              onDeleted={() => {
                setSelected(null);
                list.reload();
              }}
            />
          </div>
        ) : (
          <div className="hidden xl:flex p-6 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 text-xs text-slate-400 items-center justify-center text-center">
            Click an image to see its size, where it is used and its alt text.
          </div>
        )}
      </div>
    </div>
  );
};

// Product editor: choose an existing image (or upload a new one) and attach it.
// onSelect(item, { featured }) is called once per chosen image.
// Mounted only while open, so the library is loaded fresh each time and never in the background
export const MediaPicker = ({ open, ...props }) => (open ? <MediaPickerDialog {...props} /> : null);

const MediaPickerDialog = ({ onClose, onSelect, title = 'Choose from Media Library' }) => {
  const list = useMediaList();
  const [chosen, setChosen] = useState(null);

  const attach = (featured) => {
    if (!chosen) return;
    onSelect(chosen, { featured });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center p-3 bg-slate-950/60 backdrop-blur-xs" onClick={onClose}>
      <div
        className="w-full max-w-5xl max-h-[92vh] flex flex-col rounded-3xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-slate-800">
          <h3 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
            <RiImageAddLine className="w-5 h-5 text-primary-600" /> {title}
          </h3>
          <button type="button" onClick={onClose} className="p-1.5 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-800 cursor-pointer" title="Close">
            <RiCloseLine className="w-5 h-5" />
          </button>
        </div>
        <div className="px-5 py-3 space-y-2 border-b border-slate-200 dark:border-slate-800">
          <AddMediaBar
            onAdded={(item) => {
              setChosen(item);
              list.reload();
            }}
          />
          <Filters {...list} />
        </div>
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3">
          {list.error && <p className="text-sm text-rose-600">{list.error}</p>}
          {list.loading && list.items.length === 0 ? (
            <p className="text-sm text-slate-400 py-10 text-center">Loading images...</p>
          ) : list.items.length === 0 ? (
            <p className="text-sm text-slate-400 py-10 text-center">No images match these filters.</p>
          ) : (
            <Grid items={list.items} selectedUrl={chosen?.url} onPick={setChosen} pickLabel="Select" />
          )}
          <Pager page={list.filters.page} pages={list.pages} setFilter={list.setFilter} />
        </div>
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2 px-5 py-3 border-t border-slate-200 dark:border-slate-800">
          <p className="text-[11px] text-slate-500 truncate">{chosen ? `Selected: ${chosen.filename}` : 'Click an image to select it.'}</p>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={!chosen}
              onClick={() => attach(false)}
              className="px-4 py-2 text-xs font-bold rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer disabled:opacity-40"
            >
              Add to gallery
            </button>
            <button
              type="button"
              disabled={!chosen}
              onClick={() => attach(true)}
              className="px-4 py-2 text-xs font-bold rounded-xl bg-primary-600 text-white hover:bg-primary-700 cursor-pointer disabled:opacity-40"
            >
              Add and set as featured
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// Product editor gallery (Admin Access R07, M01): one click on "Set as featured" picks the main
// image; it is published with the normal Save button. The featured image has a badge.
export const ProductGallery = ({ images = [], featured, onSetFeatured, onRemove }) =>
  images.length > 0 ? (
    <div className="flex items-start gap-2 flex-wrap pt-1">
      {images.map((imgUrl, i) => {
        const isFeatured = imgUrl === featured;
        return (
          <div
            key={`${imgUrl}-${i}`}
            className={`relative group w-20 rounded-lg overflow-hidden border-2 bg-white dark:bg-slate-900 ${
              isFeatured ? 'border-emerald-500' : 'border-slate-200 dark:border-slate-700'
            }`}
          >
            <div className="w-full h-20 bg-slate-100 dark:bg-slate-950">
              <img src={imgUrl} alt={`Gallery ${i + 1}`} className="w-full h-full object-cover" />
            </div>
            <button
              type="button"
              onClick={() => onRemove(i, imgUrl)}
              className="absolute top-0.5 right-0.5 w-5 h-5 rounded-full bg-rose-600 text-white text-xs font-bold flex items-center justify-center sm:opacity-0 sm:group-hover:opacity-100 transition cursor-pointer"
              title="Remove from this product (the file stays in the Media Library)"
            >
              ×
            </button>
            {isFeatured ? (
              <span className="block w-full py-1 text-center text-[9px] font-black uppercase tracking-wider bg-emerald-500 text-white">★ Featured</span>
            ) : (
              <button
                type="button"
                onClick={() => onSetFeatured(imgUrl)}
                className="block w-full py-1 text-center text-[9px] font-bold uppercase tracking-wider bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-primary-600 hover:text-white transition cursor-pointer"
              >
                Set as featured
              </button>
            )}
          </div>
        );
      })}
    </div>
  ) : null;
