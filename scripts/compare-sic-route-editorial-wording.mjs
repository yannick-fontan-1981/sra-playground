/** Recompose retained native route facts for editorial comparison only.
 * Usage: node scripts/compare-sic-route-editorial-wording.mjs PROOF_JSON_GZ OUT_JSON
 * This does not execute a game, change a score or admit a channel.
 */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { gunzipSync } from 'node:zlib';
import { observedRouteChoiceRationale, observedRouteReturnClause } from '../src/sic/choice-observed-route-rationale.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';
const [input, output] = process.argv.slice(2);
assert.ok(input && output, 'Expected native source proof and comparison output');
const bytes = readFileSync(input), proof = JSON.parse(input.endsWith('.gz') ? gunzipSync(bytes) : bytes);
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const examples = [];
for (const row of proof.examples) {
  if (!row.choice?.criterion?.startsWith('route_intervention.')) continue;
  const beforeFacts = JSON.stringify(row.choice.facts);
  const composed = observedRouteChoiceRationale(row.choice.facts, row.choice.evidence);
  assert.ok(composed);
  const observation = row.receipt.nativeCheck?.observationFacts;
  const after = { reason: renderSentence(composed.clause, row.palette), expectation: renderSentence(composed.expected, row.palette),
    result: observation ? renderSentence(observedRouteReturnClause(observation), row.palette) : null };
  assert.equal(JSON.stringify(row.choice.facts), beforeFacts);
  examples.push({ sequence: row.sequence, level: row.level, criterion: row.choice.criterion,
    nativeSourceSha: proof.sourceSha, choiceFactsSha256: hash(beforeFacts), locations: row.locations,
    legacy: row.legacy, nativeF: row.phrases, recomposed: after,
    changedChannels: Object.keys(after).filter(key => after[key] !== row.phrases[key]) });
}
const sourcePath = 'src/sic/choice-observed-route-rationale.ts';
const result = { schema: 'sic.route-editorial-recomposition.v1', nativeSourceSha: proof.sourceSha,
  nativeProofSha256: hash(bytes), recompositionSourceSha: execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim(),
  recompositionSourceDirty: !!execFileSync('git', ['status', '--porcelain', '--', sourcePath], { encoding: 'utf8' }).trim(),
  recompositionSource: { path: sourcePath, sha256: hash(readFileSync(sourcePath)) },
  scope: 'Offline recomposition of exactly retained native F facts. No new native replay, qualification, color promotion or quality score.',
  operations: examples.length, changedOperations: examples.filter(row => row.changedChannels.length).length,
  changedChannels: Object.fromEntries(['reason','expectation','result'].map(channel => [channel, examples.filter(row => row.changedChannels.includes(channel)).length])),
  examples };
writeFileSync(output, JSON.stringify(result, null, 2) + '\n');
console.log(JSON.stringify({ nativeSourceSha: result.nativeSourceSha, recompositionSourceSha: result.recompositionSourceSha,
  sourceDirty: result.recompositionSourceDirty, operations: result.operations, changedOperations: result.changedOperations, changedChannels: result.changedChannels }));
