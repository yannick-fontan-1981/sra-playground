/** Read a clean native SPOR replay using its frozen source interpreter.
 * This diagnostic script is deliberately outside the replayed source tree.
 * node scripts/prepare-sic-compartment-editorial-review.mjs FROZEN_ROOT RESULT_JSONL DESTINATION
 * Emits pending review material, never an editorial approval or registry edit.
 */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { gunzipSync } from 'node:zlib';

const [rootArg, resultArg, destinationArg] = process.argv.slice(2);
if (!rootArg || !resultArg || !destinationArg) throw new Error('Expected FROZEN_ROOT RESULT_JSONL DESTINATION');
const root = resolve(rootArg), resultPath = resolve(resultArg), destination = resolve(destinationArg);
const hash = value => createHash('sha256').update(typeof value === 'string' || Buffer.isBuffer(value) ? value : JSON.stringify(value)).digest('hex');
const nonempty = value => typeof value === 'string' && value.trim().length > 0;
const plain = value => value == null ? null : JSON.parse(JSON.stringify(value));
const same = (a, b, label) => assert.equal(hash(plain(a)), hash(plain(b)), label);
const retainedView = (view, reference) => Object.fromEntries(Object.keys(reference).map(key => [key, view[key]]));
const load = path => import(pathToFileURL(join(root, path)));
const [{ indexedArtifactLines }, { artifactDigest }, { choiceClauseShapeSha256 },
  { markedCompartmentChoiceRationale }, { captureChoiceRationale, choiceReasonClause },
  { projectResolutionReasoning }, { resolutionSentence, resultClauses }, { inputChoiceRationale }, { preparedChoiceRationale }] = await Promise.all([
  load('scripts/sic-choice-rationale-campaign-extract.mjs'), load('scripts/sic-choice-rationale-artifact.mjs'),
  load('scripts/sic-choice-rationale-review.mjs'), load('src/sic/choice-marked-compartment-rationale.ts'),
  load('src/sic/choice-rationale.ts'), load('src/sic/resolution-reasoning.ts'), load('src/sic/resolution-language-en.ts'),
  load('src/sic/choice-input-rationale.ts'), load('src/sic/choice-prepared-rationale.ts'),
]);
const results = readFileSync(resultPath, 'utf8').trim().split('\n').map(JSON.parse);
assert.equal(results.length, 1);
const result = results[0];
assert.equal(result.code, 'SPOR'); assert.equal(result.sourceDirty, false);
assert.equal(result.sourceSha, execFileSync('git', ['rev-parse', 'HEAD'], { cwd: root, encoding: 'utf8' }).trim());
assert.equal(result.startLevel, 1); assert.equal(result.parallelWorkers, 1); assert.equal(result.mode, 'sic');
assert.equal(result.actions, 121); assert.equal(result.levels, 6); assert.equal(result.reason, 'target_levels_completed');
assert.deepEqual(result.levelStats.map(row => row.actions), [14, 14, 17, 17, 29, 30]);
const sourcePaths = ['src/sic/marked-compartment-flow.ts', 'src/sic/choice-marked-compartment-rationale.ts',
  'src/sic/choice-rationale.ts', 'src/sic/reasoning-english.ts', 'src/sic/resolution-reasoning.ts',
  'src/sic/resolution-language-en.ts', 'src/sic/native-resolution.ts', 'scripts/sic-choice-rationale-review.mjs',
  'src/sic/compartment-return.ts', 'src/sic/prepared-return.ts', 'src/sic/choice-input-rationale.ts',
  'src/sic/choice-prepared-rationale.ts', 'src/sic/configuration-trial-explanation.ts',
  'src/sic/test-prepared-effects.ts', 'src/sic/public-input-exploration.ts', 'src/sic/input-return.ts',
  'src/logos-engine/v6-native-runtime.ts'];
