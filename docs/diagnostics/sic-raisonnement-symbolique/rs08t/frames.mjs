import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { readFileSync, writeFileSync } from 'node:fs';
import { createGameDispatcher } from '../../../../src/runtime/native-game-dispatcher.ts';

// Only the public engine. No rerun of the solver and no substitute credit.
const path = process.argv[2],
  file = join(path, '08T/frames.json');
const prior = JSON.parse(readFileSync(new URL('../rs08s/resultat.json', import.meta.url))).find(
  (g) => g.code === 'SS15',
);
const read = (ext) =>
  readFileSync(join(path, '08S/start/SS15.actions' + ext), 'utf8')
    .trim()
    .split(/\r?\n/)
    .map(JSON.parse);
const events = read(''),
  receipts = read('.access').filter((t) => t.kind === 'active');
const host = createGameDispatcher(async () => {
  throw Error('unexpected backend');
});
let board = await host.dispatch({ type: 'load', code: prior.code, level: 1 });
const trace = createHash('sha256'),
  samples = [];
for (const l of prior.levels) {
  assert.equal(l.reset + l.undo, 0);
  const actions = events.filter((t) => t.level === l.level);
  assert.equal(actions.length, l.actions);
  for (const [i, t] of actions.entries()) {
    assert.equal(board.level, l.level);
    const before = board.frame;
    const { action } = t;
    board = await host.dispatch({ type: 'action', actionId: action.id, data: action.data });
    trace.update(
      JSON.stringify([action, board.frame, board.frames, board.state, board.level, board.levelsCompleted]) +
        '\n',
    );
    if (t.strategy !== 'verify_controller_for_cooperative_coverage') continue;
    const next = actions[i + 1];
    const view = receipts.find((v) => v.o.observation_ref === next?.ref);
    if (view) assert.deepEqual(view.rows, board.frame);
    samples.push({
      level: l.level,
      gesture: i + 1,
      before,
      after: board.frame,
      ref: t.ref,
      selection: action.data,
      observed: next?.ref,
      calibrate: next?.strategy === 'calibrate_actor_action',
    });
  }
  assert.equal(trace.copy().digest('hex'), l.trace);
}
assert.equal(samples.length, 71);
writeFileSync(file, JSON.stringify(samples), { flag: 'wx' });
console.log(
  samples.length,
  samples.filter((t) => t.calibrate).map((t) => t.gesture),
);
