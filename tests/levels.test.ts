import { test } from 'node:test';
import assert from 'node:assert/strict';
import { levelFromXp, levelState, questsToReach, stageFor, xpToReach } from '../src/engines/levels.ts';

test('levels: 100 XP for level 2, then 40 more each level', () => {
  assert.deepEqual(levelFromXp(0), { level: 1, into: 0, need: 100 });
  assert.deepEqual(levelFromXp(120), { level: 2, into: 20, need: 140 });
  assert.equal(levelState(Array(9).fill('d')).level, 6);
  assert.equal(xpToReach(2), 100);
});

test('the Level road matches the plan: about a week to level 5, three weeks to 10, ten weeks to 20', () => {
  assert.equal(questsToReach(5), 6);
  assert.equal(questsToReach(10), 20);
  assert.equal(questsToReach(15), 42);
  assert.equal(questsToReach(20), 73);
});

test('stages', () => {
  assert.equal(stageFor(1).name, 'Arambh');
  assert.equal(stageFor(7).name, 'Abhyasa');
  assert.equal(stageFor(20).name, 'Tejas');
});
