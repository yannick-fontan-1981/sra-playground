import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { findRelayPlan } from '../src/sic/observed-relay-plan.ts';
import { loadRosterPhysics } from './sic-roster-worlds.mjs';

// Offline model audit. These complete synthetic descriptions never enter SIC.
const input = process.argv[2];
assert.ok(input, 'Pass the qualified synthetic arena manifest');
const manifest = JSON.parse(await readFile(input, 'utf8'));
const core = await loadRosterPhysics();
const site = point => point.x + 64 * point.y;
const arms = { NE: [-64, 1], NW: [-64, -1], SE: [64, 1], SW: [64, -1] };
const roles = {
  warrior: { capacity: 1 },
  merchant: { capacity: 1 },
  thief: { pull: true },
  wizard: { exchange: { actor: 'fixture', cargo: 'fixture', bent: 'fixture' } },
  bard: { radius: 2 },
};

for (const { spec } of manifest.rows.filter(row=>row.status==='certified')) {
  const world = core.compileLevel(spec);
  const entry = core.initialState(world);
  const floor = new Set();
  const water = new Set();
  for (const [index, material] of world.terrain.entries()) {
    const cell = site({ x: index % 20, y: Math.floor(index / 20) });
    if (material === '.') floor.add(cell);
    if (material === '~') water.add(cell);
  }
  const controls = Object.fromEntries(world.circuits.map(circuit => {
    assert.equal(circuit.buttons.length, 1);
    return [circuit.id, site(circuit.buttons[0])];
  }));
  const model = {
    floor, water, plate: null, goals: world.goals.map(site),
    controls: entry.heroes.map(() => [-64, 64, -1, 1].map((axis, i) => ({ axis, action: 'ACTION' + (i + 1) }))),
    gates: world.gates.map(gate => ({ cell: site(gate.at), control: controls[gate.circuit],
      closedWhenPressed: gate.closedWhen === 'pressed' })),
    platforms: world.platforms.map(platform => ({ cell: site(platform.at), control: controls[platform.circuit],
      activeWhenPressed: platform.activeWhen === 'pressed' })),
    observedPistons: Object.fromEntries(world.gates.map(gate => [site(gate.at), site(core.VECTORS[gate.direction])])),
    arms: entry.mirrors.map(mirror => arms[mirror.facing]), trigger: entry.mirrors.length ? 'ACTION5' : '',
    activeActor: entry.active, capacity: entry.heroes.map(hero=>roles[hero.kind].capacity ?? 0),
    pull: entry.heroes.map(hero=>roles[hero.kind].pull ?? false),
    exchanges: entry.heroes.map(hero=>roles[hero.kind].exchange),
    parallel: entry.heroes.map(hero=>roles[hero.kind].radius),
    mobileSupports: entry.heroes.map(hero=>roles[hero.kind].radius),
    nearestReflection: true, observedLoadSupport: true, allowIntermediatePeerPush: true,
    jointActorsRequireSupport: true, trialSupport: true, withdrawsEquipment: true,
  };
  const pose = state => ({
    actors: state.heroes.map(hero=>site(hero.at)),
    loads: state.stones.map(site).sort((a,b)=>a-b),
    supports: state.supports.map(site).sort((a,b)=>a-b),
    reflectors: state.mirrors.map(mirror=>site(mirror.at)),
  });
  const plan = await findRelayPlan(model, pose(entry), {
    maxNodes: 100_000, yieldControl: () => Promise.resolve(), singleStep: true,
  });
  assert.ok(plan?.length, spec.id);
  let current = entry;
  let gestures = 0;
  for (const step of plan) {
    if (step.actor !== current.active) {
      current = core.stepDetailed(world, current, 6, core.cellToPixel(current.heroes[step.actor].at)).state;
      gestures++;
    }
    current = core.stepDetailed(world, current, Number(step.action.slice(6))).state;
    gestures++;
    assert.deepEqual(pose(current), { ...step.after, reflectors: step.after.reflectors.filter(cell=>cell>=0) },
      spec.id + ' at gesture ' + gestures);
  }
  assert.ok(current.complete, spec.id);
  console.log(JSON.stringify({ id: spec.id, knownTopology: true, gestures, won: current.complete }));
}
