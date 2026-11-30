import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { buildReasoningLibrary, certifiedChains, playReasoningWorld, verifyChain } from './sic-reasoning-arena-grammar.mjs';
import { executePublicWorld, loadNative } from './sic-public-world-replay.mjs';

const [mode, output, input] = process.argv.slice(2);
assert.ok(['seal', 'replay'].includes(mode) && output);
const reference = '443108f7a19c8454a361ca610c36b6ff7d838dab';
const budget = { actions: 112, activeTimeMs: 45000, source: 'matched_comparison' };
const save = data => writeFile(output, JSON.stringify(data, null, 2) + '\n');

async function seal() {
  const library = buildReasoningLibrary();
  const cases = [];
  for (const family of ['single', 'parallel']) {
    for (const law of [0, 1]) {
      const { program, certificate } = library.find(row => row.program.family === family && row.program.law === law);
      cases.push({ id: family + '-' + law, group: 'local', family, program, certificate });
    }
  }
  const families = new Set();
  const digest = createHash('sha256');
  let count = 0, minCost = budget.actions, maxCost = 0, maxContrastCost = 0;
  const sampled = new Set();
  for (const chain of certifiedChains(library, 1000000, budget.actions)) {
    count++;
    const stages = chain.stages.map(index => library[index].program);
    const family = stages.map(stage => stage.family).join('>') + '/' + chain.links.join('');
    families.add(family);
    digest.update(chain.stages.join('.') + '/' + chain.links.join('') + '\n');
    minCost = Math.min(minCost, chain.total);
    maxCost = Math.max(maxCost, chain.total);
    maxContrastCost = Math.max(maxContrastCost, ...chain.contrastCosts);
    if (sampled.size < 8 && !sampled.has(family)) {
      sampled.add(family);
      const contrast = verifyChain(library, chain);
      cases.push({ id: 'chain-' + chain.ordinal, group: 'reserve', family, program: { stages, links: chain.links },
        certificate: { ...chain, ...contrast } });
    }
  }
  assert.equal(count, 1000000);
  assert.equal(cases.length, 12);
  const population = { count, localCertified: library.length,
    localWithTwoRoutes: library.filter(row => row.routes.every(Boolean)).length, families: families.size,
    minCost, maxCost, maxContrastCost, digest: digest.digest('hex') };
  await save({ reference, budget, population, cases });
  console.log(JSON.stringify(population));
}

async function replay() {
  const bytes = await readFile(input);
  const sealed = JSON.parse(bytes);
  assert.equal(sealed.reference, reference);
  assert.deepEqual(sealed.budget, budget);
  const escaped = createHash('sha256').update(bytes).digest('hex');
  const [start, parts] = process.env.SIC_PHYSICAL_SHARD?.split('/').map(Number) ?? [0, 1];
  assert.ok(Number.isInteger(start) && Number.isInteger(parts) && start >= 0 && start < parts);
  const native = await loadNative(reference);
  const rows = [];
  for (const [i, { id, group, family, program }] of sealed.cases.entries()) {
    if (i % parts !== start) continue;
    const result = await executePublicWorld(playReasoningWorld(program), native, budget, { recovery: true, pixelEvidence: true });
    const undo = result.recoveries.filter(item => item.method === 'undo').length;
    const reset = result.recoveries.filter(item => item.method === 'reset').length;
    assert.equal(result.operations, result.actions + undo + reset);
    const row = { id, group, family, won: result.won, operations: result.operations, undo, reset,
      trace: result.trace, reason: result.reason };
    rows.push(row);
    console.log(JSON.stringify(row));
    await save({ reference, budget, seal: escaped, rows });
  }
}

if (mode === 'seal') await seal();
else await replay();
