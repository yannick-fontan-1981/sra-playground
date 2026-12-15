import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
const dir = process.argv[2];
const log = (tag, ext) =>
  readFileSync(join(dir, tag === 'A' ? '09A' : '08' + tag, 'start', 'SS15.actions' + ext), 'utf8')
    .trim()
    .split(/\r?\n/)
    .map(JSON.parse);

const records = log('A', '.passage'),
  prior = log('Z', ''),
  events = log('A', '');
// Independent counterfactuals at the first image, never in the evaluated build.
globalThis.inverseTrial = false;
const loader = registerHooks({
  load(url, c, next) {
    const mod = next(url, c);
    if (url.endsWith('/sic/observed-actor-composition.ts'))
      return { ...mod, source: mod.source + '\nexport {decode};' };
    if (url.endsWith('/sic/motion-transfer.ts')) {
      const tag = 'memoryOfBodies && !base.water.size';
      assert.equal(String(mod.source).split(tag).length, 2);
      return {
        ...mod,
        source: String(mod.source).replace(
          tag,
          'memoryOfBodies && (globalThis.reuseOnWater||!base.water.size)',
        ),
      };
    }
    if (url.endsWith('/sic/pressure-hypotheses.ts')) {
      const test = 'rule.sites.filter((n) => weighted(state, n)).length >= rule.count;',
        list = 'const live = rules.filter';
      const src = String(mod.source);
      for (const tag of [test, list]) assert.equal(src.split(tag).length, 2);
      return {
        ...mod,
        source: src
          .replace(
            test,
            '(rule.sites.filter((n) => weighted(state, n)).length >= rule.count)!==!!rule.inverse;',
          )
          .replace(
            list,
            'if(globalThis.inverseTrial&&open&&sites.every(n=>!weighted(state,n)))for(const rule of rules)rule.inverse=true; ' +
              list,
          ),
      };
    }
    return mod;
  },
});
const { decode } = await import('../../../../src/sic/observed-actor-composition.ts');
const { preserveMotion, transferMotion, visibleGate } = await import(
  '../../../../src/sic/motion-transfer.ts'
);
const engine = await import('../../../../src/sic/motion-study.ts');
const { tile } = await import('../../../../src/sic/motion-corner.ts');
const { createGameDispatcher } = await import('../../../../src/runtime/native-game-dispatcher.ts');
loader.deregister();
const { study: prev, b, a, rows } = records.find((t) => t.kind === 'effect' && t.b.revision === 532);
const memory = preserveMotion(prev, b, a);
const scene = decode(rows, prev.shape, { plates: [], supports: {}, gates: {}, goals: [], switches: {} });
const trial = (mark, inverse) => {
  globalThis.inverseTrial = inverse;
  const sc = structuredClone(scene);
  if (mark) sc.tiles.get('6,15').plateAccent = 15;
  return transferMotion(memory, sc, prev.shape, a);
};
assert.equal(trial(false, false), undefined);
assert.equal(trial(true, false), undefined);
assert.equal(trial(false, true), undefined);
async function test(reuse) {
  globalThis.reuseOnWater = reuse;
  const m = trial(true, true);
  const start = engine.readMotion(m, rows);
  assert.deepEqual(start.state, m.position.state);
  assert.deepEqual(start.state.loads, [966, 1037]);
  const host = createGameDispatcher(async () => {
    throw Error('unexpected backend');
  });
  let board = await host.dispatch({ type: 'load', code: 'SS15', level: 1 });
  for (const t of events.slice(0, 532))
    board = await host.dispatch({ type: 'action', actionId: t.action.id, data: t.action.data });
  assert.deepEqual(board.frame, rows);
  let obs = a;
  const trace = [];
  outer: while (trace.length < 45) {
    const seq = await engine.nextMotion(m, obs, board.frame, 240 - trace.length);
    if (!seq?.length) break;
    for (const t of seq) {
      const {
        pitch: p,
        phase: [x, y],
      } = m.shape;
      const action = {
        id: +t.input.slice(6),
        ...(t.selection
          ? { data: { x: x + (t.to % 64) * p + (p >> 1), y: y + (t.to >> 6) * p + (p >> 1) } }
          : {}),
      };
      if (!engine.admitMotion(m, t, board.frame)) break outer;
      board = await host.dispatch({ type: 'action', actionId: action.id, data: action.data });
      const check = engine.checkMotion(m, t, board.frame, false);
      const next = { ...obs, observation_ref: 'trial/' + (1 + trace.length), revision: obs.revision + 1 };
      engine.recordMotion(m, t, obs, next, board.frame, board.frames);
      obs = next;
      trace.push({
        action,
        matched: check.matched,
        expected: t.expected,
        observed: engine.readMotion(m, board.frame)?.state,
        subjects: m.position.state.subjects,
        ...(!check.matched ? { pixels: [195, 451].map((n) => [n, tile(m, board.frame, n)]) } : {}),
        actors: m.position.state.actors,
        loads: m.position.state.loads,
        pressure: t.pressure,
        gates: m.gates.map((g) => ({
          cell: g.cell,
          open: visibleGate(m, g, board.frame),
          live: g.group?.live.length,
        })),
      });
      if (m.suspended || !check.matched || board.state !== 'NOT_FINISHED') break outer;
    }
  }

  return { start, trace, live: m.gates.map((g) => g.group?.live ?? []), refs: m.rebound?.refs ?? [] };
}
const without = await test(false),
  withRole = await test(true);
assert.equal(without.trace.length, 6);
assert.ok(without.trace.slice(0, 5).every((t) => t.matched));
assert.ok(!without.trace.at(-1).matched);
assert.deepEqual(withRole.start.state.subjects, [195, 199]);
assert.deepEqual(withRole.trace[1].subjects, [197, 199]);
assert.equal(withRole.trace.length, 19);
assert.ok(withRole.trace.every((t) => t.matched));
assert.equal(withRole.refs.length, 6);
const first = events.find((t) => t.level === 8);
const data = { first, masked: tile(prev, rows, 966), clear: tile(prev, rows, 1037), without, withRole };
console.log(
  first.action,
  without.trace[0].action,
  withRole.trace[0].action,
  withRole.live.map((t) => t.length),
  withRole.live[1],
);
writeFileSync(new URL('frontiere.json', import.meta.url), JSON.stringify(data, null, 2) + '\n');
