// Google sign-in script (105 KB) is loaded only on the Login and Register pages, not on
// every page (task D11, PageSpeed). Load it when those pages open, so the Google popup
// still opens straight from the button click.
let loading = null;

export const loadGoogleIdentity = () => {
  if (typeof window === 'undefined') return Promise.resolve(null);
  if (window.google?.accounts?.oauth2) return Promise.resolve(window.google);
  if (loading) return loading;
  loading = new Promise((resolve) => {
    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.onload = () => resolve(window.google || null);
    script.onerror = () => {
      loading = null;
      resolve(null);
    };
    document.head.appendChild(script);
  });
  return loading;
};
