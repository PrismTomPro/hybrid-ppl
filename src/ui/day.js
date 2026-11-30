// Workout screen: log every set, see last time, swap exercises, rest timer, run and walk cards.
import { EXERCISES, dayById, resolveExercise } from '../program.js';
import { all, put, getMeta, setMeta, getOrCreateWorkout, uid } from '../db.js';
import { lastSession, lastVariant, lastRunAtDistance, upsertEntry } from '../history.js';
import { mainTarget, doubleTarget, kbTarget, setBadge, rangeNote, e1rm, roundTo } from '../progression.js';
import { blockWeek, isDeload, runTarget, todayIso, weekStart } from '../week.js';
import { computeXp, levelInfo } from '../xp.js';
import { bgFor, bgHtml } from '../media.js';
import { toast, burst, buzz, ring, fmtTime, parseTime, dayLabel } from './shared.js';
import { openSwap } from './swap.js';
import { photoHtml, openPhoto } from './photo.js';

const rest = { endsAt: 0, timer: null };
let editing = null;

const BADGE = { beat: ['Beat last', 'ok'], matched: ['Matched', 'muted'], below: ['Below last', 'bad'] };
const range = (lo, hi) => (lo === hi ? `${lo}` : `${lo}–${hi}`);

function buildSlot(slot, entries, cur, workout, meta, deload) {
  const workoutId = workout?.id;
  const curSlot = cur.filter(e => e.slotId === slot.id);
  const exId = resolveExercise(slot, workout?.variants?.[slot.id], curSlot[0]?.exerciseId, meta.slotVariants?.[slot.id], lastVariant(entries, slot.id));
  const ex = EXERCISES[exId];
  const others = curSlot.filter(e => e.exerciseId !== exId).sort((a, b) => a.setIndex - b.setIndex);
  const last = lastSession(entries, exId, workoutId);
  const half = n => (deload ? Math.ceil(n / 2) : n);
  const rows = [];
  let target;
  if (slot.scheme === 'main') {
    target = mainTarget(last, slot, ex, { deload });
    rows.push({ setIndex: 0, setType: 'top', label: 'Top set', lo: slot.repMin, hi: slot.repMax, tw: target?.top.weight });
    const n = target ? target.backoff.sets : half(slot.backoff.sets);
    for (let i = 0; i < n; i++) rows.push({ setIndex: i + 1, setType: 'backoff', label: 'Back-off', lo: slot.backoff.repMin, hi: slot.backoff.repMax, tw: target?.backoff.weight });
  } else {
    target = slot.scheme === 'kb' ? kbTarget(last, slot, { deload }) : doubleTarget(last, slot, ex, { deload });
    const n = target ? target.sets : half(slot.sets);
    for (let i = 0; i < n; i++) rows.push({ setIndex: i, setType: 'work', label: `Set ${i + 1}`, lo: slot.repMin, hi: slot.repMax, tw: target?.weight });
  }
  for (const r of rows) {
    r.last = last?.sets.find(s => s.setIndex === r.setIndex);
    r.entry = curSlot.find(e => e.exerciseId === exId && e.setIndex === r.setIndex);
    if (r.tw == null && r.last) r.tw = r.last.weight;
    if (r.tw == null && r.setType === 'backoff' && rows[0].entry) r.tw = roundTo(rows[0].entry.weight * slot.backoff.pct);
    if (r.tw == null && r.setType === 'work' && r.setIndex > 0 && rows[0].entry) r.tw = rows[0].entry.weight;
    if (r.tw == null && ex.kind === 'bodyweight' && ex.increment === 0) r.tw = 0;
    r.tr = r.last ? (r.tw > r.last.weight ? r.lo : Math.min(r.last.reps + 1, r.hi)) : (r.tw != null ? r.hi : '');
  }
  return { slot, ex, exId, last, target, rows, others };
}

