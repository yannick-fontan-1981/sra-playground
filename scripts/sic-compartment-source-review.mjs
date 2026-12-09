/** Recompose the compartment source over frozen public returns, from L1.
 * Usage: node scripts/sic-compartment-source-review.mjs FIXTURE_GZ OUTPUT_GZ
 * This emits review material; it never admits a reason, expectation or result.
 */
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { gunzipSync, gzipSync } from 'node:zlib';
import { measureNativeObservation, publicFrameHash } from '../src/logos-engine/v6-native-observer.ts';
import { createSicMarkedCompartmentFlow } from '../src/sic/marked-compartment-flow.ts';
import { captureChoiceRationale } from '../src/sic/choice-rationale.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';
import { composeCompartmentReturn, readCompartmentReturn } from '../src/sic/compartment-return.ts';

const [fixturePath, outputPath] = process.argv.slice(2);
if (!fixturePath || !outputPath) throw new Error('Provide FIXTURE_GZ and OUTPUT_GZ');
const digest = value => createHash('sha256').update(value).digest('hex');
const fixtureBytes = readFileSync(fixturePath), fixture = JSON.parse(gunzipSync(fixtureBytes));
const family = createSicMarkedCompartmentFlow(), records = [], criteria = {}, combinations = {};
const nativeKeys = ['actions', 'changedRegion', 'concurrentRegion', 'attempt', 'review', 'flow', 'source', 'startBatch', 'startProcess', 'delivery', 'wait', 'release'];
async function observe(view, ref) {
  const parts = /^(.*):epoch:(\d+):revision:(\d+):frame:(.+)$/.exec(ref);
  const measured = await measureNativeObservation({ frame_rows: view.frame, frame_hash: await publicFrameHash(view.frame),
    level: view.level, levels_completed: view.levelsCompleted, state: view.state, palette: view.palette,
    available_action_refs: view.availableActionIds.map(id => 'ACTION' + id) }, Number(parts[3]), parts[1]);
  assert.equal(measured.observation_ref, ref);
  return measured;
}
for (const row of fixture.observations) {
  const before = await observe(row.before, row.ref), after = await observe(row.after, row.afterRef);
  const command = { action_ref: 'ACTION' + row.command.id, data: row.command.data };
  if (row.family !== family.id) {
    await family.observePublicOutcome(before, after, command, row.before.frame, row.after.frame, row.frames);
    continue;
  }
  const proposal = await family.propose(before, row.before.frame, [], 1000);
  assert.ok(proposal);
  const native = Object.fromEntries(nativeKeys.filter(key => key in proposal).map(key => [key, proposal[key]]));
  native.card = Object.fromEntries(['strategy', 'chamber', 'outlet', 'concurrent'].filter(key => key in proposal.sicSituationCard).map(key => [key, proposal.sicSituationCard[key]]));
  assert.deepEqual(native, row.native, 'Native selection changed at action ' + row.sequence);
  const source = proposal.steps[0].resolutionExplanation;
  const choice = captureChoiceRationale(source.choice, { observationRef: before.observation_ref, sequence: row.sequence - 1, level: row.level, stepIndex: 0 });
  assert.ok(choice);
  assert.ok(choice.evidence.every(ref => row.knownEvidence.includes(ref)));
  const record = { game: row.code, sequence: row.sequence, level: row.level, criterion: choice.criterion, tieBreak: choice.facts.tieBreak,
    reason: renderSentence(choice.clause, row.before.palette), expected: renderSentence(choice.expected, row.before.palette),
    legacyReason: source.why, legacyExpected: source.expected, choice,
    sourceLocations: { detail: row.location, executed: row.executedLocation },
    review: { reason: 'open', expectation: 'open', result: 'open' } };
  records.push(record);
  criteria[choice.criterion] = (criteria[choice.criterion] ?? 0) + 1;
  const key = choice.criterion + ':' + choice.facts.tieBreak;
  combinations[key] = (combinations[key] ?? 0) + 1;
  const returned = await family.record(before, after, command, row.before.frame, row.after.frame, proposal, 0, row.frames);
  const measured = readCompartmentReturn(returned?.resolutionObservation, row.ref, row.afterRef);
  record.resultFacts = returned?.resolutionObservation ?? null;
  record.result = measured ? renderSentence(composeCompartmentReturn(measured), row.before.palette) : null;
  record.legacyResult = returned?.reviewEvidence ?? null;
}
const sourcePaths = ['src/sic/marked-compartment-flow.ts', 'src/sic/choice-marked-compartment-rationale.ts', 'src/sic/reasoning-english.ts', 'src/sic/compartment-return.ts'];
const result = { schema: 'sic.compartment-source-review.v1', frozenSourceSha: fixture.sourceSha, fixtureSha256: digest(fixtureBytes),
  sourceHashes: Object.fromEntries(sourcePaths.map(path => [path, digest(readFileSync(new URL('../' + path, import.meta.url)))])),
  publicActionsReconstructed: fixture.observations.length, sourceDecisionsReconstructed: records.length,
  officialResultOfFrozenPublicRecord: fixture.observations.at(-1).after.state,
  criteria, criterionAndTieCombinations: combinations,
  qualification: 'open', reviewScope: 'Chronological reconstruction, source facts and provisional readability comparison. No semantic admission or new native campaign result.',
  proofGuide: {
    currentGeometryAndReadiness: 'The current observation is the first evidence reference; selected, ordered and examined retain the actual measured and compared values.',
    acquiredOutletRole: 'outletRefs retain the last winning before/after pair. deliveryHistory retains each acquired winning pair used by the repeated-delivery rule.',
    batchState: 'flowEvidence retains the observed command transitions from which batch sources, used flags and pending processing were acquired.',
    preferencePolicy: 'priorityRules retain the actual source weights. The producer source hash and ordered option facts show how the winning preference was computed.',
    temporalAvailability: 'Every cited reference was checked against the actual knownEvidence ledger from the frozen executed event, not merely against its revision number.',
    resultBoundary: 'The current command return is used only after the reason has been captured. Its measured contents and correspondence are retained independently, without semantic admission.'
  }, records };
writeFileSync(outputPath, gzipSync(JSON.stringify(result) + '\n', { level: 9 }));
console.log(JSON.stringify({ actions: result.publicActionsReconstructed, decisions: records.length, criteria, criterionAndTieCombinations: Object.keys(combinations).length, qualification: result.qualification, sourceHashes: result.sourceHashes }));
