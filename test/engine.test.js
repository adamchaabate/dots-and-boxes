import test from 'node:test';
import assert from 'node:assert';
import { createState, playMove, applyMove, isOver } from '../public/src/core/GameEngine.js';

test('turn always passes even after completing a square', () => {
  let s = createState(2);
  assert.equal(playMove(s, 'h-0-0', 0).nextPlayer, 1);
  for (const [id, p] of [['h-0-0', 0], ['h-1-0', 1], ['v-0-0', 0]]) s = applyMove(s, id, p).state;
  assert.deepEqual(playMove(s, 'v-0-1', 1), { nextPlayer: 0, completedSquares: [0] });
  assert.ok(isOver(applyMove(s, 'v-0-1', 1).state));
});
