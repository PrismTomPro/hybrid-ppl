// Home: the week at a glance with level, XP, streak and a tile per day.
import { DAYS } from '../program.js';
import { all, getMeta, setMeta } from '../db.js';
import { addDays, blockWeek, dayStatuses, isDeload, runTarget, todayIso, weekStart, daysBetween } from '../week.js';
import { computeXp, levelInfo, streak, setsXp, XP } from '../xp.js';
import { e1rm } from '../progression.js';
import { bgFor, bgHtml } from '../media.js';
import { burst, shortDate, DOW_SHORT } from './shared.js';

function workoutXp(w, entries) {
  const mine = entries.filter(e => e.workoutId === w.id);
  const start = Math.min(...mine.map(e => e.ts));
  const before = entries.filter(e => e.ts < start);
  const byEx = {};
  for (const e of mine) (byEx[e.exerciseId] ||= []).push(e);
  let xp = w.completedAt ? XP.workout : 0;
  for (const [ex, sets] of Object.entries(byEx)) {
    const prevAll = before.filter(e => e.exerciseId === ex);
    const lastW = prevAll.sort((a, b) => b.ts - a.ts)[0]?.workoutId;
    xp += setsXp(sets, prevAll.filter(e => e.workoutId === lastW));
  }
  return xp;
}

export async function renderHome(root, wsParam) {
  const today = todayIso();
  const ws = wsParam || weekStart(today);
  let meta = await getMeta();
  if (!meta.blockStart) meta = await setMeta({ blockStart: weekStart(today) });
  const [entries, workouts, runs, walks] = await Promise.all([all('sets'), all('workouts'), all('runs'), all('walks')]);
  const xp = computeXp({ entries, workouts, runs, walks }), lv = levelInfo(xp), st = streak(workouts, today);
  const bw = blockWeek(meta.blockStart, ws), status = dayStatuses(ws, workouts, today);
  const weekEnd = addDays(ws, 6), inWeek = d => d >= ws && d <= weekEnd;
  const weekW = workouts.filter(w => w.weekStart === ws);
  const weekSets = entries.filter(e => weekW.some(w => w.id === e.workoutId));
  const prs = weekSets.filter(e => e.setType === 'top' && entries.some(p => p.exerciseId === e.exerciseId && p.setType === 'top' && p.ts < e.ts)
    && e1rm(e.weight, e.reps) > Math.max(...entries.filter(p => p.exerciseId === e.exerciseId && p.setType === 'top' && p.ts < e.ts).map(p => e1rm(p.weight, p.reps)))).length;
  const miles = runs.filter(r => inWeek(r.date)).reduce((n, r) => n + r.distanceMi, 0);
  const nextDay = DAYS.find(d => status[d.id] === 'next') || DAYS.find(d => d.weekday === Math.min(6, Math.max(0, daysBetween(ws, today))));
  const heroBg = await bgFor(nextDay.id);
  const tiles = await Promise.all(DAYS.map(async d => {
    const s = status[d.id], w = weekW.find(x => x.dayId === d.id);
    const right = s === 'done' ? `<span class="ok">✓ +${workoutXp(w, entries)} XP</span>` : s === 'next' ? '<span class="chip">Up next</span>'
      : s === 'missed' ? '<span class="bad muted">Missed</span>' : s === 'rest' ? '<span class="muted">Rest</span>' : '';
    const sub = d.run ? `${d.tag} + run ${runTarget(bw).distanceMi} mi` : d.tag;
    return `<button class="tile ${s}" data-day="${d.id}">${bgHtml(await bgFor(d.id))}<span class="dow">${DOW_SHORT[d.weekday]}</span>
      <span style="flex:1"><b>${d.name}</b><br><span class="muted">${sub}</span></span>${right}</button>`;
  }));
  const thisWeek = ws === weekStart(today);
  const firstLog = entries.reduce((m, e) => (e.date < m ? e.date : m), today);
  const exportOld = entries.length && daysBetween(meta.lastExportAt || firstLog, today) > 14;

  root.innerHTML = `<section class="hero">${bgHtml(heroBg)}
    <div class="top"><button class="iconbtn" data-w="-7" aria-label="Previous week">‹</button><span class="muted">${thisWeek ? 'This week' : `Week of ${shortDate(ws)}`}</span><button class="iconbtn" data-w="7" aria-label="Next week">›</button></div>
    <div class="muted accent">Block week ${bw} of 6${isDeload(bw) ? ' · DELOAD' : ''}</div>
    <h1>Level ${lv.level}</h1>
    <div style="display:flex;justify-content:space-between" class="muted"><span>${lv.into} / ${lv.next} XP</span><span>${st}-week streak</span></div>
    <div class="xpbar"><i style="width:${(lv.into / lv.next) * 100}%"></i></div></section>
    <div class="wrap">
    ${exportOld ? '<a class="card" href="#/settings" style="display:block;text-decoration:none"><b class="accent">Back up your training log</b><div class="muted">It has been over 2 weeks. Tap to export.</div></a>' : ''}
    <div class="stats"><div class="stat"><b>${weekSets.length}</b><span class="muted">sets</span></div><div class="stat"><b>${Math.round(miles * 10) / 10}</b><span class="muted">miles</span></div>
    <div class="stat"><b>${walks.filter(k => inWeek(k.date)).length}</b><span class="muted">walks</span></div><div class="stat"><b>${prs}</b><span class="muted">PRs</span></div></div>
    ${tiles.join('')}
    <div class="nav"><a href="#/history">History</a>${thisWeek ? '' : `<a href="#/">This week</a>`}<a href="#/settings">Settings</a></div></div>`;

  if ((meta.lastLevelSeen || 1) < lv.level) { burst('LEVEL UP', `Level ${lv.level}`); setMeta({ lastLevelSeen: lv.level }); }

  const go = n => { location.hash = `#/${addDays(ws, n)}`; };
  root.onclick = e => {
    const t = e.target.closest('[data-day]');
    if (t) { location.hash = `#/day/${ws}/${t.dataset.day}`; return; }
    const w = e.target.closest('[data-w]');
    if (w) go(+w.dataset.w);
  };
  let x0 = null;
  root.ontouchstart = e => { x0 = e.touches[0].clientX; };
  root.ontouchend = e => { if (x0 == null) return; const dx = e.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(dx) > 70) go(dx < 0 ? 7 : -7); };
  root.oninput = root.onfocusin = root.onchange = null;
}
