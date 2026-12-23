// Visit counter: Vercel Web Analytics (no third-party cookies). Live site only: local and preview pages are not counted.
// Own visits: open the site once with ?stats=off in each browser (?stats=on turns counting back on).
(() => {
  // Must match the script line shown in the Vercel dashboard (Analytics)
  const SRC = '/_vercel/insights/script.js';
  try {
    const set = new URLSearchParams(location.search).get('stats');
    if (set === 'off') localStorage.setItem('stats', 'off');
    if (set === 'on') localStorage.removeItem('stats');
    if (set) history.replaceState(null, '', location.pathname + location.hash); // else "Back" to this address would undo a later choice
    if (location.hostname !== 'sakalouski.vercel.app' || localStorage.getItem('stats') === 'off') return;
  } catch { return; }
  window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };
  const s = document.createElement('script');
  s.id = 'stats'; s.defer = true; s.src = SRC; // id: the IT page's error check skips it (ad blockers block it)
  document.head.append(s);
})();