const sourceFingerprints = sourcePaths.map(path => {
  const frozen = execFileSync('git', ['show', `${result.sourceSha}:${path}`], { cwd: root });
  const sha256 = hash(frozen);
  assert.equal(hash(readFileSync(join(root, path))), sha256, `${path}: interpreter differs from frozen producer`);
  return { path, sha256 };
});
const fixturePath = join(root, 'tests/fixtures/sic-compartment-choice-public.json.gz');
const fixture = JSON.parse(gunzipSync(readFileSync(fixturePath)));
const baseline = new Map(fixture.observations.map(row => [row.sequence, row]));
const files = {};
for (const suffix of ['', '.audit.jsonl', '.audit-events.jsonl']) files[basename(resultPath) + suffix] = await artifactDigest(resultPath + suffix);
const locate = (member, record) => ({ replay: `spor-native-${result.sourceSha}`, member,
  offset: record.offset, bytes: record.bytes, sha256: record.sha256 });
const raw = new Map(), eventMember = basename(resultPath) + '.audit-events.jsonl';
for await (const record of indexedArtifactLines(resultPath + '.audit-events.jsonl', files[eventMember])) {
  const row = record.row;
  if (row.game !== 'SPOR') continue;
  assert.equal(row.sourceSha, result.sourceSha);
  if (row.kind === 'executed') {
    assert.equal(raw.has(row.sequence), false, 'No duplicate execution');
    raw.set(row.sequence, { choice: row.decision?.resolutionEvidence?.choice, beforeHash: hash(row.before), afterHash: hash(row.after),
      command: row.command, knownEvidence: row.knownEvidence ?? [], locations: { executed: locate(eventMember, record) } });
  } else if (row.kind === 'acquired') {
    assert.ok(raw.has(row.sequence));
    assert.equal(raw.get(row.sequence).locations.acquired, undefined, 'No duplicate acquisition');
    raw.get(row.sequence).receipt = row.receipt;
    raw.get(row.sequence).locations.acquired = locate(eventMember, record);
  }
}
const examples = [], detailMember = basename(resultPath) + '.audit.jsonl';
let reconstructedCompartmentChoices = 0, reconstructedChoices = 0;
for await (const record of indexedArtifactLines(resultPath + '.audit.jsonl', files[detailMember])) {
  const row = record.row;
  if (row.game !== 'SPOR' || row.kind !== 'action') continue;
  const event = raw.get(row.sequence), previous = baseline.get(row.sequence);
  assert.ok(event?.locations.acquired && previous, `${row.sequence}: receipt and baseline retained`);
  assert.equal(row.sourceSha, result.sourceSha);
  same(row.command, previous.command, `${row.sequence}: command equals frozen C`);
  same(row.command, event.command, `${row.sequence}: issued command`);
  same(row.receipt, event.receipt, `${row.sequence}: acquired receipt`);
  same(retainedView(row.publicBefore, previous.before), previous.before, `${row.sequence}: retained public before equals C`);
  same(retainedView(row.publicAfter, previous.after), previous.after, `${row.sequence}: retained public after equals C`);
  same(row.publicAfter.frames, previous.frames, `${row.sequence}: full acquired animation equals C`);
  assert.equal(hash(row.publicBefore), event.beforeHash); assert.equal(hash(row.publicAfter), event.afterHash);
  const choice = row.decision?.resolutionEvidence?.choice;
  assert.ok(choice); same(choice, event.choice, `${row.sequence}: choice captured before execution`);
  const cited = [...new Set([...choice.evidence, ...(choice.continuation ? [choice.continuation.observationRef] : [])])];
  assert.ok(cited.every(ref => event.knownEvidence.includes(ref)), `${row.sequence}: every support was already known`);
  const familyRebuilt = choice.criterion.startsWith('compartment.');
  let sourceChoice;
  if (familyRebuilt) {
    sourceChoice = markedCompartmentChoiceRationale(choice.facts, choice.evidence);
    reconstructedCompartmentChoices++;
  } else if (choice.criterion.startsWith('input.')) {
    const f = choice.facts, targets = new Map();
    if (f.target) targets.set(f.comparison.probe, f.target);
    if (f.peer) targets.set(f.comparison.alternative, f.peer);
    sourceChoice = inputChoiceRationale(f.comparison, f.depth, f.previousChange, targets, choice.evidence);
  } else if (choice.criterion.startsWith('prepared.')) {
    const f = choice.facts;
    sourceChoice = preparedChoiceRationale({ ...f, origin: 0,
      ...(f.preview ? { witnessedPreview: f.preview } : {}), ...(f.trial ? { configurationTrial: f.trial } : {}) },
    f.offset, choice.evidence, f.factors ? { factors: f.factors, visited: [], failures: [] } : undefined);
  }
  const rebuilt = captureChoiceRationale(sourceChoice, choice.capturedAt, choice.continuation);
  assert.ok(rebuilt); same(choice, rebuilt, `${row.sequence}: exact source facts reconstruct the captured choice`);
  same(row.summary.reasoning?.expected, choice.expected, `${row.sequence}: expectation retained before command`);
  reconstructedChoices++;
  const won = row.publicAfter.levelsCompleted > row.publicBefore.levelsCompleted;
  const reasoning = projectResolutionReasoning(row.receipt, row.decision, won, { before: row.publicBefore.frame, after: row.publicAfter.frame, frames: row.publicAfter.frames });
  same(row.summary.reasoning?.finding, reasoning?.finding, `${row.sequence}: actual return projection`);
  const reasonClause = choiceReasonClause(choice), expectedClause = row.summary.reasoning?.expected ?? null;
  const observedClauses = resultClauses(row.summary).filter(Boolean);
  const resultClause = observedClauses.length === 1 ? observedClauses[0] : observedClauses.length ? { kind: 'sentences', clauses: observedClauses } : null;
  const render = clause => clause ? resolutionSentence(clause, row.publicBefore.palette, choice) ?? null : null;
  const phrases = { reason: render(reasonClause), expectation: render(expectedClause),
    result: [...new Set(observedClauses.map(render).filter(nonempty))].join(' ') || null };
  assert.equal(phrases.reason, row.audit.why);
  const legacy = Object.fromEntries([['reason', row.summary.rationale], ['expectation', row.summary.expected], ['result', row.summary.result]]
    .map(([name, text]) => [name, nonempty(text) ? text : null]));
  examples.push({ sequence: row.sequence, level: row.level, command: row.command, choice, reasonClause, expectedClause, resultClause,
    receipt: row.receipt, phrases, legacy, palette: row.publicBefore.palette,
    publicBeforeSha256: event.beforeHash, publicAfterSha256: event.afterHash, officialCompletion: won,
    locations: { detail: locate(detailMember, record), ...event.locations },
    machineChecks: { commandAndReturnMatchBaseline: true, capturedBeforeCommand: true,
      sourceFactsComposeText: true, evidenceAvailableBeforeCommand: true, observationProjectionMatchesReceipt: true,
      warning: 'Projection identity does not establish that a material or transfer description is clear, exhaustive or editorially approved.' } });
}
assert.equal(examples.length, 121); assert.equal(reconstructedCompartmentChoices, 103); assert.equal(reconstructedChoices, 121);
examples.sort((a, b) => a.sequence - b.sequence);
const proof = { schema: 'sic.compartment-editorial-source-proof.v1', sourceSha: result.sourceSha, sourceDirty: false,
  sourceTreeFingerprint: result.sourceTreeFingerprint, sourceFingerprints, files,
  baseline: { sourceSha: fixture.sourceSha, fixture: 'tests/fixtures/sic-compartment-choice-public.json.gz', sha256: hash(readFileSync(fixturePath)) },
  replay: { startLevel: 1, workers: 1, mode: 'sic', actions: 121, levels: 6, trace: result.trace,
    counts: result.levelStats.map(({ level, actions, prefixHash }) => ({ level, actions, prefixHash })) },
  reconstructedCompartmentChoices, reconstructedChoices, qualification: 'open', examples };
