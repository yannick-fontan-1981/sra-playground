import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { compileNetwork, exchangePrograms, hasDecisiveInterventions, networkPrograms } from './sic-composite-arena-corpus.mjs';
import { playCertificate, verifyWiring } from './sic-compositional-level-grid.mjs';
import { arenaCertificate, searchArena } from './sic-shared-arena-search.mjs';
import { loadRosterPhysics, playRosterWorld } from './sic-roster-worlds.mjs';
import { executePublicWorld, loadNative } from './sic-public-world-replay.mjs';

const [mode, output, input, reference] = process.argv.slice(2);
assert.ok(['scale', 'screen', 'seal', 'replay'].includes(mode) && output);
const digest = data => createHash('sha256').update(data).digest('hex');
const read = async file => JSON.parse(await readFile(file, 'utf8'));
const write = async data => writeFile(output, JSON.stringify(data, null, 2) + '\n');
const budget = { actions: 256, activeTimeMs: 180000, source: 'matched_comparison' };

function worldKey(spec) {
  const { rows, facing, circuits, gates, platforms } = spec;
  return digest(JSON.stringify([rows, facing, circuits, gates, platforms])).slice(0, 32);
}

async function scale() {
  const quotas = { 3: { nested: 11520, overlap: 3360 }, 4: { nested: 130000, overlap: 32000 },
    5: { nested: 150000, overlap: 180000 } };
  const fingerprints = new Set();
  const graphs = new Set();
  const groups = {};
  const indexHash = createHash('sha256');
  const reservePool = {};
  for (const actors of [3, 4, 5]) {
    for (const [shape, cap] of Object.entries(quotas[actors])) for (const approach of ['bridge', 'ray']) {
      let count = 0;
      for (const program of networkPrograms(actors, shape, approach, cap)) {
        const stratum = program.family;
        const graph = actors + ':' + program.columns.join('.');
        if (!graphs.has(graph)) {
          assert.ok(hasDecisiveInterventions(program), graph);
          graphs.add(graph);
        }
        const { spec } = compileNetwork(program);
        const key = worldKey(spec);
        assert.ok(!fingerprints.has(key), 'Repeated physical world: ' + spec.id);
        fingerprints.add(key);
        indexHash.update(key);
        groups[stratum] = ++count;
        // Only the content fingerprint influences selection. No SIC output is
        // available here. A deterministic bounded reservoir covers each stratum.
        const pool = reservePool[stratum] ??= [];
        if (pool.length < 16 || key < pool.at(-1).key) {
          pool.push({ program, key });
          pool.sort((a, b) => a.key.localeCompare(b.key));
          if (pool.length > 16) pool.pop();
        }
      }
      assert.equal(count, cap, actors + ':' + shape + ':' + approach);
    }
  }
  const shortPrograms = [];
  for (const { family, spec } of exchangePrograms()) {
    const key = worldKey(spec);
    assert.ok(!fingerprints.has(key), 'Repeated physical world: ' + spec.id);
    fingerprints.add(key);
    indexHash.update(key);
    groups[family] = (groups[family] ?? 0) + 1;
    shortPrograms.push({ id: spec.id, family, key });
  }
  const meta = {
    worlds: fingerprints.size, incidenceGraphs: graphs.size, groups,
    fingerprint: indexHash.digest('hex'),
    fingerprintFields: ['rows', 'facing', 'circuits', 'gates', 'platforms'],
  };
  await write({ ...meta, shortPrograms, reservePool });
  console.log(JSON.stringify(meta));
}

const bounds = { budget: 40, stateCap: 120000 };
async function screen(core) {
  const result = [];
  for (const { family, spec, required } of exchangePrograms()) {
    const model = core.compileLevel(spec);
    const nominal = searchArena(core, model, bounds);
    const row = { family, spec, key: worldKey(spec), nominal: nominal.status, required, contrasts: {} };
    if (nominal.status === 'solved') {
      const witness = arenaCertificate(core, model, nominal.actions);
      assert.equal(witness.complete, true);
      row.witnessActions = nominal.actions.length;
      row.effectSteps = Object.fromEntries(required.map(effect => [effect, witness.effectSteps[effect] ?? []]));
      for (const without of required)
        row.contrasts[without] = searchArena(core, model, { ...bounds, without }).status;
      const [early, late] = required;
      row.reverse = searchArena(core, model, { ...bounds, order: { early, late } }).status;
      row.certified = required.every(effect => row.effectSteps[effect].length
        && row.contrasts[effect] === 'bounded_exhausted');
      const world = playRosterWorld(core, spec);
      let last;
      for (const { id, data } of nominal.actions) last = world.step(id, data);
      assert.equal(last.levelsCompleted, 1);
    }
    result.push(row);
    const { spec: { id }, certified, witnessActions, contrasts, reverse } = row;
    console.log(JSON.stringify({ id, family, certified: !!certified, nominal: row.nominal, witnessActions, contrasts, reverse }));
  }
  return result;
}

