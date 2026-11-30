import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { adjacentWitness, checkpoints, completeWitness, indexHistory } from './sic-ordered-checkpoints.mjs';
import { executePublicWorld, loadNative } from './sic-public-world-replay.mjs';
import { loadRosterPhysics, playRosterWorld } from './sic-roster-worlds.mjs';
import { searchArena, transitionEffects } from './sic-shared-arena-search.mjs';

const [mode, output, input, ...args] = process.argv.slice(2);
assert.ok(output && ['seal', 'native', 'audit', 'contrast'].includes(mode));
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
  const testedEngine = args[1] ?? engine;
  const timeOverride = args[2] === undefined ? null : Number(args[2]);
  assert.ok(timeOverride === null || Number.isSafeInteger(timeOverride) && timeOverride >= budget.activeTimeMs);
  const runBudget = timeOverride === null ? budget : { ...budget, activeTimeMs: timeOverride };
  assert.equal(sealed.engine, engine);
  assert.deepEqual(sealed.budget, budget);
  assert.ok(sealed.nativePreselection.includes(id));
  const row = sealed.admitted.find(row => row.id === id);
  const world = playRosterWorld(core, row.spec);
  const result = await executePublicWorld(world, await loadNative(testedEngine), runBudget, { recovery: true });
  const model = core.compileLevel(row.spec);
  const first = {};
  const analysis = args[1] !== undefined;
  const onReturn = analysis ? (before, detail, command, turn) => {
    const after = detail.state;
    const witness = key => { first[key] ??= { turn, strategy: command.strategy }; };
    if (core.circuitPressed(model, before, row.producer) !== core.circuitPressed(model, after, row.producer))
      witness('producer_changed');
    if (!core.circuitPressed(model, before, row.relay) && core.circuitPressed(model, after, row.relay))
      witness('relay_raised');
    const effects = transitionEffects(core, model, before, detail);
    for (const effect of row.profile.effects) if (effects.has(effect)) witness(effect);
  } : undefined;
  const measured = result.won || analysis ? checkpoints(core, model, result.issued, result.recoveries,
    { requireWin: result.won, onReturn }) : null;
  const winning = result.won ? measured : null;
  const relayRaised = winning?.states.some(state => state.pressure.includes(row.relay)) ?? false;
  await save({ id, engine: testedEngine, budget:runBudget, seal: digest(raw), won: result.won, operations: result.operations,
    reason: result.reason, recoveries: result.recoveries.length, trace: result.trace, relayRaised, winning,
    ...(analysis ? { first, initialDecisions: result.issued.slice(0,8).map(({id,family,strategy})=>({id,family,strategy})) } : {}) });
  console.log(JSON.stringify({ id, won: result.won, operations: result.operations, relayRaised }));
}

async function audit() {
  const raw = await readFile(input);
  const sealed = JSON.parse(raw);
  const argEngine = args.find(arg => arg.startsWith('--engine='));
  const testedEngine = argEngine?.split('=')[1] ?? engine;
  const receipts = await Promise.all(args.filter(arg => arg !== argEngine).map(async path => {
    const bytes = await readFile(path);
    return { ...JSON.parse(bytes), resultSha256: digest(bytes) };
  }));
  assert.deepEqual(new Set(receipts.map(row => row.id)), new Set(sealed.nativePreselection));
  assert.equal(receipts.length, sealed.nativePreselection.length);
  for (const row of receipts) {
    assert.deepEqual(row.budget, budget);
    assert.ok(row.engine === testedEngine && row.seal === digest(raw) && row.operations <= budget.actions);
  }
  const wins = receipts.filter(receipt => receipt.won && receipt.relayRaised);
  const nativeHistories = wins.map(row => ({
    id: row.id, states: row.winning.states, fixture: sealed.admitted.find(candidate => candidate.id === row.id),
  }));
  const runs = nativeHistories.map(({ id, states, fixture }) => indexHistory({ id, states, relay: fixture.relay }));
  const refinedRuns = nativeHistories.map(({ id, states, fixture }) => indexHistory({
    id, states, relay: fixture.relay, projectState: publicInterface(fixture),
  }));
  const matrixRaw = await readFile(new URL(source, directory));
  const { levels } = JSON.parse(matrixRaw);
  assert.equal(levels.length, 128);
  const ledger = levels.map(level => {
    const [initial, ...steps] = level.checkpoints;
    const adjacent = steps.slice(1).map((next, i) => adjacentWitness(steps[i], next, runs));
    const adjacentWithRelay = steps.slice(1).map((next, i) => adjacentWitness(steps[i], next, runs, true));
    const adjacentRefined = steps.slice(1).map((next, i) => adjacentWitness(steps[i], next, refinedRuns, true));
    const complete = completeWitness(initial, steps, runs);
    const completeRefined = completeWitness(initial, steps, refinedRuns);
    return { game: level.game, level: level.level, archivedWin: level.archivedWin,
      adjacentCount: adjacent.length, matchedAdjacent: adjacent.filter(Boolean).length, adjacent, adjacentWithRelay,
      adjacentRefined, complete, completeRefined };
  });
  const summary = { inventoriedLevels: ledger.length, levelsWithMatchedAdjacent: ledger.filter(row => row.matchedAdjacent).length,
    adjacentPairs: ledger.reduce((sum, row) => sum + row.adjacentCount, 0),
    matchedAdjacentPairs: ledger.reduce((sum, row) => sum + row.matchedAdjacent, 0),
    matchedAdjacentWithRelay: ledger.reduce((sum, row) => sum + row.adjacentWithRelay.filter(Boolean).length, 0),
    matchedAdjacentRefined: ledger.reduce((sum, row) => sum + row.adjacentRefined.filter(Boolean).length, 0),
    completeProjectedSequences: ledger.filter(row => row.complete).length,
    completeRefinedSequences: ledger.filter(row => row.completeRefined).length,
    replays: receipts.length, wins: wins.length };
  await save({ engine:testedEngine, budget, seal: digest(raw), source, sourceSha256: digest(matrixRaw), summary,
    receipts: receipts.map(({ winning, ...row }) => ({ ...row, retainedProjectedStates: winning?.states.length ?? 0 })),
    levels: ledger });
  console.log(JSON.stringify(summary));
}

