const GA_MEASUREMENT_ID = 'G-HL43PHYD50';
const GA_HOSTS = new Set([
  'tham-uyen.vercel.app',
  'tu-tien-ky-omega.vercel.app',
  'tham-uyen-lam-ngo.vercel.app'
]);
const gaEnabled = /^G-[A-Z0-9]+$/.test(GA_MEASUREMENT_ID) && GA_HOSTS.has(location.hostname);

if (gaEnabled) {
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { window.dataLayer.push(arguments); };
  window.gtag('js', new Date());
  window.gtag('config', GA_MEASUREMENT_ID);

  const script = document.createElement('script');
  script.async = true;
  script.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(GA_MEASUREMENT_ID);
  document.head.appendChild(script);
}

let gameplayTracked = false;
function trackGameplayEntry() {
  if (!gaEnabled || gameplayTracked) return;
  try {
    if (sessionStorage.getItem('thamuyen_ga_gameplay_tracked') === '1') return;
    sessionStorage.setItem('thamuyen_ga_gameplay_tracked', '1');
  } catch (e) {
    // A blocked storage API should not prevent play or counting this page load.
  }
  gameplayTracked = true;
  window.gtag('event', 'gameplay_entry');
}
