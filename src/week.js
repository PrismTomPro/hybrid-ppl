// Calendar, block-week and run math. Dates are 'YYYY-MM-DD' strings handled in UTC.
import { DAYS } from './program.js';

const toMs = iso => Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10));
const toIso = ms => new Date(ms).toISOString().slice(0, 10);
const DAY = 86400000;

export const addDays = (iso, n) => toIso(toMs(iso) + n * DAY);
export const daysBetween = (a, b) => Math.round((toMs(b) - toMs(a)) / DAY);
export const todayIso = () => { const d = new Date(); return toIso(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())); };

export function weekStart(iso) {
  const dow = new Date(toMs(iso)).getUTCDay(); // 0 = Sunday
  return addDays(iso, -((dow + 6) % 7));
}

export function blockWeek(blockStartIso, iso) {
  const w = Math.floor(daysBetween(weekStart(blockStartIso), weekStart(iso)) / 7);
  return ((w % 6) + 6) % 6 + 1;
}

export const isDeload = week => week === 6;

const RUNS = { 1: [3, 'easy'], 2: [4, 'easy'], 3: [5, 'easy'], 4: [3, 'tempo'], 5: [4, 'easy'], 6: [3, 'easy'] };
export const runTarget = week => ({ distanceMi: RUNS[week][0], type: RUNS[week][1] });

/** Status of every day in a week: done | next | upcoming | missed | rest. */
export function dayStatuses(weekStartIso, workouts, today) {
  const todayIdx = daysBetween(weekStartIso, today);
  const done = id => workouts.some(w => w.weekStart === weekStartIso && w.dayId === id && w.completedAt);
  const out = {};
  let nextGiven = todayIdx > 6 || todayIdx < 0;
  for (const d of DAYS) {
    if (!d.slots.length) out[d.id] = 'rest';
    else if (done(d.id)) out[d.id] = 'done';
    else if (!nextGiven) { out[d.id] = 'next'; nextGiven = true; }
    else out[d.id] = d.weekday < todayIdx ? 'missed' : 'upcoming';
  }
  return out;
}
