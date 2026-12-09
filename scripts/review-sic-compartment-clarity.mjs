/** Reconstruct changed English from an existing public trajectory.
 * This is diagnostic replay of the family, not a native engine campaign or an
 * admission catalogue. Every output retains both source identities explicitly.
 * Usage: node scripts/review-sic-compartment-clarity.mjs OUT_JSON
 */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { measureNativeObservation, publicFrameHash } from '../src/logos-engine/v6-native-observer.ts';
import { createSicMarkedCompartmentFlow } from '../src/sic/marked-compartment-flow.ts';
import { composeCompartmentReturn, readCompartmentReturn } from '../src/sic/compartment-return.ts';
import { captureChoiceRationale } from '../src/sic/choice-rationale.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';
const destination = process.argv[2];
assert.ok(destination, 'Expected output JSON path');
const hash = data => createHash('sha256').update(data).digest('hex');
const paths = ['src/sic/marked-compartment-flow.ts', 'src/sic/choice-marked-compartment-rationale.ts',
  'src/sic/compartment-return.ts', 'src/sic/choice-rationale.ts', 'src/sic/reasoning-english.ts'];
const root = new URL('../', import.meta.url);
const sourceFingerprints = paths.map(path => ({ path, sha256: hash(readFileSync(new URL(path, root))) }));
const fixturePath = new URL('../tests/fixtures/sic-compartment-choice-public.json.gz', import.meta.url);
const fixture = JSON.parse(gunzipSync(readFileSync(fixturePath)));
const proofPath = new URL('../docs/diagnostics/sic-choice-rationale-109/spor-f-editorial-source-proof.json.gz', import.meta.url);
const proof = JSON.parse(gunzipSync(readFileSync(proofPath)));
const original = new Map(proof.examples.map(example => [example.sequence, example]));
async function observe(view, ref) {
  const [, session, , revision] = /^(.*):epoch:(\d+):revision:(\d+):frame:(.+)$/.exec(ref);
  const observation = await measureNativeObservation({ frame_rows: view.frame, frame_hash: await publicFrameHash(view.frame),
    level: view.level, levels_completed: view.levelsCompleted, state: view.state, palette: view.palette,
    available_action_refs: view.availableActionIds.map(id => `ACTION${id}`) }, Number(revision), session);
  assert.equal(observation.observation_ref, ref);
  return observation;
}
const keys = ['actions', 'changedRegion', 'concurrentRegion', 'attempt', 'review', 'flow', 'source', 'startBatch', 'startProcess', 'delivery', 'wait', 'release'];
const family = createSicMarkedCompartmentFlow(), examples = [];
for (const row of fixture.observations) {
  const before = await observe(row.before, row.ref), after = await observe(row.after, row.afterRef);
  const command = { action_ref: `ACTION${row.command.id}`, data: row.command.data };
  if (row.family !== family.id) {
    await family.observePublicOutcome(before, after, command, row.before.frame, row.after.frame, row.frames);
    continue;
  }
  const proposal = await family.propose(before, row.before.frame, [], 1000);
  assert.ok(proposal);
  const native = Object.fromEntries(keys.filter(key => key in proposal).map(key => [key, proposal[key]]));
  native.card = Object.fromEntries(['strategy', 'chamber', 'outlet', 'concurrent'].filter(key => key in proposal.sicSituationCard)
    .map(key => [key, proposal.sicSituationCard[key]]));
  assert.deepEqual(native, row.native, `Native selection differs at ${row.sequence}`);
  const choice = captureChoiceRationale(proposal.steps[0].resolutionExplanation.choice,
    { observationRef: before.observation_ref, sequence: row.sequence - 1, level: row.level, stepIndex: 0 });
  assert.ok(choice); assert.ok(choice.evidence.every(ref => row.knownEvidence.includes(ref)));
  const returned = await family.record(before, after, command, row.before.frame, row.after.frame, proposal, 0, row.frames);
  const facts = readCompartmentReturn(returned.resolutionObservation, row.ref, row.afterRef);
  assert.ok(facts);
  const current = { reason: renderSentence(choice.clause, row.before.palette),
    expectation: renderSentence(choice.expected, row.before.palette), result: renderSentence(composeCompartmentReturn(facts), row.before.palette) };
  const previous = original.get(row.sequence);
  examples.push({ game: 'SPOR', level: row.level, sequence: row.sequence, originalSourceSha: proof.sourceSha,
    original: previous.phrases, revised: current, legacy: previous.legacy,
    changedChannels: Object.keys(current).filter(channel => current[channel] !== previous.phrases[channel]),
    outletContext: choice.facts.outletContext ?? null, primaryEvidence: proposal.steps[0].resolutionExplanation.primaryEvidence ?? null,
    localPatches: facts.localPatches ?? [], compared: facts.compared,
    nativeSelectionUnchanged: true, allEvidencePreexisting: true, editorialAdmission: 'pending-new-native-replay-and-review' });
}
assert.equal(examples.length, 103);
const sourceSha = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: root, encoding: 'utf8' }).trim();
const sourceDirty = execFileSync('git', ['status', '--porcelain', '--', ...paths], { cwd: root, encoding: 'utf8' }).trim().length > 0;
const report = { schema: 'sic.compartment-clarity-reconstruction.v1', producerSourceSha: sourceSha, producerSourceDirty: sourceDirty,
  sourceFingerprints, trajectorySourceSha: fixture.sourceSha, originalTextSourceSha: proof.sourceSha,
  evidence: { fixtureSha256: hash(readFileSync(fixturePath)), originalProofSha256: hash(readFileSync(proofPath)) },
  scope: { publicOperationsRead: fixture.observations.length, familyDecisionsReconstructed: examples.length, nativeReplay: false,
    independentEditorialApproval: false, reason: 'Existing public observations were fed chronologically into the corrected family.' },
  changes: Object.fromEntries(['reason', 'expectation', 'result'].map(channel => [channel,
    examples.filter(example => example.changedChannels.includes(channel)).length])), examples };
writeFileSync(destination, JSON.stringify(report, null, 2) + '\n');
process.stdout.write(JSON.stringify({ sourceSha, sourceDirty, scope: report.scope, changes: report.changes }) + '\n');
