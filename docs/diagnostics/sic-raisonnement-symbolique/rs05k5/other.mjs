import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { MotionKnowledge, motionFact } from '../../../../src/sic/inner-voice-motion.ts';
import { breakConventionTie } from '../../../../src/sic/inner-voice-convention.ts';
import { createGameDispatcher } from '../../../../src/runtime/native-game-dispatcher.ts';
import { sourceBackend } from '../../../../scripts/sic-study-source-games.mjs';
const code = 'WA30';
const saved = readFileSync(process.argv[2], 'utf8')
  .trim()
  .split(/\r?\n/)
  .map(JSON.parse)
  .find((r) => r.code === code);
const backend = await sourceBackend(process.cwd());
const game = createGameDispatcher(async () => backend);
const contract = (s) => JSON.stringify(s.availableActionIds.slice().sort());
const memory = new MotionKnowledge();
const step = (id, data) => game.dispatch({ type: 'action', actionId: id, ...(data ? { data } : {}) });
let starts = 0;
async function prefix() {
  const trajectory = createHash('sha256');
  let board = await game.dispatch({ type: 'load', code, level: 1 });
  for (const [n, [id, data]] of saved.effects.slice(0, saved.levelStats[0].actions).entries()) {
    const before = board;
    board = await step(id, data);
    trajectory.update(
      JSON.stringify([
        data ? { id, data } : { id },
        board.frame,
        board.frames,
        board.level,
        board.levelsCompleted,
        board.state,
      ]),
    );
    if (!starts && !data && board.level === before.level) {
      const fact = motionFact(before.frame, board.frame, {
        episode: 'start',
        interface: contract(before),
        before: 't' + n,
        after: 't' + (n + 1),
        command: String(id),
      });
      if (fact) memory.acquire(fact);
    }
  }
  assert.equal(trajectory.digest('hex'), saved.levelStats[0].prefixHash);
  assert.equal(board.levelsCompleted, 1);
  starts++;
  return board;
}
let board = await prefix();
const source = structuredClone(board);
const { predictions } = memory.read(
  contract(board),
  'new',
  board.availableActionIds.map(String),
  'functional',
  new Set(),
);
const pair = [];
for (const [command, p] of predictions)
  if (!pair.some((x) => x.direction === p.direction) && pair.length < 2)
    pair.push({ command: Number(command), ...p });
const measures = [];
const reset = async () => {
  if (board.canUndo) {
    const back = await game.dispatch({ type: 'undo' });
    if (back.level === source.level && JSON.stringify(back.frame) === JSON.stringify(source.frame)) {
      board = back;
      return true;
    }
  }
  board = await prefix();
  assert.deepEqual(board.frame, source.frame);
  return false;
};
if (pair.length === 2) {
  const options = pair.map((_, index) => ({ index, wins: 2, cost: 4, undos: 1 }));
  for (let target = 0; target < 2; target++) {
    const prior = pair.map((_, index) => ({ index, wins: 1, cost: index === target ? 1 : 3 }));
    const base = options[0].index,
      transfer = breakConventionTie(options, options[0], prior).index;
    for (const swap of [false, true]) {
      const trial = async (index) => {
        assert.deepEqual(board.frame, source.frame);
        const attempt = async (i) => {
          board = await step(pair[swap ? 1 - i : i].command);
          if (board.level !== source.level) return;
          return motionFact(source.frame, board.frame, {
            episode: 'new',
            interface: contract(source),
            command: String(pair[i].command),
            before: 'before',
            after: 'after',
          })?.direction;
        };
        let cost = 1,
          actual = await attempt(index),
          first = actual,
          undo = false;
        if (actual && actual !== pair[target].direction && board.canUndo) {
          if (await reset()) {
            actual = await attempt(1 - index);
            cost += 2;
            undo = true;
          }
        }
        const result =
          actual === undefined ? 'unknown' : actual === pair[target].direction ? 'matched' : 'contradicted';
        if (board !== source && JSON.stringify(board.frame) !== JSON.stringify(source.frame)) await reset();
        else board = await prefix();
        return { index, first, actual, cost, undo, result };
      };
      const fresh = await trial(base);
      const retained = base === transfer ? fresh : await trial(transfer);
      measures.push({ target, swap, fresh, retained });
    }
  }
}
console.log(
  JSON.stringify({ code, starts, training: saved.levelStats[0].prefixHash, pair, measures }, null, 2),
);