async function seal(core) {
  const { reservePool, shortPrograms, ...population } = await read(input);
  const short = await screen(core);
  assert.deepEqual(short.map(({ spec, family, key }) => ({ id: spec.id, family, key })), shortPrograms);
  const cases = short.filter(row => row.certified);
  // Reserve complete network strata, with different topologies and
  // approaches. Keep all physically qualified reservoir entries, with at most
  // two per stratum to keep the public replay bounded.
  const heldOut = [
    '3:overlap:bridge:persistent-and-conditional',
    '4:nested:ray:persistent-and-conditional',
    '5:overlap:ray:persistent-and-conditional',
  ];
  const networkScreen = [];
  for (const family of heldOut) {
    let retained = 0;
    for (const { program, key } of reservePool[family]) {
      const world = compileNetwork(program);
      assert.equal(worldKey(world.spec), key);
      let witness;
      try {
        witness = playCertificate(core, world);
      } catch (error) {
        networkScreen.push({ family, key, rejected: 'physical_witness', reason: error.message });
        continue;
      }
      if (witness.actions.length > budget.actions || witness.changes === 0 || witness.pistons === 0 || witness.platformChanges === 0) {
        networkScreen.push({ family, key, rejected: 'witness_budget_or_no_cascade', witnessActions: witness.actions.length });
        continue;
      }
      const { contrasts } = verifyWiring(core, program.outlets, program.columns, program.approach);
      const measured = playCertificate(core, world, { inspectAssignments: true });
      assert.equal(measured.assignments, 16);
      cases.push({ family, spec: world.spec, key, program, witnessActions: witness.actions.length,
        pressureChanges: witness.changes, pistons: witness.pistons, platformChanges: witness.platformChanges,
        wiringContrasts: contrasts, measuredAssignments: measured.assignments });
      console.log(JSON.stringify({ family, id: world.spec.id, key, witnessActions: witness.actions.length, contrasts }));
      if (++retained === 2) break;
    }
  }
  assert.ok(new Set(cases.map(row => row.family)).size >= 4, 'Insufficient qualified physics families');
  const shortScreen = short.map(({ spec, ...row }) => ({ ...row, id: spec.id }));
  await write({ budget, population, heldOut, cases, shortScreen, networkScreen });
}

async function replay(core) {
  const bytes = await readFile(input);
  const sealHash = digest(bytes);
  const sealed = JSON.parse(bytes);
  assert.deepEqual(sealed.budget, budget);
  const native = await loadNative(reference);
  const rows = [];
  const shard = process.env.SIC_PHYSICAL_SHARD?.split('/').map(Number);
  if (shard) assert.ok(shard.length === 2 && shard.every(Number.isInteger) && shard[0] >= 0 && shard[0] < shard[1]);
  for (const [index, { family, spec, key }] of sealed.cases.entries()) {
    if (shard && index % shard[1] !== shard[0]) continue;
    assert.equal(worldKey(spec), key);
    const outcome = await executePublicWorld(playRosterWorld(core, spec), native, budget, { recovery: true, pixelEvidence: true });
    const undo = outcome.recoveries.filter(item => item.method === 'undo').length;
    const reset = outcome.recoveries.filter(item => item.method === 'reset').length;
    assert.equal(outcome.operations, outcome.actions + undo + reset);
    const evidence = Object.create(null);
    for (const { reason } of outcome.pixelReturns) evidence[reason] = (evidence[reason] ?? 0) + 1;
    const moves = outcome.issued.map(({ id, data, before, after }) => JSON.stringify([id, data, before, after]));
    const row = { id: spec.id, family, key, won: outcome.won, actions: outcome.actions,
      operations: outcome.operations, undo, reset, reason: outcome.reason, trace: outcome.trace, evidence,
      repeatedMoves: moves.length - new Set(moves).size };
    rows.push(row);
    console.log(JSON.stringify(row));
    await write({ sealHash, reference, budget, rows });
  }
}

if (mode === 'scale') await scale();
else {
  const core = await loadRosterPhysics();
  if (mode === 'screen') await write(await screen(core));
  else if (mode === 'seal') await seal(core);
  else await replay(core);
}
