import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
const dir = process.argv[2];
const log = (tag, ext) =>
  readFileSync(join(dir, '08' + tag, tag === 'X' ? 'final' : 'start', 'SS15.actions' + ext), 'utf8')
    .trim()
    .split(/\r?\n/)
    .map(JSON.parse);

const records = log('Y', '.passage'),
  prior = log('X', ''),
  events = log('Y', '');

const loader = registerHooks({
  load(url, c, next) {
    const mod = next(url, c);
    if (url.endsWith('/sic/observed-actor-composition.ts'))
      return { ...mod, source: mod.source + '\nexport {decode};' };
    return mod;
  },
});
const { decode } = await import('../../../../src/sic/observed-actor-composition.ts');
const { preserveMotion, transferMotion } = await import('../../../../src/sic/motion-transfer.ts');
const { tile } = await import('../../../../src/sic/motion-corner.ts');
const engine = await import('../../../../src/sic/motion-study.ts');
loader.deregister();
const edge = records.find((t) => t.kind === 'effect' && t.b.revision === 410);
const { study: m, b, a, rows } = edge;
const memory = preserveMotion(m, b, a);
const scene = decode(rows, m.shape, { plates: [], supports: {}, gates: {}, goals: [], switches: {} });
const t = transferMotion(memory, scene, m.shape, a);
assert.ok(t);
const projection = records.find((t) => t.kind === 'effect' && t.b.revision === 356);
const priorCell = projection.study.position.state.supports[0];
const pixels = tile(projection.study, projection.rows, priorCell);
const appearance = (o, p) => p.map((n) => o.palette?.[n] ?? String(n)).join();
const found = [...scene.tiles].filter(
  ([, v]) => appearance(a, v.pixels) === appearance(projection.a, pixels),
);
assert.equal(found.length, 1);
const [x, y] = found[0][0].split(',').map(Number),
  cell = x + 64 * y;
assert.ok(!t.water.includes(cell) && !t.floor.includes(cell) && !t.position.state.supports.includes(cell));
const initial = engine.readMotion(t, rows);
assert.ok(initial && !initial.state.supports.length);
assert.equal(await engine.nextMotion(structuredClone(t), a, rows, 240), undefined);
const added = structuredClone(t);
added.water.push(cell);
added.position.state.supports.push(cell);
const interpreted = engine.readMotion(added, rows);
assert.deepEqual(interpreted.state.supports, [cell]);
const alternative = await engine.nextMotion(added, a, rows, 240);
assert.ok(alternative?.length);
const seven = events.filter((t) => t.level === 7);
// Feasibility check with one explicit interpretation on the first image.
// It is outside the autonomous campaign and cannot supply a credited result.
const { createGameDispatcher } = await import('../../../../src/runtime/native-game-dispatcher.ts');
const host = createGameDispatcher(async () => {
  throw Error('unexpected backend');
});
let board = await host.dispatch({ type: 'load', code: 'SS15', level: 1 });
for (const { action } of events.slice(0, 410))
  board = await host.dispatch({ type: 'action', actionId: action.id, data: action.data });
assert.deepEqual(board.frame, rows);
let obs = a,
  seq = alternative;
const trial = [];
while (seq?.length && trial.length < 60) {
  for (const s of seq) {
    assert.ok(engine.admitMotion(added, s, board.frame));
    const {
      pitch: p,
      phase: [ox, oy],
    } = added.shape;
    const action = {
      id: Number(s.input.slice(6)),
      ...(s.selection
        ? { data: { x: ox + p * (s.to % 64) + (p >> 1), y: oy + p * (s.to >> 6) + (p >> 1) } }
        : {}),
    };
    board = await host.dispatch({ type: 'action', actionId: action.id, data: action.data });
    assert.equal(board.state, 'NOT_FINISHED');
    assert.equal(board.level, 7);
    assert.ok(engine.checkMotion(added, s, board.frame, false).matched);
    const next = { ...obs, observation_ref: 'controlled/' + (trial.length + 1), revision: obs.revision + 1 };
    engine.recordMotion(added, s, obs, next, board.frame, board.frames);
    assert.ok(!added.suspended);
    trial.push({ action, actors: added.position.state.actors, supports: added.position.state.supports });
    obs = next;
  }
  seq = await engine.nextMotion(added, obs, board.frame, 240 - trial.length);
}
assert.equal(trial.length, 38);
assert.equal(seq, undefined);
assert.equal(trial[4].supports[0], 646);
const changed = trial.findIndex((t, i) => JSON.stringify(t.action) !== JSON.stringify(seven[i]?.action)) + 1;
console.log('first change', changed, trial.at(-1));
const actual = {
  first: seven[0],
  strategies: Object.fromEntries(
    [...new Set(seven.map((t) => t.strategy))].map((s) => [s, seven.filter((t) => t.strategy === s).length]),
  ),
  questions: [...new Set(seven.flatMap((t) => t.questions))],
};
const result = {
  source: a.observation_ref,
  prior: projection.a.observation_ref,
  priorCell,
  pixels,
  cell,
  initial,
  interpreted,
  alternative,
  actual,
  controlled: { trial, changed },
};
writeFileSync(new URL('frontiere.json', import.meta.url), JSON.stringify(result, null, 2) + '\n');
console.log(
  priorCell,
  cell,
  actual.strategies,
  actual.questions,
  alternative.map((t) => [t.input, t.to]),
);
