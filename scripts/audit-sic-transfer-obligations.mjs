/** Assemble evidence from static bindings and the synthetic replays. No game is loaded. */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';

const [output, regeneratedSource] = process.argv.slice(2);
assert.ok(output && regeneratedSource);
const directory = new URL('../docs/diagnostics/sic-plan-arbitration/', import.meta.url);
const read = filename => readFile(new URL(filename, directory)).then(JSON.parse);
const digest = bytes => createHash('sha256').update(bytes).digest('hex');
const [previous, ordered, kernel, policy, staticSource] = await Promise.all([
  read('cycle-30-matrice-sources-ss10-ss25.json'),
  read('cycle-34-registre-compositions.json'),
  read('cycle-35-recu-noyaux.json'),
  read('cycle-35-recu-politiques-cachees.json'),
  readFile(regeneratedSource).then(JSON.parse),
]);
assert.equal(kernel.summary.officialLevelsExecuted, 0);
assert.equal(policy.summary.officialLevelsExecuted, 0);
const levelKey = ({ game, level }) => game + '/' + level;
const liveLevels = new Map(staticSource.levels.map(row => [levelKey(row), row]));
const benchmark = new Map(ordered.levels.map(row => [levelKey(row), row]));
const exactKernels = new Map(kernel.rows.map(row => [row.game, row]));
assert.equal(liveLevels.size, 128);
assert.equal(benchmark.size, 128);
assert.equal(exactKernels.size, 16);
const verifiedFiles = new Set();
const rows = [];
for (const row of previous.levels) {
  const { game, level } = row;
  const fresh = liveLevels.get(levelKey(row));
  const measured = benchmark.get(levelKey(row));
  const ruleKernel = exactKernels.get(game);
  assert.ok(fresh && measured && ruleKernel);
  assert.equal(fresh.sourceSpecSha256, row.sourceSpecSha256);
  assert.equal(fresh.witnessSha256, row.witnessSha256);
  assert.deepEqual(fresh.checkpoints, row.checkpoints);
  const sourceKernel = new URL('../experiments/sinking-star-' + game.toLowerCase() + '/src/core.ts', import.meta.url);
  if (!verifiedFiles.has(game)) {
    assert.equal(digest(await readFile(sourceKernel, 'utf8')), ruleKernel.engineSourceSha256);
    verifiedFiles.add(game);
  }
  const inferred = policy.rows.filter(candidate => candidate.game === game
    && candidate.engineSourceSha256 === ruleKernel.engineSourceSha256);
  assert.equal(inferred.length, 4);
  rows.push({
    game, level, sourceSpecSha256: row.sourceSpecSha256, ruleKernelSha256: ruleKernel.engineSourceSha256,
    sourceDesignBindingVerified: fresh.sourceDesignMatch,
    syntheticCascadeCasesOnExactKernel: ruleKernel.witnessed,
    synthesizedPairsOnExactKernel: inferred.filter(candidate => candidate.ok).length,
    foreignBindingRejectsOnExactKernel: inferred.filter(candidate => candidate.foreignFirstDivergence).length,
    trace: { adjacentPairs: measured.adjacentCount, matchedAdjacent: measured.matchedAdjacent,
      syntheticProjection: measured.complete !== null || measured.completeRefined !== null },
    publishedInitialPublicHypothesesComplete: false,
    syntheticToPublishedPolicyTransitionsProved: false,
    chronologicalCarryProved: level === 1 ? 'not_applicable' : false,
    officialResolutionCertified: false,
  });
}
const summary = {
  levelBindingsReverified: rows.filter(row => row.sourceDesignBindingVerified).length,
  exactRuleKernelsWithSyntheticProofs: new Set(rows.filter(row => row.syntheticCascadeCasesOnExactKernel
    && row.synthesizedPairsOnExactKernel).map(row => row.game)).size,
  orderedSourceTransitionsBetweenLevels: rows.filter(row => row.level > 1).length,
  synthesizedSyntheticPairs: policy.summary.synthesized,
  hypothesisFamiliesKnownCompleteOnPublishedStarts: 0,
  provenPolicyTransferTransitionsOnPublishedLevels: 0,
  certifiedOfficialResolutions: 0,
};
await writeFile(output, JSON.stringify({ summary, rows }, null, 2) + '\n');
console.log(JSON.stringify(summary));
