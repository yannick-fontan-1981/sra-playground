import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { NativeKnowledgeStore } from '../src/logos-engine/v6-knowledge-store.ts';
import { measureNativeObservation, publicFrameHash } from '../src/logos-engine/v6-native-observer.ts';
import { createSicWindowRelation } from '../src/sic/window-relation.ts';
import { captureChoiceRationale } from '../src/sic/choice-rationale.ts';
import { projectResolutionReasoning } from '../src/sic/resolution-reasoning.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';

const fixture = JSON.parse(gunzipSync(readFileSync(new URL('../tests/fixtures/sic-ft09-public-returns.json.gz', import.meta.url))).toString());
const frozen = JSON.parse(readFileSync(new URL('../docs/diagnostics/sic-choice-rationale-109/ft09-next-source-acceptance.json', import.meta.url)));
const family = createSicWindowRelation();
const rows = new Map(fixture.examples.map(row => [row.sequence, row]));
const old = new Map(frozen.examples.map(row => [row.sequence, row]));
const observationCache = new Map();
async function observation(board, ref) {
  if (observationCache.has(ref)) return observationCache.get(ref);
  const parts = /^(.*):epoch:(\d+):revision:(\d+):frame:([a-f0-9]+)$/.exec(ref);
  assert.ok(parts);
  const measured = await measureNativeObservation({ frame_rows: board.frame, frame_hash: await publicFrameHash(board.frame),
    level: Number(parts[2]), levels_completed: board.levelsCompleted, state: board.state, palette: board.palette,
    available_action_refs: board.availableActionIds.map(id => 'ACTION' + id) }, Number(parts[3]), parts[1]);
  assert.equal(measured.observation_ref, ref);
  observationCache.set(ref, measured); return measured;
}
const examples = [];
let sequence = 1;
await family.attachPrograms(new NativeKnowledgeStore('field-clarity-prefix-review', old.get(1).choice.capturedAt.observationRef));
while (sequence <= 75) {
  const row = rows.get(sequence), baseline = old.get(sequence);
  const before = await observation(row.before, baseline.choice.capturedAt.observationRef);
  const proposal = await family.propose(before, row.before.frame, [], 100);
  assert.ok(proposal, `${sequence}: native field proposal`);
  for (let index = 0; index < proposal.steps.length; index++) {
    const current = sequence + index, row = rows.get(current), baseline = old.get(current), step = proposal.steps[index];
    assert.ok(row && baseline, `${current}: retained public action`);
    assert.deepEqual(step.action, { action_ref: 'ACTION' + baseline.command.id, data: baseline.command.data }, `${current}: exact retained public command`);
    const pre = await observation(row.before, baseline.choice.capturedAt.observationRef);
    const after = await observation(row.after, row.receipt.nativeCheck.observationRef);
    const permission = await family.before(proposal, index, { frame_rows: row.before.frame, frame_hash: pre.frame_hash,
      level: row.before.level, levels_completed: row.before.levelsCompleted, state: row.before.state, palette: row.before.palette,
      available_action_refs: row.before.availableActionIds.map(id => 'ACTION' + id) }, pre);
    assert.equal(permission.admitted, true, `${current}: unchanged actual public precondition admits the command`);
    const outcome = family.after(proposal, index, pre, after, row.before.frame, row.after.frame);
    assert.notEqual(outcome.matched, false, `${current}: original public return still admits this native prefix`);
    const recorded = family.record(pre, after, step.action, row.before.frame, row.after.frame, proposal, index, row.after.frames);
    const choice = captureChoiceRationale(step.resolutionExplanation.choice, baseline.choice.capturedAt, baseline.choice.continuation);
    assert.ok(choice, `${current}: finite and temporally available explanation facts`);
    const sourceFacts = structuredClone(choice.facts); delete sourceFacts.alignment.proof; delete sourceFacts.explanationContext;
    if (sourceFacts.binary) { delete sourceFacts.binary.tradeoffs; delete sourceFacts.binary.neighbors; }
    assert.deepEqual(sourceFacts, baseline.choice.facts, `${current}: only retained alignment provenance was added to decision facts`);
    const won = row.after.levelsCompleted > row.before.levelsCompleted;
    const reasoning = projectResolutionReasoning(row.receipt, { family: 'sic_reconcile_observed_fields',
      resolutionEvidence: { choice, observations: [], alternatives: [] } }, won, { before: row.before.frame, after: row.after.frame, frames: row.after.frames });
    assert.ok(reasoning);
    examples.push({ sequence: current, level: baseline.level, command: step.action, criterion: choice.criterion,
      choice, expectedClause: reasoning.expected, resultClause: reasoning.finding, palette: row.before.palette,
      phrases: { reason: renderSentence(reasoning.why, row.before.palette), expectation: renderSentence(reasoning.expected, row.before.palette),
        result: renderSentence(reasoning.finding, row.before.palette) },
      legacy: { reason: step.resolutionExplanation.why, expectation: step.resolutionExplanation.expected,
        result: recorded.reviewEvidence ?? row.receipt.nativeCheck.observed ?? null },
      previous: baseline.phrases, locations: baseline.locations });
  }
  sequence += proposal.steps.length;
}
assert.equal(examples.length, 75);
const sourcePaths = ['src/sic/choice-field-rationale.ts', 'src/sic/window-relation.ts', 'src/sic/reasoning-english.ts', 'src/sic/resolution-reasoning.ts',
  'src/sic/choice-rationale.ts', 'src/sic/resolution-explanation-migration.ts', 'scripts/sic-choice-rationale-review.mjs'];
const packet = { schema: 'sic.ft09-clarity-prefix-review.v1', sourceHead: execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim(),
  sourceDirty: Boolean(execFileSync('git', ['status', '--porcelain', '--untracked-files=no'], { encoding: 'utf8' }).trim()),
  fixtureSourceSha: frozen.sourceSha, scope: 'Native field selector over 75 chronological retained public before/after frames; this is not a new game-runtime campaign.',
  sourceFiles: Object.fromEntries(sourcePaths.map(path => [path, createHash('sha256').update(readFileSync(new URL('../' + path, import.meta.url))).digest('hex')])),
  commandAndDecisionFactsIdentical: true, allReturnsAdmitOriginalPrefix: true, publicationAdmission: 'withheld_pending_frozen_replay_and_editorial_review', examples };
const destination = process.argv[2] ?? new URL('../ft09-clarity-prefix-review.json', import.meta.url);
writeFileSync(destination, JSON.stringify(packet, null, 2) + '\n');
console.log(JSON.stringify({ actions: examples.length, levels: [...new Set(examples.map(row => row.level))],
  sourceFactsAndCommandsIdentical: true, induction: examples.filter(row => [1,5,12,26,42,63].includes(row.sequence))
    .map(row => ({ sequence: row.sequence, proof: row.choice.facts.alignment.proof })) }));
