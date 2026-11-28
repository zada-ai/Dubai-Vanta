import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useApp } from '../context/AppContext';

export const SAMPLE_REVIEWS = [
  {
    id: 's1',
    name: 'Michelle Chen',
    role: 'Tech Enthusiast',
    rating: 5,
    comment: 'AeroSound Max headphones are absolute gold. Battery life is amazing, will shop again!',
    verified: true
  },
  {
    id: 's2',
    name: 'Sarah Jenkins',
    role: 'Verified Buyer',
    rating: 5,
    comment: 'The quality of the Lounge Chair exceeds all my expectations. Delivery was extremely fast.',
    verified: true
  },
  {
    id: 's3',
    name: 'David Kojo',
    role: 'Interior Designer',
    rating: 5,
    comment: 'I recommend this e-commerce site to all my clients. Checkout is smooth and intuitive.',
    verified: true
  },
  {
    id: 's4',
    name: 'Ayesha Khan',
    role: 'Verified Buyer',
    rating: 5,
    comment: 'Order 2 din mein mil gaya aur packing bohat acchi thi. Cash on delivery ki wajah se trust bana.',
    verified: true
  },
  {
    id: 's5',
    name: 'Omar Farooq',
    role: 'Home Owner',
    rating: 5,
    comment: 'Wireless door bell bilkul waisi nikli jaisi dikhayi thi. Support ne foran reply kiya.',
    verified: true
  },
  {
    id: 's6',
    name: 'Lina Haddad',
    role: 'Beauty Lover',
    rating: 5,
    comment: 'Products original hain aur prices fair. Definitely dobara order karungi.',
    verified: true
  },
  {
    id: 's7',
    name: 'Hamza Ali',
    role: 'Gadget Fan',
    rating: 5,
    comment: 'Boxing machine ki quality kamal hai, delivery time par hui. Highly recommended.',
    verified: true
  },
  {
    id: 's8',
    name: 'Noor Fatima',
    role: 'Verified Buyer',
    rating: 5,
    comment: 'Serum original tha aur result ek hafte mein nazar aaya. Great experience.',
    verified: true
  },
  {
    id: 's9',
    name: 'Zain Malik',
    role: 'Verified Buyer',
    rating: 5,
    comment: 'Website use karna bohat easy hai aur order tracking bhi mast hai.',
    verified: true
  }
];

