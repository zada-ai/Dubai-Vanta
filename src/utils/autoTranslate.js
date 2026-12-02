// IP-based Country -> Language mapping & Google Translate controller

export const SUPPORTED_LANGUAGES = [
  { code: 'en', label: 'English', short: 'EN', dir: 'ltr' },
  { code: 'ar', label: 'العربية', short: 'AR', dir: 'rtl' },
  { code: 'ur', label: 'اردو', short: 'UR', dir: 'rtl' },
  { code: 'hi', label: 'हिन्दी', short: 'HI', dir: 'ltr' },
  { code: 'fr', label: 'Français', short: 'FR', dir: 'ltr' },
  { code: 'es', label: 'Español', short: 'ES', dir: 'ltr' },
  { code: 'de', label: 'Deutsch', short: 'DE', dir: 'ltr' },
  { code: 'it', label: 'Italiano', short: 'IT', dir: 'ltr' },
  { code: 'pt', label: 'Português', short: 'PT', dir: 'ltr' },
  { code: 'tr', label: 'Türkçe', short: 'TR', dir: 'ltr' },
  { code: 'ru', label: 'Русский', short: 'RU', dir: 'ltr' },
  { code: 'zh-CN', label: '中文', short: 'ZH', dir: 'ltr' },
  { code: 'ja', label: '日本語', short: 'JA', dir: 'ltr' },
  { code: 'ko', label: '한국어', short: 'KO', dir: 'ltr' },
  { code: 'id', label: 'Bahasa', short: 'ID', dir: 'ltr' }
];

const COUNTRY_TO_LANG = {
  // Arabic-speaking countries (UAE / Dubai, KSA, Qatar, Kuwait, Bahrain, Oman, etc.)
  AE: 'ar', SA: 'ar', QA: 'ar', KW: 'ar', BH: 'ar', OM: 'ar',
  EG: 'ar', JO: 'ar', LB: 'ar', IQ: 'ar', SY: 'ar', YE: 'ar',
  LY: 'ar', TN: 'ar', DZ: 'ar', MA: 'ar', SD: 'ar', PS: 'ar',
  // South Asia
  PK: 'ur',
  IN: 'hi',
  // Europe & Americas
  FR: 'fr', BE: 'fr', MC: 'fr',
  ES: 'es', MX: 'es', AR: 'es', CO: 'es', CL: 'es', PE: 'es',
  DE: 'de', AT: 'de', CH: 'de',
  IT: 'it',
  PT: 'pt', BR: 'pt',
  TR: 'tr',
  RU: 'ru',
  // East & Southeast Asia
  CN: 'zh-CN', TW: 'zh-CN', HK: 'zh-CN',
  JP: 'ja',
  KR: 'ko',
  ID: 'id',
  // English-speaking
  US: 'en', GB: 'en', CA: 'en', AU: 'en', NZ: 'en', IE: 'en', SG: 'en'
};

const USER_LANG_KEY = 'vanta_user_lang';
const GEO_CACHE_KEY = 'vanta_geo_country_v1';

export function getLangFromCountry(countryCode) {
  if (!countryCode) return 'en';
  return COUNTRY_TO_LANG[String(countryCode).toUpperCase()] || 'en';
}

export function setGoogTransCookie(langCode) {
  const host = window.location.hostname;
  const val = langCode === 'en' ? '' : `/en/${langCode}`;
  if (!val) {
    document.cookie = 'googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
    if (host && host !== 'localhost') {
      document.cookie = `googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/; domain=.${host}`;
      document.cookie = `googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/; domain=${host}`;
    }
    return;
  }
  document.cookie = `googtrans=${val}; path=/; SameSite=Lax`;
  if (host && host !== 'localhost') {
    document.cookie = `googtrans=${val}; path=/; domain=.${host}; SameSite=Lax`;
  }
}

