// Workout screen: top bar (clock, set count, end), lettered series with a set table, bottom controls.
import { EXERCISES, dayById, resolveExercise } from '../program.js';
import { all, put, getMeta, setMeta, getOrCreateWorkout, uid } from '../db.js';
import { lastSession, lastVariant, lastRunAtDistance, upsertEntry } from '../history.js';
import { mainTarget, doubleTarget, kbTarget, setBadge, rangeNote, e1rm, roundTo } from '../progression.js';
import { blockCycle, cycleStart, isDeload, runTarget, todayIso } from '../week.js';
import { computeXp, levelInfo } from '../xp.js';
import { toast, burst, buzz, fmtTime, parseTime, dayLabel, sheet, shortDate } from './shared.js';
import { openSwap } from './swap.js';
import { photoHtml, openPhoto, openTip } from './photo.js';
import { ICON } from './home.js';

const rest = { endsAt: 0, timer: null };
const view = { key: null, open: 0 };
let clockTimer = null;

const range = (lo, hi) => (lo === hi ? `${lo}` : `${lo}–${hi}`);
const restFor = r => (r.setType === 'top' ? 180 : 90);
const restLabel = s => (s >= 120 ? `${s / 60}m` : `${s}s`);
const CHECK = '<svg viewBox="0 0 24 24" width="20" height="20"><path d="M6 12.5l4 4L18 8" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const CTL = {
  prev: '<svg viewBox="0 0 24 24" width="28" height="28"><path d="M6 5v14M19 5L9 12l10 7z" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>',
  next: '<svg viewBox="0 0 24 24" width="28" height="28"><path d="M18 5v14M5 5l10 7-10 7z" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>',
  pause: '<svg viewBox="0 0 24 24" width="30" height="30"><rect x="6" y="4" width="4" height="16" rx="1.5" fill="currentColor"/><rect x="14" y="4" width="4" height="16" rx="1.5" fill="currentColor"/></svg>',
  play: '<svg viewBox="0 0 24 24" width="30" height="30"><path d="M7 4l13 8-13 8z" fill="currentColor"/></svg>',
  info: '<svg viewBox="0 0 24 24" width="28" height="28"><circle cx="12" cy="12" r="10" fill="currentColor"/><path d="M12 11v6M12 7.5v.5" stroke="#111" stroke-width="2.6" stroke-linecap="round"/></svg>',
};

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
    rows.push({ setIndex: 0, setType: 'top', label: 'Top', lo: slot.repMin, hi: slot.repMax, tw: target?.top.weight });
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

function nextTime(s) {
  if (!s.rows.every(r => r.entry)) return '';
  const now = { sets: s.rows.map(r => r.entry) };
  if (s.slot.scheme === 'main') {
    const t = mainTarget(now, s.slot, s.ex, {});
    return t.top.weight > now.sets[0].weight ? `Top set hit ${s.slot.repMax} · next time ${t.top.weight} lb` : '';
  }
  if (s.slot.scheme === 'kb') return kbTarget(now, s.slot, {}).moveUp ? 'Every set hit the target · move up a bell next time' : '';
  const t = doubleTarget(now, s.slot, s.ex, {});
  return t.bumped ? (s.ex.increment ? `Every set hit ${s.slot.repMax} · next time ${t.weight} lb` : 'Every set hit the top · make it harder next time') : '';
}

function stripText(s, entries, deload) {
  const nt = nextTime(s);
  if (nt) return ['good', nt];
  if (s.others.length) return ['', `Also logged today: ${EXERCISES[s.others[0].exerciseId]?.name || ''} ${s.others.map(o => `${o.weight}×${o.reps}`).join(', ')}`];
  if (s.target?.moveUp) return ['good', 'You owned this bell last time · move up a size'];
  if (!s.last && !s.rows.some(r => r.entry)) return ['', 'First time · pick a starting weight'];
  const mine = entries.filter(e => e.exerciseId === s.exId);
  const best = mine.reduce((b, e) => (!b || e.weight > b.weight || (e.weight === b.weight && e.reps > b.reps) ? e : b), null);
  const txt = best ? `Max weight logged · <b>${best.weight}×${best.reps}</b>${s.slot.scheme === 'main' ? ` · est. max ${e1rm(best.weight, best.reps)}` : ''}` : 'Max weight logged · 0';
  return ['', (deload ? 'Deload week · lighter and fewer sets · ' : '') + txt];
}

