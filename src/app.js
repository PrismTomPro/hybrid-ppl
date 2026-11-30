// Hash router: #/ (this week) · #/<weekStart> · #/day/<weekStart>/<dayId> · #/history[/<exerciseId>] · #/settings
import { renderDay } from './ui/day.js';
import { renderHome } from './ui/home.js';
import { renderHistory } from './ui/history.js';
import { renderSettings } from './ui/settings.js';
import { requestPersist } from './db.js';

const root = document.getElementById('app');

async function route() {
  const [, page, a, b] = location.hash.replace(/^#/, '').split('/');
  try {
    if (page === 'day') await renderDay(root, { weekStart: a, dayId: b });
    else if (page === 'history') await renderHistory(root, a);
    else if (page === 'settings') await renderSettings(root);
    else await renderHome(root, /^\d{4}-\d{2}-\d{2}$/.test(page || '') ? page : undefined);
  } catch (err) {
    console.error(err);
    root.innerHTML = `<div class="wrap"><div class="card"><h3>Something went wrong</h3><div class="muted">${err.message}</div><a href="#/">Back to this week</a></div></div>`;
  }
}

window.addEventListener('hashchange', () => { window.scrollTo(0, 0); route(); });
route();
requestPersist();

if ('serviceWorker' in navigator && (location.hostname !== 'localhost' || location.search.includes('sw'))) {
  navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' });
}