export function applyDocumentDirection(langCode) {
  const meta = SUPPORTED_LANGUAGES.find((l) => l.code === langCode);
  const dir = meta?.dir || 'ltr';
  document.documentElement.setAttribute('dir', dir);
  document.documentElement.setAttribute('lang', langCode || 'en');
}

export function getCurrentLanguage() {
  const saved = localStorage.getItem(USER_LANG_KEY);
  if (saved) return saved;
  const match = document.cookie.match(/(?:^|;\s*)googtrans=\/en\/([^;]+)/);
  if (match && match[1]) return decodeURIComponent(match[1]);
  return 'en';
}

export function loadGoogleTranslateScript() {
  if (document.getElementById('google-translate-script')) return;

  if (!document.getElementById('google_translate_element')) {
    const holder = document.createElement('div');
    holder.id = 'google_translate_element';
    holder.style.display = 'none';
    document.body.appendChild(holder);
  }

  window.googleTranslateElementInit = () => {
    if (!window.google?.translate?.TranslateElement) return;
    new window.google.translate.TranslateElement(
      {
        pageLanguage: 'en',
        includedLanguages: SUPPORTED_LANGUAGES.map((l) => l.code).join(','),
        autoDisplay: false
      },
      'google_translate_element'
    );
  };

  const script = document.createElement('script');
  script.id = 'google-translate-script';
  script.src = 'https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit';
  script.async = true;
  document.body.appendChild(script);
}

export function triggerLanguageChange(langCode, { isManual = false } = {}) {
  if (isManual) {
    localStorage.setItem(USER_LANG_KEY, langCode);
  }
  setGoogTransCookie(langCode);
  applyDocumentDirection(langCode);

  if (langCode === 'en') {
    // Reload cleanly if currently translated so original English DOM restores 100%
    const combo = document.querySelector('.goog-te-combo');
    if (combo && combo.value && combo.value !== 'en') {
      combo.value = 'en';
      combo.dispatchEvent(new Event('change'));
      window.location.reload();
    }
    return;
  }

  loadGoogleTranslateScript();

  let attempts = 0;
  const trySelect = () => {
    const combo = document.querySelector('.goog-te-combo');
    if (combo) {
      if (combo.value !== langCode) {
        combo.value = langCode;
        combo.dispatchEvent(new Event('change'));
      }
      return;
    }
    if (attempts < 25) {
      attempts += 1;
      setTimeout(trySelect, 200);
    }
  };
  trySelect();
}

export async function detectVisitorCountryAndTranslate() {
  const manualLang = localStorage.getItem(USER_LANG_KEY);
  if (manualLang) {
    if (manualLang !== 'en') {
      triggerLanguageChange(manualLang, { isManual: false });
    } else {
      applyDocumentDirection('en');
    }
    return manualLang;
  }

  let countryCode = null;
  try {
    const cached = JSON.parse(localStorage.getItem(GEO_CACHE_KEY) || 'null');
    if (cached && cached.countryCode && Date.now() - cached.ts < 12 * 60 * 60 * 1000) {
      countryCode = cached.countryCode;
    }
  } catch (_) {}

  if (!countryCode) {
    try {
      const res = await fetch('/api/geo');
      if (res.ok) {
        const data = await res.json();
        if (data?.countryCode) countryCode = data.countryCode;
      }
    } catch (_) {}
  }

  if (!countryCode) {
    try {
      const res = await fetch('https://get.geojs.io/v1/ip/country.json');
      if (res.ok) {
        const data = await res.json();
        if (data?.country) countryCode = data.country;
      }
    } catch (_) {}
  }

  if (countryCode) {
    try {
      localStorage.setItem(GEO_CACHE_KEY, JSON.stringify({ countryCode, ts: Date.now() }));
    } catch (_) {}
  }

  const targetLang = getLangFromCountry(countryCode);
  if (targetLang && targetLang !== 'en') {
    triggerLanguageChange(targetLang, { isManual: false });
  } else {
    applyDocumentDirection('en');
  }
  return targetLang;
}
