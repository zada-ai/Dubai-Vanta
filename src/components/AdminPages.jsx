import React, { useEffect, useRef, useState } from 'react';
import {
  RiAddLine,
  RiDeleteBin6Line,
  RiArrowUpLine,
  RiArrowDownLine,
  RiUploadCloud2Line,
  RiSave3Line,
  RiExternalLinkLine
} from 'react-icons/ri';
import { FAQ_CATEGORIES, POLICY_PAGES } from '../data/pageContentDefaults';

const inputClass =
  'w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-primary-500';
const labelClass = 'text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1';
const cardClass = 'bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-5 sm:p-6 shadow-xs space-y-4';

const Field = ({ label, value, onChange, textarea = false, rows = 3, placeholder = '' }) => (
  <div>
    <label className={labelClass}>{label}</label>
    {textarea ? (
      <textarea rows={rows} value={value || ''} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className={inputClass} />
    ) : (
      <input value={value || ''} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className={inputClass} />
    )}
  </div>
);

// Image URL field with an "Upload" button that stores the file on the server
const ImageField = ({ label, value, onChange, authFetch, triggerToast }) => {
  const fileRef = useRef(null);
  const [busy, setBusy] = useState(false);

  const upload = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setBusy(true);
    try {
      const body = new FormData();
      body.append('image', file);
      const res = await authFetch('/api/settings/upload-image', { method: 'POST', body });
      const data = await res.json().catch(() => ({}));
      const url = data.imageUrl || data.url;
      if (!res.ok || !url) throw new Error(data.message || `HTTP ${res.status}`);
      onChange(url);
      triggerToast('Image uploaded. Click Save to publish it.', 'success');
    } catch (err) {
      triggerToast(`Upload failed: ${err.message}`, 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <label className={labelClass}>{label}</label>
      <div className="flex items-center gap-2">
        {value && <img src={value} alt="" className="w-12 h-12 rounded-lg object-cover border border-slate-200 dark:border-slate-800 shrink-0" />}
        <input value={value || ''} onChange={(e) => onChange(e.target.value)} placeholder="https://... or upload" className={inputClass} />
        <input ref={fileRef} type="file" accept="image/*" onChange={upload} className="hidden" />
        <button
          type="button"
          disabled={busy}
          onClick={() => fileRef.current?.click()}
          className="shrink-0 flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-bold cursor-pointer disabled:opacity-50"
        >
          <RiUploadCloud2Line className="w-4 h-4" /> {busy ? 'Uploading...' : 'Upload'}
        </button>
      </div>
    </div>
  );
};

// Move an item up/down or remove it from a list
const ListControls = ({ index, length, onMove, onRemove, removeLabel }) => (
  <div className="flex items-center gap-1">
    <button type="button" disabled={index === 0} onClick={() => onMove(index, -1)} className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30 cursor-pointer" title="Move up" aria-label="Move up">
      <RiArrowUpLine className="w-4 h-4" />
    </button>
    <button type="button" disabled={index === length - 1} onClick={() => onMove(index, 1)} className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30 cursor-pointer" title="Move down" aria-label="Move down">
      <RiArrowDownLine className="w-4 h-4" />
    </button>
    <button type="button" onClick={() => onRemove(index)} className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 cursor-pointer" title={removeLabel} aria-label={removeLabel}>
      <RiDeleteBin6Line className="w-4 h-4" />
    </button>
  </div>
);

const moveItem = (list, index, dir) => {
  const next = [...list];
  const target = index + dir;
  if (target < 0 || target >= next.length) return next;
  [next[index], next[target]] = [next[target], next[index]];
  return next;
};

const PAGES = [
  { id: 'about', label: 'About Us', path: '/about' },
  { id: 'faq', label: 'FAQ', path: '/faq' },
  { id: 'contact', label: 'Contact', path: '/contact' },
  ...POLICY_PAGES
];
const POLICY_IDS = POLICY_PAGES.map((p) => p.id);

// Admin > Pages: edit the About, FAQ and Contact pages
const AdminPages = ({ pageContent, savePageContent, contactInfo, updateContactInfo, authFetch, triggerToast }) => {
  const [page, setPage] = useState('about');
  const [draft, setDraft] = useState(pageContent[page]);
  const [contactDraft, setContactDraft] = useState(contactInfo);
  const [saving, setSaving] = useState(false);

  // Reload the form when switching page or when fresh content arrives from the server
  useEffect(() => setDraft(pageContent[page]), [page, pageContent]);
  useEffect(() => setContactDraft(contactInfo), [contactInfo]);

  const set = (key, value) => setDraft((d) => ({ ...d, [key]: value }));
  const setListItem = (key, index, field, value) =>
    setDraft((d) => ({ ...d, [key]: d[key].map((item, i) => (i === index ? { ...item, [field]: value } : item)) }));
  const moveListItem = (key) => (index, dir) => setDraft((d) => ({ ...d, [key]: moveItem(d[key], index, dir) }));
  const removeListItem = (key, what) => (index) => {
    if (!window.confirm(`Remove this ${what}?`)) return;
    setDraft((d) => ({ ...d, [key]: d[key].filter((_, i) => i !== index) }));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      if (page === 'faq') {
        const items = (draft.items || []).filter((q) => q.question?.trim() && q.answer?.trim());
        await savePageContent('faq', { ...draft, items });
      } else if (page === 'contact') {
        await savePageContent('contact', draft);
        await updateContactInfo(contactDraft);
      } else {
        await savePageContent(page, draft);
      }
    } finally {
      setSaving(false);
    }
  };

  const imageProps = { authFetch, triggerToast };
  const current = PAGES.find((p) => p.id === page);

  return (
    <div className="space-y-6">
      {/* Page switcher + save */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1 p-1 rounded-2xl bg-slate-100 dark:bg-slate-900 w-fit">
          {PAGES.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setPage(p.id)}
              className={`px-4 py-2 rounded-xl text-sm font-bold transition cursor-pointer ${
                page === p.id ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs' : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <a href={current.path} target="_blank" rel="noopener" className="flex items-center gap-1.5 px-4 py-2.5 rounded-2xl text-sm font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800">
            <RiExternalLinkLine className="w-4 h-4" /> View page
          </a>
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="flex items-center gap-2 px-5 py-2.5 bg-primary-600 hover:bg-primary-700 text-white text-sm font-bold rounded-2xl shadow-sm cursor-pointer disabled:opacity-50"
          >
            <RiSave3Line className="w-4 h-4" /> {saving ? 'Saving...' : `Save ${current.label}`}
          </button>
        </div>
      </div>

      {/* Banner (all pages) */}
      <section className={cardClass}>
        <h3 className="text-base font-black text-slate-900 dark:text-white">Top banner</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {page === 'about' && (
            <Field label="Small label above the title" value={draft.bannerLabel} onChange={(v) => set('bannerLabel', v)} />
          )}
          <Field label="Title (H1)" value={draft.bannerTitle} onChange={(v) => set('bannerTitle', v)} />
          <Field label="Subtitle" value={draft.bannerSubtitle} onChange={(v) => set('bannerSubtitle', v)} />
        </div>
        <ImageField label="Banner image" value={draft.bannerImage} onChange={(v) => set('bannerImage', v)} {...imageProps} />
      </section>

      {page === 'about' && (
        <>
          <section className={cardClass}>
            <h3 className="text-base font-black text-slate-900 dark:text-white">Our story</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="Small label" value={draft.storyLabel} onChange={(v) => set('storyLabel', v)} />
              <Field label="Heading" value={draft.storyTitle} onChange={(v) => set('storyTitle', v)} />
            </div>
            <Field label="Text (leave an empty line between paragraphs)" value={draft.storyText} onChange={(v) => set('storyText', v)} textarea rows={7} />
            <ImageField label="Story image" value={draft.storyImage} onChange={(v) => set('storyImage', v)} {...imageProps} />
          </section>

          <section className={cardClass}>
            <div className="flex items-center justify-between">
              <h3 className="text-base font-black text-slate-900 dark:text-white">Collections</h3>
              <button type="button" onClick={() => set('collections', [...(draft.collections || []), { title: '', text: '', link: '' }])} className="flex items-center gap-1 text-xs font-bold text-primary-600 dark:text-primary-400 cursor-pointer">
                <RiAddLine className="w-4 h-4" /> Add collection
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="Small label" value={draft.collectionsLabel} onChange={(v) => set('collectionsLabel', v)} />
              <Field label="Heading" value={draft.collectionsTitle} onChange={(v) => set('collectionsTitle', v)} />
            </div>
            {(draft.collections || []).map((item, i) => (
              <div key={i} className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-400">Collection {i + 1}</span>
                  <ListControls index={i} length={draft.collections.length} onMove={moveListItem('collections')} onRemove={removeListItem('collections', 'collection')} removeLabel="Remove collection" />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <Field label="Heading" value={item.title} onChange={(val) => setListItem('collections', i, 'title', val)} />
                  <Field label="Link (e.g. /category/electronics)" value={item.link} onChange={(val) => setListItem('collections', i, 'link', val)} />
                </div>
                <Field label="Text" value={item.text} onChange={(val) => setListItem('collections', i, 'text', val)} textarea />
              </div>
            ))}
          </section>

          <section className={cardClass}>
            <div className="flex items-center justify-between">
              <h3 className="text-base font-black text-slate-900 dark:text-white">Mission & values</h3>
              <button type="button" onClick={() => set('values', [...(draft.values || []), { title: '', text: '' }])} className="flex items-center gap-1 text-xs font-bold text-primary-600 dark:text-primary-400 cursor-pointer">
                <RiAddLine className="w-4 h-4" /> Add value
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="Small label" value={draft.valuesLabel} onChange={(v) => set('valuesLabel', v)} />
              <Field label="Heading" value={draft.valuesTitle} onChange={(v) => set('valuesTitle', v)} />
            </div>
            <Field label="Mission" value={draft.mission} onChange={(v) => set('mission', v)} textarea rows={3} />
            {(draft.values || []).map((v, i) => (
              <div key={i} className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-400">Value {i + 1}</span>
                  <ListControls index={i} length={draft.values.length} onMove={moveListItem('values')} onRemove={removeListItem('values', 'value')} removeLabel="Remove value" />
                </div>
                <Field label="Title" value={v.title} onChange={(val) => setListItem('values', i, 'title', val)} />
                <Field label="Text" value={v.text} onChange={(val) => setListItem('values', i, 'text', val)} textarea />
              </div>
            ))}
          </section>

          <section className={cardClass}>
            <div className="flex items-center justify-between">
              <h3 className="text-base font-black text-slate-900 dark:text-white">Team</h3>
              <button type="button" onClick={() => set('team', [...(draft.team || []), { name: '', role: '', image: '', bio: '' }])} className="flex items-center gap-1 text-xs font-bold text-primary-600 dark:text-primary-400 cursor-pointer">
                <RiAddLine className="w-4 h-4" /> Add member
              </button>
            </div>
            <p className="text-xs text-slate-400">Remove every member to hide the team section from the page.</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="Small label" value={draft.teamLabel} onChange={(v) => set('teamLabel', v)} />
              <Field label="Heading" value={draft.teamTitle} onChange={(v) => set('teamTitle', v)} />
            </div>
            {(draft.team || []).map((m, i) => (
              <div key={i} className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-400">Member {i + 1}</span>
                  <ListControls index={i} length={draft.team.length} onMove={moveListItem('team')} onRemove={removeListItem('team', 'team member')} removeLabel="Remove member" />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <Field label="Name" value={m.name} onChange={(val) => setListItem('team', i, 'name', val)} />
                  <Field label="Role" value={m.role} onChange={(val) => setListItem('team', i, 'role', val)} />
                </div>
                <ImageField label="Photo" value={m.image} onChange={(val) => setListItem('team', i, 'image', val)} {...imageProps} />
                <Field label="Short bio" value={m.bio} onChange={(val) => setListItem('team', i, 'bio', val)} textarea />
              </div>
            ))}
          </section>

          <section className={cardClass}>
            <h3 className="text-base font-black text-slate-900 dark:text-white">Closing call to action</h3>
            <Field label="Heading" value={draft.ctaTitle} onChange={(v) => set('ctaTitle', v)} />
            <Field label="Text" value={draft.ctaText} onChange={(v) => set('ctaText', v)} textarea rows={2} />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="Button text" value={draft.ctaButton} onChange={(v) => set('ctaButton', v)} />
              <Field label="Button link" value={draft.ctaLink} onChange={(v) => set('ctaLink', v)} />
            </div>
          </section>
        </>
      )}

      {page === 'faq' && (
        <>
          <section className={cardClass}>
            <h3 className="text-base font-black text-slate-900 dark:text-white">"Still need help?" box</h3>
            <Field label="Title" value={draft.helpTitle} onChange={(v) => set('helpTitle', v)} />
            <Field label="Text" value={draft.helpText} onChange={(v) => set('helpText', v)} textarea rows={2} />
          </section>

          <section className={cardClass}>
            <div className="flex items-center justify-between">
              <h3 className="text-base font-black text-slate-900 dark:text-white">Questions ({(draft.items || []).length})</h3>
              <button
                type="button"
                onClick={() => set('items', [...(draft.items || []), { id: Date.now(), category: 'general', question: '', answer: '' }])}
                className="flex items-center gap-1 text-xs font-bold text-primary-600 dark:text-primary-400 cursor-pointer"
              >
                <RiAddLine className="w-4 h-4" /> Add question
              </button>
            </div>
            <p className="text-xs text-slate-400">Questions with an empty question or answer are skipped when saving.</p>
            {(draft.items || []).map((q, i) => (
              <div key={q.id ?? i} className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <select
                    value={q.category || 'general'}
                    onChange={(e) => setListItem('items', i, 'category', e.target.value)}
                    className={`${inputClass} max-w-[220px] cursor-pointer`}
                    aria-label="Section"
                  >
                    {Object.entries(FAQ_CATEGORIES).map(([key, name]) => (
                      <option key={key} value={key}>{name}</option>
                    ))}
                  </select>
                  <ListControls index={i} length={draft.items.length} onMove={moveListItem('items')} onRemove={removeListItem('items', 'question')} removeLabel="Remove question" />
                </div>
                <Field label="Question" value={q.question} onChange={(val) => setListItem('items', i, 'question', val)} />
                <Field label="Answer" value={q.answer} onChange={(val) => setListItem('items', i, 'answer', val)} textarea />
              </div>
            ))}
          </section>
        </>
      )}

      {POLICY_IDS.includes(page) && (
        <section className={cardClass}>
          <h3 className="text-base font-black text-slate-900 dark:text-white">Page text</h3>
          <p className="text-xs text-slate-400">
            Write from verified facts only. Start a line with "## " for a heading, leave an empty line between
            paragraphs, and start lines with "- " for a list. While this is empty the page says it is being updated.
          </p>
          <Field label="Text" value={draft.body} onChange={(v) => set('body', v)} textarea rows={18} />
        </section>
      )}

      {page === 'contact' && (
        <section className={cardClass}>
          <h3 className="text-base font-black text-slate-900 dark:text-white">Contact details & map</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Support email" value={contactDraft.supportEmail} onChange={(v) => setContactDraft((d) => ({ ...d, supportEmail: v }))} />
            <Field label="Phone / WhatsApp" value={contactDraft.phoneHotline} onChange={(v) => setContactDraft((d) => ({ ...d, phoneHotline: v }))} />
            <Field label="Office address" value={contactDraft.officeAddress} onChange={(v) => setContactDraft((d) => ({ ...d, officeAddress: v }))} />
            <Field label="Opening hours" value={contactDraft.operationHours} onChange={(v) => setContactDraft((d) => ({ ...d, operationHours: v }))} />
          </div>
          <Field
            label="Map location (place name or address; empty = office address)"
            value={draft.mapLocation}
            onChange={(v) => set('mapLocation', v)}
            placeholder="e.g. Business Bay, Dubai"
          />
          <iframe
            title="Map preview"
            src={`https://www.google.com/maps?q=${encodeURIComponent((draft.mapLocation || contactDraft.officeAddress || 'Dubai').trim())}&output=embed`}
            className="w-full h-56 rounded-2xl border border-slate-200 dark:border-slate-800"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </section>
      )}
    </div>
  );
};

export default AdminPages;
