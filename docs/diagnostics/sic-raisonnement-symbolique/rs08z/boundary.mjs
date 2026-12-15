// Diagnostic only. The assignments and hidden mechanism below are supplied by
// the investigator. Nothing here is imported by the autonomous solver.
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { createGameDispatcher } from '../../../../src/runtime/native-game-dispatcher.ts';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
const log = (ext) =>
  readFileSync(join(process.argv[2], '08Z/start/SS15.actions' + ext), 'utf8')
    .trim()
    .split(/\r?\n/)
    .map(JSON.parse);
const records = log('.passage'),
  events = log('');
const loader = registerHooks({
  load(url, c, next) {
    const mod = next(url, c);
    return url.endsWith('/sic/motion-study.ts')
      ? { ...mod, source: mod.source + '\nexport {modelFor};' }
      : mod;
  },
});
const { readMotion, modelFor } = await import('../../../../src/sic/motion-study.ts');
const { tile } = await import('../../../../src/sic/motion-corner.ts');
const { visibleGate } = await import('../../../../src/sic/motion-transfer.ts');
const { findRelayPlan } = await import('../../../../src/sic/observed-relay-plan.ts');
loader.deregister();
const edge = records.find((t) => t.kind === 'effect' && t.b.revision === 426);
const d = (a, b) => Math.abs((a % 64) - (b % 64)) + Math.abs((a >> 6) - (b >> 6));
const options = { maxNodes: 52000, singleStep: true, yieldControl: async () => {} };
async function attempt(useCargo) {
  const host = createGameDispatcher(async () => {
    throw Error('unexpected backend');
  });
  let board = await host.dispatch({ type: 'load', code: 'SS15', level: 1 });
  for (const { action } of events.slice(0, 426))
    board = await host.dispatch({ type: 'action', actionId: action.id, data: action.data });
  assert.deepEqual(board.frame, edge.rows);
  const m = structuredClone(edge.study);
  const model = modelFor(
    m,
    m.candidates.map((t) => t[0]),
  );
  const {
    pitch: p,
    phase: [x, y],
  } = m.shape;
  const objective = useCargo
    ? {
        accept: (s) => s.loads.includes(322) && s.actors.includes(335),
        admit: (s) => !!s.loads.length,
        rank: (s) =>
          5 * d(s.loads[0], 322) +
          3 * Math.min(...s.actors.map((n) => d(n, 335))) +
          2 * Math.min(...s.actors.map((n) => d(n, s.loads[0]))),
      }
    : {
        accept: (s) => s.actors.includes(322) && s.loads.includes(335),
        admit: (s) => s.loads.includes(335),
        rank: (s) => 4 * Math.min(...s.actors.map((n) => d(n, 322))),
      };
  const prep = await findRelayPlan(model, m.position.state, { ...options, objective });
  assert.ok(prep?.length);
  let cursor = m.position.active;
  const actions = [];
  const act = async (id, data) => {
    board = await host.dispatch({ type: 'action', actionId: id, data });
    actions.push(data ? { id, data } : { id });
    assert.notEqual(board.state, 'GAME_OVER');
  };
  const run = async (plan) => {
    for (const [j, t] of plan.entries()) {
      if (cursor !== t.actor) {
        const n = t.before.actors[t.actor];
        await act(6, { x: x + (n % 64) * p + (p >> 1), y: y + (n >> 6) * p + (p >> 1) });
        cursor = t.actor;
      }
      await act(+t.action.slice(6));
      if (board.level !== 7) {
        assert.equal(j, plan.length - 1);
        return;
      }
      const got = readMotion(m, board.frame);
      assert.equal(got.active, cursor);
      for (const k of ['actors', 'supports', 'loads']) assert.deepEqual(got.state[k], t.after[k]);
    }
  };
  await run(prep);
  const draw = () =>
    Object.fromEntries(
      [322, 335, 133, 461, 325, 389, 399, 463, 1039].map((n) => [n, tile(m, board.frame, n)]),
    );
  const prepared = draw(),
    before = prep.at(-1).after;
  assert.ok(
    visibleGate(
      m,
      m.gates.find((g) => g.cell === 399),
      board.frame,
    ),
  );
  await act(5);
  const gesture = 16 + actions.length;
  const projected = draw();
  const start = readMotion(m, board.frame).state;
  assert.ok(start.loads.includes(useCargo ? 133 : 461));
  assert.ok(start.actors.includes(useCargo ? 461 : 133));
  assert.ok(
    visibleGate(
      m,
      m.gates.find((g) => g.cell === 1039),
      board.frame,
    ),
  );
  const gate = { cell: 325, control: 461, accent: 15, rim: 7 };
  assert.equal(visibleGate(m, gate, board.frame), false);
  assert.ok(projected[463].every((v, i) => v === m.shape.floor || v === projected[389][i]));
  const frames = { prepared, projected, before, after: structuredClone(start), gesture };
  if (!useCargo) return { frames, actions };
  start.reflectors = [463, 389];
  start.seated = 389;
  model.arms = [
    [-1, -64],
    [-1, -64],
  ];
  model.floor.add(325);
  model.activeActor = cursor;
  model.gates.push({ cell: 325, control: 461, closedWhenPressed: true });
  const end = await findRelayPlan(model, start, options);
  assert.ok(end?.length);
  await run(end);
  assert.equal(board.level, 8);
  assert.equal(board.levelsCompleted, 7);
  const total = actions.length + 16;
  assert.equal(total, 122);
  return { frames, actions, total, observedNext: board.level };
}
const actor = await attempt(false),
  load = await attempt(true);
console.log('controlled only', actor.frames.gesture, load.frames.gesture, load.total, load.observedNext);
writeFileSync(
  new URL('frontiere.json', import.meta.url),
  JSON.stringify({ source: edge.a.observation_ref, shared: 16, actor, load }, null, 2) + '\n',
);
