import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { createGameDispatcher } from '../../../../src/runtime/native-game-dispatcher.ts';
import { measure } from '../../../../src/logos-engine/v6-topological-recolor-geometry.ts';
import { publicFrameHash } from '../../../../src/logos-engine/v6-native-observer.ts';
import { register } from './register.mjs';
import { observeUse } from '../../../../src/sic/inner-voice-prerequisite.ts';
import { loadLegacy } from './dispatch.mjs';
const hook = registerHooks({
  load(url, ctx, next) {
    const r = next(url, ctx);
    if (url.endsWith('/sic/legend-recolor.ts'))
      r.source = String(r.source) + '\nexport {activePigment,observedLegendCompletion};';
    return r;
  },
});
const { activePigment, observedLegendCompletion } = await import('../../../../src/sic/legend-recolor.ts');
hook.deregister();
const { code, actions, trace, prefix } = JSON.parse(
  await readFile(new URL('pigment-input.json', import.meta.url)),
);
const game = createGameDispatcher(loadLegacy);
let b = await game.dispatch({ type: 'load', code, level: 1 }),
  scene,
  scope;
const trajectory = createHash('sha256');
const source = async (n) => n + '/' + (await publicFrameHash(b.frame));
let hypotheses = [];
const outcomes = [],
  selection = [];
const hit = (region, p) => region.cells.some(([x, y]) => x === p.x && y === p.y);
for (const [i, action] of actions.entries()) {
  const before = await source(i),
    level = b.level,
    first = b.frame;
  if (!scene) {
    scope = before;
    scene = measure(first, { observation_ref: before }, [], { examples: true });
    assert.ok(scene);
  }
  const well = scene.wells.find((w) => hit(w, action.data));
  const region = scene.bodies.findIndex((t) => hit(t, action.data));
  const active = activePigment(first, scene.wells);
  const op = well ? 'pick/' + well.value : 'paint/' + region;
  if (well && active !== well.value) {
    const consumers = scene.bodies.flatMap((t, j) =>
      t.target === well.value && t.cells.some(([x, y]) => first[y][x] !== t.target) ? [j] : [],
    );
    const outstanding = scene.bodies.filter((t) => t.cells.some(([x, y]) => first[y][x] !== t.target));
    const shells = outstanding.filter((t) => t.relation_kind === 'shell');
    const ready = shells.length ? shells : outstanding;
    selection.push({
      step: i + 1,
      active,
      pigment: well.value,
      candidates: consumers.length,
      ready: ready.filter((b) => b.target === well.value).length,
      already: ready.filter((b) => b.target === active).length,
    });
    for (const j of consumers)
      hypotheses.push({
        step: i + 1,
        ink: well.value,
        region: j,
        p: register(scope, before, op, 'ink/' + well.value, 'paint/' + j),
      });
  }
  b = await game.dispatch({ type: 'action', actionId: action.id, data: action.data });
  trajectory.update(JSON.stringify([action, b.frame, b.frames, b.level, b.levelsCompleted, b.state]));
  const credit = b.levelsCompleted === level,
    after = await source(i + 1);
  if (credit) assert.equal(trajectory.copy().digest('hex'), prefix[level - 1]);
  const pigment = credit ? null : activePigment(b.frame, scene.wells);
  const pending = [];
  for (const h of hypotheses) {
    const body = scene.bodies[h.region];
    const target = body.cells.every(([x, y]) => first[y][x] === h.ink);
    const terminal =
      credit && region === h.region
        ? observedLegendCompletion({ local: { scene }, body, selecting: false }, first, b.frames)
        : null;
    const painted = credit ? (terminal ? true : null) : body.cells.every(([x, y]) => b.frame[y][x] === h.ink);
    const effect = region === h.region && active === h.ink && !target ? painted : null;
    const p = observeUse(h.p, {
      scope,
      before,
      after,
      action: op,
      condition: h.p.condition,
      present: pigment === null ? null : pigment === h.ink,
      effect,
    });
    if (p.status === 'available') pending.push({ ...h, p });
    else outcomes.push({ ...h, p, until: i + 1, credit, terminal });
  }
  hypotheses = pending;
  if (credit) {
    assert.equal(pending.length, 0);
    scene = null;
  }
}
assert.equal(trajectory.digest('hex'), trace);
assert.equal(b.levelsCompleted, prefix.length);
const statuses = Object.fromEntries(
  Object.entries(Object.groupBy(outcomes, (h) => h.p.status)).map(([k, v]) => [k, v.length]),
);
assert.equal(selection.length, 30);
assert.deepEqual(statuses, { used: 46, expired: 16, unknown: 4 });
console.log(JSON.stringify({ trace, statuses, selection, outcomes }, null, 2));
