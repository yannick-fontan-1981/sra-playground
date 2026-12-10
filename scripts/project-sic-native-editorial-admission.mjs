/** Project every field of a retained, clean native editorial proof through the
 * current display gate. Does not replay, approve wording, or rewrite a receipt.
 * node scripts/project-sic-native-editorial-admission.mjs PROOF_JSON_OR_GZ COMPARISONS_JSON OUT_JSON
 */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { gunzipSync } from 'node:zlib';
import { compileReviewRegistry } from './build-sic-choice-rationale-registry.mjs';
import { registryAtFrozenSource } from './sic-explanation-channels-audit.mjs';
import { choiceReasonClause } from '../src/sic/choice-rationale.ts';
import { explanationPresentation } from '../src/sic/resolution-explanation-migration.ts';

const root = fileURLToPath(new URL('..', import.meta.url));
const digest = bytes => createHash('sha256').update(bytes).digest('hex');
const channels = ['reason', 'expectation', 'result'];
const statuses = ['composed_qualified', 'prewritten', 'absent'];

export function projectNativeEditorialProof(proof, comparisons, criteria) {
  assert.equal(proof.sourceDirty, false, 'Only the retained clean native source can be projected');
  assert.equal(comparisons.sourceSha, proof.sourceSha);
  const games = [...new Set(comparisons.examples.map(row => row.game))];
  assert.equal(games.length, 1, 'Each editorial proof is one native trajectory');
  const game = games[0];
  assert.equal(comparisons.examples.length, proof.examples.length * channels.length);
  const judgments = new Map(comparisons.examples.map(row => [row.id, row]));
  assert.equal(judgments.size, comparisons.examples.length);
  const known = new Set(), rows = [];
  const counts = Object.fromEntries(channels.map(channel => [channel,
    Object.fromEntries(statuses.map(status => [status, 0]))]));
  for (const action of proof.examples) {
    assert.equal(action.machineChecks.capturedBeforeCommand, true);
    known.add(action.choice.capturedAt.observationRef);
    assert.ok(action.choice.evidence.every(ref => known.has(ref)), `${game}:${action.sequence}: only retained prior evidence`);
    for (const channel of channels) {
      if (channel === 'result' && action.receipt.nativeCheck?.observationRef) known.add(action.receipt.nativeCheck.observationRef);
      const id = `${game}:${action.level}:${action.sequence}:${channel}`, judgment = judgments.get(id);
      assert.ok(judgment, id + ': exact separate editorial record required');
      assert.ok(['approved', 'rejected'].includes(judgment.verdict));
      assert.equal(judgment.composedText ?? null, action.phrases[channel] ?? null, id + ': exact native wording');
      assert.equal(judgment.legacyText ?? null, action.legacy[channel] ?? null, id + ': same-action inherited wording');
      const clause = channel === 'reason' ? choiceReasonClause(action.choice)
        : action[channel === 'expectation' ? 'expectedClause' : 'resultClause'];
      const presentation = explanationPresentation({ field: channel, clause, choice: action.choice,
        legacy: action.legacy[channel], palette: action.palette, knownEvidence: known, criteria });
      if (judgment.verdict === 'rejected') assert.notEqual(presentation.status, 'composed_qualified', id + ': refusal preserved');
      if (presentation.status === 'composed_qualified') {
        assert.equal(judgment.verdict, 'approved', id + ': exact field approved');
        assert.equal(presentation.text, judgment.composedText, id + ': exact attested display');
      } else if (action.legacy[channel]?.trim()) {
        assert.equal(presentation.status, 'prewritten', id + ': inherited field retained');
        assert.equal(presentation.text, action.legacy[channel].trim());
      } else assert.equal(presentation.status, 'absent');
      counts[channel][presentation.status]++;
      rows.push({ id, level: action.level, sequence: action.sequence, channel,
        editorialVerdict: judgment.verdict, status: presentation.status,
        text: presentation.text, ...(presentation.variant ? { variant: presentation.variant } : {}),
        sourceLocations: action.locations });
    }
  }
  return { schema: 'sic.native-editorial-admission-projection.v1', game, nativeSourceSha: proof.sourceSha,
    scope: 'Complete retained clean local native editorial proof projected through the current display gate; this is not a new replay or a new editorial review.',
    actions: proof.examples.length, fields: rows.length, counts,
    total: Object.fromEntries(statuses.map(status => [status, channels.reduce((sum, channel) => sum + counts[channel][status], 0)])),
    refusedFields: rows.filter(row => row.editorialVerdict === 'rejected').map(row => row.id),
    acceptedButNotAdmitted: rows.filter(row => row.editorialVerdict === 'approved' && row.status !== 'composed_qualified').map(row => row.id),
    allRefusalsPreserved: true, rows };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [proofPath, comparisonsPath, outputPath] = process.argv.slice(2);
  assert.ok(proofPath && comparisonsPath && outputPath);
  const encoded = readFileSync(proofPath), proofBytes = proofPath.endsWith('.gz') ? gunzipSync(encoded) : encoded;
  const comparisonBytes = readFileSync(comparisonsPath), proof = JSON.parse(proofBytes), comparisons = JSON.parse(comparisonBytes);
  const registry = registryAtFrozenSource(proof.sourceSha, compileReviewRegistry(root));
  const result = projectNativeEditorialProof(proof, comparisons, registry.criteria);
  result.admissionSourceSha = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: root, encoding: 'utf8' }).trim();
  result.sourceProofSha256 = digest(proofBytes);
  result.comparisonsSha256 = digest(comparisonBytes);
  result.registrySha256 = digest(JSON.stringify(registry));
  result.instrumentation = ['scripts/project-sic-native-editorial-admission.mjs',
    'scripts/build-sic-choice-rationale-registry.mjs', 'scripts/sic-explanation-editorial-review.mjs',
    'src/sic/resolution-explanation-migration.ts'].map(path => ({ path, sha256: digest(readFileSync(join(root, path))) }));
  writeFileSync(outputPath, JSON.stringify(result, null, 2) + '\n');
  console.log(JSON.stringify({ game: result.game, actions: result.actions, counts: result.counts,
    acceptedButNotAdmitted: result.acceptedButNotAdmitted }));
}