// Hide only the laboratory relay's implementation material and private
// internal circuit from the comparison with the published checkpoint schema.
// The relay must still have physically fired to credit a refined pair.
function publicInterface(fixture) {
  const relay = core.compileLevel(fixture.spec).gates.at(-1).at;
  const cell = 20 * relay.y + relay.x;
  const load = { stone: 'stones', monster: 'monsters' }[fixture.variant];
  return state => ({
    ...state, pressure: state.pressure.filter(id => id !== fixture.relay),
    materials: load ? { ...state.materials, [load]: state.materials[load].filter(site => site !== cell && site !== cell + 1) }
      : state.materials,
  });
}

async function contrast() {
  const raw = await readFile(input);
  const sealed = JSON.parse(raw);
  const keeps = [];
  for (const held of sealed.admitted.filter(row => row.variant === 'held')) {
    const latch = sealed.admitted.find(row => row.from === held.from && row.producer === held.producer
      && row.variant === 'stone');
    if (!latch) continue;
    const models = [held, latch].map(row => core.compileLevel(row.spec));
    const path = searchArena(core, models[0], bounds);
    assert.equal(path.status, 'solved');
    let states = models.map(model => core.initialState(model));
    const initial = core.circuitPressed(models[0], states[0], held.producer);
    for (const [index, action] of path.actions.entries()) {
      states = states.map((state, i) => core.stepDetailed(models[i], state, action.id, action.data).state);
      const sourceIsOn = states.every((state, i) => core.circuitPressed(models[i], state, held.producer) !== initial);
      if (!sourceIsOn || states.some((state, i) => state.dead || state.complete
        || !core.circuitPressed(models[i], state, held.relay))) continue;
      for (const id of [1, 2, 3, 4]) {
        const next = states.map((state, i) => core.stepDetailed(models[i], state, id).state);
        if (next.some((state, i) => state.dead || state.failed
          || core.circuitPressed(models[i], state, held.producer) !== initial)) continue;
        const outputs = next.map((state, i) => core.circuitPressed(models[i], state, held.relay));
        if (outputs[0] || !outputs[1]) continue;
        const remaining = next.map((point, i) => {
          const restricted = { ...core, initialState: () => point, stepDetailed(model, before, actionId, data) {
            const reply = core.stepDetailed(model, before, actionId, data);
            if (core.circuitPressed(model, reply.state, held.producer) === initial) return reply;
            return { state: { ...before, failed: true }, phases: [] };
          } };
          return searchArena(restricted, models[i], { ...bounds, budget: bounds.budget - index - 2 });
        });
        if (remaining[0].status === 'bounded_exhausted' && remaining[1].status === 'solved') {
          keeps.push({ base: held.from, held: held.id, latch: latch.id, activationPrefix: index + 1,
            releaseAction: id, outputs, heldStates: remaining[0].expanded, latchSuffix: remaining[1].actions.length });
          break;
        }
      }
      if (keeps.at(-1)?.base === held.from) break;
    }
  }
  await save({ seal: digest(raw), engine, budget, pairedContrasts: keeps });
  console.log(JSON.stringify({ matched: keeps.length, first: keeps[0] ?? null }));
}

if (mode === 'seal') await seal();
else if (mode === 'native') await native();
else if (mode === 'audit') await audit();
else await contrast();
