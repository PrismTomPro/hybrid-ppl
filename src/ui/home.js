// Home: week header, DAY 1-7 strip, a big photo card for the selected day, progress cards, tab bar.
import { DAYS } from '../program.js';
import { all, getMeta, setMeta } from '../db.js';
import { addDays, blockCycle, cycleStart, CYCLE_LEN, dayStatuses, isDeload, runTarget, todayIso, daysBetween } from '../week.js';
import { computeXp, levelInfo, streak, setsXp, XP } from '../xp.js';
import { e1rm } from '../progression.js';
import { bgFor, bgHtml } from '../media.js';
import { burst, shortDate } from './shared.js';

export const ICON = {
  check: '<svg viewBox="0 0 24 24" width="22" height="22"><circle cx="12" cy="12" r="11" fill="currentColor"/><path d="M7 12.5l3.2 3.2L17 9" fill="none" stroke="#111" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  moon: '<svg viewBox="0 0 24 24" width="22" height="22"><path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z" fill="currentColor"/><text x="15" y="8" font-size="7" font-weight="700" fill="currentColor">z</text></svg>',
  left: '<svg viewBox="0 0 24 24" width="24" height="24"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  right: '<svg viewBox="0 0 24 24" width="24" height="24"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  menu: '<svg viewBox="0 0 24 24" width="28" height="28"><path d="M4 7h16M8 12h12M4 17h16" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
  workout: '<svg viewBox="0 0 24 24" width="26" height="26"><path d="M2 12h20M5 8v8M8 6v12M16 6v12M19 8v8" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
  history: '<svg viewBox="0 0 24 24" width="26" height="26"><path d="M4 19V10M10 19V5M16 19v-7M22 19H2" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
  settings: '<svg viewBox="0 0 24 24" width="26" height="26"><circle cx="12" cy="12" r="3.2" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
};

export const tabBar = active => `<nav class="tabbar">
  <a href="#/" class="${active === 'workout' ? 'on' : ''}">${ICON.workout}<span>Workout</span></a>
  <a href="#/history" class="${active === 'history' ? 'on' : ''}">${ICON.history}<span>History</span></a>
  <a href="#/settings" class="${active === 'settings' ? 'on' : ''}">${ICON.settings}<span>Settings</span></a></nav>`;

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

let selected = null; // { ws, dayId }