function nextTimeBanner(s) {
  if (!s.rows.every(r => r.entry)) return '';
  const now = { sets: s.rows.map(r => r.entry) };
  if (s.slot.scheme === 'main') {
    const t = mainTarget(now, s.slot, s.ex, {});
    return t.top.weight > now.sets[0].weight ? `Top set hit ${s.slot.repMax}. Next time: ${t.top.weight} lb.` : '';
  }
  if (s.slot.scheme === 'kb') return kbTarget(now, s.slot, {}).moveUp ? 'Every set hit the target. Next time: move up a bell.' : '';
  const t = doubleTarget(now, s.slot, s.ex, {});
  return t.bumped && s.ex.increment ? `Every set hit ${s.slot.repMax}. Next time: ${t.weight} lb.` : t.bumped ? 'Every set hit the top. Make it harder next time.' : '';
}

function rowHtml(s, r, isCur) {
  const unit = s.slot.unit || 'reps';
  const lastTxt = r.last ? `last ${r.last.weight}×${r.last.reps}` : 'no history';
  if (r.entry && !isCur) {
    const b = BADGE[setBadge(r.entry, r.last)];
    const note = rangeNote(r.entry.reps, r.lo, r.hi);
    return `<div class="row done" data-a="edit" data-id="${r.entry.id}"><span class="ok">✓</span>
      <span class="grow"><b>${r.entry.weight}</b> lb × <b>${r.entry.reps}</b>${r.entry.rpe ? ` @${r.entry.rpe}` : ''} <span class="muted">${r.label}${note ? ` · ${note} range` : ''}</span></span>
      ${b ? `<span class="badge ${b[1]}">${b[0]}</span>` : ''}</div>`;
  }
  if (isCur) {
    const w = r.entry ? r.entry.weight : (r.tw ?? '');
    const reps = r.entry ? r.entry.reps : r.tr;
    return `<div class="row cur"><div style="display:flex;justify-content:space-between" class="muted">
      <span>${r.label} · target <b style="color:var(--text)">${range(r.lo, r.hi)} ${unit}</b>${s.slot.perSide ? ' per side' : ''}</span><span>${lastTxt}</span></div>
      <div class="inputs"><input class="num" name="w" inputmode="decimal" value="${w}" placeholder="lb" aria-label="Weight"><span class="unit">lb</span>
      <input class="num" name="r" inputmode="numeric" value="${reps}" placeholder="${unit}" aria-label="${unit}"><span class="unit">${unit}</span>
      ${r.setType === 'top' ? `<input class="num small" name="rpe" inputmode="decimal" value="${r.entry?.rpe ?? 8}" aria-label="RPE"><span class="unit">RPE</span>` : ''}</div>
      <div class="muted" data-note style="margin-top:4px"></div>
      <button class="btn" style="margin-top:8px" data-a="log" data-slot="${s.slot.id}" data-ex="${s.exId}" data-i="${r.setIndex}" data-t="${r.setType}" data-lo="${r.lo}" data-hi="${r.hi}">${r.entry ? 'Save change' : `Log ${r.label.toLowerCase()}`}</button></div>`;
  }
  return `<div class="row future"><span class="grow muted">${r.label} · ${range(r.lo, r.hi)} ${unit}</span><span class="muted">${r.last ? lastTxt : ''}</span></div>`;
}

