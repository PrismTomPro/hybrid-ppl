// Game layer: XP is always recomputed from the log, so it can never drift.
import { setBadge } from './progression.js';
import { addDays, cycleStart, CYCLE_LEN } from './week.js';
import { DAYS } from './program.js';

export const XP = { set: 10, beat: 25, workout: 50, run: 25, walk: 10, perLevel: 500 };

/** XP earned by one workout's sets for one exercise, compared with that exercise's previous workout. */
export function setsXp(sets, prevSets = []) {
  const prev = new Map(prevSets.map(s => [s.setIndex, s]));
  return sets.reduce((xp, s) => xp + XP.set + (setBadge(s, prev.get(s.setIndex)) === 'beat' ? XP.beat : 0), 0);
}

export function computeXp({ entries, workouts, runs = [], walks = [] }) {
  const byEx = new Map();
  for (const e of entries) {
    if (!byEx.has(e.exerciseId)) byEx.set(e.exerciseId, new Map());
    const g = byEx.get(e.exerciseId);
    if (!g.has(e.workoutId)) g.set(e.workoutId, []);
    g.get(e.workoutId).push(e);
  }
  let xp = 0;
  for (const groups of byEx.values()) {
    const ordered = [...groups.values()].sort((a, b) => Math.min(...a.map(x => x.ts)) - Math.min(...b.map(x => x.ts)));
    ordered.forEach((sets, i) => { xp += setsXp(sets, ordered[i - 1]); });
  }
  xp += workouts.filter(w => w.completedAt).length * XP.workout;
  return xp + runs.length * XP.run + walks.length * XP.walk;
}

export const levelInfo = xp => ({ level: Math.floor(xp / XP.perLevel) + 1, into: xp % XP.perLevel, next: XP.perLevel });

/** Consecutive cycles (counting back from the current one) with at least 5 training days completed. */
export function streak(workouts, today, blockStart) {
  const training = new Set(DAYS.filter(d => d.slots.length).map(d => d.id));
  const count = cs => workouts.filter(w => w.weekStart === cs && w.completedAt && training.has(w.dayId)).length;
  let cs = cycleStart(blockStart, today), n = 0;
  if (count(cs) >= 5) n++;
  for (cs = addDays(cs, -CYCLE_LEN); count(cs) >= 5; cs = addDays(cs, -CYCLE_LEN)) n++;
  return n;
}
