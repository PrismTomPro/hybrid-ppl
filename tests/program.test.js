import { test } from 'node:test';
import assert from 'node:assert/strict';
import { EXERCISES, DAYS, BANNED, dayById, slotById, resolveExercise } from '../src/program.js';

const allSlots = () => DAYS.flatMap(d => d.slots.map(s => ({ day: d, slot: s })));

test('the cycle is Legs, Push, KB A, Rest+Run, Pull, Shoulders & Arms, KB B, Rest', () => {
  assert.deepEqual(DAYS.map(d => d.id), ['legs', 'push', 'kbA', 'restRun', 'pull', 'arms', 'kbB', 'rest']);
  assert.deepEqual(DAYS.map(d => d.pos), [0, 1, 2, 3, 4, 5, 6, 7]);
  assert.equal(dayById('restRun').slots.length, 0);
  assert.equal(dayById('rest').slots.length, 0);
});

test('every slot has 3 or 4 options (main + 2-3 subs) and every option exists in EXERCISES', () => {
  for (const { slot } of allSlots()) {
    assert.ok(slot.options.length >= 3 && slot.options.length <= 4, `${slot.id} has ${slot.options.length} options`);
    for (const id of slot.options) assert.ok(EXERCISES[id], `${slot.id}: unknown exercise ${id}`);
  }
});

test('no option anywhere is in BANNED', () => {
  for (const { slot } of allSlots()) for (const id of slot.options) assert.ok(!BANNED.includes(id), `${slot.id} offers ${id}`);
  for (const id of BANNED) assert.equal(EXERCISES[id], undefined);
});

test('slot ids are unique across all days', () => {
  const ids = allSlots().map(x => x.slot.id);
  assert.equal(new Set(ids).size, ids.length);
});

test('main slots and increments', () => {
  const main = id => dayById(id).slots.find(s => s.scheme === 'main').options[0];
  assert.equal(main('legs'), 'back-squat');
  assert.equal(main('push'), 'low-incline-barbell-press');
  assert.equal(main('pull'), 'conventional-deadlift');
  assert.equal(EXERCISES['low-incline-barbell-press'].increment, 5);
  assert.equal(EXERCISES['back-squat'].increment, 10);
  assert.equal(EXERCISES['conventional-deadlift'].increment, 10);
});

test('only the first rest day has the run', () => {
  assert.deepEqual(DAYS.filter(d => d.run).map(d => d.id), ['restRun']);
});

test('resolveExercise takes the first candidate that belongs to the slot and still exists', () => {
  const { slot } = slotById('push-db');
  assert.equal(resolveExercise(slot, undefined, 'machine-chest-press', 'flat-db-press'), 'machine-chest-press');
  assert.equal(resolveExercise(slot, 'renamed-or-deleted', 'back-squat', null), 'flat-db-press');
  assert.equal(resolveExercise(slot), 'flat-db-press');
});

test('slotById finds a slot and its day', () => {
  const { day, slot } = slotById('push-incline');
  assert.equal(day.id, 'push');
  assert.equal(slot.options[0], 'low-incline-barbell-press');
});
