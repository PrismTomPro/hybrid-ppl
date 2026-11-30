// Pure lookups over logged data. History is keyed by exercise, so a substitute's
// numbers follow it to any day or slot it is used in.

/** Most recent workout's sets for an exercise, or null if never done. */
export function lastSession(entries, exerciseId, excludeWorkoutId) {
  let latest = null;
  for (const x of entries) {
    if (x.exerciseId !== exerciseId || x.workoutId === excludeWorkoutId) continue;
    if (!latest || x.ts > latest.ts) latest = x;
  }
  if (!latest) return null;
  const sets = entries
    .filter(x => x.workoutId === latest.workoutId && x.exerciseId === exerciseId)
    .sort((a, b) => a.setIndex - b.setIndex);
  return { workoutId: latest.workoutId, date: latest.date, sets };
}

/** The exercise most recently logged in a slot (the "remembered swap"). */
export function lastVariant(entries, slotId) {
  let latest = null;
  for (const x of entries) if (x.slotId === slotId && (!latest || x.ts > latest.ts)) latest = x;
  return latest ? latest.exerciseId : null;
}

/** Latest run within 0.25 mi of the given distance. */
export function lastRunAtDistance(runs, mi) {
  let best = null;
  for (const r of runs) {
    if (Math.abs(r.distanceMi - mi) > 0.25) continue;
    if (!best || r.date > best.date) best = r;
  }
  return best;
}

/** Replace an entry by id, or append it. */
export function upsertEntry(entries, entry) {
  const i = entries.findIndex(x => x.id === entry.id);
  if (i === -1) return [...entries, entry];
  const out = entries.slice();
  out[i] = entry;
  return out;
}
