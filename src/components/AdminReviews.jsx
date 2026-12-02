import React, { useEffect, useMemo, useState } from 'react';

const PAGE_SIZE = 50;
import { RiDeleteBin6Line, RiSearchLine, RiStarFill, RiRefreshLine } from 'react-icons/ri';

// Admin > Reviews: search all product reviews and delete unwanted ones.
const AdminReviews = ({ reviews = [], loading = false, onDelete, onRefresh, showRatings = true, onToggleRatings }) => {
  const [search, setSearch] = useState('');
  const [ratingFilter, setRatingFilter] = useState('all');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  // Start from the top again whenever the search or rating filter changes
  useEffect(() => setVisibleCount(PAGE_SIZE), [search, ratingFilter]);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return reviews.filter((r) => {
      if (ratingFilter !== 'all' && Math.round(Number(r.rating)) !== Number(ratingFilter)) return false;
      if (!term) return true;
      return [r.name, r.comment, r.productName, r.location].some((v) => String(v || '').toLowerCase().includes(term));
    });
  }, [reviews, search, ratingFilter]);

  return (
    <div className="space-y-5">
      {/* Task D12: hide ratings site-wide until the owner confirms they are real */}
      {onToggleRatings && (
        <div className="p-4 sm:p-5 rounded-3xl border border-amber-500/30 bg-amber-50 dark:bg-amber-950/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="text-sm font-black text-slate-900 dark:text-white">Show star ratings and reviews on the website</p>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
              Turn this off if these ratings are not from real customers. They are never added to Google structured data.
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={showRatings}
            onClick={() => onToggleRatings(!showRatings)}
            className={`shrink-0 px-4 py-2 rounded-xl text-sm font-black cursor-pointer transition ${
              showRatings ? "bg-emerald-600 text-white hover:bg-emerald-700" : "bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-300"
            }`}
          >
            {showRatings ? "ON: shown" : "OFF: hidden"}
          </button>
        </div>
      )}

      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <div className="relative flex-1 sm:max-w-sm">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by customer, product or text..."
            className="w-full pl-10 pr-4 py-2.5 text-sm rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-primary-500"
          />
          <RiSearchLine className="absolute left-3.5 top-3 text-slate-400 w-4 h-4" />
        </div>
        <select
          value={ratingFilter}
          onChange={(e) => setRatingFilter(e.target.value)}
          className="px-3.5 py-2.5 text-sm rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 cursor-pointer"
          aria-label="Filter by rating"
        >
          <option value="all">All ratings</option>
          {[5, 4, 3, 2, 1].map((n) => (
            <option key={n} value={n}>{n} star{n > 1 ? 's' : ''}</option>
          ))}
        </select>
        <button
          type="button"
          onClick={onRefresh}
          className="flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 text-sm font-bold hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
        >
          <RiRefreshLine className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} /> Refresh
        </button>
        <span className="sm:ml-auto text-xs text-slate-400">
          Showing <strong className="text-slate-700 dark:text-slate-200">{filtered.length}</strong> of {reviews.length}
        </span>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl divide-y divide-slate-100 dark:divide-slate-800/80 shadow-xs">
        {filtered.length === 0 ? (
          <div className="py-14 text-center text-slate-400 text-sm">
            {loading ? 'Loading reviews...' : 'No reviews found.'}
          </div>
        ) : (
          filtered.slice(0, visibleCount).map((r) => (
            <div key={r.id} className="p-4 sm:p-5 flex items-start gap-4">
              <div className="flex-1 min-w-0 space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-sm font-bold text-slate-900 dark:text-white">{r.name}</span>
                  {r.location && <span className="text-xs text-slate-400">{r.location}</span>}
                  <span className="flex items-center gap-0.5 text-[#D9A441]" aria-label={`${r.rating} stars`}>
                    {Array.from({ length: 5 }).map((_, i) => (
                      <RiStarFill key={i} className={`w-3.5 h-3.5 ${i < Math.round(r.rating) ? '' : 'opacity-25'}`} />
                    ))}
                  </span>
                  <span className="text-[11px] text-slate-400">{r.date}</span>
                </div>
                {r.productName && (
                  <p className="text-xs font-semibold text-primary-600 dark:text-primary-400 truncate">on {r.productName}</p>
                )}
                <p className="text-sm text-slate-600 dark:text-slate-300 whitespace-pre-line">{r.comment}</p>
              </div>
              <button
                type="button"
                onClick={() => onDelete(r.id)}
                className="p-2 rounded-xl text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 cursor-pointer shrink-0"
                title="Delete review"
                aria-label={`Delete review by ${r.name}`}
              >
                <RiDeleteBin6Line className="w-4 h-4" />
              </button>
            </div>
          ))
        )}
      </div>

      {visibleCount < filtered.length && (
        <div className="text-center">
          <button
            type="button"
            onClick={() => setVisibleCount((n) => n + PAGE_SIZE)}
            className="px-5 py-2.5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 text-sm font-bold hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
          >
            Show {Math.min(PAGE_SIZE, filtered.length - visibleCount)} more ({filtered.length - visibleCount} left)
          </button>
        </div>
      )}
    </div>
  );
};

export default AdminReviews;
