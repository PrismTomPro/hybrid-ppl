import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildBackup, parseBackup } from '../src/backup.js';

const snapshot = {
  workouts: [{ id: 'w1', date: '2026-11-30', weekStart: '2026-11-30', dayId: 'legs', blockWeek: 1, completedAt: 5 }],
  sets: [{ id: 's1', workoutId: 'w1', exerciseId: 'back-squat', setIndex: 0, weight: 315, reps: 5 }],
  runs: [], walks: [{ id: 'k1', date: '2026-11-30', minutes: 60 }], bodyweight: [], meta: { blockStart: '2026-11-30' },
};

test('round trip keeps the data identical', () => {
  const r = parseBackup(buildBackup(snapshot, '2026-12-01'));
  assert.equal(r.ok, true);
  assert.deepEqual(r.data, snapshot);
});

test('broken JSON is rejected', () => {
  const r = parseBackup('{oops');
  assert.equal(r.ok, false);
  assert.match(r.error, /not a valid backup file/);
});

test('another app\'s file is rejected', () => {
  assert.equal(parseBackup(JSON.stringify({ app: 'other', version: 1, data: snapshot })).ok, false);
});

test('a backup with a null row or a row without an id is rejected', () => {
  const wrap = data => JSON.stringify({ app: 'hybrid-ppl', version: 1, data });
  assert.equal(parseBackup(wrap({ ...snapshot, sets: [null] })).ok, false);
  assert.equal(parseBackup(wrap({ ...snapshot, runs: [{ distanceMi: 3 }] })).ok, false);
});

test('a backup missing the sets array is rejected', () => {
  const { sets, ...rest } = snapshot;
  assert.equal(parseBackup(JSON.stringify({ app: 'hybrid-ppl', version: 1, data: rest })).ok, false);
});
