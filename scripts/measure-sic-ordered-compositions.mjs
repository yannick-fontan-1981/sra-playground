import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { adjacentWitness, checkpoints, completeWitness, indexHistory } from './sic-ordered-checkpoints.mjs';
import { executePublicWorld, loadNative } from './sic-public-world-replay.mjs';
import { loadRosterPhysics, playRosterWorld } from './sic-roster-worlds.mjs';
import { searchArena, transitionEffects } from './sic-shared-arena-search.mjs';

const [mode, output, input, ...args] = process.argv.slice(2);
assert.ok(output && ['seal', 'native', 'audit'].includes(mode));
const engine = '443108f7a19c8454a361ca610c36b6ff7d838dab';
const budget = { actions: 96, activeTimeMs: 90000, source: 'matched_comparison' };
const bounds = { budget: budget.actions, stateCap: 2200 };
const core = await loadRosterPhysics();
const directory = new URL('../docs/diagnostics/sic-plan-arbitration/', import.meta.url);
const source = 'cycle-30-matrice-sources-ss10-ss25.json';
const digest = bytes => createHash('sha256').update(bytes).digest('hex');
const save = doc => writeFile(output, JSON.stringify(doc, null, 2) + '\n');
const parse = async file => JSON.parse(await readFile(file, 'utf8'));
const originalEffects = new Set(['push', 'pull', 'song', 'swap', 'reflect', 'create_support', 'platform_change', 'combat']);

// Insert one physical relay between an existing controller and all its
// consumers. The displacement latch changes persistence, whereas the
// unloaded piston only transmits the current control state.
function coupledSpec(base, circuit, variant, sourceOn) {
  const y = base.rows.length;
  const width = base.rows[0].length;
  const site = { x: 1, y: y + 1 };
  const target = { x: 2, y: site.y };
  const relay = 'lab-output';
  const latch = variant !== 'held';
  const invert = sign => sourceOn ? sign === 'pressed' ? 'released' : 'pressed' : sign;
  const extra = variant === 'stone' ? 'o' : variant === 'monster' ? 'm' : '.';
  const platform = base.platforms ?? [];
  const rows = [...base.rows, '#'.repeat(width), '#' + extra + '.' + '#'.repeat(width - 3), '#'.repeat(width)];
  const relayGate = { circuit, at: site, direction: 'E', closedWhen: sourceOn ? 'released' : 'pressed' };
  const gates = base.gates.map(gate => gate.circuit === circuit
    ? { ...gate, circuit: relay, closedWhen: invert(gate.closedWhen) } : gate);
  const sid = base.id + '__' + circuit + '__' + variant;
  return { spec: { ...base, id: sid, rows, gates: [...gates, relayGate],
    circuits: [...base.circuits, { id: relay, color: 14, buttons: [latch ? target : site] }],
    platforms: platform.map(item => item.circuit === circuit
      ? { ...item, circuit: relay, activeWhen: invert(item.activeWhen) } : item) }, relay };
}

function inspectAuthorPath(model, actions, relay, producer) {
  let state = core.initialState(model);
  const effects = new Set();
  const changes = [];
  let controller = null;
  for (const [index, action] of actions.entries()) {
    const detail = core.stepDetailed(model, state, action.id, action.data);
    for (const effect of transitionEffects(core, model, state, detail)) if (originalEffects.has(effect)) effects.add(effect);
    if (controller === null && core.circuitPressed(model, state, producer) !== core.circuitPressed(model, detail.state, producer))
      controller = index + 1;
    if (core.circuitPressed(model, state, relay) !== core.circuitPressed(model, detail.state, relay)) changes.push(index + 1);
    state = detail.state;
  }
  assert.ok(state.complete);
  return { effects: [...effects].sort(), relayChanges: changes, controller };
}