function cardHtml(s, deload) {
  const editIdx = s.rows.findIndex(r => r.entry && r.entry.id === editing);
  const curIdx = editIdx !== -1 ? editIdx : s.rows.findIndex(r => !r.entry);
  const first = s.rows[0];
  const banner = nextTimeBanner(s);
  return `<div class="card ${s.slot.superset ? 'ss' : ''}">
    <div class="head"><div style="display:flex;gap:10px;align-items:center">${photoHtml(s.exId)}<div><h3>${s.slot.superset ? `<span class="chip">${s.slot.superset}</span> ` : ''}${s.ex.name}</h3>
    <div class="muted">${s.slot.scheme === 'main' ? `Top ${range(first.lo, first.hi)} + ${s.rows.length - 1}× ${range(s.rows[1]?.lo, s.rows[1]?.hi)}` : `${s.rows.length} × ${range(first.lo, first.hi)}`} ${s.slot.unit || 'reps'}${s.slot.perSide ? ' per side' : ''}${deload ? ' · deload' : ''}</div></div></div>
    <button class="chip" data-a="swap" data-slot="${s.slot.id}" data-ex="${s.exId}">⇄ Swap</button></div>
    ${!s.last && !s.rows.some(r => r.entry) ? '<div class="muted accent" style="margin-top:6px">First time: pick a starting weight</div>' : ''}
    ${s.target?.moveUp ? '<div class="banner">You owned this bell last time. Move up a size.</div>' : ''}
    ${s.others.length ? `<div class="muted" style="margin-top:6px">Also logged today: ${[...new Set(s.others.map(o => EXERCISES[o.exerciseId]?.name || o.exerciseId))].join(', ')} · ${s.others.map(o => `${o.weight}×${o.reps}`).join(', ')}</div>` : ''}
    ${s.rows.map((r, i) => rowHtml(s, r, i === curIdx)).join('')}
    ${banner ? `<div class="banner pop">${banner}</div>` : ''}</div>`;
}

function runCard(bw, runs, workout) {
  const t = runTarget(bw);
  const mine = runs.find(r => r.workoutId === workout.id);
  const prev = lastRunAtDistance(runs.filter(r => r.workoutId !== workout.id), t.distanceMi);
  const pace = r => fmtTime(r.timeSec / r.distanceMi);
  return `<div class="card"><div class="head"><div><h3>Run · ${t.distanceMi} mi ${t.type}</h3>
    <div class="muted">${t.type === 'tempo' ? 'Easy first mile, middle mile(s) comfortably hard' : 'Conversational pace'}</div></div><span class="chip">+25 XP</span></div>
    ${prev ? `<div class="muted" style="margin-top:6px">Last ${prev.distanceMi} mi: ${fmtTime(prev.timeSec)} · ${pace(prev)}/mi</div>` : ''}
    ${mine && editing !== 'run' ? `<div class="row done" data-a="editrun"><span class="ok">✓</span><span class="grow"><b>${mine.distanceMi}</b> mi in <b>${fmtTime(mine.timeSec)}</b> · ${pace(mine)}/mi</span></div>`
      : `<div class="row cur"><div class="inputs"><input class="num" name="dist" inputmode="decimal" value="${mine?.distanceMi ?? t.distanceMi}" aria-label="Miles"><span class="unit">mi</span>
      <input class="num" name="time" inputmode="text" value="${mine ? fmtTime(mine.timeSec) : ''}" placeholder="mm:ss" aria-label="Time"><span class="unit">time</span></div>
      <button class="btn" style="margin-top:8px" data-a="saverun">Save run</button></div>`}</div>`;
}

function walkCard(walks, today) {
  const w = walks.find(x => x.date === today);
  return `<div class="card"><div class="head"><div><h3>Walk</h3><div class="muted">1 hour, every other day</div></div><span class="chip">+10 XP</span></div>
    ${w ? `<div class="row done"><span class="ok">✓</span><span class="grow">Walked <b>${w.minutes}</b> min today</span></div>`
      : `<div class="row"><input class="num" name="walk" inputmode="numeric" value="60" aria-label="Minutes"><span class="unit grow">min</span><button class="btn" data-a="walk">Log walk</button></div>`}</div>`;
}

function tickRest() {
  const el = document.getElementById('rest');
  if (!el) return;
  const left = Math.max(0, Math.round((rest.endsAt - Date.now()) / 1000));
  if (!left) { el.hidden = true; if (rest.timer) { clearInterval(rest.timer); rest.timer = null; buzz([200, 100, 200]); toast('Rest done'); } return; }
  el.hidden = false;
  el.querySelector('b').textContent = fmtTime(left);
}
function startRest(sec) {
  rest.endsAt = Date.now() + sec * 1000;
  clearInterval(rest.timer);
  rest.timer = setInterval(tickRest, 500);
  tickRest();
}

