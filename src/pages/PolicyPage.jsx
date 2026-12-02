import React from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import Breadcrumb from '../components/Breadcrumb';

// Turns the admin's plain text into headings and paragraphs:
// "## Heading" starts a section, a blank line starts a new paragraph, "- item" lines form a list.
const renderBody = (text) => {
  const blocks = String(text || '').replace(/\r\n/g, '\n').split(/\n\s*\n/).map((b) => b.trim()).filter(Boolean);
  return blocks.map((block, i) => {
    if (block.startsWith('## ')) {
      return (
        <h2 key={i} className="text-lg md:text-xl font-black text-slate-900 dark:text-white mt-4">
          {block.slice(3).trim()}
        </h2>
      );
    }
    const lines = block.split('\n');
    if (lines.every((l) => /^\s*[-*]\s+/.test(l))) {
      return (
        <ul key={i} className="list-disc pl-6 space-y-1.5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          {lines.map((l, j) => (
            <li key={j}>{l.replace(/^\s*[-*]\s+/, '')}</li>
          ))}
        </ul>
      );
    }
    return (
      <p key={i} className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line">
        {block}
      </p>
    );
  });
};

// Privacy, Terms, Shipping and Returns (task D7). Text comes from Admin > Pages.
const PolicyPage = ({ pageKey, path }) => {
  const { pageContent } = useApp();
  const c = pageContent[pageKey] || {};
  const hasBody = Boolean(String(c.body || '').trim());

  return (
    <div className="flex flex-col gap-6 py-2 text-left">
      <Breadcrumb items={[{ name: c.bannerTitle, path }]} />

      <header className="rounded-3xl bg-slate-900 text-white px-6 md:px-12 py-10 md:py-14">
        <h1 className="text-3xl md:text-5xl font-black tracking-tight mb-2">{c.bannerTitle}</h1>
        {c.bannerSubtitle && (
          <p className="text-xs md:text-sm text-slate-300 max-w-xl font-medium leading-relaxed">{c.bannerSubtitle}</p>
        )}
      </header>

      <article className="max-w-3xl w-full flex flex-col gap-4 bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/80 rounded-3xl p-6 md:p-10">
        {hasBody ? (
          renderBody(c.body)
        ) : (
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            This page is being updated. For any question about it, please{' '}
            <Link to="/contact" className="font-bold text-primary-600 dark:text-primary-400 hover:underline">
              contact us
            </Link>
            .
          </p>
        )}
      </article>
    </div>
  );
};

export default PolicyPage;
