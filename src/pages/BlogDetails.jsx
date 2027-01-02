import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  RiArrowLeftLine, 
  RiCalendarLine, 
  RiTimeLine, 
  RiUser3Line, 
  RiShareLine, 
  RiFileCopyLine,
  RiWhatsappFill,
  RiTwitterXFill,
  RiCheckLine,
  RiPriceTag3Line,
  RiArrowRightLine
} from 'react-icons/ri';
import { useApp } from '../context/AppContext';
import { DEFAULT_BLOGS, getBlogFirstImage } from '../data/defaultBlogs';
import { canonicalFor } from '../utils/siteUrl';
import Breadcrumb from '../components/Breadcrumb';

const isMockBlog = (b) => {
  if (!b) return false;
  const id = String(b.id || '').toLowerCase();
  const slug = String(b.slug || '').toLowerCase();
  const title = String(b.title || '').toLowerCase();
  return id.startsWith('b1-') || id.startsWith('b2-') || id.startsWith('b3-') || id.startsWith('b4-') ||
    slug.includes('aerosound') || slug.includes('modern-minimalist') || slug.includes('anc-demystified') ||
    slug.includes('smart-living') || title.includes('aerosound') || title.includes('modern minimalist');
};

// Inline formatting inside a paragraph or list item: **bold** and [text](url) links.
// Site links (/product/..., /category/...) stay in the app; other links open in a new tab.
const renderInline = (text) => {
  const parts = String(text).split(/(\*\*[^*]+\*\*|\[[^\]]+\]\([^)\s]+\))/g);
  return parts.map((part, i) => {
    if (!part) return null;
    const bold = part.match(/^\*\*([^*]+)\*\*$/);
    if (bold) return <strong key={i} className="font-bold text-slate-900 dark:text-white">{bold[1]}</strong>;
    const link = part.match(/^\[([^\]]+)\]\(([^)\s]+)\)$/);
    if (link) {
      const cls = 'font-semibold text-primary-700 dark:text-primary-400 underline underline-offset-2 hover:text-primary-900';
      return link[2].startsWith('/') ? (
        <Link key={i} to={link[2]} className={cls}>{link[1]}</Link>
      ) : (
        <a key={i} href={link[2]} target="_blank" rel="noopener noreferrer" className={cls}>{link[1]}</a>
      );
    }
    return <React.Fragment key={i}>{part}</React.Fragment>;
  });
};

const plainText = (text) =>
  String(text || '').replace(/\*\*([^*]+)\*\*/g, '$1').replace(/\[([^\]]+)\]\([^)\s]+\)/g, '$1').trim();