export async function renderDay(root, { weekStart: ws, dayId }) {
  const day = dayById(dayId);
  if (!day || !ws) { location.hash = '#/'; return; }
  const today = todayIso();
  let meta = await getMeta();
  if (!meta.blockStart) meta = await setMeta({ blockStart: weekStart(today) });
  const bw = blockWeek(meta.blockStart, ws), deload = isDeload(bw);
  const workout = day.slots.length ? await getOrCreateWorkout(ws, dayId, today, bw) : null;
  const [entries, runs, walks, workouts] = await Promise.all([all('sets'), all('runs'), all('walks'), all('workouts')]);
  const cur = workout ? entries.filter(e => e.workoutId === workout.id) : [];
  const slots = day.slots.map(sl => buildSlot(sl, entries, cur, workout, meta, deload));
  const total = slots.reduce((n, s) => n + s.rows.length, 0), done = slots.reduce((n, s) => n + s.rows.filter(r => r.entry).length, 0);
  const bg = await bgFor(dayId);
  const isThisWeek = ws === weekStart(today);

  root.innerHTML = `<div class="rest" id="rest" hidden><span>Rest <b>0:00</b></span><button class="btn ghost" data-a="skip">Skip</button></div>
    <section class="hero">${bgHtml(bg)}<div class="top"><button class="iconbtn" data-a="home" aria-label="Back to week">‹</button>${workout ? ring(done, total) : ''}</div>
    <div class="muted accent">Week ${bw} of 6${deload ? ' · DELOAD' : ''} · ${dayLabel(ws, day.weekday)}</div><h1>${day.name}</h1><div class="muted">${day.tag}</div></section>
    <div class="wrap">
    ${slots.map(s => cardHtml(s, deload)).join('')}
    ${day.run && workout ? runCard(bw, runs, workout) : ''}
    ${!day.slots.length ? '<div class="card"><h3>Recovery day</h3><div class="muted">Walk, stretch, eat well and sleep. Growth happens today.</div></div>' : ''}
    ${isThisWeek ? walkCard(walks, today) : ''}
    ${workout ? (workout.completedAt
      ? '<div class="card" style="text-align:center"><b class="ok">Workout complete ✓</b><div><button class="chip" data-a="reopen" style="margin-top:8px">Reopen</button></div></div>'
      : `<button class="btn" style="width:100%;margin-top:6px;padding:14px" data-a="finish">Finish workout · +50 XP</button>`) : ''}
    </div>`;
  if (rest.timer) tickRest();

  const xpOf = (e = entries, w = workouts, r = runs, k = walks) => computeXp({ entries: e, workouts: w, runs: r, walks: k });
  const celebrate = (before, after) => {
    if (after > before) toast(`+${after - before} XP`);
    if (levelInfo(after).level > levelInfo(before).level) burst('LEVEL UP', `Level ${levelInfo(after).level}`);
  };
  const rerender = () => renderDay(root, { weekStart: ws, dayId });

  root.oninput = e => {
    const row = e.target.closest('.row.cur');
    if (!row || e.target.name !== 'r') return;
    const btn = row.querySelector('[data-a=log]');
    const n = rangeNote(+e.target.value, +btn.dataset.lo, +btn.dataset.hi);
    row.querySelector('[data-note]').textContent = n === 'below' ? 'Below the range' : n === 'above' ? 'Above the range: add weight next time' : '';
  };
  root.ontouchstart = root.ontouchend = root.onchange = null;
  root.onfocusin = e => { if (e.target.classList.contains('num')) e.target.select(); };
  root.onclick = async e => {
    const b = e.target.closest('[data-a]');
    if (!b) return;
    const a = b.dataset.a;
    if (a === 'home') { location.hash = `#/${ws}`; return; }
    if (a === 'skip') { rest.endsAt = 0; clearInterval(rest.timer); rest.timer = null; tickRest(); return; }
    if (a === 'photo') { openPhoto(b.dataset.ex); return; }
    if (a === 'edit') { editing = b.dataset.id; return rerender(); }
    if (a === 'editrun') { editing = 'run'; return rerender(); }
    if (a === 'swap') {
      const { slot } = slots.find(s => s.slot.id === b.dataset.slot);
      openSwap({ slot, currentId: b.dataset.ex, entries, excludeWorkoutId: workout.id, onPick: async id => {
        await put('workouts', { ...workout, variants: { ...(workout.variants || {}), [slot.id]: id } });
        await setMeta({ slotVariants: { ...(meta.slotVariants || {}), [slot.id]: id } });
        rerender();
      } });
      return;
    }
    if (a === 'log') {
      const row = b.closest('.row');
      const w = parseFloat(row.querySelector('[name=w]').value), r = parseInt(row.querySelector('[name=r]').value, 10);
      const rpeEl = row.querySelector('[name=rpe]'), rpe = rpeEl ? parseFloat(rpeEl.value) : undefined;
      if (!(w >= 0) || !(r > 0)) { toast('Enter weight and reps'); return; }
      const idx = +b.dataset.i;
      const existing = cur.find(x => x.slotId === b.dataset.slot && x.exerciseId === b.dataset.ex && x.setIndex === idx);
      const entry = { id: existing?.id || uid(), workoutId: workout.id, date: existing?.date || today, ts: existing?.ts || Date.now(), dayId,
        slotId: b.dataset.slot, exerciseId: b.dataset.ex, setType: b.dataset.t, setIndex: idx, weight: w, reps: r, ...(rpe >= 0 ? { rpe } : {}) };
      await put('sets', entry);
      buzz(30);
      celebrate(xpOf(), xpOf(upsertEntry(entries, entry)));
      if (entry.setType === 'top') {
        const prev = entries.filter(x => x.exerciseId === entry.exerciseId && x.id !== entry.id && x.setType === 'top');
        const best = Math.max(0, ...prev.map(x => e1rm(x.weight, x.reps)));
        if (prev.length && e1rm(w, r) > best) burst('PR', `${EXERCISES[entry.exerciseId].name} · est. max ${e1rm(w, r)} lb`);
      }
      if (!existing) startRest(entry.setType === 'top' ? 180 : 90);
      editing = null;
      return rerender();
    }
    if (a === 'saverun') {
      const row = b.closest('.row');
      const dist = parseFloat(row.querySelector('[name=dist]').value), sec = parseTime(row.querySelector('[name=time]').value);
      if (!(dist > 0) || !(sec > 0)) { toast('Enter miles and time like 34:10'); return; }
      const old = runs.find(x => x.workoutId === workout.id);
      const run = { id: old?.id || uid(), workoutId: workout.id, date: old?.date || today, distanceMi: dist, timeSec: sec };
      await put('runs', run);
      celebrate(xpOf(), xpOf(entries, workouts, old ? runs : [...runs, run]));
      editing = null;
      return rerender();
    }
    if (a === 'walk') {
      const min = parseInt(root.querySelector('[name=walk]').value, 10);
      if (!(min > 0)) { toast('Enter minutes'); return; }
      const walk = { id: uid(), date: today, minutes: min };
      await put('walks', walk);
      celebrate(xpOf(), xpOf(entries, workouts, runs, [...walks, walk]));
      return rerender();
    }
    if (a === 'finish' || a === 'reopen') {
      const before = xpOf();
      const w = { ...workout, completedAt: a === 'finish' ? Date.now() : undefined };
      await put('workouts', w);
      if (a === 'finish') { celebrate(before, xpOf(entries, workouts.map(x => (x.id === w.id ? w : x)))); location.hash = `#/${ws}`; return; }
      return rerender();
    }
  };
}
