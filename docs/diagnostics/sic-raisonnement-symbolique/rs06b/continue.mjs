import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { createGameDispatcher } from '../../../../src/runtime/native-game-dispatcher.ts';
import { publicFrameHash } from '../../../../src/logos-engine/v6-native-observer.ts';
import { loadLegacy } from '../rs05r/dispatch.mjs';
const game = createGameDispatcher(loadLegacy);
const read = (file) => JSON.parse(readFileSync(new URL(file, import.meta.url)));
const cases = read('inputs.json');
const { raw } = read('../rs06a/results.json');
const output = process.argv[2];
const rows = [];
const act = (a) => game.dispatch({ type: 'action', actionId: a.id, data: a.data });
const stamp = (h, a, b) =>
  h.update(JSON.stringify([a, b.frame, b.frames, b.level, b.levelsCompleted, b.state]));
const hash = (b) => publicFrameHash(b.frame);
async function follow(board, plan, trial, trajectory) {
  const level = board.level;
  const initial = await hash(board);
  const first = trial.actions.findIndex((t) => JSON.stringify(t) === JSON.stringify(plan[0]));
  assert.ok(first >= 0);
  const direction = first === trial.before.order[0] ? 'small' : 'large';
  const hashes = [];
  let n = 0,
    reason = 'budget';
  const log = trajectory ?? createHash('sha256');
  for (const command of plan) {
    if (!board.availableActionIds.includes(command.id)) {
      reason = 'unavailable';
      break;
    }
    board = await act(command);
    stamp(log, command, board);
    if (++n <= 2) hashes.push(await hash(board));
    if (board.levelsCompleted === level) {
      reason = 'credit';
      break;
    }
    if (board.state !== 'NOT_FINISHED') {
      reason = board.state;
      break;
    }
  }
  const sameStart = initial === trial.initial.hash;
  const samePair =
    sameStart && hashes[0] === trial.first[first].hash && hashes[1] === trial.after[first].hash;
  return {
    board,
    reading: {
      direction,
      initial,
      sameStart,
      samePair,
      hashes,
      n,
      reason,
      trace: log.copy().digest('hex'),
      final: await hash(board),
    },
  };
}
for (const { code, levels, plans } of cases) {
  const h = createHash('sha256');
  let board = await game.dispatch({ type: 'load', code, level: 1 });
  const references = new Map();
  for (const { level, orders, prefixHash } of plans) {
    assert.equal(board.level, level);
    if (levels.includes(level)) {
      const trial = raw.find((r) => r.code === code && r.level === level);
      const reference = await follow(board, orders, trial, h);
      board = reference.board;
      assert.equal(reference.reading.reason, 'credit');
      references.set(level, reference.reading);
    } else
      for (const order of orders) {
        board = await act(order);
        stamp(h, order, board);
      }
    assert.equal(h.copy().digest('hex'), prefixHash);
  }
  for (const [level, reference] of references) {
    const trial = raw.find((r) => r.code === code && r.level === level);
    board = await game.dispatch({ type: 'load', code, level });
    let via = 'entry';
    if ((await hash(board)) !== reference.initial) {
      via = 'prefix';
      board = await game.dispatch({ type: 'load', code, level: 1 });
      const prefix = createHash('sha256');
      for (const prev of plans.slice(0, level - 1)) {
        for (const order of prev.orders) {
          board = await act(order);
          stamp(prefix, order, board);
        }
        assert.equal(prefix.copy().digest('hex'), prev.prefixHash);
      }
    }
    assert.equal(board.level, level);
    assert.equal(await hash(board), reference.initial);
    const [a, b, ...rest] = plans[level - 1].orders;
    const { reading: reverse } = await follow(board, [b, a, ...rest], trial);
    assert.notEqual(reference.direction, reverse.direction);
    const comparable = reference.samePair && reverse.samePair;
    const visual = trial.before.choice === reference.direction ? reference : reverse;
    const simple = visual === reference ? reverse : reference;
    rows.push({ code, level, via, comparable, archived: reference.direction, visual, simple });
  }
}
if (output) {
  assert.ok(!existsSync(output));
  writeFileSync(output, JSON.stringify(rows, null, 2) + '\n', { flag: 'wx' });
} else assert.deepEqual(rows, read('results.json'));
console.table(
  rows.map(({ code, level, comparable, archived, visual, simple }) => ({
    code,
    level,
    comparable,
    archived,
    visual: visual.reason,
    direct: simple.reason,
    n: visual.n,
    budget: simple.n,
  })),
);
