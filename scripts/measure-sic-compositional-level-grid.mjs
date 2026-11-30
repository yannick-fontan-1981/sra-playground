/** Exhaust the versioned physical grid, and replay a stratified sample. */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { writeFile } from 'node:fs/promises';
import { buildLevel, modes, outputModes, playCertificate, verifyWiring, wirings } from './sic-compositional-level-grid.mjs';
import { loadRosterPhysics, playRosterWorld } from './sic-roster-worlds.mjs';

const [command, destination, argument = '8192', columnArg, codeArg, approachArg = 'open'] = process.argv.slice(2);
assert.ok(destination && ['scan', 'probe', 'exhibit'].includes(command),
  'Usage: scan output.json [replays per size and approach] | probe output.json | exhibit output.json actors columns mode-code [open|bridge]');
const core = await loadRosterPhysics();
const approaches = count => count === 1 ? ['open'] : ['open', 'bridge'];

if (command === 'exhibit') {
  const count = Number(argument);
  const columns = columnArg.split('.').map(Number);
  const code = Number(codeArg);
  assert.ok(count >= 1 && count <= 5 && Number.isInteger(count));
  assert.ok(Number.isInteger(code) && code >= 0 && code < modes.length ** count);
  assert.ok([...wirings(count)].some(option => option.every((v, i) => v === columns[i]) && option.length === columns.length));
  const world = buildLevel(count, columns, code, approachArg);
  const result = playCertificate(core, world);
  const game = playRosterWorld(core, world.spec);
  const initial = game.observe();
  let last = initial;
  for (const action of result.actions) last = game.step(action.id, action.data);
  assert.equal(last.levelsCompleted, 1);
  await writeFile(destination, JSON.stringify({ ...world, ...result }, null, 2) + '\n');
  console.log(JSON.stringify({ id: world.spec.id, actions: result.actions.length, complete: true }));
} else if (command === 'probe') {
  const coverage = [];
  for (let count = 1; count <= 5; count++) {
    const shapes = [...wirings(count)];
    const sample = new Set([0, Math.floor(shapes.length / 2), shapes.length - 1]);
    for (const approach of approaches(count)) {
      let experiments = 0, assignments = 0, physicalActions = 0;
      for (const index of sample) for (let code = 0; code < modes.length ** count; code++) {
        const world = buildLevel(count, shapes[index], code, approach);
        const result = playCertificate(core, world, { inspectAssignments: true });
        experiments++;
        assignments += result.assignments;
        physicalActions += result.actions.length;
      }
      const row = { actors: count, approach, experiments, assignments, physicalActions };
      coverage.push(row);
      console.log(JSON.stringify(row));
    }
  }
  await writeFile(destination, JSON.stringify({ coverage }, null, 2) + '\n');
} else {
  const requested = Number(argument);
  assert.ok(Number.isInteger(requested) && requested > 0);
  const hash = createHash('sha256');
  const packet = Buffer.alloc(7);
  const coverage = [];

  for (let count = 1; count <= 5; count++) {
    const shapes = [...wirings(count)];
    const variants = modes.length ** count;
    const total = variants * shapes.length;
    const targets = Math.min(total, requested);
    const indexes = new Set(Array.from({ length: targets }, (_, i) =>
      targets === 1 ? 0 : Math.floor(i * (total - 1) / (targets - 1))));
    const gates = Array.from({ length: variants }, (_, code) =>
      outputModes(count, code).reduce((mask, mode, i) => mask | (Number(mode === 'gate') << i), 0));
    const mixed = Array.from({ length: variants }, (_, code) => new Set(outputModes(count, code)).size === modes.length);
    for (const approach of approaches(count)) {
      const stat = { actors: count, approach, wiringShapes: shapes.length, worlds: 0, allThreeEffects: 0,
        noCommonWindow: 0, factoredAssignments: 0, decisiveWireContrasts: 0,
        physicalReplays: 0, physicalActions: 0, maxActions: 0, pressureChanges: 0, pistons: 0, platformChanges: 0 };
      packet[0] = count;
      packet[6] = Number(approach === 'bridge');
      for (const [index, columns] of shapes.entries()) {
        const { truth, contrasts } = verifyWiring(core, count, columns, approach);
        stat.factoredAssignments += truth.length;
        stat.decisiveWireContrasts += contrasts;
        const windows = new Set(truth);
        for (let i = 0; i < columns.length; i++) packet[i + 1] = columns[i];
        for (let code = 0; code < variants; code++) {
          packet[5] = code;
          hash.update(packet);
          stat.worlds++;
          if (mixed[code]) stat.allThreeEffects++;
          if (!windows.has(gates[code])) stat.noCommonWindow++;
          if (!indexes.has(index * variants + code)) continue;
          const played = playCertificate(core, buildLevel(count, columns, code, approach));
          stat.physicalReplays++;
          stat.physicalActions += played.actions.length;
          stat.maxActions = Math.max(stat.maxActions, played.actions.length);
          stat.pressureChanges += played.changes;
          stat.pistons += played.pistons;
          stat.platformChanges += played.platformChanges;
        }
      }
      assert.equal(stat.worlds, total);
      assert.equal(stat.physicalReplays, indexes.size);
      coverage.push(stat);
      console.log(JSON.stringify(stat));
    }
  }
  const totals = Object.fromEntries(['worlds', 'allThreeEffects', 'noCommonWindow', 'factoredAssignments',
    'decisiveWireContrasts', 'physicalReplays', 'physicalActions'].map(key =>
    [key, coverage.reduce((sum, row) => sum + row[key], 0)]));
  const result = { grammar: 'connected-physical-control-v1', coverage, totals, sha256: hash.digest('hex') };
  await writeFile(destination, JSON.stringify(result, null, 2) + '\n');
  console.log(JSON.stringify({ totals, sha256: result.sha256 }));
}
