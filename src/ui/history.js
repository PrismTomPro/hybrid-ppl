// History: sessions by date, and per-exercise history with an estimated-max trend for top sets.
import { EXERCISES, dayById } from '../program.js';
import { all } from '../db.js';
import { e1rm } from '../progression.js';
import { shortDate } from './shared.js';
import { tabBar } from './home.js';

function chart(points) {
  if (points.length < 2) return '';
  const W = 300, H = 90, ys = points.map(p => p.y), lo = Math.min(...ys), hi = Math.max(...ys), span = hi - lo || 1;
  const pts = points.map((p, i) => `${(i / (points.length - 1)) * (W - 10) + 5},${H - 8 - ((p.y - lo) / span) * (H - 16)}`).join(' ');
  return `<div class="card"><div class="muted">Estimated max · ${lo}–${hi} lb</div><svg class="chart" viewBox="0 0 ${W} ${H}" width="100%" height="${H}"><polyline points="${pts}"/></svg></div>`;
}

export async function renderHistory(root, exId) {
  const [entries, workouts] = await Promise.all([all('sets'), all('workouts')]);
  const back = `<div class="wrap" style="padding-top:calc(14px + env(safe-area-inset-top))"><a href="#/${exId ? 'history' : ''}">‹ ${exId ? 'History' : 'This week'}</a>`;
  if (exId && EXERCISES[exId]) {
    const mine = entries.filter(e => e.exerciseId === exId);
    const byW = {};
    for (const e of mine) (byW[e.workoutId] ||= []).push(e);
    const sessions = Object.values(byW).map(s => s.sort((a, b) => a.setIndex - b.setIndex)).sort((a, b) => b[0].ts - a[0].ts);
    const tops = sessions.map(s => s.find(x => x.setType === 'top')).filter(Boolean).reverse();
    root.innerHTML = `${back}<h2>${EXERCISES[exId].name}</h2>${chart(tops.map(t => ({ y: e1rm(t.weight, t.reps) })))}
      ${sessions.map(s => `<div class="card"><div class="muted">${shortDate(s[0].date)}</div>${s.map(x => `${x.weight}×${x.reps}${x.rpe ? ` @${x.rpe}` : ''}`).join(' · ')}</div>`).join('') || '<div class="muted">No sets logged yet.</div>'}</div>`;
  } else {
    const ws = workouts.filter(w => entries.some(e => e.workoutId === w.id)).sort((a, b) => (a.date < b.date ? 1 : -1));
    root.innerHTML = `${back}<h2>History</h2>${ws.map(w => {
      const ex = [...new Set(entries.filter(e => e.workoutId === w.id).map(e => e.exerciseId))];
      return `<div class="card"><div class="head"><b>${dayById(w.dayId)?.name || w.dayId}</b><span class="muted">${shortDate(w.date)}${w.completedAt ? ' ✓' : ''}</span></div>
        <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:8px">${ex.map(id => `<a class="chip" href="#/history/${id}">${EXERCISES[id]?.name || id}</a>`).join('')}</div></div>`;
    }).join('') || '<div class="muted">Your logged workouts will show up here.</div>'}</div>`;
  }
  root.insertAdjacentHTML('beforeend', tabBar('history'));
  root.onclick = root.oninput = root.onfocusin = root.ontouchstart = root.ontouchend = root.onchange = null;
}
