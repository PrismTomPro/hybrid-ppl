import { test } from 'node:test';
import assert from 'node:assert/strict';
import { addDays, cycleStart, blockCycle, isDeload, runTarget, dayStatuses } from '../src/week.js';
import { computeXp, levelInfo, streak } from '../src/xp.js';

const B = '2026-11-30';

test('cycleStart snaps any date to the start of its 8-day cycle', () => {
  assert.equal(cycleStart(B, B), B);
  assert.equal(cycleStart(B, addDays(B, 7)), B);
  assert.equal(cycleStart(B, addDays(B, 8)), addDays(B, 8));
  assert.equal(cycleStart(B, addDays(B, 19)), addDays(B, 16));
  assert.equal(addDays('2026-11-30', 7), '2026-12-07');
});

test('blockCycle cycles 1..6 every 8 days', () => {
  assert.equal(blockCycle(B, B), 1);
  assert.equal(blockCycle(B, addDays(B, 8)), 2);
  assert.equal(blockCycle(B, addDays(B, 40)), 6);
  assert.equal(blockCycle(B, addDays(B, 48)), 1);
  assert.equal(isDeload(6), true);
  assert.equal(isDeload(5), false);
});

test('runTarget table', () => {
  assert.deepEqual([1, 2, 3, 4, 5, 6].map(runTarget), [
    { distanceMi: 3, type: 'easy' }, { distanceMi: 4, type: 'easy' }, { distanceMi: 5, type: 'easy' },
    { distanceMi: 3, type: 'tempo' }, { distanceMi: 4, type: 'easy' }, { distanceMi: 3, type: 'easy' },
  ]);
});

test('dayStatuses: first unfinished training day is next, earlier unfinished days are missed', () => {
  const w = [{ id: 'a', weekStart: B, dayId: 'legs', completedAt: 1 }];
  assert.deepEqual(dayStatuses(B, w, addDays(B, 2)),
    { legs: 'done', push: 'next', kbA: 'upcoming', restRun: 'rest', pull: 'upcoming', arms: 'upcoming', kbB: 'upcoming', rest: 'rest' });
  const st = dayStatuses(B, [...w, { id: 'b', weekStart: B, dayId: 'kbA', completedAt: 2 }, { id: 'c', weekStart: B, dayId: 'restRun', completedAt: 3 }], addDays(B, 5));
  assert.equal(st.push, 'next');
  assert.equal(st.restRun, 'done');
  assert.equal(st.pull, 'missed');
  assert.equal(st.arms, 'upcoming');
  assert.equal(dayStatuses(addDays(B, -8), [], addDays(B, 2)).push, 'missed');
});

test('computeXp', () => {
  const s = (id, workoutId, ts, setIndex, weight, reps) => ({ id, workoutId, ts, exerciseId: 'flat-db-press', setIndex, weight, reps });
  const entries = [s('1', 'w1', 1, 0, 80, 9), s('2', 'w1', 2, 1, 80, 9), s('3', 'w2', 10, 0, 80, 10), s('4', 'w2', 11, 1, 80, 9), s('5', 'w2', 12, 2, 80, 8)];
  const workouts = [{ id: 'w1' }, { id: 'w2', completedAt: 13 }];
  assert.equal(computeXp({ entries, workouts, runs: [{ id: 'r' }], walks: [{ id: 'k' }] }), 160);
});

test('levelInfo', () => {
  assert.deepEqual(levelInfo(1240), { level: 3, into: 240, next: 500 });
  assert.deepEqual(levelInfo(0), { level: 1, into: 0, next: 500 });
});

test('streak counts consecutive cycles with at least 5 of the 6 training days done', () => {
  const cyc = (cs, n) => ['legs', 'push', 'kbA', 'pull', 'arms', 'kbB'].slice(0, n).map((d, i) => ({ id: cs + i, weekStart: cs, dayId: d, completedAt: 1 }));
  const c1 = B, c2 = addDays(B, 8), c3 = addDays(B, 16), c4 = addDays(B, 24);
  const past = [...cyc(c1, 4), ...cyc(c2, 5), ...cyc(c3, 6), { id: 'x', weekStart: c1, dayId: 'restRun', completedAt: 1 }];
  assert.equal(streak(past, addDays(c4, 2), B), 2);
  assert.equal(streak([...past, ...cyc(c4, 5)], addDays(c4, 6), B), 3);
});
