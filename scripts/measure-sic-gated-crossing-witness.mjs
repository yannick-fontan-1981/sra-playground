/** Transfer test of a witnessed access condition on independently built boards. */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { loadRosterPhysics, playRosterWorld } from './sic-roster-worlds.mjs';
import { arenaCertificate, searchArena } from './sic-shared-arena-search.mjs';
import { executePublicWorld, loadNative } from './sic-public-world-replay.mjs';

const [mode, output, input, caseId] = process.argv.slice(2);
assert.ok(['qualify', 'replay'].includes(mode) && output);
const engine = '443108f7a19c8454a361ca610c36b6ff7d838dab';
const budget = { actions: 96, activeTimeMs: 45000, source: 'matched_comparison' };
const bounds = { budget: 36, stateCap: 120000 };
const arena = (id, rows, button, gate, direction) => ({
  id, title: 'Attester puis traverser', rows, facing: 'E',
  circuits: [{ id: 'hold', color: 10, buttons: [button] }],
  gates: [{ at: gate, circuit: 'hold', closedWhen: 'released', direction }],
});
const cases = [
  arena('single-load', ['##########', '#Wo....g##', '#....#####', '##########'],
    { x: 3, y: 1 }, { x: 5, y: 1 }, 'W'),
  arena('relay-two-travellers', ['##########', '#Wo....g##', '#M...#..g#', '##########'],
    { x: 3, y: 1 }, { x: 5, y: 1 }, 'W'),
  arena('vertical-holder', ['######', '#W...#', '#o...#', '#....#', '#..###', '#.####', '#g####', '######'],
    { x: 1, y: 3 }, { x: 1, y: 4 }, 'N'),
];
const core = await loadRosterPhysics();
const save = report => writeFile(output, JSON.stringify(report, null, 2) + '\n');

