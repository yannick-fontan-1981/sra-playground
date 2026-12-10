/** Compile explicit SPOR field judgments against a clean native source proof.
 * No AST, test result or successful replay can supply an editorial judgment.
 * node scripts/build-sic-spor-editorial-catalogue.mjs FROZEN_ROOT PROOF NOTES OUT_ROOT [--candidate g]
 * Writes a separate candidate catalogue; activation remains a distinct edit.
 */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { gunzipSync, gzipSync } from 'node:zlib';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { join, resolve } from 'node:path';
import { validReviewMatch, matchesReviewedFacts, choiceClauseShapeSha256 } from './sic-choice-rationale-review.mjs';
import { suspendConflictingEditorialAdmissions } from './sic-editorial-admission-conflicts.mjs';

const directory = 'docs/diagnostics/sic-choice-rationale-109';
const digest = bytes => createHash('sha256').update(bytes).digest('hex');
const json = value => JSON.stringify(value, null, 2) + '\n';
const channels = ['reason', 'expectation', 'result'];
const historicalF = '4f9d2632957dfafcb9752a870435ca91d6ac4bc4';

/** Restrict logical branches, retained support and measured quantities. Absolute
 * positions, colors, session references and operation numbers are bound values;
 * none are a game/action whitelist or an invented qualification premise. */
export function sporEditorialGuard(criterion, facts) {
  const parts = [], eq = (path, value) => { if (value !== undefined) parts.push({ path, eq: value }); },
    exists = (path, value) => parts.push({ path, exists: value !== null && value !== undefined });
  const count = (path, value) => { exists(path, value); if (value) eq(path + '.length', value.length); };
  const option = (path, value) => {
    exists(path, value); if (!value) return;
    for (const key of ['filled', 'outlet', 'alignedMixture', 'available', 'priority']) eq(path + '.' + key, value[key]);
    if (value.sourceIndex !== undefined) parts.push({ path: path + '.sourceIndex', [value.sourceIndex >= 0 ? 'gte' : 'lt']: 0 });
    count(path + '.contents', value.contents);
    value.contents?.forEach((pair, index) => eq(`${path}.contents.${index}.1`, pair[1]));
    exists(path + '.downstream', value.downstream);
  };
  if (criterion.startsWith('compartment.')) {
    for (const key of ['strategy', 'tieBreak', 'wait', 'wins']) eq(key, facts[key]);
    exists('retainedBatch', facts.retainedBatch); eq('retainedBatch', facts.retainedBatch);
    for (const name of ['selected', 'alternative', 'concurrent', 'outletToCompare']) option(name, facts[name]);
    for (const name of ['ordered', 'examined', 'chambers', 'deliveryHistory', 'outletRefs', 'flowEvidence']) count(name, facts[name]);
    facts.ordered?.forEach((item, index) => option('ordered.' + index, item));
    facts.examined?.forEach((item, index) => eq(`examined.${index}.admitted`, item.admitted));
    eq('priorityRules', facts.priorityRules);
    exists('direction', facts.direction);
    if (facts.direction) { eq('direction.axis', facts.direction.axis); eq('direction.sign', facts.direction.sign); }
    exists('recalledControl', facts.recalledControl);
    if (facts.recalledControl) { count('recalledControl.pattern', facts.recalledControl.pattern); count('recalledControl.pattern.0', facts.recalledControl.pattern[0]); }
    exists('batch', facts.batch);
    if (facts.batch) { count('batch.sources', facts.batch.sources); count('batch.used', facts.batch.used); }
    exists('batchOrigin', facts.batchOrigin);
    if (facts.batchOrigin) { count('batchOrigin.contents', facts.batchOrigin.contents); count('batchOrigin.refs', facts.batchOrigin.refs); }
    // The continuation has a different explanatory role from a first outlet
    // explanation. An approved short continuation must not qualify a first use.
    exists('outletContext', facts.outletContext);
    if (facts.outletContext) {
      exists('outletContext.observation', facts.outletContext.observation);
      exists('outletContext.outletEvidence', facts.outletContext.outletEvidence);
    }
    // The retained G readings contain none of these later continuation facts.
    // Preserve that boundary explicitly: an earlier short wording must not
    // qualify a new contextual branch before its own independent reading.
    for (const name of ['batchContext', 'previousTurn', 'previousExclusion']) {
      exists(name, facts[name]);
      assert.ok(facts[name] === undefined || facts[name] === null,
        name + ': continuation facts require a separate source-bound editorial review');
    }
    count('localNeighbors', facts.localNeighbors);
    facts.localNeighbors?.forEach((item, index) => {
      eq(`localNeighbors.${index}.filled`, item.filled);
      count(`localNeighbors.${index}.contents`, item.contents);
    });
  } else if (criterion.startsWith('input.')) {
    eq('depth', facts.depth);
    for (const name of ['criterion', 'witnessedReturns', 'alternativeReturns', 'otherInputs']) eq('comparison.' + name, facts.comparison[name]);
    count('comparison.nearestAlternatives', facts.comparison.nearestAlternatives);
    facts.comparison.nearestAlternatives?.forEach((item, index) => {
      eq(`comparison.nearestAlternatives.${index}.returns`, item.returns);
      eq(`comparison.nearestAlternatives.${index}.deferred`, item.deferred);
    });
    for (const name of ['target', 'peer']) {
      const item = facts[name]; exists(name, item); if (!item) continue;
      eq(name + '.marker', item.marker); eq(name + '.repeated', item.repeated);
      exists(name + '.box', item.box); exists(name + '.shape', item.shape);
      if (item.shape) eq(name + '.shape.area', item.shape.area);
    }
    exists('previousChange', facts.previousChange);
  } else if (criterion.startsWith('prepared.')) {
    for (const name of ['phase', 'rule', 'offset']) eq(name, facts[name]);
    count('refs', facts.refs); count('factors', facts.factors); count('peers', facts.peers);
    exists('trial', facts.trial);
    if (facts.trial) {
      for (const name of ['from', 'expected', 'target']) eq('trial.' + name, facts.trial[name]);
      count('trial.evidence', facts.trial.evidence);
    }
    facts.factors?.forEach((item, index) => { count(`factors.${index}.values`, item.values); exists(`factors.${index}.forward`, item.forward); });
    exists('preview', facts.preview);
    if (facts.preview) {
      eq('preview.basis', facts.preview.basis); exists('preview.witness', facts.preview.witness);
      if (facts.preview.witness) { count('preview.witness.peers', facts.preview.witness.peers); eq('preview.witness.indicatorChanged', facts.preview.witness.indicatorChanged); }
    }
  } else throw new Error('Unreviewed SPOR criterion: ' + criterion);
  const match = { all: parts };
  assert.ok(parts.length > 0 && validReviewMatch(match));
  assert.ok(matchesReviewedFacts(facts, match));
  return match;
}

