import React from 'react';
import { Link } from 'react-router-dom';

/**
 * Top scrolling announcement / ad marquee bar rendered above the Navbar
 * and also used as a live preview in the Super Admin editor.
 */
const AnnouncementTicker = ({ ticker, isPreview = false }) => {
  if (!ticker || !ticker.isVisible) return null;

  const validItems = (Array.isArray(ticker.items) ? ticker.items : []).filter(
    (item) => item && typeof item.text === 'string' && item.text.trim().length > 0
  );

  if (validItems.length === 0) return null;

  const separator = ticker.separator !== undefined && ticker.separator !== '' ? ticker.separator : '+';
  const duration = Math.max(8, Math.min(90, Number(ticker.speedSeconds) || 28));

  // Repeat enough times per half-track so wide screens never show an empty gap
  const repeatCount = validItems.length <= 2 ? 4 : validItems.length <= 4 ? 3 : 2;
  const halfTrack = Array.from({ length: repeatCount }, () => validItems).flat();

  const customStyle = {};
  if (ticker.bgColor) customStyle.backgroundColor = ticker.bgColor;
  if (ticker.textColor) customStyle.color = ticker.textColor;

  const renderItem = (item, key, isDuplicate = false) => {
    const link = (item.link || '').trim();
    const content = (
      <span className="inline-flex items-center gap-1.5 font-semibold text-xs sm:text-[13px] tracking-wide whitespace-nowrap">
        {item.text}
      </span>
    );

    if (!link || isPreview || isDuplicate) {
      return (
        <span key={key} className="inline-flex items-center">
          {content}
        </span>
      );
    }

    if (link.startsWith('/')) {
      return (
        <Link
          key={key}
          to={link}
          className="inline-flex items-center hover:opacity-75 transition-opacity"
        >
          {content}
        </Link>
      );
    }

    return (
      <a
        key={key}
        href={link}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center hover:opacity-75 transition-opacity"
      >
        {content}
      </a>
    );
  };

  const renderTrackHalf = (prefix) => (
    <div className="flex items-center shrink-0" aria-hidden={prefix === 'b' ? 'true' : undefined}>
      {halfTrack.map((item, idx) => {
        const isDuplicate = prefix === 'b' || idx >= validItems.length;
        return (
          <React.Fragment key={`${prefix}-${item.id || idx}-${idx}`}>
            <div className="px-4 sm:px-6 inline-flex items-center">
              {renderItem(item, `${prefix}-item-${idx}`, isDuplicate)}
            </div>
            <span
              aria-hidden="true"
              className="text-xs font-bold opacity-55 select-none"
            >
              {separator}
            </span>
          </React.Fragment>
        );
      })}
    </div>
  );

  return (
    <div
      style={customStyle}
      className={`w-full overflow-hidden border-b border-slate-200/80 dark:border-slate-800/80 ${
        !ticker.bgColor ? 'bg-white dark:bg-slate-900' : ''
      } ${!ticker.textColor ? 'text-slate-900 dark:text-slate-100' : ''} ${
        isPreview ? 'rounded-xl border border-slate-200 dark:border-slate-700' : ''
      }`}
    >
      <div
        className="animate-marquee-rtl py-1.5 sm:py-2"
        style={{ animationDuration: `${duration}s` }}
      >
        {renderTrackHalf('a')}
        {renderTrackHalf('b')}
      </div>
    </div>
  );
};

export default AnnouncementTicker;
