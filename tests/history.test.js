import { test } from 'node:test';
import assert from 'node:assert/strict';
import { lastSession, lastVariant, lastRunAtDistance, upsertEntry } from '../src/history.js';

const e = (id, workoutId, ts, slotId, exerciseId, setIndex, weight, reps) =>
  ({ id, workoutId, date: '2026-11-' + String(ts).padStart(2, '0'), ts, dayId: 'x', slotId, exerciseId, setType: 'work', setIndex, weight, reps });

const entries = [
  e('a1', 'w1', 1, 'push-db', 'flat-db-press', 0, 75, 10),
  e('b2', 'w2', 8, 'push-db', 'flat-db-press', 1, 80, 9),
  e('b1', 'w2', 8, 'push-db', 'flat-db-press', 0, 80, 10),
  e('c1', 'w3', 9, 'legs-press', 'hack-squat', 0, 270, 9),
  e('d1', 'w4', 15, 'push-db', 'machine-chest-press', 0, 180, 10),
];

test('lastSession returns null for an exercise never logged', () => {
  assert.equal(lastSession(entries, 'smith-low-incline-press'), null);
});

test('lastSession returns the most recent workout sets for that exercise, sorted by setIndex', () => {
  const s = lastSession(entries, 'flat-db-press');
  assert.equal(s.workoutId, 'w2');
  assert.deepEqual(s.sets.map(x => [x.setIndex, x.weight, x.reps]), [[0, 80, 10], [1, 80, 9]]);
});

test('lastSession finds an exercise logged under a different slot/day', () => {
  const s = lastSession(entries, 'hack-squat');
  assert.equal(s.sets[0].slotId, 'legs-press');
  assert.equal(s.sets[0].weight, 270);
});

test('lastSession skips excludeWorkoutId', () => {
  assert.equal(lastSession(entries, 'flat-db-press', 'w2').workoutId, 'w1');
});

test('lastVariant returns the exercise most recently used in that slot, independent of other slots', () => {
  assert.equal(lastVariant(entries, 'push-db'), 'machine-chest-press');
  assert.equal(lastVariant(entries, 'legs-press'), 'hack-squat');
  assert.equal(lastVariant(entries, 'legs-squat'), null);
});

test('upsertEntry with an existing id replaces it, and lastSession then returns the corrected weight', () => {
  const typo = upsertEntry(entries, { ...entries[2], weight: 2050 });
  assert.equal(lastSession(typo, 'flat-db-press').sets[0].weight, 2050);
  const fixed = upsertEntry(typo, { ...entries[2], weight: 205 });
  assert.equal(fixed.length, entries.length);
  assert.equal(lastSession(fixed, 'flat-db-press').sets[0].weight, 205);
  assert.equal(upsertEntry(entries, e('n', 'w5', 20, 's', 'x', 0, 1, 1)).length, entries.length + 1);
});

test('lastRunAtDistance matches 4.1 to a 4 mi query and ignores 5 mi runs', () => {
  const runs = [
    { id: 'r1', date: '2026-11-04', distanceMi: 4.1, timeSec: 2100 },
    { id: 'r2', date: '2026-11-11', distanceMi: 5, timeSec: 2700 },
    { id: 'r0', date: '2026-10-28', distanceMi: 4, timeSec: 2200 },
  ];
  assert.equal(lastRunAtDistance(runs, 4).id, 'r1');
  assert.equal(lastRunAtDistance(runs, 3), null);
});