// Questions under a "## Frequently Asked Questions" (or "## FAQ") heading: each "### Question"
// followed by its answer paragraphs. Used for the FAQPage schema.
const extractFaqs = (content) => {
  const blocks = String(content || '').split(/\n\s*\n/).map((b) => b.trim()).filter(Boolean);
  const faqs = [];
  let inFaq = false;
  let current = null;
  for (const block of blocks) {
    if (block.startsWith('## ')) {
      inFaq = /frequently asked|faq/i.test(block);
      current = null;
      continue;
    }
    if (!inFaq) continue;
    if (block.startsWith('### ')) {
      current = { q: plainText(block.replace(/^###\s+/, '')), a: [] };
      faqs.push(current);
    } else if (current) {
      current.a.push(plainText(block.replace(/^[-*]\s+/gm, '').replace(/^\d+\.\s+/gm, '')));
    }
  }
  return faqs.filter((f) => f.q && f.a.length > 0).map((f) => ({ q: f.q, a: f.a.join(' ') }));
};

const readSsrBlog = (routeId) => {
  try {
    const el = document.getElementById('ssr-blog-data');
    if (!el || !el.textContent) return null;
    const data = JSON.parse(el.textContent);
    if (!data || !data.id) return null;
    const key = String(routeId || '').toLowerCase();
    if (
      String(data.id).toLowerCase() === key ||
      (data.slug && String(data.slug).toLowerCase() === key)
    ) {
      return data;
    }
  } catch (_) {}
  return null;
};

const BlogDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { triggerToast, seoSettings } = useApp();

  const [blog, setBlog] = useState(() => {
    const ssr = readSsrBlog(id);
    if (ssr && !isMockBlog(ssr)) return ssr;
    try {
      const cached = localStorage.getItem('cached_blogs');
      if (cached) {
        const list = JSON.parse(cached);
        if (Array.isArray(list)) {
          const found = list.find((b) => !isMockBlog(b) && (String(b.id) === String(id) || String(b.slug) === String(id)));
          return found || null;
        }
      }
    } catch (_) {}
    return null;
  });
  const [relatedBlogs, setRelatedBlogs] = useState([]);
  const [loading, setLoading] = useState(() => !blog);
  const [error, setError] = useState(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let isMounted = true;
    async function fetchArticle() {
      try {
        setError(null);
        window.scrollTo({ top: 0, behavior: 'smooth' });

        const res = await fetch(`/api/blogs/${encodeURIComponent(id)}`, { credentials: 'include' });
        if (res.status === 404) {
          // Deleted or unpublished: never show an old cached copy of it
          try {
            const cached = JSON.parse(localStorage.getItem('cached_blogs') || '[]');
            if (Array.isArray(cached)) {
              localStorage.setItem('cached_blogs', JSON.stringify(cached.filter((b) => String(b.id) !== String(id) && String(b.slug) !== String(id))));
            }
          } catch (_) {}
          if (isMounted && !readSsrBlog(id)) { setBlog(null); setError('Article not found'); setLoading(false); }
          return;
        }
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }
        const text = await res.text();
        if (!text || !text.trim()) {
          throw new Error('Empty response');
        }
        let data;
        try {
          data = JSON.parse(text);
        } catch (_) {
          throw new Error('Invalid JSON');
        }

        if (data.success && data.blog && isMounted) {
          setBlog(data.blog);

          // Fetch all blogs to get related articles in the same category
          try {
            const allRes = await fetch('/api/blogs', { credentials: 'include' });
            if (allRes.ok) {
              const allText = await allRes.text();
              const allData = JSON.parse(allText);
              if (allData.success && allData.blogs && isMounted) {
                const others = allData.blogs
                  .filter((b) => b.id !== data.blog.id)
                  .slice(0, 3);
                setRelatedBlogs(others);
              }
            }
          } catch (_) {}
        } else if (isMounted) {
          // Check cached / default blogs fallback
          const fallbackList = (() => {
            try {
              const cached = localStorage.getItem('cached_blogs');
              if (cached) {
                const parsed = JSON.parse(cached);
                if (Array.isArray(parsed) && parsed.length > 0) return parsed;
              }
            } catch (_) {}
            return DEFAULT_BLOGS;
          })();

          const found = fallbackList.find((b) => String(b.id) === String(id) || String(b.slug) === String(id));
          if (found) {
            setBlog(found);
            const others = fallbackList.filter((b) => b.id !== found.id).slice(0, 3);
            setRelatedBlogs(others);
            setLoading(false);
            return;
          }
          setBlog((prev) => {
            if (prev) return prev;
            setError(data?.message || 'Article not found');
            return null;
          });
        }
      } catch (err) {
        if (isMounted) {
          const fallbackList = (() => {
            try {
              const cached = localStorage.getItem('cached_blogs');
              if (cached) {
                const parsed = JSON.parse(cached);
                if (Array.isArray(parsed) && parsed.length > 0) return parsed;
              }
            } catch (_) {}
            return DEFAULT_BLOGS;
          })();

          const found = fallbackList.find((b) => String(b.id) === String(id) || String(b.slug) === String(id));
          if (found) {
            setBlog(found);
            const others = fallbackList.filter((b) => b.id !== found.id).slice(0, 3);
            setRelatedBlogs(others);
            setLoading(false);
            return;
          }
          setBlog((prev) => {
            if (prev) return prev;
            setError(err.message || 'Failed to load article');
            return null;
          });
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    if (id) {
      fetchArticle();
    }

    return () => {
      isMounted = false;
    };
  }, [id]);

  // Article SEO: title, description, canonical, Open Graph and schema (BlogPosting, BreadcrumbList, FAQPage)
  useEffect(() => {
    if (!blog || isMockBlog(blog)) return undefined;
    const prevTitle = document.title;
    const url = canonicalFor(seoSettings, `/blog/${blog.slug || blog.id}`);
    const origin = canonicalFor(seoSettings, '/').replace(/\/$/, '');
    const absolute = (u) => (!u ? undefined : /^https?:\/\//i.test(u) ? u : origin + (u.startsWith('/') ? u : '/' + u));
    const description = plainText(blog.meta_description || '').slice(0, 300)
      || plainText(blog.excerpt || '').slice(0, 300) || plainText(blog.content || '').slice(0, 160);
    const image = absolute(getBlogFirstImage(blog));

    document.title = (blog.seo_title || '').trim() || `${blog.title} | Vanta Dubai`;
    const setMeta = (attr, key, val) => {
      if (!val) return;
      let el = document.querySelector(`meta[${attr}="${key}"]`);
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attr, key);
        document.head.appendChild(el);
      }
      el.setAttribute('content', val);
    };
    setMeta('name', 'description', description);
    if (blog.tags) setMeta('name', 'keywords', blog.tags);
    setMeta('property', 'og:type', 'article');
    setMeta('property', 'og:title', blog.title);
    setMeta('property', 'og:description', description);
    setMeta('property', 'og:url', url);
    setMeta('property', 'og:image', image);
    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', url);

    const toIso = (d) => {
      if (!d) return undefined;
      const t = new Date(String(d).replace(' ', 'T'));
      return Number.isNaN(t.getTime()) ? undefined : t.toISOString();
    };
    const published = toIso(blog.created_at || blog.createdAt || blog.date);
    const graph = [
      {
        '@type': 'BlogPosting',
        '@id': `${url}#article`,
        headline: blog.title,
        description,
        image: image ? [image] : undefined,
        url,
        mainEntityOfPage: url,
        datePublished: published,
        dateModified: toIso(blog.updated_at || blog.updatedAt) || published,
        articleSection: blog.category || undefined,
        keywords: blog.tags || undefined,
        inLanguage: 'en',
        author: { '@type': 'Organization', name: blog.author || 'Vanta Dubai Editorial', url: origin },
        publisher: { '@type': 'Organization', name: 'Vanta Dubai', url: origin, logo: { '@type': 'ImageObject', url: `${origin}/vanta-favicon.jpg` } }
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: canonicalFor(seoSettings, '/') },
          { '@type': 'ListItem', position: 2, name: 'Blog', item: canonicalFor(seoSettings, '/blogs') },
          { '@type': 'ListItem', position: 3, name: blog.title, item: url }
        ]
      }
    ];
    const faqs = extractFaqs(blog.content);
    if (faqs.length > 0) {
      graph.push({
        '@type': 'FAQPage',
        '@id': `${url}#faq`,
        mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } }))
      });
    }
    let tag = document.getElementById('blog-schema-jsonld');
    if (!tag) {
      tag = document.createElement('script');
      tag.setAttribute('type', 'application/ld+json');
      tag.setAttribute('id', 'blog-schema-jsonld');
      document.head.appendChild(tag);
    }
    tag.textContent = JSON.stringify({ '@context': 'https://schema.org', '@graph': graph });

    return () => {
      document.title = prevTitle;
      document.getElementById('blog-schema-jsonld')?.remove();
    };
  }, [blog, seoSettings]);

  const handleCopyLink = () => {
    navigator.clipboard?.writeText(window.location.href);
    setCopied(true);
    triggerToast('Article link copied to clipboard!', 'success');
    setTimeout(() => setCopied(false), 2000);
  };

  const handleShareWhatsApp = () => {
    const text = encodeURIComponent(`${blog?.title || 'Check out this article'} - ${window.location.href}`);
    window.open(`https://wa.me/?text=${text}`, '_blank');
  };

  const handleShareTwitter = () => {
    const text = encodeURIComponent(`${blog?.title || 'Check out this article'}`);
    window.open(`https://twitter.com/intent/tweet?text=${text}&url=${encodeURIComponent(window.location.href)}`, '_blank');
  };

  // Content formatter: splits into paragraphs, formats headers and renders inline images
  const renderFormattedContent = (content) => {
    if (!content) return null;
    const blocks = content.split(/\n\s*\n/);

    return blocks.map((block, idx) => {
      const trimmed = block.trim();
      if (!trimmed) return null;

      // Standalone Image: ![alt](url)
      const imgMatch = trimmed.match(/^!\[(.*?)\]\((.*?)\)$/);
      if (imgMatch) {
        const altText = imgMatch[1];
        let imgUrl = imgMatch[2];
        let caption = altText;
        const titleMatch = imgUrl.match(/^([^\s]+)\s+["'](.*)["']$/);
        if (titleMatch) {
          imgUrl = titleMatch[1];
          caption = titleMatch[2];
        }
        return (
          <figure key={idx} className="my-8 rounded-3xl overflow-hidden border border-slate-200/80 dark:border-slate-800 bg-slate-900 shadow-md">
            <img
              src={imgUrl}
              alt={altText || blog?.title || 'Article image'}
              loading="lazy"
              onError={(e) => { e.currentTarget.style.display = 'none'; }}
              className="w-full max-h-[580px] object-cover"
            />
            {caption && (
              <figcaption className="p-3 text-center text-xs text-slate-500 dark:text-slate-400 font-medium italic border-t border-slate-100 dark:border-slate-800/80 bg-slate-50/70 dark:bg-slate-900/70">
                {caption}
              </figcaption>
            )}
          </figure>
        );
      }

      // Markdown table: | a | b | rows, second row | --- | --- |
      const tableLines = trimmed.split('\n').map((l) => l.trim());
      if (tableLines.length >= 2 && tableLines.every((l) => l.startsWith('|')) && /^\|?\s*:?-{2,}/.test(tableLines[1])) {
        const cells = (l) => l.replace(/^\|/, '').replace(/\|$/, '').split('|').map((c) => c.trim());
        const head = cells(tableLines[0]);
        const rows = tableLines.slice(2).map(cells);
        return (
          <div key={idx} className="my-6 overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800">
            <table className="w-full text-sm text-left text-slate-700 dark:text-slate-300">
              <thead className="bg-slate-100 dark:bg-slate-800/70">
                <tr>
                  {head.map((h, i) => (
                    <th key={i} className="px-4 py-2.5 font-bold text-slate-900 dark:text-white">{renderInline(h)}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((r, ri) => (
                  <tr key={ri} className="border-t border-slate-200 dark:border-slate-800">
                    {head.map((_, ci) => (
                      <td key={ci} className="px-4 py-2.5 align-top">{renderInline(r[ci] || '')}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
      }

      // Heading 3: ### Heading
      if (trimmed.startsWith('### ')) {
        return (
          <h3 key={idx} className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white mt-8 mb-3 tracking-tight">
            {trimmed.replace(/^###\s+/, '')}
          </h3>
        );
      }

      // Heading 2: ## Heading
      if (trimmed.startsWith('## ')) {
        return (
          <h2 key={idx} className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white mt-10 mb-4 tracking-tight">
            {trimmed.replace(/^##\s+/, '')}
          </h2>
        );
      }

      // Bullet lists
      if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
        const items = trimmed.split('\n').filter(Boolean);
        return (
          <ul key={idx} className="my-4 space-y-2 list-disc list-inside text-slate-700 dark:text-slate-300">
            {items.map((it, i) => (
              <li key={i} className="text-sm sm:text-base leading-relaxed">
                {renderInline(it.replace(/^[-*]\s+/, ''))}
              </li>
            ))}
          </ul>
        );
      }

      // Numbered lists (step-by-step answers)
      if (/^\d+\.\s+/.test(trimmed)) {
        const items = trimmed.split('\n').filter(Boolean);
        return (
          <ol key={idx} className="my-4 space-y-2 list-decimal list-inside text-slate-700 dark:text-slate-300">
            {items.map((it, i) => (
              <li key={i} className="text-sm sm:text-base leading-relaxed">
                {renderInline(it.replace(/^\d+\.\s+/, ''))}
              </li>
            ))}
          </ol>
        );
      }

      // Blockquotes
      if (trimmed.startsWith('> ')) {
        return (
          <blockquote key={idx} className="my-6 pl-4 border-l-4 border-primary-500 italic text-slate-600 dark:text-slate-400 text-base sm:text-lg">
            {renderInline(trimmed.replace(/^>\s+/, ''))}
          </blockquote>
        );
      }

      // Paragraph with embedded image: text + ![alt](url)
      if (trimmed.includes('![') && trimmed.includes('](')) {
        const parts = trimmed.split(/(!\[.*?\]\(.*?\))/g);
        return (
          <div key={idx} className="mb-6 space-y-4">
            {parts.map((part, pIdx) => {
              const partImgMatch = part.match(/^!\[(.*?)\]\((.*?)\)$/);
              if (partImgMatch) {
                return (
                  <figure key={pIdx} className="my-6 rounded-3xl overflow-hidden border border-slate-200/80 dark:border-slate-800 bg-slate-900 shadow-md">
                    <img
                      src={partImgMatch[2]}
                      alt={partImgMatch[1] || 'Article image'}
                      loading="lazy"
                      className="w-full max-h-[580px] object-cover"
                    />
                    {partImgMatch[1] && (
                      <figcaption className="p-3 text-center text-xs text-slate-500 dark:text-slate-400 font-medium italic border-t border-slate-100 dark:border-slate-800/80 bg-slate-50/70 dark:bg-slate-900/70">
                        {partImgMatch[1]}
                      </figcaption>
                    )}
                  </figure>
                );
              }
              const pTrimmed = part.trim();
              if (!pTrimmed) return null;
              return (
                <p key={pIdx} className="text-sm sm:text-base lg:text-lg text-slate-700 dark:text-slate-300 leading-relaxed sm:leading-loose font-normal">
                  {renderInline(pTrimmed)}
                </p>
              );
            })}
          </div>
        );
      }

      // Standard Paragraph
      return (
        <p key={idx} className="text-sm sm:text-base lg:text-lg text-slate-700 dark:text-slate-300 leading-relaxed sm:leading-loose mb-6 font-normal">
          {renderInline(trimmed)}
        </p>
      );
    });
  };

  // Tags array
  const tagsList = blog?.tags ? blog.tags.split(',').map((t) => t.trim()).filter(Boolean) : [];

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center py-24">
        <div className="text-center">
          <div className="inline-block w-12 h-12 border-4 border-primary-500 border-t-transparent rounded-full animate-spin mb-4" />
          <p className="text-sm font-semibold text-slate-500">Loading story...</p>
        </div>
      </div>
    );
  }

  if (error || !blog) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center px-4 py-24">
        <div className="max-w-md w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-8 text-center shadow-lg">
          <h1 className="text-xl font-black text-slate-900 dark:text-white mb-2">Article Not Found</h1>
          <p className="text-xs sm:text-sm text-slate-500 mb-6">{error || 'This article may have been moved or removed.'}</p>
          <Link
            to="/blogs"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-primary-600 text-white font-bold text-xs hover:bg-primary-700 transition"
          >
            <RiArrowLeftLine className="w-4 h-4" /> Back to Journal
          </Link>
        </div>
      </div>
    );
  }

  return (
    <article className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-200 pb-20">
      
      {/* Top Header / Breadcrumbs */}
      <div className="border-b border-slate-200/80 dark:border-slate-800 bg-white/70 dark:bg-slate-900/70 backdrop-blur-md sticky top-16 z-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between">
          <Link
            to="/blogs"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 dark:text-slate-400 hover:text-primary-600 dark:hover:text-primary-400 transition"
          >
            <RiArrowLeftLine className="w-4 h-4" /> All Journal Articles
          </Link>

          <div className="flex items-center gap-2">
            <button
              onClick={handleCopyLink}
              title="Copy Link"
              className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer text-xs flex items-center gap-1"
            >
              {copied ? <RiCheckLine className="w-3.5 h-3.5 text-emerald-500" /> : <RiFileCopyLine className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline font-semibold">{copied ? 'Copied' : 'Share'}</span>
            </button>
            <button
              onClick={handleShareWhatsApp}
              title="Share on WhatsApp"
              className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/30 transition cursor-pointer"
            >
              <RiWhatsappFill className="w-4 h-4" />
            </button>
            <button
              onClick={handleShareTwitter}
              title="Share on Twitter"
              className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
            >
              <RiTwitterXFill className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Reading Container */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-6 sm:pt-10">
        <div className="mb-4">
          <Breadcrumb
            items={[
              { name: 'Blogs', path: '/blogs' },
              { name: blog.title }
            ]}
          />
        </div>
        
        {/* Meta badges & Category */}
        <div className="flex flex-wrap items-center gap-3 mb-5">
          <span className="px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider bg-primary-100 dark:bg-primary-950/60 text-primary-700 dark:text-primary-300 border border-primary-200 dark:border-primary-800">
            {blog.category || 'General'}
          </span>
          <span className="flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400 font-semibold">
            <RiTimeLine className="w-3.5 h-3.5" />
            {blog.read_time || '5 min read'}
          </span>
          <span className="text-slate-300 dark:text-slate-700">•</span>
          <span className="flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400 font-semibold">
            <RiCalendarLine className="w-3.5 h-3.5" />
            {new Date(blog.created_at).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
          </span>
        </div>

        {/* Article Title */}
        <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-slate-950 dark:text-white leading-tight mb-6">
          {blog.title}
        </h1>

        {/* Excerpt Lead Paragraph */}
        {blog.excerpt && (
          <p className="text-base sm:text-xl text-slate-600 dark:text-slate-300 font-medium leading-relaxed mb-8 border-l-4 border-slate-900 dark:border-white pl-4">
            {blog.excerpt}
          </p>
        )}

        {/* Author Card */}
        <div className="flex items-center justify-between py-4 border-y border-slate-200/80 dark:border-slate-800 mb-8">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-slate-900 dark:bg-white text-white dark:text-slate-950 font-black text-sm flex items-center justify-center shadow-xs">
              {(blog.author || 'A').charAt(0)}
            </div>
            <div>
              <p className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                {blog.author || 'Vanta Dubai Editorial'}
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">
                Author & Contributor • Dubai Vanta
              </p>
            </div>
          </div>

          <button
            onClick={handleCopyLink}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition cursor-pointer"
          >
            <RiShareLine className="w-3.5 h-3.5" /> Share
          </button>
        </div>

        {/* Cover Hero Image */}
        {(() => {
          const coverImg = getBlogFirstImage(blog);
          return coverImg ? (
            <div className="mb-12 rounded-3xl overflow-hidden bg-slate-900 shadow-xl border border-slate-200/60 dark:border-slate-800">
              <img
                src={coverImg}
                alt={blog.title}
                className="w-full max-h-[520px] object-cover"
                loading="eager"
              />
            </div>
          ) : null;
        })()}

        {/* Formatted Content Body */}
        <div className="prose prose-slate dark:prose-invert max-w-none text-slate-800 dark:text-slate-200">
          {renderFormattedContent(blog.content)}
        </div>

        {/* Tags Section */}
        {tagsList.length > 0 && (
          <div className="mt-12 pt-6 border-t border-slate-200 dark:border-slate-800">
            <div className="flex items-center gap-2 mb-3">
              <RiPriceTag3Line className="w-4 h-4 text-slate-400" />
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Related Tags</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {tagsList.map((tag, i) => (
                <span
                  key={i}
                  className="px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-300 border border-slate-200/60 dark:border-slate-700/60"
                >
                  #{tag}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Author Bio Footer Box */}
        <div className="mt-12 rounded-3xl p-6 sm:p-8 bg-slate-100 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 flex flex-col sm:flex-row items-center sm:items-start gap-5">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-primary-600 to-primary-600 text-white font-black text-2xl flex items-center justify-center shrink-0 shadow-md">
            {(blog.author || 'A').charAt(0)}
          </div>
          <div className="text-center sm:text-left">
            <p className="text-base font-bold text-slate-900 dark:text-white mb-1">
              Published by {blog.author || 'Vanta Dubai Editorial'}
            </p>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed font-normal mb-3">
              Curating luxury essentials, state-of-the-art acoustic innovations, and modern lifestyle aesthetics from the heart of Dubai.
            </p>
            <Link
              to="/shop"
              className="inline-flex items-center gap-1 text-xs font-bold text-primary-600 dark:text-primary-400 hover:underline"
            >
              Explore our curated products <RiArrowRightLine className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* Related Articles Section */}
        {relatedBlogs.length > 0 && (
          <div className="mt-16 pt-12 border-t border-slate-200 dark:border-slate-800">
            <h2 className="text-xl sm:text-2xl font-black text-slate-950 dark:text-white mb-6">
              More Stories from the Journal
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {relatedBlogs.map((item) => (
                <Link
                  key={item.id}
                  to={`/blog/${item.slug || item.id}`}
                  className="group block rounded-2xl overflow-hidden bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4 hover:shadow-md transition"
                >
                  <div className="h-32 rounded-xl overflow-hidden bg-slate-900 mb-3">
                    {(() => {
                      const relImg = getBlogFirstImage(item);
                      return relImg ? (
                        <img
                          src={relImg}
                          alt={item.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#35152F] to-[#1a0a18] text-[#D9A441] text-xs font-bold p-2 text-center">
                          {item.title}
                        </div>
                      );
                    })()}
                  </div>
                  <span className="text-[10px] font-black uppercase text-primary-600 dark:text-primary-400">
                    {item.category}
                  </span>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-primary-600 dark:group-hover:text-primary-400 transition line-clamp-2 mt-1 mb-2">
                    {item.title}
                  </h3>
                  <span className="text-[11px] text-slate-400 flex items-center gap-1 font-semibold">
                    <RiTimeLine className="w-3 h-3" /> {item.read_time || '5 min read'}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        )}

      </div>

    </article>
  );
};

export default BlogDetails;
