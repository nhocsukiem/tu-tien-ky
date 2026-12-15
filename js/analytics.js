// Vercel Web Analytics tracks visits automatically. This virtual page view
// marks a browser session that actually reached the game screen.
window.va = window.va || function () {
  (window.vaq = window.vaq || []).push(arguments);
};

if (location.hostname.endsWith('.vercel.app')) {
  const script = document.createElement('script');
  script.defer = true;
  script.src = '/_vercel/insights/script.js';
  document.head.appendChild(script);
}

let gameplayTracked = false;
function trackGameplayEntry() {
  if (gameplayTracked) return;
  try {
    if (sessionStorage.getItem('thamuyen_gameplay_tracked') === '1') return;
    sessionStorage.setItem('thamuyen_gameplay_tracked', '1');
  } catch (e) {
    // A blocked storage API should not prevent play or counting this page load.
  }
  gameplayTracked = true;
  window.va('pageview', { path: '/gameplay' });
}
