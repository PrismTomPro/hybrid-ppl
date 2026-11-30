// Calendar math for a rolling cycle (one pass through DAYS, 8 days), block cycles and runs.
// Dates are 'YYYY-MM-DD' strings handled in UTC. Workouts store their cycle start in `weekStart`.
import { DAYS } from './program.js';

const toMs = iso => Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10));
const toIso = ms => new Date(ms).toISOString().slice(0, 10);
const DAY = 86400000;

export const CYCLE_LEN = DAYS.length;
export const addDays = (iso, n) => toIso(toMs(iso) + n * DAY);
export const daysBetween = (a, b) => Math.round((toMs(b) - toMs(a)) / DAY);
export const weekdayOf = iso => (new Date(toMs(iso)).getUTCDay() + 6) % 7; // 0 = Monday
export const todayIso = () => { const d = new Date(); return toIso(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())); };

/** Monday of the calendar week (kept for older data). */
export const weekStart = iso => addDays(iso, -weekdayOf(iso));

/** First day of the cycle that contains `iso`, counting 8-day cycles from the block start. */
export function cycleStart(blockStartIso, iso) {
  return addDays(blockStartIso, Math.floor(daysBetween(blockStartIso, iso) / CYCLE_LEN) * CYCLE_LEN);
}

/** 1..6: which cycle of the 6-cycle block a cycle start falls in. */
export function blockCycle(blockStartIso, iso) {
  const n = Math.floor(daysBetween(blockStartIso, iso) / CYCLE_LEN);
  return ((n % 6) + 6) % 6 + 1;
}

export const isDeload = cycle => cycle === 6;

const RUNS = { 1: [3, 'easy'], 2: [4, 'easy'], 3: [5, 'easy'], 4: [3, 'tempo'], 5: [4, 'easy'], 6: [3, 'easy'] };
export const runTarget = cycle => ({ distanceMi: RUNS[cycle][0], type: RUNS[cycle][1] });

/** Status of every day in a cycle: done | next | upcoming | missed | rest. */
export function dayStatuses(cycleStartIso, workouts, today) {
  const todayIdx = daysBetween(cycleStartIso, today);
  const done = id => workouts.some(w => w.weekStart === cycleStartIso && w.dayId === id && w.completedAt);
  const out = {};
  let nextGiven = todayIdx >= CYCLE_LEN || todayIdx < 0;
  for (const d of DAYS) {
    if (done(d.id)) out[d.id] = 'done';
    else if (!d.slots.length) out[d.id] = 'rest';
    else if (!nextGiven) { out[d.id] = 'next'; nextGiven = true; }
    else out[d.id] = d.pos < todayIdx ? 'missed' : 'upcoming';
  }
  return out;
}