export async function compileSporEditorialCatalogue(proofBytes, packet, sourceRoot, options = {}) {
  const candidate = options.candidate ?? 'f';
  assert.match(candidate, /^[a-z][a-z0-9-]*$/, 'A candidate name identifies separate review documents');
  const candidateLabel = candidate.toUpperCase();
  const proof = JSON.parse(proofBytes);
  assert.match(proof.sourceSha, /^[0-9a-f]{40}$/, 'A native review requires its own frozen source SHA');
  if (candidate === 'f') assert.equal(proof.sourceSha, historicalF, 'The F review belongs to its immutable source');
  else assert.notEqual(proof.sourceSha, historicalF, 'A later candidate cannot relabel the frozen F proof');
  assert.equal(proof.sourceDirty, false); assert.equal(packet.sourceSha, proof.sourceSha);
  assert.equal(packet.sourceProofSha256, digest(proofBytes));
  assert.equal(packet.candidate, candidateLabel, 'A later candidate requires separate explicit native review notes');
  assert.equal(proof.examples.length, 121);
  assert.equal(packet.entries.length, 363);
  const notes = new Map(packet.entries.map(note => [note.id, note]));
  assert.equal(notes.size, 363, 'Every native field has one independent explicit judgment');
  const { resolutionSentence } = await import(pathToFileURL(join(sourceRoot, 'src/sic/resolution-language-en.ts')));
  const { choiceReasonClause } = await import(pathToFileURL(join(sourceRoot, 'src/sic/choice-rationale.ts')));
  const proofDocument = `${directory}/spor-${candidate}-editorial-source-proof.json.gz`,
    comparisonDocument = `${directory}/spor-${candidate}-editorial-comparisons.json`;
  const producers = proof.sourceFingerprints.filter(source => source.path !== 'scripts/sic-choice-rationale-review.mjs');
  for (const source of producers) assert.equal(digest(readFileSync(join(sourceRoot, source.path))), source.sha256, 'Changed producer: ' + source.path);
  const examples = [], entries = new Map();
  for (const action of proof.examples) {
    for (const key of ['commandAndReturnMatchBaseline', 'capturedBeforeCommand', 'sourceFactsComposeText', 'evidenceAvailableBeforeCommand', 'observationProjectionMatchesReceipt']) assert.equal(action.machineChecks[key], true);
    assert.equal(action.choice.capturedAt.sequence, action.sequence - 1);
    const reviews = {};
    for (const channel of channels) {
      const id = `SPOR:${action.level}:${action.sequence}:${channel}`, note = notes.get(id);
      assert.ok(note); assert.ok(['accept', 'hold'].includes(note.recommendedVerdict));
      assert.equal(note.sourceSha, proof.sourceSha); assert.equal(note.channel, channel);
      assert.equal(note.composedText, action.phrases[channel]); assert.equal(note.legacyText, action.legacy[channel]);
      assert.equal(note.composedTextSha256, digest(note.composedText));
      const clause = channel === 'reason' ? action.choice.clause : action[channel === 'expectation' ? 'expectedClause' : 'resultClause'];
      assert.equal(note.clauseShapeSha256, choiceClauseShapeSha256(clause));
      assert.equal(resolutionSentence(channel === 'reason' ? choiceReasonClause(action.choice) : clause, action.palette, action.choice), note.composedText);
      const approved = note.recommendedVerdict === 'accept';
      if (approved) for (const key of ['grammaticalEnglish', 'understandableWithoutProofPanel', 'improvesExplanation', 'faithfulToDecision']) assert.equal(note[key], true, id + ': incomplete judgment');
      assert.ok(note.counterexamples.length && note.reviewNotes.trim());
      const example = { ...note, verdict: approved ? 'approved' : 'rejected',
        proof: { document: proofDocument, sequence: action.sequence, locations: action.locations } };
      delete example.recommendedVerdict; examples.push(example);
      reviews[channel] = { reviewed: approved, sourceAndCounterexampleReviewed: true,
        clauseShapeSha256: note.clauseShapeSha256, tests: note.counterexamples,
        actionReview: { sourceSha: proof.sourceSha, sourceDirty: false, game: 'SPOR', level: action.level, sequence: action.sequence,
          phrase: note.composedText, journal: action.locations.detail, frozenReview: proofDocument },
        editorialReview: { schema: 'sic.explanation-editorial-review.v1', reviewed: approved, document: comparisonDocument, sha256: '', exampleId: id } };
    }
    const criterion = action.choice.criterion;
    if (!entries.has(criterion)) entries.set(criterion, { criterion, source: producers.map(source => source.path),
      decisivePremise: 'Actual pre-command input comparison, acquired compartment role, readiness, batch support or prepared hypothesis; physical returns are reviewed separately.',
      reviewDocument: `${directory}/spor-${candidate}-editorial-review.md`, variants: [] });
    entries.get(criterion).variants.push({ id: `spor-${candidate}-action-${action.sequence}`, ...reviews.reason,
      match: sporEditorialGuard(criterion, action.choice.facts),
      when: 'Only the retained factual branch and independently approved clause shape. No game identifier, absolute coordinate or action number is a matching predicate.',
      expectedReview: reviews.expectation, resultReview: reviews.result });
  }
  const restricted = suspendConflictingEditorialAdmissions({ game: 'SPOR', entries: [...entries.values()], actions: proof.examples, judgments: packet.entries });
  const comparisons = { schema: 'sic.explanation-editorial-comparisons.v1', sourceSha: proof.sourceSha, sourceDirty: false,
    proofDocument, policy: 'Explicit 363-field reading. Refused fields retain legacy orange text; approved wording still requires independent semantic admission gates.', examples };
  const comparisonSha = digest(json(comparisons));
  for (const entry of restricted.entries) for (const variant of entry.variants) for (const review of [variant, variant.expectedReview, variant.resultReview]) review.editorialReview.sha256 = comparisonSha;
  return { comparisons, catalogue: { schema: 'sic.choice-criteria-review.v1', owner: 'separate-native-editorial-review', candidate: candidateLabel,
    sourceSha: proof.sourceSha, status: `Clean local native SPOR ${candidateLabel} only. No campaign result or prior score was relabelled. Field admission is independent.`,
    sourceFingerprints: producers, admissionObstructions: restricted.conflicts, entries: restricted.entries } };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [rootArg, proofPath, notesPath, outputArg, ...arguments_] = process.argv.slice(2);
  assert.ok(rootArg && proofPath && notesPath && outputArg, 'Expected FROZEN_ROOT PROOF NOTES OUT_ROOT');
  let candidate = 'f';
  for (let index = 0; index < arguments_.length; index += 2) {
    assert.equal(arguments_[index], '--candidate', 'Unknown option');
    assert.ok(arguments_[index + 1], 'Missing candidate');
    candidate = arguments_[index + 1];
  }
  const sourceRoot = resolve(rootArg), output = join(resolve(outputArg), directory);
  assert.notEqual(resolve(outputArg), sourceRoot, 'The frozen native source must stay immutable');
  const encoded = readFileSync(proofPath), proofBytes = proofPath.endsWith('.gz') ? gunzipSync(encoded) : encoded;
  const { comparisons, catalogue } = await compileSporEditorialCatalogue(proofBytes, JSON.parse(readFileSync(notesPath)), sourceRoot, { candidate });
  mkdirSync(output, { recursive: true });
  writeFileSync(join(output, `spor-${candidate}-editorial-source-proof.json.gz`), gzipSync(proofBytes, { level: 9 }));
  writeFileSync(join(output, `spor-${candidate}-editorial-comparisons.json`), json(comparisons));
  writeFileSync(join(output, `review-spor-candidate-${candidate}.json`), json(catalogue));
  console.log(json({ sourceSha: catalogue.sourceSha, candidate, fieldsRead: comparisons.examples.length, activated: false,
    editorial: Object.fromEntries(channels.map(channel => [channel, comparisons.examples.filter(e => e.channel === channel && e.verdict === 'approved').length])),
    admissionObstructions: catalogue.admissionObstructions }));
}
