/** Build source-bound reading material from a clean native FT09 replay.
 * It deliberately emits no editorial approval and changes no catalogue.
 * node scripts/prepare-sic-ft09-editorial-review.mjs RESULT_JSONL OUTPUT_DIRECTORY
 */
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { gunzipSync } from 'node:zlib';
import { createHash } from 'node:crypto';
import { basename, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { indexedArtifactLines } from './sic-choice-rationale-campaign-extract.mjs';
import { artifactDigest } from './sic-choice-rationale-artifact.mjs';
import { choiceClauseShapeSha256 } from './sic-choice-rationale-review.mjs';
import { fieldChoiceRationale, fieldExplanationContext } from '../src/sic/choice-field-rationale.ts';
import { captureChoiceRationale, choiceReasonClause } from '../src/sic/choice-rationale.ts';
import { projectResolutionReasoning } from '../src/sic/resolution-reasoning.ts';
import { resolutionSentence } from '../src/sic/resolution-language-en.ts';
import { extractFields, induceFields } from '../src/logos-engine/v6-field-constraints.ts';
import { measureNativeObservation, publicFrameHash } from '../src/logos-engine/v6-native-observer.ts';

const root = fileURLToPath(new URL('..', import.meta.url));
const diagnosis = 'docs/diagnostics/sic-choice-rationale-109';
const hash = value => createHash('sha256').update(typeof value === 'string' || Buffer.isBuffer(value) ? value : JSON.stringify(value)).digest('hex');
const plain = value => JSON.parse(JSON.stringify(value));
const same = (left, right, message) => assert.deepEqual(plain(left), plain(right), message);
const nonempty = value => typeof value === 'string' && value.trim().length > 0;
const sourcePaths = ['src/sic/window-relation.ts', 'src/sic/choice-field-rationale.ts', 'src/sic/binary-field-effects.ts',
  'src/sic/choice-rationale.ts', 'src/sic/reasoning-english.ts', 'src/sic/resolution-reasoning.ts',
  'src/sic/resolution-language-en.ts', 'src/sic/resolution-summary.ts', 'src/sic/completion-evidence.ts',
  'src/sic/native-resolution.ts', 'src/logos-engine/v6-native-runtime.ts', 'src/logos-engine/v6-field-constraints.ts',
  'src/sic/resolution-explanation-migration.ts', 'scripts/sic-choice-rationale-review.mjs'];
const projectionTests = [
  { path: 'tests/sic-field-clarity-proof.test.ts', name: 'every temporary regression and its restoration are independently predicted from the pre-command public field',
    change: 'Reconstruct the threatened cell, the planned restoring control and preserved new matches from pre-command public pixels.' },
  { path: 'tests/sic-field-clarity-proof.test.ts', name: 'changing restoration facts changes the explanation and never rewrites a captured prediction from a later return',
    change: 'Remove the retained restoration; the reason must no longer promise it. Corrupt another returned field pixel; only Observed must change.' },
];
const criterionReadings = {
  'field.measure_unknown_cell_effect': 'Read the visual correspondence, the present mismatch, the selected-cell priority and the explicit unknown click effect. A required target color must not become an affirmative forecast.',
  'field.replicate_single_cell_effect': 'Read the one earlier example, the reason to test a second distinct cell and the still-conditional expected color change. Inspect the source-count comparison when present.',
  'field.reuse_observed_cell_rewrite': 'Read the independent matching earlier changes, the destination allowed by the current patterns, and which candidate is preferred. The meaning of a higher example count or a positional tie must be understandable.',
  'field.known_intermediate_rewrite': 'Read the known first color change and why it exposes a new click to test. The unknown next effect must not be promised to reach the final required color.',
  'field.group_effect_probe': 'Read the reference and positional map, the unverified mark/effect, why this experiment is useful before repair, and the explicit restoration of any temporarily incorrect neighbor. Later restoration remains a projection.',
  'field.group_repair': 'Read the earlier actual footprint confirmation, any protected pattern neighbor, immediate progress or necessary temporary loss, the restoring control and preserved correct cells, and the necessity of this click in the chosen combination.',
};
function requiredCounterexamples(criterion, channel) {
  if (channel === 'result') return [projectionTests[1],
    { path: 'tests/sic-field-completion-clarity.test.ts',
      name: 'official completion cannot turn a missing, damaged or unrelated animation into a verified color change',
      change: 'Remove or contradict the final field frame; keep official completion but withdraw the physical color-change claim.' }, {
    path: 'tests/sic-ft09-complete-causality.test.ts',
    name: 'every FT09 observed clause is reconstructed from the acquired public return independently of Why and Check',
    change: 'Historical source witness: changing the public return or removing official completion changes Observed; Why and Check stay captured before the command.',
    scope: 'historical-semantic-witness; current native replay independently reconstructs each result',
  }];
  const tests = [{ path: 'tests/sic-field-correspondence-causality.test.ts',
    name: 'changing the observed central reference changes the selected probe and the color requirements',
    change: 'Recolor the actual reference; the selected command and displayed relationship must change.' },
  { path: 'tests/sic-field-correspondence-causality.test.ts',
    name: 'a noncentral rotated source maps its actual sample instead of inventing a central anchor',
    change: 'Transfer to a noncentral, rotated pattern; display the measured anchor and mapped position.' }];
  if (criterion.startsWith('field.group_')) tests.push(...projectionTests,
    { path: 'tests/sic-field-correspondence-causality.test.ts',
      name: 'only the verified public footprint authorizes the next group repair and retains its exact return',
      change: 'Contradict the measured footprint; this source must stop rather than claim a reusable effect.' });
  else tests.push({ path: 'tests/sic-field-prefix-rationale.test.ts',
    name: 'removing independent effect support changes a known rewrite into an explicit repeat test',
    change: 'Remove the second supporting cell, then the remaining sample; the native criterion and reason become repetition, then an unknown-effect test.' });
  if (!criterion.startsWith('field.group_') && channel === 'reason') tests.push({ path: 'tests/sic-choice-field-rationale.test.ts',
    name: 'the actual selector ordering changes the reason when evidence counts cease to break the tie',
    change: 'Equalize the contributing-pattern counts; priority must switch to the actual spatial tie-break rather than retain a numerical advantage.' });
  if (channel === 'reason') tests.push({ path: 'tests/sic-field-clarity-proof.test.ts',
    name: 'missing earlier words, unavailable returns and changed field plans restore the full explanation',
    change: 'Remove the retained first explanation or its acquired return, or change the field, rule or repair plan. Reintroduce the full explanation; do not retain a context-free short continuation.' });
  if (criterion === 'field.known_intermediate_rewrite') tests.push({ path: 'tests/sic-choice-field-rationale.test.ts',
    name: 'an intermediate successor distinguishes a fully measured route from an unknown next effect',
    change: 'Remove or supply the measured continuation; distinguish a next experiment from a demonstrated route to an allowed color.' });
  if (channel === 'expectation') tests.push({ path: 'tests/sic-field-correspondence-causality.test.ts',
    name: 'the displayed expectation precedes action 63 and the displayed result independently verifies changed and preserved pixels',
    change: 'Keep the original pre-command certificate while altering the returned effect; no changed outcome may replace its prediction.' });
  return tests;
}
function decisiveFacts(example, channel) {
  if (channel === 'result') return ['receipt.nativeCheck.observationRef', 'publicBeforeSha256', 'publicAfterSha256', 'officialCompletion', 'resultClause'];
  const facts = example.choice.facts;
  if (channel === 'expectation') return ['choice.facts.box', 'choice.facts.actual', 'choice.facts.expected', 'choice.facts.fieldBox',
    ...(facts.binary ? ['choice.facts.binary.changes', 'choice.facts.binary.effectEvidence'] : ['choice.facts.samples'])];
  return ['choice.facts.alignment.anchor', 'choice.facts.alignment.orientation', 'choice.facts.alignment.roles',
    'choice.facts.alignment.proof', ...(facts.explanationContext ? ['choice.facts.explanationContext'] : []), 'choice.facts.correspondences', 'choice.facts.actual', 'choice.facts.expected',
    ...(facts.binary ? ['choice.facts.binary.effect', 'choice.facts.binary.effectEvidence', 'choice.facts.binary.changes',
      'choice.facts.binary.tradeoffs', 'choice.facts.binary.selectedControls', 'choice.facts.binary.omittedControlMismatches',
      'choice.facts.binary.mismatchesBefore', 'choice.facts.binary.mismatchesAfter']
      : ['choice.facts.allowed', 'choice.facts.samples', 'choice.facts.successorPath', 'choice.facts.sourcePoints', 'choice.facts.alternatives']),
    'choice.capturedAt', ...(example.choice.continuation ? ['choice.continuation'] : [])];
}
function rawSelectingFacts(choice, sessionId) {
  const facts = structuredClone(choice.facts);
  if (facts.alignment) delete facts.alignment.proof;
  delete facts.explanationContext;
  if (facts.binary) { delete facts.binary.tradeoffs; delete facts.binary.neighbors; }
  // Independent native runs create a fresh session ID. Preserve the actual
  // epoch, revision and frame hash; only normalize that verified session name.
  const normalize = value => typeof value === 'string' && value.startsWith(sessionId + ':epoch:')
    ? 'native-session:' + value.slice(sessionId.length + 1)
    : Array.isArray(value) ? value.map(normalize)
      : value && typeof value === 'object' ? Object.fromEntries(Object.entries(value).map(([key, item]) => [key, normalize(item)])) : value;
  return normalize(facts);
}

export function draftEditorialComparisons(proof) {
  assert.equal(proof.sourceDirty, false, 'Editorial material requires a clean frozen native source');
  assert.match(proof.sourceSha, /^[0-9a-f]{40}$/);
  assert.equal(new Set(proof.examples.map(action => action.sequence)).size, proof.examples.length, 'One review operation per public action');
  const examples = [], grouped = new Map(), triples = new Map();
  for (const action of proof.examples) {
    const shapes = {};
    for (const channel of ['reason', 'expectation', 'result']) {
      const clause = channel === 'reason' ? action.choice.clause : channel === 'expectation' ? action.expectedClause : action.resultClause;
      assert.ok(clause && nonempty(action.phrases[channel]), `${action.sequence}: retained ${channel} clause and phrase required`);
      assert.ok(action.legacy[channel] === null || nonempty(action.legacy[channel]), `${action.sequence}: legacy ${channel} remains exact or absent`);
      const shape = choiceClauseShapeSha256(clause), id = `FT09:${action.level}:${action.sequence}:${channel}`;
      shapes[channel] = shape;
      const evidence = [...new Set([...action.choice.evidence, ...(action.choice.continuation ? [action.choice.continuation.observationRef] : []),
        ...(channel === 'result' ? [action.receipt.nativeCheck.observationRef] : [])])];
      const record = { id, sourceSha: proof.sourceSha, game: 'FT09', level: action.level, sequence: action.sequence, channel,
        criterion: action.choice.criterion, clauseShapeSha256: shape,
        legacyText: action.legacy[channel], composedText: action.phrases[channel], composedTextSha256: hash(action.phrases[channel]),
        decisiveFacts: decisiveFacts(action, channel), evidence,
        questions: Object.fromEntries(['why', 'how', 'where', 'when'].map(name => [name,
          { applicable: null, answered: null, explanation: '', reviewTask: `Read ${name} in this exact ${channel} phrase. If another channel supplies context, name its exact example ID and words.` }])),
        ...(action.contextOrigin ? { contextOrigin: action.contextOrigin,
          contextReadingTask: 'Open the actual earlier Why and its acquired return. This shorter continuation must retain its new local requirement, effect, risk and decisive comparison. If the earlier text is absent, the producer must reintroduce the full context.' } : {}),
        grammaticalEnglish: null, understandableWithoutProofPanel: null, improvesExplanation: null, faithfulToDecision: null,
        verdict: 'pending', reviewNotes: '',
        companionExamples: ['reason', 'expectation', 'result'].filter(name => name !== channel).map(name => `FT09:${action.level}:${action.sequence}:${name}`),
        readingTask: criterionReadings[action.choice.criterion], counterexamples: requiredCounterexamples(action.choice.criterion, channel),
        proof: { document: 'source-proof.json', sequence: action.sequence, locations: action.locations },
        actionReview: { sourceSha: proof.sourceSha, sourceDirty: false, game: 'FT09', level: action.level,
          sequence: action.sequence, phrase: action.phrases[channel], journal: action.locations.detail },
      };
      examples.push(record);
      const key = `${action.choice.criterion}:${channel}:${shape}`;
      if (!grouped.has(key)) grouped.set(key, { key, criterion: action.choice.criterion, channel, clauseShapeSha256: shape,
        representative: id, examples: [], sequences: [], reviewStatus: 'pending', readingTask: record.readingTask });
      grouped.get(key).examples.push(id); grouped.get(key).sequences.push(action.sequence);
    }
    const key = `${action.choice.criterion}:${shapes.reason}:${shapes.expectation}:${shapes.result}`;
    if (!triples.has(key)) triples.set(key, { key, criterion: action.choice.criterion, sequences: [], shapes });
    triples.get(key).sequences.push(action.sequence);
  }
  return { comparisons: { schema: 'sic.explanation-editorial-comparisons.v1', sourceSha: proof.sourceSha,
    sourceDirty: false, game: 'FT09', qualification: 'All entries await an actual separate reading. Source verification and grouping are not editorial approval.',
    proofDocument: 'source-proof.json', examples },
  index: { schema: 'sic.explanation-editorial-reading-index.v1', sourceSha: proof.sourceSha, operations: proof.examples.length,
    pendingChannels: examples.length, groups: [...grouped.values()], tripleGroups: [...triples.values()],
    rule: 'A representative is a reading aid. Admission still requires its exact channel, factual branch guards, source proof and an explicit human clarity judgment.' } };
}

export async function prepareFt09EditorialReview(resultPath, destination) {
  const results = readFileSync(resultPath, 'utf8').trim().split('\n').map(line => JSON.parse(line));
  assert.equal(results.length, 1); const result = results[0];
  assert.equal(result.code, 'FT09'); assert.equal(result.sourceDirty, false); assert.match(result.sourceSha, /^[0-9a-f]{40}$/);
  assert.equal(result.startLevel, 1); assert.equal(result.parallelWorkers, 1); assert.equal(result.mode, 'sic');
  assert.equal(result.actions, 75); assert.equal(result.levels, 6); assert.equal(result.reason, 'target_levels_completed');
  const baseline = JSON.parse(readFileSync(join(root, diagnosis, 'ft09-next-source-acceptance.json'), 'utf8'));
  const fixturePath = join(root, 'tests/fixtures/sic-ft09-public-returns.json.gz');
  const fixture = JSON.parse(gunzipSync(readFileSync(fixturePath)).toString());
  assert.equal(fixture.sourceSha, baseline.sourceSha); assert.equal(fixture.sourceDirty, false);
  assert.equal(result.trace, baseline.replay.trace);
  same(result.levelStats.map(row => ({ level: row.level, actions: row.actions, prefixHash: row.prefixHash })), baseline.replay.counts,
    'All six public prefixes match the retained baseline');
  const fingerprints = sourcePaths.map(path => {
    const frozen = execFileSync('git', ['show', `${result.sourceSha}:${path}`], { cwd: root });
    const sha256 = hash(frozen); assert.equal(hash(readFileSync(join(root, path))), sha256, `${path}: reviewed interpreter equals the frozen producer`);
    return { path, sha256 };
  });
  const files = {};
  for (const suffix of ['', '.audit.jsonl', '.audit-events.jsonl']) files[basename(resultPath) + suffix] = await artifactDigest(resultPath + suffix);
  const locate = (member, row) => ({ replay: `ft09-native-${result.sourceSha}`, member, offset: row.offset, bytes: row.bytes, sha256: row.sha256 });
  const raw = new Map(), eventMember = basename(resultPath) + '.audit-events.jsonl';
  for await (const record of indexedArtifactLines(resultPath + '.audit-events.jsonl', files[eventMember])) {
    const row = record.row; if (row.game !== 'FT09') continue;
    assert.equal(row.sourceSha, result.sourceSha);
    if (row.kind === 'executed') {
      assert.equal(raw.has(row.sequence), false);
      const choice = row.decision?.resolutionEvidence?.choice, available = row.availableDecision;
      assert.ok(choice?.capturedAt && row.rawChoice);
      assert.equal(available?.phase, 'authorised_not_executed', `${row.sequence}: retained pre-command phase`);
      assert.equal(available.sequence, row.sequence - 1);
      assert.equal(available.sequence, choice.capturedAt.sequence);
      assert.equal(available.level, row.level);
      const selected = available.proposal?.actions?.[choice.capturedAt.stepIndex];
      same(selected, { action_ref: 'ACTION' + row.command.id, ...(row.command.data ? { data: row.command.data } : {}) },
        `${row.sequence}: command present in the authorised prefix before execution`);
      const guard = available.trace?.findLast(event => event.kind === 'before_guard'
        && event.observation_ref === choice.capturedAt.observationRef && event.index === choice.capturedAt.stepIndex);
      assert.equal(guard?.admitted, true, `${row.sequence}: current public observation passed its native before guard`);
      const captured = captureChoiceRationale(row.rawChoice, choice.capturedAt, choice.continuation);
      assert.ok(captured); same(captured, choice, `${row.sequence}: raw producer choice captured from the pre-command snapshot`);
      raw.set(row.sequence, { choice, rawChoice: row.rawChoice, level: row.level, beforeHash: hash(row.before), afterHash: hash(row.after),
        command: row.command, knownEvidence: row.knownEvidence ?? [],
        precommand: { sequence: available.sequence, phase: available.phase, level: available.level,
          stepIndex: choice.capturedAt.stepIndex, command: selected, guard, rawChoiceSha256: hash(row.rawChoice) },
        locations: { executed: locate(eventMember, record) } });
    } else if (row.kind === 'acquired') {
      assert.ok(raw.has(row.sequence));
      assert.equal(raw.get(row.sequence).locations.acquired, undefined, 'Only one acquired result per action');
      raw.get(row.sequence).receipt = row.receipt;
      raw.get(row.sequence).locations.acquired = locate(eventMember, record);
    }
  }
  const old = new Map(baseline.examples.map(row => [row.sequence, row]));
  const publics = new Map(fixture.examples.map(row => [row.sequence, row]));
  const examples = [], detailMember = basename(resultPath) + '.audit.jsonl';
  let initialBoard;
  for await (const record of indexedArtifactLines(resultPath + '.audit.jsonl', files[detailMember])) {
    const row = record.row; if (row.game !== 'FT09' || row.kind !== 'action') continue;
    const event = raw.get(row.sequence), previous = old.get(row.sequence), retained = publics.get(row.sequence);
    assert.ok(event?.locations.acquired && previous && retained);
    assert.equal(row.sourceSha, result.sourceSha);
    same(row.command, previous.command, `${row.sequence}: command`);
    same(row.command, event.command, `${row.sequence}: executed public command`);
    same(row.receipt, event.receipt, `${row.sequence}: acquired public return`);
    same(row.publicBefore, retained.before, `${row.sequence}: public before`); same(row.publicAfter, retained.after, `${row.sequence}: public after`);
    assert.equal(hash(row.publicBefore), event.beforeHash); assert.equal(hash(row.publicAfter), event.afterHash);
    const choice = row.decision?.resolutionEvidence?.choice; assert.ok(choice);
    same(choice, event.choice, `${row.sequence}: choice captured before execution`);
    const sessionOf = choice => /^(.*):epoch:\d+:revision:\d+:frame:[a-f0-9]+$/.exec(choice.capturedAt.observationRef)?.[1];
    assert.ok(sessionOf(choice) && sessionOf(previous.choice));
    same(rawSelectingFacts(choice, sessionOf(choice)), rawSelectingFacts(previous.choice, sessionOf(previous.choice)),
      `${row.sequence}: original deciding facts retained across the independent native sessions`);
    const rebuilt = captureChoiceRationale(fieldChoiceRationale({ ...choice.facts, evidence: choice.evidence }), choice.capturedAt, choice.continuation);
    assert.ok(rebuilt); same(choice, rebuilt, `${row.sequence}: exact facts compose the captured reason and expectation`);
    for (const ref of [...choice.evidence, ...(choice.continuation ? [choice.continuation.observationRef] : [])])
      assert.ok(event.knownEvidence.includes(ref), `${row.sequence}: actual earlier evidence ${ref}`);
    const context = fieldExplanationContext({ ...choice.facts, evidence: choice.evidence });
    let contextOrigin;
    if (context) {
      const origin = [...raw].find(([sequence, candidate]) => sequence < row.sequence && candidate.level === row.level
        && candidate.choice.capturedAt.observationRef === context.sourceRef);
      assert.ok(origin, `${row.sequence}: earlier explanation must be present in this native level`);
      const [sequence, previousContext] = origin;
      same(context.sourceClause, previousContext.rawChoice.clause, `${row.sequence}: retained context is the exact earlier producer explanation`);
      assert.equal(context.returnRef, previousContext.receipt.nativeCheck.observationRef, `${row.sequence}: context acquired after that exact command`);
      contextOrigin = { sequence, level: previousContext.level,
        reasonExampleId: `FT09:${previousContext.level}:${sequence}:reason`, resultExampleId: `FT09:${previousContext.level}:${sequence}:result`,
        sourceRef: context.sourceRef, returnRef: context.returnRef, locations: previousContext.locations };
    }
    const won = row.publicAfter.levelsCompleted > row.publicBefore.levelsCompleted;
    const reasoning = projectResolutionReasoning(row.receipt, row.decision, won, { before: row.publicBefore.frame, after: row.publicAfter.frame, frames: row.publicAfter.frames });
    assert.ok(reasoning);
    same(row.summary.reasoning.expected, choice.expected, `${row.sequence}: pre-command expectation retained`);
    same(row.summary.reasoning.finding, reasoning.finding, `${row.sequence}: actual public return independently reconstructs Observed`);
    same(row.summary.reasoning.why, choiceReasonClause(choice), `${row.sequence}: no after-the-fact reason`);
    const phrases = { reason: resolutionSentence(choiceReasonClause(choice), row.publicBefore.palette, choice),
      expectation: resolutionSentence(choice.expected, row.publicBefore.palette, choice),
      result: resolutionSentence(reasoning.finding, row.publicBefore.palette, choice) };
    assert.ok(Object.values(phrases).every(nonempty)); assert.equal(row.audit.why, phrases.reason);
    const legacy = Object.fromEntries([['reason', row.summary.rationale], ['expectation', row.summary.expected], ['result', row.summary.result]]
      .map(([name, text]) => [name, nonempty(text) ? text : null]));
    if (row.sequence === 1) initialBoard = row.publicBefore;
    examples.push({ sequence: row.sequence, level: row.level, command: row.command, choice, expectedClause: choice.expected,
      resultClause: reasoning.finding, receipt: row.receipt, phrases, legacy, palette: row.publicBefore.palette,
      publicBeforeSha256: event.beforeHash, publicAfterSha256: event.afterHash, officialCompletion: won, precommand: event.precommand,
      ...(contextOrigin ? { contextOrigin } : {}),
      locations: { detail: locate(detailMember, record), ...event.locations },
      machineChecks: { commandAndReturnMatchBaseline: true, capturedBeforeCommand: true, sourceFactsComposeText: true,
        evidenceAvailableBeforeCommand: true, observationReconstructedFromReturn: true, earlierExplanationRetainedWhenUsed: true } });
  }
  assert.equal(examples.length, 75); examples.sort((a, b) => a.sequence - b.sequence);
  assert.equal(new Set(examples.map(row => row.sequence)).size, 75);
  const first = examples[0], alignment = first.choice.facts.alignment;
  assert.ok(alignment?.proof && initialBoard);
  const parts = /^(.*):epoch:(\d+):revision:(\d+):frame:/.exec(first.choice.capturedAt.observationRef);
  const observed = await measureNativeObservation({ frame_rows: initialBoard.frame, frame_hash: await publicFrameHash(initialBoard.frame),
    level: initialBoard.level, levels_completed: initialBoard.levelsCompleted, state: initialBoard.state, palette: initialBoard.palette,
    available_action_refs: initialBoard.availableActionIds.map(id => 'ACTION' + id) }, Number(parts[3]), parts[1]);
  const fits = induceFields(extractFields(observed, initialBoard.frame));
  const chosen = fits.find(fit => JSON.stringify(fit.rule) === JSON.stringify({ shape: alignment.shape, anchor: alignment.anchor,
    orientation: alignment.orientation, roles: alignment.roles }));
  assert.ok(chosen);
  const expectedProof = { sourceRef: observed.observation_ref, sourceLevel: observed.level_epoch,
    windowCount: chosen.fit.window_count, correct: chosen.fit.holdout_correct, checks: chosen.fit.holdout_total,
    perfectPatterns: chosen.fit.perfect_holdout_count, baselineCorrect: chosen.fit.constant_baseline_correct, equivalentFits: fits.length };
  for (const row of examples) {
    same(row.choice.facts.alignment.proof, expectedProof, `${row.sequence}: real induction receipt retained`);
    assert.ok(row.choice.evidence.includes(expectedProof.sourceRef));
  }
  const proof = { schema: 'sic.ft09-editorial-source-proof.v1', sourceSha: result.sourceSha, sourceDirty: false,
    preparationTool: { path: 'scripts/prepare-sic-ft09-editorial-review.mjs', sha256: hash(readFileSync(fileURLToPath(import.meta.url))) },
    sourceTreeFingerprint: result.sourceTreeFingerprint, sourceFingerprints: fingerprints, files,
    baseline: { sourceSha: baseline.sourceSha, fixture: 'tests/fixtures/sic-ft09-public-returns.json.gz', sha256: hash(readFileSync(fixturePath)) },
    replay: { startLevel: 1, workers: 1, mode: 'sic', actions: 75, levels: 6, trace: result.trace, counts: baseline.replay.counts },
    induction: { ...expectedProof, originAction: 1, origin: 'Measured on the public board before action 1; retained, not measured again at 63 or 64.',
      locations: first.locations, rule: chosen.rule }, examples };
  const draft = draftEditorialComparisons(proof);
  mkdirSync(destination, { recursive: true });
  for (const name of ['comparisons.pending.json', 'source-proof.json', 'review-index.json']) {
    const path = join(destination, name);
    if (existsSync(path) && JSON.parse(readFileSync(path, 'utf8')).examples?.some(example => example.verdict === 'approved'))
      throw new Error(`Refusing to overwrite a reviewed document: ${path}`);
  }
  for (const [name, value] of [['source-proof.json', proof], ['comparisons.pending.json', draft.comparisons], ['review-index.json', draft.index]])
    writeFileSync(join(destination, name), JSON.stringify(value, null, 2) + '\n');
  const guide = [`# FT09 editorial reading — ${result.sourceSha}`, '',
    `The clean native replay completes 6 levels in 75 actions. This package contains ${draft.comparisons.examples.length} **pending** channel reviews and ${draft.index.tripleGroups.length} triple-shape groups. No entry is approved.`, '',
    'Read Why, Check and Observed separately. Verify the main text against the exact legacy text. The proof panel must support an already understandable explanation. A machine check, an AST shape, a victory or a review of another channel cannot supply editorial approval.', '',
    'Priorities: action 63 (reference, unknown effect, temporary loss, planned restoration); 64 (actual earlier action 63 and protected pattern); 66/71/72 (neutral immediate step); 42/44/45 (grouped tradeoffs and lists); 31–34 (known intermediate color and unknown next effect); 6/13/26–30 (which patterns constrain the selected cell versus the next candidate); 47–61 and 75 (complete earlier plan versus current progress); all six official completion returns.', '',
    'For every shortened continuation, `contextOrigin` names the exact earlier Why and Observed examples and their journal locations. The raw earlier clause and acquired return are verified before this context can suppress repetition. Start again from the full explanation when the level, field, rule or repair plan changes; removing the retained earlier text must also restore the full explanation.', '',
    'The induction is in `source-proof.json.induction`; action 63 and 64 each retain `choice.facts.alignment.proof`, the corresponding source reference and their exact detail/executed/acquired journal offsets and line hashes. The temporary restoration is in `choice.facts.binary.tradeoffs`. No eventual action number is inferred for those planned controls.', '',
    '| Channel | Criterion | First action | Actions to inspect | Shape |', '|---|---|---:|---|---|',
    ...draft.index.groups.map(group => `| ${group.channel} | ${group.criterion} | ${group.sequences[0]} | ${group.sequences.join(', ')} | ${group.clauseShapeSha256.slice(0, 12)} |`), '',
    'After an actual reading, edit only the relevant examples in a copied final comparison document: set each question\'s applicability, explain how the actual words answer it or why it is not applicable, give the four quality judgments, add substantive review notes, and use `verdict: "approved"` only for a satisfactory exact phrase. If a companion channel supplies essential context, cite that exact example ID. Copying approval across a shape group is not a review.', '',
    'Then link that final immutable document and its SHA-256 from the corresponding catalogue channel. Keep branch guards, source fingerprints, captured actions and counterexample tests. Run the editorial validator and compiler; this preparation tool never modifies them.', ''].join('\n');
  writeFileSync(join(destination, 'review-guide.md'), guide);
  return { sourceSha: result.sourceSha, actions: 75, levels: 6, pendingChannels: draft.comparisons.examples.length,
    channelGroups: draft.index.groups.length, tripleGroups: draft.index.tripleGroups.length, approved: 0, destination };
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [result, destination] = process.argv.slice(2);
  if (!result || !destination) throw new Error('Expected RESULT_JSONL and OUTPUT_DIRECTORY.');
  console.log(JSON.stringify(await prepareFt09EditorialReview(resolve(result), resolve(destination)), null, 2));
}
