import { test } from 'node:test';
import assert from 'node:assert/strict';
import { weekStart, addDays, blockWeek, isDeload, runTarget, dayStatuses } from '../src/week.js';
import { computeXp, levelInfo, streak } from '../src/xp.js';

test('weekStart maps any day to its Monday', () => {
  assert.equal(weekStart('2026-12-03'), '2026-11-30');
  assert.equal(weekStart('2026-12-06'), '2026-11-30');
  assert.equal(weekStart('2026-11-30'), '2026-11-30');
  assert.equal(addDays('2026-11-30', 7), '2026-12-07');
});

test('blockWeek cycles 1..6', () => {
  const s = '2026-11-30';
  assert.equal(blockWeek(s, s), 1);
  assert.equal(blockWeek(s, addDays(s, 7)), 2);
  assert.equal(blockWeek(s, addDays(s, 41)), 6);
  assert.equal(blockWeek(s, addDays(s, 42)), 1);
  assert.equal(isDeload(6), true);
  assert.equal(isDeload(5), false);
});

test('runTarget table', () => {
  assert.deepEqual([1, 2, 3, 4, 5, 6].map(runTarget), [
    { distanceMi: 3, type: 'easy' }, { distanceMi: 4, type: 'easy' }, { distanceMi: 5, type: 'easy' },
    { distanceMi: 3, type: 'tempo' }, { distanceMi: 4, type: 'easy' }, { distanceMi: 3, type: 'easy' },
  ]);
});

test('dayStatuses: first unfinished day is next, earlier unfinished days are missed', () => {
  const ws = '2026-11-30';
  const w = [{ id: 'a', weekStart: ws, dayId: 'legs', completedAt: 1 }];
  const st = dayStatuses(ws, w, '2026-12-02');
  assert.deepEqual(st, { legs: 'done', push: 'next', kbA: 'upcoming', pull: 'upcoming', arms: 'upcoming', kbB: 'upcoming', rest: 'rest' });
  const st2 = dayStatuses(ws, [...w, { id: 'b', weekStart: ws, dayId: 'kbA', completedAt: 2 }], '2026-12-04');
  assert.equal(st2.push, 'next');
  assert.equal(st2.pull, 'missed');
  assert.equal(st2.arms, 'upcoming');
  assert.equal(dayStatuses('2026-11-23', [], '2026-12-02').push, 'missed');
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

test('streak counts consecutive weeks with at least 5 completed training days', () => {
  const wk = (ws, n) => Array.from({ length: n }, (_, i) => ({ id: ws + i, weekStart: ws, dayId: ['legs', 'push', 'kbA', 'pull', 'arms', 'kbB'][i], completedAt: 1 }));
  const past = [...wk('2026-11-09', 4), ...wk('2026-11-16', 5), ...wk('2026-11-23', 6)];
  assert.equal(streak(past, '2026-12-02'), 2);
  assert.equal(streak([...past, ...wk('2026-11-30', 5)], '2026-12-04'), 3);
});
