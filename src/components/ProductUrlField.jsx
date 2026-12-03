import React, { useState } from 'react';
import { RiFileCopyLine, RiExternalLinkLine, RiRefreshLine, RiCheckLine } from 'react-icons/ri';

const SITE = 'https://vantadubai.com';

// Same rules as slugify_text() in api.php: lowercase words joined by single hyphens, max 80 chars
export const slugifyTitle = (text) => {
  let t = String(text || '')
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  if (t.length > 80) t = t.slice(0, 80).replace(/-+$/, '');
  return t;
};

// Product URL controls (Admin Access R02-R03, U02-U04).
// - New product: the slug follows the title until the admin edits it by hand.
// - Saved product: the URL never changes with the title; an explicit edit is saved together with
//   a permanent redirect from the old URL.
const ProductUrlField = ({ title, slug, savedSlug, touched, onChange }) => {
  const [copied, setCopied] = useState(false);
  const value = slug || '';
  const fullUrl = `${SITE}/product/${value}`;
  const changed = !!savedSlug && value !== savedSlug;
  const invalid = value !== '' && slugifyTitle(value) !== value;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(fullUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch (_) {}
  };

  return (
    <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 space-y-2">
      <div className="flex items-center justify-between gap-2">
        <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Product URL (slug)</label>
        <span className="text-[10px] font-semibold text-slate-400">
          {savedSlug ? 'Title changes do not change this URL' : touched ? 'Edited by hand' : 'Follows the title'}
        </span>
      </div>
      <div className="flex items-stretch rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden focus-within:ring-2 focus-within:ring-primary-500">
        <span className="hidden sm:flex items-center px-2.5 text-[11px] font-mono text-slate-400 bg-slate-100 dark:bg-slate-950 border-r border-slate-200 dark:border-slate-800 whitespace-nowrap">
          /product/
        </span>
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value.toLowerCase().replace(/\s+/g, '-'), true)}
          onBlur={() => value && onChange(slugifyTitle(value), true)}
          placeholder="electronic-musical-boxing-machine"
          className="flex-1 min-w-0 px-3 py-2 text-xs font-mono bg-transparent text-slate-800 dark:text-slate-100 focus:outline-hidden"
        />
      </div>
      <p className="text-[11px] font-mono text-slate-500 dark:text-slate-400 break-all">{fullUrl}</p>
      {invalid && <p className="text-[11px] font-semibold text-rose-600">Use only lowercase letters, numbers and hyphens. Suggested: {slugifyTitle(value)}</p>}
      {changed && !invalid && (
        <p className="text-[11px] font-semibold text-amber-600 dark:text-amber-400">
          When you save, the old URL /product/{savedSlug} will permanently redirect (301) to this new one.
        </p>
      )}
      <div className="flex flex-wrap gap-1.5">
        <button
          type="button"
          onClick={() => onChange(slugifyTitle(title), true)}
          disabled={!String(title || '').trim()}
          className="flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-bold rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer disabled:opacity-40"
        >
          <RiRefreshLine className="w-3.5 h-3.5" /> Generate from title
        </button>
        <button
          type="button"
          onClick={copy}
          disabled={!value}
          className="flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-bold rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer disabled:opacity-40"
        >
          {copied ? <RiCheckLine className="w-3.5 h-3.5 text-emerald-600" /> : <RiFileCopyLine className="w-3.5 h-3.5" />} {copied ? 'Copied' : 'Copy URL'}
        </button>
        {savedSlug && (
          <a
            href={`/product/${savedSlug}`}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-bold rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <RiExternalLinkLine className="w-3.5 h-3.5" /> View product
          </a>
        )}
      </div>
    </div>
  );
};

export default ProductUrlField;
