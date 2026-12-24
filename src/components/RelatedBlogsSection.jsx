import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { RiArrowRightLine, RiBookOpenLine, RiTimeLine } from 'react-icons/ri';
import { getBlogFirstImage } from '../data/defaultBlogs';

const CATEGORY_BLOG_KEYWORDS = {
  electronics: ['electronic', 'charger', 'power bank', 'tech', 'gadget'],
  watches: ['smartwatch', 'watch'],
  beauty: ['beauty', 'ipl', 'hair', 'skin'],
  'home-decor': ['home', 'clean', 'humidifier', 'kitchen', 'cool', 'fan'],
  wellness: ['massager', 'neck', 'back', 'wellness'],
  tools: ['car', 'tool', 'driver'],
  fashion: ['gift', 'ramadan', 'eid'],
  luxury: ['gift', 'ramadan', 'eid'],
  gaming: ['toy', 'kid', 'smartwatch', 'electronic']
};

const RelatedBlogsSection = ({
  categoryId = null,
  productName = '',
  title = 'Buying Guides & Tips',
  subtitle = 'Helpful UAE shopping guides from our editorial team',
  limit = 3
}) => {
  const [blogs, setBlogs] = useState(() => {
    try {
      const cached = localStorage.getItem('cached_blogs');
      const parsed = cached ? JSON.parse(cached) : null;
      return Array.isArray(parsed) ? parsed : [];
    } catch (_) {
      return [];
    }
  });

  useEffect(() => {
    let active = true;
    fetch('/api/blogs')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data?.success && Array.isArray(data.blogs)) {
          setBlogs(data.blogs);
          try {
            localStorage.setItem('cached_blogs', JSON.stringify(data.blogs));
          } catch (_) {}
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const visibleBlogs = useMemo(() => {
    if (!blogs || blogs.length === 0) return [];
    if (!categoryId && !productName) {
      return blogs.slice(0, limit);
    }

    const keywords = [
      ...(CATEGORY_BLOG_KEYWORDS[String(categoryId || '').toLowerCase()] || []),
      ...String(productName || '')
        .toLowerCase()
        .split(/[^a-z0-9]+/)
        .filter((w) => w.length > 3)
    ];

    const scored = blogs.map((b, idx) => {
      const hay = `${b.title || ''} ${b.category || ''} ${b.tags || ''} ${b.excerpt || ''}`.toLowerCase();
      let score = 0;
      keywords.forEach((kw) => {
        if (hay.includes(kw)) score += 1;
      });
      return { blog: b, score, idx };
    });

    scored.sort((a, b) => (b.score !== a.score ? b.score - a.score : a.idx - b.idx));
    return scored.slice(0, limit).map((s) => s.blog);
  }, [blogs, categoryId, productName, limit]);

  if (visibleBlogs.length === 0) return null;

  return (
    <section className="flex flex-col gap-5 sm:gap-6 border-t border-slate-200/70 dark:border-slate-800/80 pt-8 sm:pt-10 mt-6 sm:mt-8">
      <div className="flex items-end justify-between gap-4">
        <div className="text-left">
          <p className="mb-1 text-[11px] sm:text-xs font-bold uppercase tracking-[0.18em] text-primary-600 dark:text-primary-400 flex items-center gap-1.5">
            <RiBookOpenLine className="w-3.5 h-3.5" />
            Journal
          </p>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">{title}</h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5 sm:mt-1">{subtitle}</p>
        </div>
        <Link
          to="/blogs"
          className="shrink-0 text-xs sm:text-sm font-bold text-primary-600 dark:text-primary-400 inline-flex items-center gap-1 hover:underline"
        >
          View All <RiArrowRightLine className="w-4 h-4" />
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
        {visibleBlogs.map((item) => {
          const img = getBlogFirstImage(item);
          return (
            <Link
              key={item.id}
              to={`/blog/${encodeURIComponent(item.slug || item.id)}`}
              className="group flex flex-col rounded-2xl overflow-hidden bg-white dark:bg-slate-900 border border-slate-200/70 dark:border-slate-800 hover:shadow-md transition-all"
            >
              <div className="h-40 bg-slate-900 overflow-hidden">
                {img ? (
                  <img
                    src={img}
                    alt={item.title}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#35152F] to-[#1a0a18] text-[#D9A441] text-xs font-bold p-4 text-center">
                    {item.title}
                  </div>
                )}
              </div>
              <div className="p-4 flex flex-col flex-1 text-left">
                <div className="flex items-center justify-between gap-2 text-[11px] font-bold mb-1.5">
                  <span className="uppercase tracking-wider text-primary-600 dark:text-primary-400">
                    {item.category || 'Guide'}
                  </span>
                  <span className="inline-flex items-center gap-1 text-slate-400 font-medium">
                    <RiTimeLine className="w-3 h-3" />
                    {item.read_time || '5 min read'}
                  </span>
                </div>
                <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors line-clamp-2 mb-1.5">
                  {item.title}
                </h3>
                {item.excerpt && (
                  <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 mt-auto">
                    {item.excerpt}
                  </p>
                )}
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
};

export default RelatedBlogsSection;
