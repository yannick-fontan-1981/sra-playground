/** Exhaustive operation certificates obtained by composing local pixel traces. */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { writeFile } from 'node:fs/promises';
import {
  buildReasoningLibrary, certifiedChains, certifyCommonFeedback,
  restrictedObservationDifferences, verifyCommonFeedback,
} from './sic-reasoning-arena-grammar.mjs';

const [output] = process.argv.slice(2);
assert.ok(output);
const target = 1000000;
const budget = 112;
const library = buildReasoningLibrary();
const differences = restrictedObservationDifferences(library);
const original = { admissible: 0, overBudget: 0, pairsAdmissible: 0, costHistogram: {} };
const retained = { count: 0, withinOriginal: 0, replacement: 0, structureCount: 0, costHistogram: {} };
const originalDigest = createHash('sha256');
const retainedDigest = createHash('sha256');
const sample = new Map();
const structures = new Set();
const thresholdCases = [];
const tally = (histogram, value) => { histogram[value] = (histogram[value] ?? 0) + 1; };

let scanned = 0;
for (const chain of certifiedChains(library, target * 8, budget)) {
  scanned++;
  const certificate = certifyCommonFeedback(chain, differences, budget);
  const identity = chain.stages.join('.') + '/' + chain.links.join('') + '\n';
  if (scanned <= target) {
    originalDigest.update(identity);
    original.pairsAdmissible += certificate.cases.filter(proof => proof.operations <= budget).length;
    original[certificate.admissible ? 'admissible' : 'overBudget']++;
    tally(original.costHistogram, certificate.worst);
  }
  if (!certificate.admissible) {
    if (certificate.worst === budget + 1 && thresholdCases.length < 4)
      thresholdCases.push({ chain, certificate });
    continue;
  }
  const structure = chain.stages.map(index => library[index].program.family).join('>') + '/' + chain.links.join('');
  structures.add(structure);
  retained.count++;
  retained[scanned <= target ? 'withinOriginal' : 'replacement']++;
  tally(retained.costHistogram, certificate.worst);
  retainedDigest.update(identity);

  // Keep the lowest reproducible fingerprints in each terminal/link stratum.
  // The sampling decision depends only on the grammar, never on policy output.
  const stratum = library[chain.stages.at(-1)].program.family + '/' + chain.links.join('');
  const fingerprint = createHash('sha256').update(identity).digest('hex');
  const existing = sample.get(stratum);
  if (!existing || fingerprint < existing.fingerprint) sample.set(stratum, { chain, certificate, fingerprint });
  if (scanned >= target && retained.count === target) break;
}

assert.equal(original.admissible + original.overBudget, target);
assert.equal(retained.count, target);
const previous = originalDigest.digest('hex');
assert.equal(previous, '32df0390950d25dd11168552be49b7736332819a02824540ba5cc2cc0c7176c1');
retained.structureCount = structures.size;
const physicalChecks = [];
for (const [stratum, { chain, certificate }] of sample) {
  const operations = verifyCommonFeedback(library, chain, certificate);
  physicalChecks.push({ stratum, ordinal: chain.ordinal, stages: chain.stages, links: chain.links,
    operations, passes: operations.every(cost => cost <= budget) });
}
assert.ok(physicalChecks.every(row => row.passes));
const physicalLimits = thresholdCases.map(({ chain, certificate }) => {
  const operations = verifyCommonFeedback(library, chain, certificate);
  assert.equal(Math.max(...operations), budget + 1);
  return { ordinal: chain.ordinal, operations };
});

const summary = { budget, hypothesesPerChain: 4, scanned, original, retained,
  originalDigest: previous, retainedDigest: retainedDigest.digest('hex'),
  physicalChains: physicalChecks.length, physicalWorlds: physicalChecks.length * 4,
  physicalLimitChains: physicalLimits.length };
await writeFile(output, JSON.stringify({ ...summary, physicalChecks, physicalLimits }, null, 2) + '\n');
console.log(JSON.stringify({
  budget, scanned, originalAdmissible: original.admissible, originalOverBudget: original.overBudget,
  originalPairsAdmissible: original.pairsAdmissible, retained: retained.count,
  replacement: retained.replacement, structures: retained.structureCount,
  minWorst: Math.min(...Object.keys(retained.costHistogram).map(Number)), physicalChains: physicalChecks.length,
  physicalWorlds: physicalChecks.length * 4, physicalLimitChains: physicalLimits.length,
  digest: summary.retainedDigest,
}));