const questions = channel => Object.fromEntries(['why', 'how', 'where', 'when'].map(name => [name, {
  applicable: null, answered: null, explanation: '',
  reviewTask: `Read ${name} in this exact ${channel} phrase. Name the exact companion example if it provides essential context.`,
}]));
const pending = [], groups = new Map(), triples = new Map();
for (const example of examples) {
  const shapes = {};
  for (const channel of ['reason', 'expectation', 'result']) {
    const clause = example[channel === 'expectation' ? 'expectedClause' : channel + 'Clause'], text = example.phrases[channel];
    const shape = clause ? choiceClauseShapeSha256(clause) : null;
    const id = `SPOR:${example.level}:${example.sequence}:${channel}`;
    shapes[channel] = shape;
    const readingTask = channel === 'result'
      ? 'Read actual material, mark, compartment matching, emptying and official progress independently. A changed pixel count or native guard label alone must not imply a demonstrated transfer or a supported material prediction.'
      : channel === 'expectation'
        ? 'Identify the selected control and the exact region watched, the current-turn comparison and any condition still unverified. Distinguish what may be learned from a promised transfer.'
        : 'Read the actual readiness, outlet acquisition, batch-origin receipt when applicable, and the decisive priority or spatial comparison. Explain the test goal, command, place and timing without using the proof panel as missing prose.';
    pending.push({ id, sourceSha: proof.sourceSha, game: 'SPOR', level: example.level, sequence: example.sequence, channel,
      criterion: example.choice.criterion, clauseShapeSha256: shape,
      legacyText: example.legacy[channel], composedText: text, composedTextSha256: text ? hash(text) : null,
      decisiveFacts: channel === 'result' ? ['receipt.nativeCheck', 'publicBeforeSha256', 'publicAfterSha256', 'officialCompletion', 'resultClause']
        : ['choice.facts', 'choice.evidence', 'choice.capturedAt'],
      evidence: [...new Set([...example.choice.evidence, ...(channel === 'result' ? [example.receipt?.nativeCheck?.observationRef].filter(Boolean) : [])])],
      questions: questions(channel), grammaticalEnglish: null, understandableWithoutProofPanel: null,
      improvesExplanation: null, faithfulToDecision: null, verdict: 'pending', reviewNotes: '', readingTask,
      companionExamples: ['reason', 'expectation', 'result'].filter(name => name !== channel).map(name => `SPOR:${example.level}:${example.sequence}:${name}`),
      proof: { document: 'source-proof.json', sequence: example.sequence, locations: example.locations },
      actionReview: { sourceSha: proof.sourceSha, sourceDirty: false, game: 'SPOR', level: example.level,
        sequence: example.sequence, phrase: text, journal: example.locations.detail },
      unavailable: !text,
    });
    const key = `${example.choice.criterion}:${channel}:${shape ?? 'missing'}`;
    if (!groups.has(key)) groups.set(key, { key, criterion: example.choice.criterion, channel, clauseShapeSha256: shape,
      representative: id, sequences: [], reviewStatus: 'pending', readingTask });
    groups.get(key).sequences.push(example.sequence);
  }
  const key = `${example.choice.criterion}:${shapes.reason}:${shapes.expectation}:${shapes.result}`;
  if (!triples.has(key)) triples.set(key, { key, criterion: example.choice.criterion, sequences: [], shapes });
  triples.get(key).sequences.push(example.sequence);
}
const comparisons = { schema: 'sic.explanation-editorial-comparisons.v1', sourceSha: proof.sourceSha, sourceDirty: false,
  game: 'SPOR', qualification: 'All channels remain pending. Missing composed phrases and generic results are retained as gaps; source checks confer no editorial approval.',
  proofDocument: 'source-proof.json', examples: pending };
const index = { schema: 'sic.explanation-editorial-reading-index.v1', sourceSha: proof.sourceSha, operations: 121,
  pendingChannels: pending.length, missingComposedChannels: pending.filter(row => row.unavailable).length,
  groups: [...groups.values()], tripleGroups: [...triples.values()] };
mkdirSync(destination, { recursive: true });
for (const [name, value] of [['source-proof.json', proof], ['comparisons.pending.json', comparisons], ['review-index.json', index]]) {
  const path = join(destination, name);
  if (existsSync(path) && JSON.parse(readFileSync(path, 'utf8')).examples?.some(row => row.verdict === 'approved'))
    throw new Error('Refusing to overwrite reviewed phrases: ' + path);
  writeFileSync(path, JSON.stringify(value, null, 2) + '\n');
}
console.log(JSON.stringify({ sourceSha: proof.sourceSha, actions: 121, reconstructedCompartmentChoices,
  channels: pending.length, missingComposedChannels: index.missingComposedChannels, approved: 0, destination }));
