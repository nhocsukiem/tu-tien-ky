const GA_MEASUREMENT_ID = 'G-HL43PHYD50';
const GA_HOSTS = new Set(['tham-uyen.vercel.app','tu-tien-ky-omega.vercel.app','tham-uyen-lam-ngo.vercel.app']);
const ANALYTICS_KEY = 'thamuyen_analytics_choice';
const gaEnabled = /^G-[A-Z0-9]+$/.test(GA_MEASUREMENT_ID) && GA_HOSTS.has(location.hostname);
let analyticsChoice = 'unset';
let gaLoaded = false;
let gameplayTracked = false;
window['ga-disable-' + GA_MEASUREMENT_ID] = true;
try { analyticsChoice = localStorage.getItem(ANALYTICS_KEY) || 'unset'; } catch (e) {}
if (!['accepted','declined'].includes(analyticsChoice)) analyticsChoice = 'unset';

function loadAnalytics() {
  if (!gaEnabled || gaLoaded || analyticsChoice !== 'accepted') return;
  gaLoaded = true;
  window['ga-disable-' + GA_MEASUREMENT_ID] = false;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { window.dataLayer.push(arguments); };
  window.gtag('js', new Date());
  window.gtag('config', GA_MEASUREMENT_ID);
  const script = document.createElement('script');
  script.async = true;
  script.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(GA_MEASUREMENT_ID);
  document.head.appendChild(script);
}
function renderAnalyticsChoice() {
  const label = analyticsChoice === 'accepted' ? 'Đã đồng ý' : analyticsChoice === 'declined' ? 'Đã tắt' : 'Chưa chọn · mặc định tắt';
  for (const id of ['analyticsStatus','analyticsSettingsStatus']) {
    const el = document.getElementById(id);
    if (el) el.textContent = label;
  }
  if (typeof HTMLElement !== 'undefined')
    for (const button of document.querySelectorAll('[data-analytics-choice]'))
      button.setAttribute('aria-pressed', String(button.dataset.analyticsChoice === analyticsChoice));
}
function setAnalyticsChoice(choice) {
  if (!['accepted','declined'].includes(choice)) return;
  analyticsChoice = choice;
  try { localStorage.setItem(ANALYTICS_KEY, choice); } catch (e) {}
  window['ga-disable-' + GA_MEASUREMENT_ID] = choice !== 'accepted';
  if(choice==='declined'){
    for(const part of (document.cookie||'').split(';')){
      const name=part.trim().split('=')[0];
      if(!/^_ga(?:_|$)/.test(name))continue;
      document.cookie=name+'=; Max-Age=0; Path=/; SameSite=Lax';
      document.cookie=name+'=; Max-Age=0; Path=/; Domain='+location.hostname+'; SameSite=Lax';
    }
  }
  if (choice === 'accepted') loadAnalytics();
  renderAnalyticsChoice();
}
if (typeof HTMLElement !== 'undefined')
  for (const button of document.querySelectorAll('[data-analytics-choice]'))
    button.addEventListener('click', () => {
      setAnalyticsChoice(button.dataset.analyticsChoice);
      const dialog = button.closest('#settingsDialog');
      if (dialog) {
        dialog.hidden = true;
        document.getElementById('openSettings')?.focus();
      }
    });
renderAnalyticsChoice();
const analyticsConsent = document.getElementById('analyticsConsent');
const acceptAnalyticsConsent = document.getElementById('acceptAnalyticsConsent');
const declineAnalyticsConsent = document.getElementById('declineAnalyticsConsent');
if (analyticsConsent && acceptAnalyticsConsent && declineAnalyticsConsent) {
  analyticsConsent.hidden=!gaEnabled||analyticsChoice!=='unset';
  const background=[...(document.body?.children||[])].filter(element=>element!==analyticsConsent);
  const previousInert=new Map();
  if(!analyticsConsent.hidden)for(const element of background){previousInert.set(element,element.inert);element.inert=true}
  function finishConsent(choice){
    setAnalyticsChoice(choice);
    analyticsConsent.hidden = true;
    for(const [element,wasInert] of previousInert)element.inert=wasInert;
    if(choice==='accepted'&&document.getElementById('roll')?.hidden)trackGameplayEntry();
    document.getElementById('roll')?.querySelector('input,button')?.focus();
  }
  acceptAnalyticsConsent.addEventListener('click', () => finishConsent('accepted'));
  declineAnalyticsConsent.addEventListener('click', () => finishConsent('declined'));
  analyticsConsent.addEventListener('keydown', event => {
    if (event.key !== 'Tab') return;
    const items = [analyticsConsent.querySelector('a'),acceptAnalyticsConsent,declineAnalyticsConsent];
    const first = items[0], last = items[items.length - 1];
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  });
  document.addEventListener('focusin',event=>{
    if(!analyticsConsent.hidden&&!analyticsConsent.contains(event.target))acceptAnalyticsConsent.focus();
  });
  window.addEventListener('load', () => {if(!analyticsConsent.hidden)acceptAnalyticsConsent.focus()}, { once: true });
}
loadAnalytics();
function trackGameplayEntry() {
  if (!gaEnabled || analyticsChoice !== 'accepted' || gameplayTracked) return;
  try {
    if (sessionStorage.getItem('thamuyen_ga_gameplay_tracked') === '1') return;
    sessionStorage.setItem('thamuyen_ga_gameplay_tracked', '1');
  } catch (e) {}
  gameplayTracked = true;
  window.gtag('event', 'gameplay_entry');
}