function rowHtml(s, r, isCur) {
  const e = r.entry, main = s.slot.scheme === 'main';
  const badge = e ? setBadge(e, r.last) || 'matched' : '';
  const off = e && rangeNote(e.reps, r.lo, r.hi) ? 'off' : '';
  return `<tr class="${isCur ? 'cur' : ''} ${e ? `done ${badge}` : ''}">
    <td><input class="cell ${off}" name="r" inputmode="numeric" value="${e ? e.reps : r.tr}" placeholder="${range(r.lo, r.hi)}" aria-label="Reps"></td>
    <td><input class="cell" name="w" inputmode="decimal" value="${e ? e.weight : (r.tw ?? '')}" placeholder="--lb" aria-label="Weight"></td>
    ${main ? `<td>${r.setType === 'top' ? `<input class="cell sm" name="rpe" inputmode="decimal" value="${e?.rpe ?? 8}" aria-label="RPE">` : '<span class="muted">·</span>'}</td>` : ''}
    <td class="restc">${restLabel(restFor(r))}</td>
    <td><button class="logck" data-a="log" data-slot="${s.slot.id}" data-ex="${s.exId}" data-i="${r.setIndex}" data-t="${r.setType}" aria-label="Log ${r.label}">${CHECK}</button></td></tr>`;
}

function seriesHtml(s, idx, label, isOpen) {
  const done = s.rows.filter(r => r.entry).length;
  const unit = s.slot.unit === 'yd' ? 'Yards' : 'Reps';
  const reps = s.rows.map(r => `<span class="${r.entry ? 'on' : ''}">${r.entry ? r.entry.reps : range(r.lo, r.hi)}</span>`).join('');
  const head = `<div class="serlbl">${label} SERIES ${isOpen ? '<span class="chev">›››</span>' : ''}<span class="sercount ${done === s.rows.length ? 'ok' : ''}">${done}/${s.rows.length}</span></div>
    <div class="exhead">${photoHtml(s.exId, 'lg')}<div class="exmeta" data-a="open" data-i="${idx}"><h3>${s.ex.name}</h3>
    <div class="reps"><span class="muted">${unit}:</span>${reps}${s.slot.perSide ? '<span class="muted">per side</span>' : ''}</div></div></div>`;
  if (!isOpen) return `<section class="ser" data-a="open" data-i="${idx}">${head}</section>`;
  const curIdx = s.rows.findIndex(r => !r.entry);
  const [tone, strip] = s.strip;
  return `<section class="ser open" id="ser-${idx}">${head}
    <div class="pills"><button data-a="tip" data-ex="${s.exId}">💡 Tip</button><button data-a="hist" data-ex="${s.exId}">History</button>
    <button data-a="prs" data-ex="${s.exId}">PRs</button><button data-a="swap" data-slot="${s.slot.id}" data-ex="${s.exId}">⇅ Swap</button></div>
    <div class="hstrip ${tone}">${strip}</div>
    <table class="sets"><thead><tr><th>${unit}</th><th>Weight</th>${s.slot.scheme === 'main' ? '<th>RPE</th>' : ''}<th>Rest</th><th>Log it</th></tr></thead>
    <tbody>${s.rows.map((r, j) => rowHtml(s, r, j === curIdx)).join('')}</tbody></table></section>`;
}

function runHtml(idx, isOpen, bw, runs, workout) {
  const t = runTarget(bw), mine = runs.find(r => r.workoutId === workout.id);
  const prev = lastRunAtDistance(runs.filter(r => r.workoutId !== workout.id), t.distanceMi);
  const pace = r => `${fmtTime(r.timeSec / r.distanceMi)}/mi`;
  const head = `<div class="serlbl">RUN ${isOpen ? '<span class="chev">›››</span>' : ''}<span class="sercount ${mine ? 'ok' : ''}">${mine ? 1 : 0}/1</span></div>
    <div class="exhead"><span class="exph lg"><img src="img/bg/run.jpg" alt=""></span><div class="exmeta" data-a="open" data-i="${idx}"><h3>Run · ${t.distanceMi} mi</h3>
    <div class="reps"><span class="muted">${t.type === 'tempo' ? 'Tempo: middle miles comfortably hard' : 'Easy, conversational pace'}</span></div></div></div>`;
  if (!isOpen) return `<section class="ser" data-a="open" data-i="${idx}">${head}</section>`;
  return `<section class="ser open" id="ser-${idx}">${head}
    <div class="hstrip">${prev ? `Last ${prev.distanceMi} mi · <b>${fmtTime(prev.timeSec)}</b> · ${pace(prev)}` : 'First run at this distance'}</div>
    <table class="sets"><thead><tr><th>Miles</th><th>Time</th><th>Pace</th><th>Log it</th></tr></thead><tbody>
    <tr class="${mine ? 'done beat' : 'cur'}"><td><input class="cell" name="dist" inputmode="decimal" value="${mine?.distanceMi ?? t.distanceMi}" aria-label="Miles"></td>
    <td><input class="cell" name="time" inputmode="text" value="${mine ? fmtTime(mine.timeSec) : ''}" placeholder="mm:ss" aria-label="Time"></td>
    <td class="restc">${mine ? pace(mine).replace('/mi', '') : '–'}</td><td><button class="logck" data-a="saverun" aria-label="Log run">${CHECK}</button></td></tr></tbody></table></section>`;
}

