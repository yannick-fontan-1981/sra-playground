import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { createGameDispatcher } from '../../../../src/runtime/native-game-dispatcher.ts';
import { sourceBackend } from '../../../../scripts/sic-study-source-games.mjs';
import { publicFrameHash } from '../../../../src/logos-engine/v6-native-observer.ts';
import { MotionKnowledge, motionFact, visibleMarks } from '../../../../src/sic/inner-voice-motion.ts';
import { createHash } from 'node:crypto';

const [source, code] = process.argv.slice(2);
const host = createGameDispatcher(() => sourceBackend(process.cwd()));
let board = await host.dispatch({ type: 'load', code, level: 1 });
const old = source.endsWith('.json')
  ? JSON.parse(readFileSync(source))
  : readFileSync(source, 'utf8')
      .trim()
      .split(/\r?\n/)
      .map(JSON.parse)
      .find((r) => r.code === code);
const actions = old.rows ?? old.effects.map(([id, data]) => ({ action: id, data }));
const memory = new MotionKnowledge();
const rows = [],
  trajectory = createHash('sha256');
const modes = ['local', 'visual', 'functional'];
const stats = Object.fromEntries(
  modes.map((m) => [
    m,
    {
      confirmed: 0,
      contradicted: 0,
      unknown: 0,
      transferred: 0,
      transferConfirmed: 0,
      transferContradicted: 0,
    },
  ]),
);
const command = (id, data) => JSON.stringify([id, data ?? null]);
let seq = 0,
  acquired = 0,
  controls = 0;
for (const action of actions) {
  const before = board;
  const n = ++seq;
  if (typeof action.action === 'string') {
    assert.ok(['reset', 'undo'].includes(action.action));
    board = await host.dispatch({ type: action.action });
    controls++;
    continue;
  }
  if (action.ref) assert.ok(action.ref.endsWith(':frame:' + (await publicFrameHash(before.frame))));
  const id = action.action,
    data = action.data;
  const input = command(id, data);
  const context = {
    episode: String(before.level),
    interface: JSON.stringify([...before.availableActionIds].sort()),
    command: input,
    before: String(n - 1),
    after: String(n),
  };
  const marks = visibleMarks(before.frame);
  const keys = before.availableActionIds.map((a) => command(a)).concat(input);
  const read = (mode, cut) => memory.read(context.interface, context.episode, keys, mode, marks, cut);
  const p = Object.fromEntries(modes.map((m) => [m, read(m).predictions.get(input)]));
  const predicted = p.functional;
  const prior = predicted && predicted.episode !== context.episode;
  let change;
  if (prior) {
    const options = read('functional').commandsFor(predicted.direction);
    const removed = read('functional', predicted.source).commandsFor(predicted.direction);
    const foreign = [...read('functional').predictions.values()].find((x) => x.source !== predicted.source);
    if (foreign) {
      const after = read('functional', foreign.source).predictions.get(input);
      assert.deepEqual(after, predicted);
    }
    change = { options, removed, changed: !removed.includes(input), other: !!foreign };
  }
  board = await host.dispatch({ type: 'action', actionId: id, ...(data ? { data } : {}) });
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
  const fact =
    board.level === before.level && board.levelsCompleted === before.levelsCompleted
      ? motionFact(before.frame, board.frame, context)
      : undefined;
  if (fact) {
    memory.acquire(fact);
    acquired++;
  }
  for (const mode of modes) {
    const expect = p[mode];
    if (!expect) continue;
    const correct = fact && fact.direction === expect.direction;
    const r = stats[mode];
    if (!fact) r.unknown++;
    else if (correct) r.confirmed++;
    else r.contradicted++;
    if (context.episode !== expect.episode) {
      r.transferred++;
      if (fact) {
        if (correct) r.transferConfirmed++;
        else r.transferContradicted++;
      }
    }
  }
  if (prior) rows.push({ n, episode: context.episode, input, predicted, actual: fact?.direction, change });
}
const trace = trajectory.digest('hex');
if (!old.rows) assert.equal(trace, old.trace);
assert.equal(board.levelsCompleted, old.rows ? old.credit : old.levels);
console.log(
  JSON.stringify(
    { code, trace, credits: board.levelsCompleted, steps: seq, controls, acquired, stats, rows },
    null,
    2,
  ),
);