if (mode === 'qualify') {
  const results = cases.map(spec => {
    const model = core.compileLevel(spec);
    const nominal = searchArena(core, model, bounds);
    const withoutOpen = searchArena(core, model, { ...bounds, without: 'gate_open' });
    assert.equal(spec.rows.join('').split('o').length, 2);
    const withoutLoad = searchArena(core, core.compileLevel({ ...spec,
      rows: spec.rows.map(row => row.replace('o', '.')) }), bounds);
    const opening = nominal.status === 'solved' ? arenaCertificate(core, model, nominal.actions).effectSteps.gate_open : [];
    if (nominal.status === 'solved') assert.ok(opening.length > 0);
    return { id: spec.id, nominal: nominal.status, witness: nominal.actions?.length ?? null,
      opening, withoutOpen: withoutOpen.status, withoutLoad: withoutLoad.status,
      admitted: nominal.status === 'solved' && withoutOpen.status === 'bounded_exhausted' };
  });
  await save({ engine, budget, bounds, cases, results });
  console.log(JSON.stringify(results));
} else {
  const bytes = await readFile(input);
  const manifest = JSON.parse(bytes);
  assert.deepEqual(manifest.cases, cases);
  assert.deepEqual(manifest.budget, budget);
  assert.equal(manifest.engine, engine);
  const spec = cases.find(row => row.id === caseId);
  assert.ok(spec && manifest.results.some(row => row.id === caseId && row.admitted));
  const world = playRosterWorld(core, spec);
  const model = core.compileLevel(spec);
  assert.equal(model.gates.length, 1);
  const gate = model.gates[0];
  const { x, y } = core.cellToPixel(gate.at);
  assert.equal(model.circuits.length, 1);
  const circuit = model.circuits[0];
  assert.equal(circuit.buttons.length, 1);
  const plate = core.cellToPixel(circuit.buttons[0]);
  const loadedPattern = [[circuit.color, 13, 7], [13, 5, 13], [7, 13, 7]];
  const [dx, dy] = { E: [1, 0], W: [-1, 0], N: [0, -1], S: [0, 1] }[gate.direction];
  const press = core.initialState(model);
  assert.equal(core.gateClosed(model, press, 0), true);
  const actorColors = new Set(press.heroes.map(hero => {
    const p = core.cellToPixel(hero.at);
    return world.observe().frame[p.y + 1][p.x + 1];
  }));
  assert.equal(actorColors.size, press.heroes.length);
  const cell = ({ x, y }) => x + y * 20;
  const site = cell(gate.at);
  const near = new Set([cell(press.heroes[0].at)]);
  for (const at of near) {
    const x = at % 20, y = Math.floor(at / 20);
    for (const [sx, sy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + sx, ny = y + sy, to = nx + ny * 20;
      if (nx >= 0 && nx < 20 && ny >= 0 && ny < 20 && to !== site && model.terrain[to] === '.') near.add(to);
    }
  }
  assert.ok(press.heroes.every(hero => near.has(cell(hero.at))));
  assert.ok(model.goals.every(goal => !near.has(cell(goal))));
  function poses(frame) {
    const found = new Map();
    for (let py = 0; py < 20; py++) for (let px = 0; px < 20; px++) {
      const p = core.cellToPixel({ x: px, y: py });
      const color = frame[p.y + 1][p.x + 1];
      if (!actorColors.has(color)) continue;
      const neighbours = [[0, 1], [1, 0], [2, 1], [1, 2]];
      if (neighbours.filter(([sx, sy]) => frame[p.y + sy][p.x + sx] === color).length < 3) continue;
      assert.ok(!found.has(color), 'Actor pose is ambiguous');
      found.set(color, cell({ x: px, y: py }));
    }
    return found;
  }
  let actions = 0, currentOpening = null, firstOpening = null;
  let openedByStone = false;
  let previous = poses(world.observe().frame);
  let pending = null;
  const crossings = [];
  const inspect = observed => {
    const after = poses(observed.frame);
    const heldByStone = loadedPattern.every((row, dy) => row.every((color, dx) =>
      observed.frame[plate.y + dy][plate.x + dx] === color));
    const center = observed.frame[y + 1][x + 1];
    const entry = observed.frame[y + 1 - dy][x + 1 - dx];
    // The side opposite the accent is floor on the open press and 7 on the closed press.
    if (center === 3 && entry === 3) {
      if (currentOpening === null) openedByStone = heldByStone;
      currentOpening ??= actions;
      firstOpening ??= actions;
    } else if (center === 5 && entry === 7) currentOpening = null;
    if (pending) pending.heldByStone &&= heldByStone;
    if (pending && after.get(pending.color) !== site) {
      const destination = after.get(pending.color);
      if (destination !== undefined && !near.has(destination))
        crossings.push({ ...pending, exited: actions });
      pending = null;
    }
    for (const [color, at] of after) {
      if (at === site && near.has(previous.get(color)) && currentOpening !== null && actions > currentOpening)
        pending = { color, opening: currentOpening, entered: actions, openedByStone, heldByStone };
    }
    previous = after;
    return observed;
  };
  const restored = observed => {
    currentOpening = null;
    pending = null;
    previous = poses(observed.frame);
    return observed;
  };
  const native = await loadNative(engine);
  const outcome = await executePublicWorld({
    observe: world.observe,
    step(...args) { actions++; return inspect(world.step(...args)); },
    undo() { return restored(world.undo()); },
    reset() { return restored(world.reset()); },
  }, native, budget, { recovery: true });
  const result = { id: caseId, engine, budget, seal: createHash('sha256').update(bytes).digest('hex'),
    won: outcome.won, operations: outcome.operations, firstOpening, crossings, trace: outcome.trace, reason: outcome.reason,
    undo: outcome.recoveries.filter(row => row.method === 'undo').length,
    reset: outcome.recoveries.filter(row => row.method === 'reset').length };
  await save(result);
  console.log(JSON.stringify(result));
}