function walkHtml(walks, today) {
  const w = walks.find(x => x.date === today);
  return `<section class="ser open"><div class="serlbl">WALK <span class="sercount ${w ? 'ok' : ''}">${w ? 1 : 0}/1</span></div>
    <table class="sets"><thead><tr><th>Minutes</th><th></th><th></th><th>Log it</th></tr></thead><tbody>
    <tr class="${w ? 'done beat' : ''}"><td><input class="cell" name="walk" inputmode="numeric" value="${w ? w.minutes : 60}" aria-label="Minutes"></td><td></td>
    <td class="restc muted">every other day</td><td><button class="logck" data-a="${w ? '' : 'walk'}" aria-label="Log walk">${CHECK}</button></td></tr></tbody></table></section>`;
}

function elapsed(w) {
  if (!w?.startedAt) return 0;
  const end = w.completedAt || w.pausedAt || Date.now();
  return Math.max(0, end - w.startedAt - (w.pausedMs || 0));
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

export async function renderDay(root, { weekStart: ws, dayId }, opts = {}) {
  const day = dayById(dayId);
  if (!day || !ws) { location.hash = '#/'; return; }
  const today = todayIso();
  let meta = await getMeta();
  if (!meta.blockStart) meta = await setMeta({ blockStart: today });
  const bw = blockCycle(meta.blockStart, ws), deload = isDeload(bw);
  let workout = day.slots.length || day.run ? await getOrCreateWorkout(ws, dayId, today, bw) : null;
  const [entries, runs, walks, workouts] = await Promise.all([all('sets'), all('runs'), all('walks'), all('workouts')]);
  const cur = workout ? entries.filter(e => e.workoutId === workout.id) : [];
  const slots = day.slots.map(sl => buildSlot(sl, entries, cur, workout, meta, deload));
  slots.forEach(s => { s.strip = stripText(s, entries, deload); });
  const total = slots.reduce((n, s) => n + s.rows.length, 0), done = slots.reduce((n, s) => n + s.rows.filter(r => r.entry).length, 0);
  const isThisWeek = ws === cycleStart(meta.blockStart, today);
  const runIdx = day.run && workout ? slots.length : -1;
  const count = slots.length + (runIdx >= 0 ? 1 : 0);
  const key = `${ws}/${dayId}`;
  if (view.key !== key) { view.key = key; const f = slots.findIndex(s => s.rows.some(r => !r.entry)); view.open = f === -1 ? 0 : f; }

  let letter = -1;
  const series = slots.map((s, i) => {
    if (s.slot.superset !== 'A2') letter++;
    const L = 'ABCDEFGHIJKL'[letter];
    return seriesHtml(s, i, s.slot.superset ? `${L}${s.slot.superset[1]}` : L, view.open === i);
  });
  if (runIdx >= 0) series.push(runHtml(runIdx, view.open === runIdx, bw, runs, workout));

  root.innerHTML = `<div class="wtop"><button class="back" data-a="home" aria-label="Back to week">${ICON.left}</button>
      <span id="clock" class="clock">${fmtTime(elapsed(workout) / 1000)}</span>${workout ? `<span class="sep"></span><span>${total ? `Set ${Math.min(done + 1, total)}/${total}` : 'Run day'}</span>` : ''}
      ${workout ? `<button class="endbtn" data-a="${workout.completedAt ? 'home' : 'finish'}">${workout.completedAt ? 'Done ✓' : 'End workout'}</button>` : ''}</div>
    <div class="wprog"><i style="width:${total ? (done / total) * 100 : 0}%"></i></div>
    <div class="wtitle"><b>${day.name}</b> · Cycle ${bw}${deload ? ' · deload' : ''} · ${dayLabel(ws, day.pos)}${workout?.completedAt ? ' · <span class="ok">completed</span>' : ''}</div>
    ${series.join('')}
    ${!day.slots.length && !day.run ? '<section class="ser"><div class="serlbl">REST DAY</div><div class="muted" style="padding:4px 0 8px">Walk, stretch, eat well and sleep. Growth happens today.</div></section>' : ''}
    ${isThisWeek ? walkHtml(walks, today) : ''}
    <div class="restcpill" id="rest" hidden>Rest <b>0:00</b><button data-a="skip">Skip</button></div>
    ${workout ? `<nav class="wctl"><button data-a="prev" aria-label="Previous exercise">${CTL.prev}</button>
      <button data-a="pause" aria-label="${workout.pausedAt ? 'Resume' : 'Pause'} workout clock">${workout.pausedAt || !workout.startedAt ? CTL.play : CTL.pause}</button>
      <button data-a="next" aria-label="Next exercise">${CTL.next}</button>
      <button data-a="tipcur" aria-label="Form tip">${CTL.info}</button></nav>` : ''}`;
  if (rest.timer) tickRest();
  if (opts.scroll) document.getElementById(`ser-${view.open}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  clearInterval(clockTimer);
  if (workout?.startedAt && !workout.completedAt) {
    clockTimer = setInterval(() => {
      const el = document.getElementById('clock');
      if (!el) { clearInterval(clockTimer); return; }
      el.textContent = fmtTime(elapsed(workout) / 1000);
    }, 1000);
  }

  const xpOf = (e = entries, w = workouts, r = runs, k = walks) => computeXp({ entries: e, workouts: w, runs: r, walks: k });
  const celebrate = (before, after) => {
    if (after > before) toast(`+${after - before} XP`);
    if (levelInfo(after).level > levelInfo(before).level) burst('LEVEL UP', `Level ${levelInfo(after).level}`);
  };
  const rerender = o => renderDay(root, { weekStart: ws, dayId }, o);
  const save = async patch => { workout = { ...workout, ...patch }; await put('workouts', workout); };
  const openAt = i => { view.open = Math.max(0, Math.min(count - 1, i)); rerender({ scroll: true }); };

  root.ontouchstart = root.ontouchend = root.onchange = root.oninput = null;
  root.onfocusin = e => { if (e.target.classList.contains('cell')) e.target.select(); };
  root.onclick = async e => {
    const b = e.target.closest('[data-a]');
    if (!b || !b.dataset.a) return;
    const a = b.dataset.a;
    if (a === 'home') { location.hash = `#/${ws}`; return; }
    if (a === 'skip') { rest.endsAt = 0; clearInterval(rest.timer); rest.timer = null; tickRest(); return; }
    if (a === 'open') { const i = +b.dataset.i; if (i !== view.open) openAt(i); return; }
    if (a === 'prev') return openAt(view.open - 1);
    if (a === 'next') return openAt(view.open + 1);
    if (a === 'photo') { openPhoto(b.dataset.ex); return; }
    if (a === 'tip') { openTip(b.dataset.ex); return; }
    if (a === 'tipcur') { const s = slots[view.open]; if (s) openTip(s.exId); return; }
    if (a === 'hist') {
      const mine = entries.filter(x => x.exerciseId === b.dataset.ex), byW = {};
      for (const x of mine) (byW[x.workoutId] ||= []).push(x);
      const rows = Object.values(byW).sort((p, q) => q[0].ts - p[0].ts).slice(0, 8)
        .map(g => `<div class="field"><span class="muted">${shortDate(g[0].date)}</span><span>${g.sort((p, q) => p.setIndex - q.setIndex).map(x => `${x.weight}×${x.reps}`).join(' · ')}</span></div>`).join('');
      sheet(`History · ${EXERCISES[b.dataset.ex].name}`, rows || '<div class="muted">Nothing logged yet.</div>');
      return;
    }
    if (a === 'prs') {
      const mine = entries.filter(x => x.exerciseId === b.dataset.ex);
      if (!mine.length) { sheet(`PRs · ${EXERCISES[b.dataset.ex].name}`, '<div class="muted">Log a set to start your records.</div>'); return; }
      const heavy = mine.reduce((p, x) => (x.weight > p.weight || (x.weight === p.weight && x.reps > p.reps) ? x : p));
      const best = mine.reduce((p, x) => (e1rm(x.weight, x.reps) > e1rm(p.weight, p.reps) ? x : p));
      const reps = mine.reduce((p, x) => (x.reps > p.reps ? x : p));
      sheet(`PRs · ${EXERCISES[b.dataset.ex].name}`, `<div class="field"><span>Heaviest</span><b>${heavy.weight} × ${heavy.reps}</b></div>
        <div class="field"><span>Est. max</span><b>${e1rm(best.weight, best.reps)} lb</b></div><div class="field"><span>Most reps</span><b>${reps.reps} @ ${reps.weight}</b></div>
        <div class="field"><span>Sets logged</span><b>${mine.length}</b></div>`);
      return;
    }
    if (a === 'swap') {
      const { slot } = slots.find(s => s.slot.id === b.dataset.slot);
      openSwap({ slot, currentId: b.dataset.ex, entries, excludeWorkoutId: workout.id, onPick: async id => {
        await save({ variants: { ...(workout.variants || {}), [slot.id]: id } });
        await setMeta({ slotVariants: { ...(meta.slotVariants || {}), [slot.id]: id } });
        rerender();
      } });
      return;
    }
    if (a === 'pause') {
      if (!workout.startedAt) await save({ startedAt: Date.now() });
      else if (workout.pausedAt) await save({ pausedMs: (workout.pausedMs || 0) + Date.now() - workout.pausedAt, pausedAt: null });
      else await save({ pausedAt: Date.now() });
      return rerender();
    }
    if (a === 'log') {
      const row = b.closest('tr');
      const w = parseFloat(row.querySelector('[name=w]').value), r = parseInt(row.querySelector('[name=r]').value, 10);
      const rpeEl = row.querySelector('[name=rpe]'), rpe = rpeEl ? parseFloat(rpeEl.value) : undefined;
      if (!(w >= 0) || !(r > 0)) { toast('Enter reps and weight'); return; }
      const idx = +b.dataset.i;
      const existing = cur.find(x => x.slotId === b.dataset.slot && x.exerciseId === b.dataset.ex && x.setIndex === idx);
      if (existing && existing.weight === w && existing.reps === r && existing.rpe === rpe) return;
      const entry = { id: existing?.id || uid(), workoutId: workout.id, date: existing?.date || today, ts: existing?.ts || Date.now(), dayId,
        slotId: b.dataset.slot, exerciseId: b.dataset.ex, setType: b.dataset.t, setIndex: idx, weight: w, reps: r, ...(rpe >= 0 ? { rpe } : {}) };
      b.disabled = true;
      await put('sets', entry);
      if (!workout.startedAt) await save({ startedAt: Date.now() });
      buzz(30);
      celebrate(xpOf(), xpOf(upsertEntry(entries, entry)));
      if (entry.setType === 'top') {
        const prev = entries.filter(x => x.exerciseId === entry.exerciseId && x.id !== entry.id && x.setType === 'top');
        const best = Math.max(0, ...prev.map(x => e1rm(x.weight, x.reps)));
        if (prev.length && e1rm(w, r) > best) burst('PR', `${EXERCISES[entry.exerciseId].name} · est. max ${e1rm(w, r)} lb`);
      }
      if (!existing) startRest(entry.setType === 'top' ? 180 : 90);
      const s = slots.find(x => x.slot.id === entry.slotId);
      const nowDone = s.rows.every(rr => rr.entry || rr.setIndex === idx);
      if (!existing && nowDone) {
        const nextIdx = slots.findIndex((x, i) => i > view.open && x.rows.some(rr => !rr.entry));
        if (nextIdx !== -1) { view.open = nextIdx; return rerender({ scroll: true }); }
        if (runIdx >= 0) { view.open = runIdx; return rerender({ scroll: true }); }
      }
      return rerender();
    }
    if (a === 'saverun') {
      const row = b.closest('tr');
      const dist = parseFloat(row.querySelector('[name=dist]').value), sec = parseTime(row.querySelector('[name=time]').value);
      if (!(dist > 0) || !(sec > 0)) { toast('Enter miles and time like 34:10'); return; }
      const old = runs.find(x => x.workoutId === workout.id);
      const run = { id: old?.id || uid(), workoutId: workout.id, date: old?.date || today, distanceMi: dist, timeSec: sec };
      await put('runs', run);
      celebrate(xpOf(), xpOf(entries, workouts, old ? runs : [...runs, run]));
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
    if (a === 'finish') {
      if (total && !done && !confirm('No sets logged yet. End this workout anyway?')) return;
      if (done && done < total && !confirm(`End workout with ${done} of ${total} sets logged?`)) return;
      const before = xpOf();
      const fin = { ...workout, completedAt: Date.now(), pausedAt: null, pausedMs: (workout.pausedMs || 0) + (workout.pausedAt ? Date.now() - workout.pausedAt : 0) };
      await put('workouts', fin);
      celebrate(before, xpOf(entries, workouts.map(x => (x.id === fin.id ? fin : x))));
      location.hash = `#/${ws}`;
    }
  };
}