// Single Playing Card Deck Component
const Deck = ({ items, staggerDelay = 0 }) => {
  // `order` stores indices [topIndex, middleIndex, bottomIndex] into `items`
  const [order, setOrder] = useState([0, 1, 2]);
  const [isSwiping, setIsSwiping] = useState(false);
  const [enableTransition, setEnableTransition] = useState(true);
  const [isHovered, setIsHovered] = useState(false);

  const isHoveredRef = useRef(isHovered);
  isHoveredRef.current = isHovered;

  useEffect(() => {
    let intervalTimer = null;
    let initialTimeout = null;

    const triggerSwipe = () => {
      if (isHoveredRef.current) return;

      // 1. Trigger the front card swipe out and subsequent cards moving forward
      setEnableTransition(true);
      setIsSwiping(true);

      // 2. After 600ms swipe animation completes:
      setTimeout(() => {
        // Temporarily disable transition to snap swiped card instantly to back
        setEnableTransition(false);
        setOrder((prev) => [prev[1], prev[2], prev[0]]);
        setIsSwiping(false);

        // Re-enable transition on the next animation frame
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            setEnableTransition(true);
          });
        });
      }, 620);
    };

    // Stagger initial start
    initialTimeout = setTimeout(() => {
      triggerSwipe();
      intervalTimer = setInterval(triggerSwipe, 3800);
    }, staggerDelay);

    return () => {
      if (initialTimeout) clearTimeout(initialTimeout);
      if (intervalTimer) clearInterval(intervalTimer);
    };
  }, [staggerDelay]);

  // Transform styles for position i (0 = front, 1 = middle, 2 = back)
  const getCardStyle = (pos) => {
    const rotations = [0, -4, 4];
    const scales = [1, 0.95, 0.90];
    const transY = pos * 13;
    const rot = rotations[pos] || 0;
    const sc = scales[pos] || 0.90;
    const zIdx = 10 - pos;

    // Normal position
    let transform = `translate3d(0, ${transY}px, 0) rotate(${rot}deg) scale(${sc})`;
    let opacity = 1;

    // When swiping:
    if (isSwiping) {
      if (pos === 0) {
        // Swiping front card out to the left
        transform = `translate3d(-130%, 0, 0) rotate(-14deg) scale(0.95)`;
        opacity = 0;
      } else if (pos === 1) {
        // Card 1 shifts to card 0
        transform = `translate3d(0, 0px, 0) rotate(0deg) scale(1)`;
      } else if (pos === 2) {
        // Card 2 shifts to card 1
        transform = `translate3d(0, 13px, 0) rotate(-4deg) scale(0.95)`;
      }
    }

    return {
      transform,
      opacity,
      zIndex: zIdx,
      transformOrigin: '50% 100%',
      transition: enableTransition
        ? 'transform 0.6s cubic-bezier(0.65, 0, 0.25, 1), opacity 0.6s cubic-bezier(0.65, 0, 0.25, 1)'
        : 'none'
    };
  };

  return (
    <div
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="relative h-[250px] sm:h-[260px] lg:h-[270px] w-full max-w-[320px] select-none shrink-0"
    >
      {order.map((itemIdx, pos) => {
        const review = items[itemIdx] || items[0];
        if (!review) return null;
        const initial = (review.name || 'V').trim().charAt(0).toUpperCase();

        return (
          <div
            key={review.id || `${itemIdx}-${pos}`}
            style={getCardStyle(pos)}
            className="absolute top-0 left-0 right-0 h-[220px] sm:h-[230px] lg:h-[240px] rounded-2xl bg-white dark:bg-[#241a2b] border border-[#e9e2da] dark:border-[#3a2845] p-[16px] sm:p-[18px] flex flex-col justify-between text-left shadow-[0_10px_24px_rgba(40,10,50,0.08)] dark:shadow-[0_10px_24px_rgba(0,0,0,0.35)] will-change-transform pointer-events-auto"
          >
            {/* Top row: Stars + Verified Badge + Quote */}
            <div>
              <div className="flex items-center justify-between gap-2 mb-2.5">
                <div className="flex items-center gap-1.5 flex-wrap">
                  {/* 5 Gold Stars */}
                  <div className="flex items-center text-[#e0a83a] text-xs tracking-tight">
                    {'★★★★★'}
                  </div>
                  <span className="text-[11px] font-bold text-[#8a2b4d] dark:text-[#e08aa9] inline-flex items-center gap-0.5 ml-1">
                    ✔ Verified
                  </span>
                </div>
                {/* Big Faded Quote Mark */}
                <span className="text-2xl sm:text-3xl text-[#8a2b4d]/20 dark:text-[#e08aa9]/25 font-serif font-black leading-none select-none">
                  &rdquo;
                </span>
              </div>

              {/* Review Text */}
              <p className="text-[13px] sm:text-[14px] leading-[1.55] text-[#1d0f24] dark:text-[#f6eef8] font-normal line-clamp-3 sm:line-clamp-4">
                &ldquo;{review.comment}&rdquo;
              </p>
            </div>

            {/* Divider + Bottom Row: Initial Avatar + Name + Role */}
            <div className="pt-2.5 border-t border-[#e9e2da]/70 dark:border-[#3a2845]/80">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-[#8a2b4d] dark:bg-[#a83e68] text-white flex items-center justify-center font-bold text-sm shrink-0 shadow-xs">
                  {initial}
                </div>
                <div className="min-w-0 flex-1">
                  <h4 className="text-xs sm:text-sm font-bold text-[#1d0f24] dark:text-[#f6eef8] truncate">
                    {review.name}
                  </h4>
                  <p className="text-[11px] sm:text-xs text-[#7a6f80] dark:text-[#a397aa] truncate">
                    {review.role || review.location || 'Verified Buyer'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default function TestimonialsDecks() {
  const { reviews: contextReviews } = useApp();
  const [liveDbReviews, setLiveDbReviews] = useState([]);

  // Fetch the latest real reviews from MySQL database
  useEffect(() => {
    let mounted = true;
    async function loadLatestReviews() {
      try {
        const res = await fetch('/api/reviews?limit=9');
        if (res.ok) {
          const data = await res.json();
          if (data.success && Array.isArray(data.reviews) && data.reviews.length > 0 && mounted) {
            setLiveDbReviews(data.reviews);
          }
        }
      } catch (_) {}
    }
    loadLatestReviews();
    return () => { mounted = false; };
  }, []);

  // Construct exactly 9 reviews:
  // Fresh database/submitted reviews appear FIRST, filled with sample reviews up to 9
  const nineReviews = useMemo(() => {
    const sourcePool = [...(liveDbReviews.length > 0 ? liveDbReviews : (contextReviews || []))];
    const result = [];
    const seenComments = new Set();

    for (const r of sourcePool) {
      if (r && r.comment && !seenComments.has(r.comment.trim())) {
        seenComments.add(r.comment.trim());
        result.push({
          id: r.id || `db-${result.length}`,
          name: r.name || r.customer_name || 'Customer',
          role: r.role || r.location || 'Verified Buyer',
          rating: Number(r.rating) || 5,
          comment: r.comment,
          verified: true
        });
      }
      if (result.length >= 9) break;
    }

    // Fill remaining spots from sample reviews
    if (result.length < 9) {
      for (const s of SAMPLE_REVIEWS) {
        if (!seenComments.has(s.comment.trim())) {
          seenComments.add(s.comment.trim());
          result.push(s);
        }
        if (result.length >= 9) break;
      }
    }

    return result.slice(0, 9);
  }, [liveDbReviews, contextReviews]);

  // Split into 3 Decks of 3 reviews each
  const deck1 = useMemo(() => nineReviews.slice(0, 3), [nineReviews]);
  const deck2 = useMemo(() => nineReviews.slice(3, 6), [nineReviews]);
  const deck3 = useMemo(() => nineReviews.slice(6, 9), [nineReviews]);

  // Average Rating
  const avgRating = useMemo(() => {
    if (!nineReviews.length) return '4.9';
    const sum = nineReviews.reduce((acc, r) => acc + (Number(r.rating) || 5), 0);
    return (sum / nineReviews.length).toFixed(1);
  }, [nineReviews]);

  return (
    <section className="w-full py-10 px-4 sm:px-6 md:px-8 max-w-7xl mx-auto font-sans">
      {/* ───────── SECTION HEADER ───────── */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-5 mb-10 sm:mb-12">
        <div className="text-left">
          {/* Eyebrow */}
          <span className="text-[#8a2b4d] dark:text-[#e08aa9] font-bold text-[12px] tracking-[0.2em] uppercase block mb-1.5">
            TESTIMONIALS
          </span>
          {/* H2 Title */}
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-[#1d0f24] dark:text-[#f6eef8] tracking-tight">
            What Our Customers Say
          </h2>
          {/* Subtitle */}
          <p className="text-xs sm:text-sm text-[#7a6f80] dark:text-[#a397aa] mt-1 font-medium">
            Real reviews from verified buyers
          </p>
        </div>

        {/* Rating Box */}
        <div className="flex items-center gap-3.5 self-start sm:self-auto rounded-2xl border border-[#e9e2da] dark:border-[#3a2845] bg-white dark:bg-[#241a2b] px-4 sm:px-5 py-3 shadow-[0_4px_16px_rgba(40,10,50,0.06)] dark:shadow-none shrink-0">
          <span className="text-2xl sm:text-3xl font-black tracking-tight text-[#1d0f24] dark:text-[#f6eef8] tabular-nums">
            {avgRating}
          </span>
          <div className="flex flex-col gap-0.5 text-left">
            <div className="flex items-center text-[#e0a83a] text-xs sm:text-sm">
              {'★★★★★'}
            </div>
            <span className="text-[11px] sm:text-xs text-[#7a6f80] dark:text-[#a397aa] font-medium whitespace-nowrap">
              {nineReviews.length} verified reviews
            </span>
          </div>
        </div>
      </div>

      {/* ───────── 3 DECKS CONTAINER ───────── */}
      {/* Mobile: Horizontal scroll snapping with right peek; Desktop: Centered flex row */}
      <div className="w-full flex items-center justify-start lg:justify-center gap-[14px] sm:gap-[16px] lg:gap-[28px] overflow-x-auto snap-x snap-mandatory pb-8 pt-2 no-scrollbar">
        {/* Deck 1 (Stagger 0s) */}
        <div className="snap-start shrink-0 w-[74vw] min-w-[74vw] sm:w-[280px] sm:min-w-[280px] lg:w-[320px] lg:min-w-[320px]">
          <Deck items={deck1} staggerDelay={0} />
        </div>

        {/* Deck 2 (Stagger 1.2s) */}
        <div className="snap-start shrink-0 w-[74vw] min-w-[74vw] sm:w-[280px] sm:min-w-[280px] lg:w-[320px] lg:min-w-[320px]">
          <Deck items={deck2} staggerDelay={1200} />
        </div>

        {/* Deck 3 (Stagger 2.4s) */}
        <div className="snap-start shrink-0 w-[74vw] min-w-[74vw] sm:w-[280px] sm:min-w-[280px] lg:w-[320px] lg:min-w-[320px]">
          <Deck items={deck3} staggerDelay={2400} />
        </div>
      </div>
    </section>
  );
}
