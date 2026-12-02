import React, { useState, useEffect, useRef } from 'react';
import { RiGlobalLine, RiArrowDownSLine, RiCheckLine } from 'react-icons/ri';
import {
  SUPPORTED_LANGUAGES,
  getCurrentLanguage,
  triggerLanguageChange,
  detectVisitorCountryAndTranslate
} from '../utils/autoTranslate';

const LanguageSwitcher = ({ compact = false }) => {
  const [open, setOpen] = useState(false);
  const [currentLang, setCurrentLang] = useState(() => getCurrentLanguage());
  const ref = useRef(null);

  useEffect(() => {
    let mounted = true;
    detectVisitorCountryAndTranslate().then((lang) => {
      if (mounted && lang) {
        setCurrentLang(lang);
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e) => {
      if (!ref.current?.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('touchstart', handleOutside, { passive: true });
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('touchstart', handleOutside);
    };
  }, [open]);

  const activeMeta =
    SUPPORTED_LANGUAGES.find((l) => l.code === currentLang) || SUPPORTED_LANGUAGES[0];

  const handleSelect = (code) => {
    setCurrentLang(code);
    setOpen(false);
    triggerLanguageChange(code, { isManual: true });
  };

  return (
    <div ref={ref} className="relative shrink-0">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className={`flex items-center gap-1 rounded-full border border-slate-200/80 dark:border-slate-700/80 bg-slate-50/90 dark:bg-slate-900/90 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 transition-colors cursor-pointer ${
          compact ? 'px-2 py-1 text-[11px]' : 'px-2.5 py-1.5 text-xs'
        } font-bold`}
        aria-label="Select Language"
        title="Change Language"
      >
        <RiGlobalLine className="w-3.5 h-3.5 text-primary-600 dark:text-primary-400 shrink-0" />
        <span>{activeMeta.short}</span>
        <RiArrowDownSLine className={`w-3 h-3 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-44 max-h-72 overflow-y-auto rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xl py-1.5 z-50">
          <div className="px-3 py-1 border-b border-slate-100 dark:border-slate-800">
            <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">
              Language
            </span>
          </div>
          {SUPPORTED_LANGUAGES.map((lang) => {
            const isSelected = lang.code === currentLang;
            return (
              <button
                key={lang.code}
                type="button"
                onClick={() => handleSelect(lang.code)}
                className={`w-full flex items-center justify-between px-3 py-2 text-xs text-left transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-primary-50 dark:bg-primary-950/40 text-primary-700 dark:text-primary-300 font-bold'
                    : 'text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 font-medium'
                }`}
              >
                <span>{lang.label}</span>
                {isSelected && <RiCheckLine className="w-3.5 h-3.5 text-primary-600" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default LanguageSwitcher;
