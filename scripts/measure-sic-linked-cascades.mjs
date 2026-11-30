import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { executePublicWorld, loadNative } from './sic-public-world-replay.mjs';
import { loadRosterPhysics, playRosterWorld } from './sic-roster-worlds.mjs';
import { causalEvaluation, linkedSpec, programAt, programs } from './sic-linked-cascade-worlds.mjs';

const engine = '443108f7a19c8454a361ca610c36b6ff7d838dab';
const budget = { actions: 96, activeTimeMs: 90000, source: 'matched_comparison' };
const [mode, output, input, indexArg, sideArg] = process.argv.slice(2);
assert.ok(output && ['seal', 'native'].includes(mode));
const core = await loadRosterPhysics();
const digest = bytes => createHash('sha256').update(bytes).digest('hex');
const write = value => writeFile(output, JSON.stringify(value, null, 2) + '\n');

function positionRef(x, y) {
  const p = core.cellToPixel({ x, y });
  return { x: p.x + 1, y: p.y + 1 };
}

// Public briefing: the central actor can try the two plates. Crossing the
// narrow corridor on the right requires the other actor to be transferred.
// There is no wiring, active side, private state or scripted trace in the input.
function playBlind(world, recovery) {
  let observation = world.observe();
  let operations = 0;
  const step = (id, data) => {
    operations++;
    observation = world.step(id, data);
  };
  const start = positionRef(7, 2);
  const sprite = () => observation.frame[start.y][start.x];
  const initialSprite = sprite();
  step(2);
  step(3);
  const wrongFirst = sprite() === initialSprite;
  if (wrongFirst) {
    operations++;
    observation = world[recovery]();
    if (recovery === 'reset') step(2);
    step(4);
  }
  if (sprite() === initialSprite) return { won: false, operations, wrongFirst };
  step(6, positionRef(8, 2));
  step(4);
  step(6, positionRef(wrongFirst ? 4 : 2, 2));
  step(wrongFirst ? 3 : 4);
  return { won: observation.levelsCompleted === 1, operations, wrongFirst };
}

function withoutRelay(spec, relay) {
  const rows = [...spec.rows];
  rows[19] = '.' + rows[19].slice(1);
  return { ...spec, rows, circuits: [...spec.circuits, { id: 'open-circuit', color: 10, buttons: [{ x: 0, y: 19 }] }],
    gates: spec.gates.map(gate => gate.circuit === 'relay-' + relay ? { ...gate, circuit: 'open-circuit' } : gate) };
}

async function seal() {
  const target = Number(input ?? 1000000);
  const sampleSize = Math.min(128, target);
  const selected = new Set(Array.from({ length: sampleSize }, (_, ordinal) => Math.floor(ordinal * target / sampleSize)));
  const hash = createHash('sha256');
  const edges = new Set();
  const loadWords = new Set();
  const samples = [];
  let ablations = 0;
  let physicalPlays = 0;
  let minCost = Infinity, maxCost = 0;
  for (const program of programs(target)) {
    const topology = program.layers.slice(1).flatMap(pair => pair.map(node => node.mask)).join('');
    const loads = program.layers.flatMap(pair => pair.map(node => node.type)).join('');
    hash.update(topology + loads + '\n');
    edges.add(topology);
    loadWords.add(loads);
    const off = causalEvaluation(program, false);
    const on = causalEvaluation(program, true);
    assert.ok(!off.arrival && on.arrival && !off.readings.length && on.readings.length === 12);
    for (let relay = 0; relay < on.readings.length; relay++) {
      assert.equal(causalEvaluation(program, true, relay).arrival, false);
      ablations++;
    }
    if (!selected.has(program.index)) continue;
    const variants = [0, 1].map(side => linkedSpec(program, side));
    const observations = variants.map(spec => playRosterWorld(core, spec).observe().frame);
    assert.deepEqual(observations[0], observations[1], 'The hidden binding leaks at the start');
    const outcomes = variants.map((spec, side) => ['undo', 'reset'].map(recovery => {
      const result = playBlind(playRosterWorld(core, spec), recovery);
      assert.ok(result.won && result.wrongFirst === Boolean(side) && result.operations <= budget.actions,
        JSON.stringify({ index: program.index, side, recovery, result }));
      minCost = Math.min(minCost, result.operations);
      maxCost = Math.max(maxCost, result.operations);
      physicalPlays++;
      return result.operations;
    }));
    // Cover every relay address over the physically sampled programs.
    const fault = samples.length % 12;
    const broken = playBlind(playRosterWorld(core, withoutRelay(variants[0], fault)), 'undo');
    assert.equal(broken.won, false);
    samples.push({ index: program.index, topology, loads, outcomes, removedRelay: fault,
      initialPixelsSha256: digest(JSON.stringify(observations[0])) });
  }
  const result = { engine, budget, target, topologyTypes: edges.size, loadWords: loadWords.size,
    compiledSequenceSha256: hash.digest('hex'), abstractAblations: ablations,
    physicallyCompleted: physicalPlays, physicalFaults: samples.length, minCost, maxCost, samples,
    nativePreselection: samples.filter((_, ordinal) => ordinal % Math.max(1, Math.floor(sampleSize / 8)) === 0)
      .slice(0, 8).map(row => row.index) };
  await write(result);
  console.log(JSON.stringify({ target, ablations, physicalPlays, physicalFaults: samples.length, minCost, maxCost,
    topologies: edges.size, loadWords: loadWords.size, native: result.nativePreselection }));
}

async function native() {
  const raw = await readFile(input);
  const sealed = JSON.parse(raw);
  const index = Number(indexArg), side = Number(sideArg);
  assert.ok(sealed.nativePreselection.includes(index) && [0, 1].includes(side));
  assert.equal(sealed.engine, engine);
  assert.deepEqual(sealed.budget, budget);
  const spec = linkedSpec(programAt(index), side);
  const world = playRosterWorld(core, spec);
  const result = await executePublicWorld(world, await loadNative(engine), budget, { recovery: true });
  const receipt = { seal: digest(raw), engine, budget, index, side, won: result.won,
    operations: result.operations, reason: result.reason, recoveries: result.recoveries.length,
    trace: result.trace, families: result.families };
  await write(receipt);
  console.log(JSON.stringify(receipt));
}

if (mode === 'seal') await seal();
else await native();
