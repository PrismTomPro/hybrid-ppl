// Progression rules from the spec. All pure; `last` is a lastSession() result.

export const e1rm = (weight, reps) => Math.round(weight * (1 + reps / 30) * 10) / 10;
export const roundTo = (weight, step = 5) => Math.round(weight / step) * step;

const halve = n => Math.ceil(n / 2);

/** Main lifts: one top set + back-offs at slot.backoff.pct of the top weight. */
export function mainTarget(last, slot, exercise, { deload } = {}) {
  if (!last) return null;
  const t = last.sets.find(x => x.setType === 'top') || last.sets[0];
  let weight;
  if (deload) weight = roundTo(t.weight * 0.85);
  else if (t.rpe >= 10 || t.reps < slot.repMin) weight = roundTo(t.weight * 0.925);
  else if (t.reps >= slot.repMax && (t.rpe == null || t.rpe <= 8)) weight = t.weight + exercise.increment;
  else weight = t.weight;
  const b = slot.backoff;
  return {
    top: { weight, repMin: slot.repMin, repMax: slot.repMax, rpe: 8 },
    backoff: { weight: roundTo(weight * b.pct), sets: deload ? halve(b.sets) : b.sets, repMin: b.repMin, repMax: b.repMax },
  };
}

const allAtTop = (last, slot) => last.sets.length >= slot.sets && last.sets.every(x => x.reps >= slot.repMax);

/** Double progression: every prescribed set at the top of the range -> add weight. */
export function doubleTarget(last, slot, exercise, { deload } = {}) {
  if (!last) return null;
  const bumped = !deload && allAtTop(last, slot);
  const base = last.sets[0].weight;
  return { weight: bumped ? base + exercise.increment : base, sets: deload ? halve(slot.sets) : slot.sets, repMin: slot.repMin, repMax: slot.repMax, bumped };
}

/** Kettlebells: same bell; suggest the next bell up once every set hits the target. */
export function kbTarget(last, slot, { deload } = {}) {
  if (!last) return null;
  return { weight: last.sets[0].weight, sets: deload ? halve(slot.sets) : slot.sets, repMin: slot.repMin, repMax: slot.repMax, moveUp: !deload && allAtTop(last, slot) };
}

/** Compare a logged set with the same set last time. */
export function setBadge(entry, lastSet) {
  if (!lastSet) return null;
  if (entry.weight > lastSet.weight || (entry.weight === lastSet.weight && entry.reps > lastSet.reps)) return 'beat';
  if (entry.weight === lastSet.weight && entry.reps === lastSet.reps) return 'matched';
  return 'below';
}

export function rangeNote(reps, repMin, repMax) {
  if (reps < repMin) return 'below';
  if (reps > repMax) return 'above';
  return null;
}
