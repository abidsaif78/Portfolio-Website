// Private visit counter (GoatCounter: no cookies, no personal data, dashboard only you can open).
// Counter site code: abid (abid.goatcounter.com). Override with VITE_GOATCOUNTER if it ever changes.
const CODE = import.meta.env.VITE_GOATCOUNTER || 'abid';
const LOCAL = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(window.location.hostname);
const ENABLED = Boolean(CODE) && !LOCAL && navigator.doNotTrack !== '1' && !new URLSearchParams(window.location.search).has('notrack');

const send = (name, title) => {
  if (!ENABLED || !window.goatcounter?.count) return;
  window.goatcounter.count({ path: `event/${name}`, title: title || name, event: true });
};

const EVENTS = { 'open-skim': 'opened-30-second-view', 'open-cv': 'opened-cv-page', 'open-hire': 'opened-work-with-me-page', 'open-jobfit': 'opened-job-match', 'print-project': 'saved-project-pdf', 'open-shortlist': 'opened-shortlist', 'work-rank': 'matched-a-job-description' };

export function initAnalytics() {
  if (!ENABLED) return undefined;
  const s = document.createElement('script');
  s.async = true;
  s.src = 'https://gc.zgo.at/count.js';
  s.dataset.goatcounter = `https://${CODE}.goatcounter.com/count`;
  document.head.appendChild(s);

  const offs = Object.entries(EVENTS).map(([evt, name]) => {
    const fn = () => send(name);
    window.addEventListener(evt, fn);
    return () => window.removeEventListener(evt, fn);
  });
  const onHash = () => { const m = window.location.hash.match(/^#project=(.+)$/); if (m) send(`project-${m[1]}`, `Opened project ${m[1]}`); };
  window.addEventListener('hashchange', onHash);
  onHash();
  const onClick = (e) => {
    const a = e.target.closest?.('a');
    if (!a) return;
    const href = a.getAttribute('href') || '';
    if (a.hasAttribute('data-booking')) send('requested-a-call');
    else if (href.startsWith('mailto:')) send('clicked-email');
    else if (/Abid_Saif_CV\.pdf/.test(href)) send('downloaded-resume');
    else if (/linkedin\.com/.test(href)) send('clicked-linkedin');
    else if (/behance\.net/.test(href)) send('clicked-behance');
  };
  document.addEventListener('click', onClick);
  return () => { offs.forEach((off) => off()); window.removeEventListener('hashchange', onHash); document.removeEventListener('click', onClick); s.remove(); };
}