async function seal() {
  const bases = new Map();
  const names = (await readdir(directory)).filter(name => /^cycle-3[123]-scellement-.*\.json$/.test(name)).sort();
  for (const name of names) for (const fixture of (await parse(new URL(name, directory))).cases) {
    const { spec } = fixture;
    if (!spec.circuits?.length || !spec.gates?.length || spec.rows.length > 17 || spec.rows[0].length < 4) continue;
    if (!bases.has(spec.id)) bases.set(spec.id, { spec, name });
  }
  const admitted = [];
  let tested = 0;
  for (const { spec: old, name } of bases.values()) {
    const oldModel = core.compileLevel(old);
    for (const circuit of old.circuits.filter(circuit => old.gates.some(gate => gate.circuit === circuit.id))) {
      const initial = core.circuitPressed(oldModel, core.initialState(oldModel), circuit.id);
      for (const variant of ['held', 'stone', 'monster']) {
        tested++;
        const { spec, relay } = coupledSpec(old, circuit.id, variant, initial);
        const model = core.compileLevel(spec);
        const author = searchArena(core, model, bounds);
        if (author.status !== 'solved') continue;
        const profile = inspectAuthorPath(model, author.actions, relay, circuit.id);
        if (!profile.relayChanges.length || !profile.effects.length || profile.controller === null) continue;
        const mute = { ...spec, gates: spec.gates.slice(0, -1) };
        const blocked = searchArena(core, core.compileLevel(mute), bounds);
        if (blocked.status !== 'bounded_exhausted') continue;
        admitted.push({ id: spec.id, spec, from: old.id, source: name, variant, producer: circuit.id, relay,
          authorCost: author.actions.length, profile, ablationStates: blocked.expanded });
      }
    }
  }
  const selected = [];
  const seen = new Set();
  // Sample by effects carried across the new relay before reusing a base.
  const bins = Map.groupBy(admitted, row => row.profile.effects.join('/') + ':' + row.variant);
  for (const rows of bins.values()) {
    const next = rows.find(row => !seen.has(row.from));
    if (!next) continue;
    seen.add(next.from);
    selected.push(next.id);
    if (selected.length === 20) break;
  }
  assert.ok(selected.length);
  await save({ engine, budget, bounds, tested, admitted, nativePreselection: selected });
  console.log(JSON.stringify({ tested, admitted: admitted.length, selected: selected.length,
    families: bins.size, selectedIds: selected }));
}

async function native() {
  const raw = await readFile(input);
  const sealed = JSON.parse(raw);
  const id = args[0];
  assert.equal(sealed.engine, engine);
  assert.deepEqual(sealed.budget, budget);
  assert.ok(sealed.nativePreselection.includes(id));
  const row = sealed.admitted.find(row => row.id === id);
  const world = playRosterWorld(core, row.spec);
  const result = await executePublicWorld(world, await loadNative(engine), budget, { recovery: true });
  const model = core.compileLevel(row.spec);
  const winning = result.won ? checkpoints(core, model, result.issued, result.recoveries) : null;
  const relayRaised = winning?.states.some(state => state.pressure.includes(row.relay)) ?? false;
  await save({ id, engine, budget, seal: digest(raw), won: result.won, operations: result.operations,
    reason: result.reason, recoveries: result.recoveries.length, trace: result.trace, relayRaised, winning });
  console.log(JSON.stringify({ id, won: result.won, operations: result.operations, relayRaised }));
}

async function audit() {
  const raw = await readFile(input);
  const sealed = JSON.parse(raw);
  const receipts = await Promise.all(args.map(path => parse(path)));
  assert.deepEqual(new Set(receipts.map(row => row.id)), new Set(sealed.nativePreselection));
  assert.equal(receipts.length, sealed.nativePreselection.length);
  assert.ok(receipts.every(row => row.engine === engine && row.seal === digest(raw)
    && row.operations <= budget.actions && row.budget.actions === budget.actions));
  const wins = receipts.filter(receipt => receipt.won && receipt.relayRaised);
  const runs = wins.map(row => indexHistory({ id: row.id, states: row.winning.states }));
  const matrixRaw = await readFile(new URL(source, directory));
  const { levels } = JSON.parse(matrixRaw);
  assert.equal(levels.length, 128);
  const ledger = levels.map(level => {
    const [initial, ...steps] = level.checkpoints;
    const adjacent = steps.slice(1).map((next, i) => adjacentWitness(steps[i], next, runs));
    const complete = completeWitness(initial, steps, runs);
    return { game: level.game, level: level.level, archivedWin: level.archivedWin,
      adjacentCount: adjacent.length, matchedAdjacent: adjacent.filter(Boolean).length, adjacent, complete };
  });
  const summary = { inventoriedLevels: ledger.length, levelsWithMatchedAdjacent: ledger.filter(row => row.matchedAdjacent).length,
    adjacentPairs: ledger.reduce((sum, row) => sum + row.adjacentCount, 0),
    matchedAdjacentPairs: ledger.reduce((sum, row) => sum + row.matchedAdjacent, 0),
    completeProjectedSequences: ledger.filter(row => row.complete).length,
    replays: receipts.length, wins: wins.length };
  await save({ engine, budget, seal: digest(raw), source, sourceSha256: digest(matrixRaw), summary,
    receipts: receipts.map(({ winning, ...row }) => ({ ...row, retainedProjectedStates: winning?.states.length ?? 0 })),
    levels: ledger });
  console.log(JSON.stringify(summary));
}

if (mode === 'seal') await seal();
else if (mode === 'native') await native();
else await audit();
