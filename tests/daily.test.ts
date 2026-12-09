import { test } from 'node:test';
import assert from 'node:assert/strict';
import { allDone, baselineFor, dhairya, fmtCountdown, goalsFor, msToMidnight, nextTask, penaltyActive, percent, progressFor, readyToMoveUp, restLeft, weekStart, withPenalty } from '../src/engines/daily.ts';
import type { Session } from '../src/types.ts';

const T = '2026-12-06'; // a Sunday
const at = (day: string, h = 9) => new Date(`${day}T${String(h).padStart(2, '0')}:00:00`).toISOString();
let n = 0;
const s = (kind: Session['kind'], extra: Partial<Session> = {}, day = T): Session => ({ id: String(n++), kind, title: kind, count: 0, target: 0, seconds: 0, completed: true, endedAt: at(day), ...extra });

test('default level 1 goals match the approved design and grow with level', () => {
  assert.deepEqual(goalsFor(1), { pushup: 10, squat: 15, walk: 10, jaap: 108, dhyan: 5, verse: 1 });
  const g30 = goalsFor(30);
  assert.equal(g30.pushup, 50); assert.equal(g30.squat, 59); assert.equal(g30.walk, 30); assert.equal(g30.jaap, 324); assert.equal(g30.dhyan, 19);
  assert.equal(goalsFor(99).squat, 60);
  assert.equal(goalsFor(10).jaap, 216);
});

test('the quick test sets the start, and growth continues from it', () => {
  const weak = baselineFor('0', '1-5');
  assert.deepEqual(weak, { pushup: 5, squat: 10 });
  assert.equal(goalsFor(1, weak).pushup, 5);
  assert.equal(goalsFor(2, weak).pushup, 6);
  const strong = baselineFor('30+', '30+');
  assert.equal(goalsFor(1, strong).pushup, 28);
  assert.equal(goalsFor(99, strong).pushup, 50);
});

test('progress sums today only; run minutes count double', () => {
  const list = [s('pushup', { count: 6 }), s('pushup', { count: 4 }), s('squat', { count: 15 }), s('move', { seconds: 300, mode: 'run' }), s('jaap', { count: 108, completed: false }), s('dhyan', { seconds: 299 }), s('verse'), s('pushup', { count: 50 }, '2026-12-05')];
  const p = progressFor(list, T);
  assert.deepEqual(p, { pushup: 10, squat: 15, walk: 10, jaap: 108, dhyan: 4, verse: 1 });
  const g = goalsFor(1);
  assert.equal(allDone(p, g), false);
  assert.equal(nextTask(p, g)?.id, 'dhyan');
  assert.equal(percent(p, g), 97);
});

test('penalty after a missed day, cancelled by completion or rest, never before the start', () => {
  assert.equal(penaltyActive(T, '2026-12-01', [], []), true);
  assert.equal(penaltyActive(T, '2026-12-01', ['2026-12-05'], []), false);
  assert.equal(penaltyActive(T, '2026-12-01', [], ['2026-12-05']), false);
  assert.equal(penaltyActive(T, T, [], []), false);
  assert.equal(penaltyActive(T, '', [], []), false);
  const g = withPenalty(goalsFor(1), true);
  assert.equal(g.squat, 45); assert.equal(g.dhyan, 10);
});

test('one rest day per Monday-to-Sunday week', () => {
  assert.equal(weekStart(T), '2026-11-30');
  assert.equal(restLeft(T, []), 1);
  assert.equal(restLeft(T, ['2026-12-02']), 0);
  assert.equal(restLeft(T, ['2026-11-29']), 1);
});

test('Dhairya: share of days kept, never wiped out by one miss', () => {
  assert.deepEqual(dhairya(T, '', [], []), { percent: 0, kept: 0, days: 0 });
  assert.deepEqual(dhairya(T, T, [], []), { percent: 0, kept: 0, days: 0 });
  assert.deepEqual(dhairya(T, T, [T], []), { percent: 100, kept: 1, days: 1 });
  // started 4 days ago: kept 3 of 4 past days (one rest), today not done yet
  const r = dhairya(T, '2026-12-02', ['2026-12-02', '2026-12-04'], ['2026-12-05']);
  assert.deepEqual(r, { percent: 75, kept: 3, days: 4 });
  // only the last 30 days count
  assert.equal(dhairya(T, '2026-01-01', [], []).days, 30);
});

test('move up after three days of finishing with the easier version', () => {
  const easy = (day: string) => s('pushup', { count: 10, variant: 'easier' }, day);
  assert.equal(readyToMoveUp([easy('2026-12-05'), easy('2026-12-04'), easy('2026-12-03')], 'pushup', T, 10), true);
  assert.equal(readyToMoveUp([easy('2026-12-05'), easy('2026-12-04')], 'pushup', T, 10), false);
  assert.equal(readyToMoveUp([easy('2026-12-05'), easy('2026-12-04'), s('pushup', { count: 10, variant: 'full' }, '2026-12-03')], 'pushup', T, 10), false);
});

test('countdown to midnight', () => {
  assert.equal(fmtCountdown(msToMidnight(new Date(2026, 11, 6, 21, 30))), '02:30');
  assert.equal(fmtCountdown(0), '00:00');
});
