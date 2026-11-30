import assert from 'node:assert/strict';
import test from 'node:test';
import { buildLevel, playCertificate, verifyWiring, wirings } from '../scripts/sic-compositional-level-grid.mjs';
import { loadRosterPhysics, playRosterWorld } from '../scripts/sic-roster-worlds.mjs';

const core = await loadRosterPhysics();

test('connected wirings are exhaustive in canonical coordinates', () => {
  const counts = [1, 10, 135, 1992, 30166];
  for (const [index, count] of counts.entries()) {
    const worlds = [...wirings(index + 1)];
    assert.equal(worlds.length, count);
    assert.equal(new Set(worlds.map(wiring => wiring.join('.'))).size, count);
    for (const world of worlds) assert.deepEqual(world, world.toSorted((a, b) => a - b));
  }
});

test('two indistinguishable boards diverge under the same physical bank operation', () => {
  const a = buildLevel(2, [1, 1, 2, 3], 0);
  const b = buildLevel(2, [1, 2, 2, 3], 0);
  const experiments = [a, b].map(world => playRosterWorld(core, world.spec));
  assert.deepEqual(experiments[0].observe().frame, experiments[1].observe().frame);
  assert.notDeepEqual(verifyWiring(core, 2, a.columns).truth, verifyWiring(core, 2, b.columns).truth);
  const probe = playCertificate(core, a, { inspectAssignments: true });
  const differs = probe.actions.findIndex(action => {
    const [left, right] = experiments.map(game => game.step(action.id, action.data));
    return JSON.stringify(left.frame) !== JSON.stringify(right.frame);
  });
  assert.ok(differs > 0, 'The physical press must expose a different response.');
});

test('shared inputs force staged access with all three effects, and the game reaches its real terminal score', () => {
  const columns = [3, 3, 7, 7];
  const world = buildLevel(3, columns, 21);
  const { truth } = verifyWiring(core, 3, columns);
  assert.equal(truth.includes(1), false, 'the gate alone could not stay enabled while the other outlets are released');
  const experiment = playCertificate(core, world, { inspectAssignments: true });
  assert.equal(experiment.assignments, 16);
  assert.equal(experiment.changes, 15);
  assert.equal(experiment.pistons, 1);
  assert.ok(experiment.platformChanges > 1);
  const witness = playCertificate(core, world);
  const game = playRosterWorld(core, world.spec);
  let last;
  for (const action of witness.actions) last = game.step(action.id, action.data);
  assert.equal(last.levelsCompleted, 1);
});

test('a substrate change by the Warrior unlocks the same Bard command inside a coupled level', () => {
  const world = buildLevel(3, [3, 3, 7, 7], 21, 'bridge');
  const model = core.compileLevel(world.spec);
  const initial = core.initialState(model);
  const bard = initial.heroes.find(hero => hero.kind === 'bard').at;
  const { x, y } = core.cellToPixel(bard);
  const click = { x: x + 1, y: y + 1 };
  const before = core.stepDetailed(model, initial, 6, click).state;
  assert.equal(core.stepDetailed(model, before, 1).state.failed, true);
  const built = core.stepDetailed(model, initial, 2).state;
  assert.deepEqual(built.supports, [{ x: 1, y: 17 }]);
  const after = core.stepDetailed(model, built, 6, click).state;
  const crossed = core.stepDetailed(model, after, 1).state;
  assert.equal(crossed.failed, false);
  assert.deepEqual(crossed.heroes[crossed.active].at, { x: 1, y: 17 });
  const verified = playCertificate(core, world);
  assert.ok(verified.actions.length > 100);
});