export async function renderHome(root, wsParam) {
  const today = todayIso();
  let meta = await getMeta();
  if (!meta.blockStart) meta = await setMeta({ blockStart: today });
  // Before the program starts, show Cycle 1 (upcoming) rather than a "previous" cycle.
  const ws = wsParam || (today < meta.blockStart ? meta.blockStart : cycleStart(meta.blockStart, today));
  const [entries, workouts, runs, walks] = await Promise.all([all('sets'), all('workouts'), all('runs'), all('walks')]);
  const xp = computeXp({ entries, workouts, runs, walks }), lv = levelInfo(xp), st = streak(workouts, today, meta.blockStart);
  const bw = blockCycle(meta.blockStart, ws), status = dayStatuses(ws, workouts, today);
  const weekEnd = addDays(ws, CYCLE_LEN - 1), inWeek = d => d >= ws && d <= weekEnd;
  const weekW = workouts.filter(w => w.weekStart === ws);
  const weekSets = entries.filter(e => weekW.some(w => w.id === e.workoutId));
  const prs = weekSets.filter(e => {
    if (e.setType !== 'top') return false;
    const prev = entries.filter(p => p.exerciseId === e.exerciseId && p.setType === 'top' && p.ts < e.ts);
    return prev.length && e1rm(e.weight, e.reps) > Math.max(...prev.map(p => e1rm(p.weight, p.reps)));
  }).length;
  const miles = runs.filter(r => inWeek(r.date)).reduce((n, r) => n + r.distanceMi, 0);
  const todayIdx = daysBetween(ws, today);

  if (!selected || selected.ws !== ws) {
    const pick = DAYS.find(d => status[d.id] === 'next') || DAYS[Math.min(CYCLE_LEN - 1, Math.max(0, todayIdx))];
    selected = { ws, dayId: pick.id };
  }
  const day = DAYS.find(d => d.id === selected.dayId), s = status[day.id], w = weekW.find(x => x.dayId === day.id);
  const mine = w ? entries.filter(e => e.workoutId === w.id) : [];
  const planned = day.slots.reduce((n, sl) => n + (sl.scheme === 'main' ? 1 + sl.backoff.sets : sl.sets), 0);
  const sets = mine.length || planned;
  const mins = mine.length > 1 ? Math.max(5, Math.round((Math.max(...mine.map(e => e.ts)) - Math.min(...mine.map(e => e.ts))) / 60000 / 5) * 5)
    : Math.round((planned * 2.6) / 5) * 5;
  const badge = { done: [day.slots.length ? 'Completed' : 'Done', 'done'], next: ['Up next', 'next'], missed: ['Missed', 'missed'], upcoming: ['Upcoming', 'up'], rest: [day.run ? 'Rest + run day' : 'Rest day', 'up'] }[s];
  const strip = DAYS.map((d, i) => {
    const mark = status[d.id] === 'done' ? `<span class="mk ok">${ICON.check}</span>` : status[d.id] === 'rest' ? `<span class="mk">${ICON.moon}</span>` : `<span class="n">${i + 1}</span>`;
    return `<button class="dstrip ${d.id === day.id ? 'sel' : ''} ${status[d.id]}" data-pick="${d.id}">${i === todayIdx ? '<i class="dot"></i>' : '<i class="dot off"></i>'}<span>DAY</span>${mark}</button>`;
  }).join('');
  const exportOld = (() => {
    const first = entries.reduce((m, e) => (e.date < m ? e.date : m), today);
    return entries.length && daysBetween(meta.lastExportAt || first, today) > 14;
  })();

  root.innerHTML = `<div class="home">
    <header class="apphead"><img src="img/icon.svg" alt="" width="34" height="34"><b>Hybrid PPL</b><a href="#/settings" class="iconbtn plain" aria-label="Settings">${ICON.menu}</a></header>
    <div class="weeknav"><button data-w="-${CYCLE_LEN}" aria-label="Previous cycle">${ICON.left}</button>
      <div><b>Cycle ${bw} of 6</b>${isDeload(bw) ? ' <span class="chip">Deload</span>' : ''}<div class="muted">${shortDate(ws)} – ${shortDate(weekEnd)}</div></div>
      <button data-w="${CYCLE_LEN}" aria-label="Next cycle">${ICON.right}</button></div>
    <div class="strip">${strip}</div>
    <button class="daycard" data-open="${day.id}">${bgHtml(await bgFor(day.bg || day.id))}
      <div class="dc-body"><span class="pill ${badge[1]}">${s === 'done' ? ICON.check : ''}${badge[0]}</span>
        <div class="dc-title"><h2>${day.name}</h2><span class="dc-link">${day.slots.length ? (s === 'done' ? 'View log' : w && mine.length ? 'Continue' : 'Start') : day.run ? (s === 'done' ? 'View run' : 'Log run') : 'Open'} ${ICON.right}</span></div>
        <div class="muted dc-sub">${day.tag}${day.run ? ` · run ${runTarget(bw).distanceMi} mi ${runTarget(bw).type}` : ''}${s === 'done' && w ? ` · +${workoutXp(w, entries)} XP` : ''}</div>
        ${day.slots.length ? `<div class="dc-stats"><div><b>${day.slots.length}</b><span>Exercises</span></div><div><b>${sets}</b><span>Sets</span></div><div><b>${mins}</b><span>Minutes</span></div></div>` : ''}
      </div></button>
    ${exportOld ? '<a class="card" href="#/settings" style="display:block;text-decoration:none"><b class="accent">Back up your training log</b><div class="muted">It has been over 2 weeks. Tap to export.</div></a>' : ''}
    <div class="grid2">
      <div class="card lvl"><div class="muted">Level</div><b class="big">${lv.level}</b><div class="xpbar"><i style="width:${(lv.into / lv.next) * 100}%"></i></div><div class="muted">${lv.into} / ${lv.next} XP</div></div>
      <div class="card lvl"><div class="muted">Streak</div><b class="big">${st}</b><div class="muted">${st === 1 ? 'week' : 'weeks'} with 5+ sessions</div></div>
    </div>
    <div class="stats"><div class="stat"><b>${weekSets.length}</b><span class="muted">sets</span></div><div class="stat"><b>${Math.round(miles * 10) / 10}</b><span class="muted">miles</span></div>
      <div class="stat"><b>${walks.filter(k => inWeek(k.date)).length}</b><span class="muted">walks</span></div><div class="stat"><b>${prs}</b><span class="muted">PRs</span></div></div>
  </div>${tabBar('workout')}`;

  if ((meta.lastLevelSeen || 1) < lv.level) { burst('LEVEL UP', `Level ${lv.level}`); setMeta({ lastLevelSeen: lv.level }); }

  const go = n => { location.hash = `#/${addDays(ws, n)}`; };
  root.onclick = e => {
    const p = e.target.closest('[data-pick]');
    if (p) { selected = { ws, dayId: p.dataset.pick }; renderHome(root, wsParam); return; }
    const o = e.target.closest('[data-open]');
    if (o) { location.hash = `#/day/${ws}/${o.dataset.open}`; return; }
    const w = e.target.closest('[data-w]');
    if (w) go(+w.dataset.w);
  };
  let x0 = null;
  root.ontouchstart = e => { x0 = e.touches[0].clientX; };
  root.ontouchend = e => { if (x0 == null) return; const dx = e.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(dx) > 70) go(dx < 0 ? CYCLE_LEN : -CYCLE_LEN); };
  root.oninput = root.onfocusin = root.onchange = null;
}
