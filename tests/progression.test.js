import { test } from 'node:test';
import assert from 'node:assert/strict';
import { e1rm, roundTo, mainTarget, doubleTarget, kbTarget, setBadge, rangeNote } from '../src/progression.js';
import { EXERCISES, slotById } from '../src/program.js';

const top = (weight, reps, rpe, backoffs = []) => ({
  workoutId: 'w', date: '2026-11-22',
  sets: [{ setType: 'top', setIndex: 0, weight, reps, rpe }, ...backoffs.map((b, i) => ({ setType: 'backoff', setIndex: i + 1, weight: b[0], reps: b[1] }))],
});
const work = (...pairs) => ({ workoutId: 'w', date: '2026-11-22', sets: pairs.map(([weight, reps], i) => ({ setType: 'work', setIndex: i, weight, reps })) });

const incline = slotById('push-incline').slot, squat = slotById('legs-squat').slot;
const dbSlot = slotById('push-db').slot, kbSlot = slotById('kba-press').slot;
const X = EXERCISES;

test('mainTarget(null) is null', () => {
  assert.equal(mainTarget(null, incline, X['low-incline-barbell-press'], {}), null);
});

test('incline: top 205x6 @8 -> top 210, back-off 190', () => {
  const t = mainTarget(top(205, 6, 8, [[185, 8], [185, 7]]), incline, X['low-incline-barbell-press'], {});
  assert.deepEqual(t.top, { weight: 210, repMin: 4, repMax: 6, rpe: 8 });
  assert.deepEqual(t.backoff, { weight: 190, sets: 2, repMin: 6, repMax: 8 });
});

test('squat progression rules', () => {
  const sq = X['back-squat'];
  assert.equal(mainTarget(top(315, 6, 8), squat, sq, {}).top.weight, 325);
  assert.equal(mainTarget(top(315, 5, 8), squat, sq, {}).top.weight, 315);
  assert.equal(mainTarget(top(315, 3, 9), squat, sq, {}).top.weight, 290);
  assert.equal(mainTarget(top(315, 6, 10), squat, sq, {}).top.weight, 290);
});

test('deload: last top 325 -> 275, back-off sets halved', () => {
  const t = mainTarget(top(325, 5, 8), squat, X['back-squat'], { deload: true });
  assert.equal(t.top.weight, 275);
  assert.equal(t.backoff.sets, 1);
  assert.equal(t.backoff.weight, 250);
});

test('doubleTarget rules', () => {
  const ex = X['flat-db-press'];
  assert.deepEqual(doubleTarget(work([80, 10], [80, 10], [80, 10]), dbSlot, ex, {}), { weight: 85, sets: 3, repMin: 8, repMax: 10, bumped: true });
  assert.equal(doubleTarget(work([80, 10], [80, 10], [80, 9]), dbSlot, ex, {}).weight, 80);
  const partial = doubleTarget(work([80, 10], [80, 10]), dbSlot, ex, {});
  assert.equal(partial.weight, 80);
  assert.equal(partial.bumped, false);
  assert.equal(doubleTarget(null, dbSlot, ex, {}), null);
  const d = doubleTarget(work([80, 10], [80, 10], [80, 10]), dbSlot, ex, { deload: true });
  assert.equal(d.sets, 2);
  assert.equal(d.weight, 80);
});

test('kbTarget suggests moving up when every set hits the target, weight unchanged', () => {
  const all = work(...Array(5).fill([24, 5]));
  assert.deepEqual(kbTarget(all, kbSlot, {}), { weight: 24, sets: 5, repMin: 5, repMax: 5, moveUp: true });
  assert.equal(kbTarget(work([24, 5], [24, 4]), kbSlot, {}).moveUp, false);
  assert.equal(kbTarget(null, kbSlot, {}), null);
});

test('setBadge', () => {
  assert.equal(setBadge({ weight: 85, reps: 8 }, { weight: 80, reps: 10 }), 'beat');
  assert.equal(setBadge({ weight: 80, reps: 10 }, { weight: 80, reps: 10 }), 'matched');
  assert.equal(setBadge({ weight: 80, reps: 9 }, { weight: 80, reps: 10 }), 'below');
  assert.equal(setBadge({ weight: 80, reps: 9 }, undefined), null);
});

test('rangeNote, e1rm, roundTo', () => {
  assert.equal(rangeNote(7, 8, 10), 'below');
  assert.equal(rangeNote(11, 8, 10), 'above');
  assert.equal(rangeNote(9, 8, 10), null);
  assert.equal(e1rm(225, 5), 262.5);
  assert.equal(roundTo(291.375), 290);
  assert.equal(roundTo(23.4, 2.5), 22.5);
});
