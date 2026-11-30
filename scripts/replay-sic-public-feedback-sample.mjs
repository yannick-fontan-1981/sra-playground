import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { buildReasoningLibrary, playReasoningWorld } from './sic-reasoning-arena-grammar.mjs';
import { executePublicWorld, loadNative } from './sic-public-world-replay.mjs';

const [input, output, worldIndex] = process.argv.slice(2);
const variant = Number(worldIndex);
assert.ok(input && output && Number.isInteger(variant) && variant >= 0 && variant < 4);
const bytes = await readFile(input);
const receipt = JSON.parse(bytes);
assert.equal(receipt.retained.count, 1000000);
const chosen = receipt.physicalChecks.reduce((first, row) => first.ordinal < row.ordinal ? first : row);
assert.ok(chosen.passes);
const library = buildReasoningLibrary();
const stages = chosen.stages.map(index => library[index].program);
const links = chosen.links.map((link, index) => variant === index + 1 ? 1 - link : link);
const budget = { actions: receipt.budget, activeTimeMs: 45000, source: 'matched_comparison' };
const engine = '443108f7a19c8454a361ca610c36b6ff7d838dab';
const native = await loadNative(engine);
const world = playReasoningWorld({ stages, links });
let roomsSeen = 1;
let activatedBridge = false;
const step = world.step;
world.step = (...args) => {
  const observed = step(...args);
  const stageBand = observed.frame[2 + 3 * 5];
  const rooms = [3, 4, 5, 6].filter(x => stageBand[2 + 3 * x] === 5).length;
  roomsSeen = Math.max(roomsSeen, rooms);
  activatedBridge ||= [7, 11].some(y => observed.frame[2 + 3 * y][3 + 3 * 9] === 7);
  return observed;
};
const outcome = await executePublicWorld(world, native, budget, { recovery: true });
const undo = outcome.recoveries.filter(row => row.method === 'undo').length;
const reset = outcome.recoveries.filter(row => row.method === 'reset').length;
assert.equal(outcome.actions + reset + undo, outcome.operations);
const result = {
  engine, budget, seal: createHash('sha256').update(bytes).digest('hex'),
  population: receipt.retainedDigest, chain: chosen.ordinal, variant,
  controllerOperations: chosen.operations[variant], won: outcome.won, operations: outcome.operations,
  undo, reset, roomsSeen, activatedBridge, trace: outcome.trace, reason: outcome.reason,
};
await writeFile(output, JSON.stringify(result, null, 2) + '\n');
console.log(JSON.stringify(result));
