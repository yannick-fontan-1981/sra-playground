/** Compile the explicit FT09 editorial judgments against their retained native
 * source proof. No score, AST, source match or successful game creates a judgment.
 * node scripts/build-sic-ft09-editorial-catalogue.mjs PROOF_JSON_OR_GZ [--candidate f --notes NOTES_JSON ...]
 */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { gunzipSync, gzipSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { join, resolve } from 'node:path';
import { choiceClauseShapeSha256, matchesReviewedFacts, validReviewMatch } from './sic-choice-rationale-review.mjs';
import { resolutionSentence } from '../src/sic/resolution-language-en.ts';
import { choiceReasonClause } from '../src/sic/choice-rationale.ts';
import { suspendConflictingEditorialAdmissions } from './sic-editorial-admission-conflicts.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const directory = 'docs/diagnostics/sic-choice-rationale-109';
const digest = bytes => createHash('sha256').update(bytes).digest('hex');
const json = value => JSON.stringify(value, null, 2) + '\n';
const historicalE = 'd634ed055be4d381f9fcf57d31f436cc0c84a3a8';
const defaultENotes = ['ft09-e-qualification-review-notes.json', 'ft09-e-root-review-notes.json'];
const admissionOnly = new Set(['src/sic/resolution-explanation-migration.ts', 'scripts/sic-choice-rationale-review.mjs']);

/** Conservative factual branches. Colors, absolute positions, session IDs and
 * action numbers remain bound data; none are a route or a qualification whitelist.
 * Counts/relations that change the explanation's argument remain explicit guards.
 */
export function ft09EditorialGuard(facts) {
  const parts = [];
  const eq = (path, value) => parts.push({ path, eq: value });
  const exists = (path, value) => parts.push({ path, exists: value });
  for (const path of ['shape', 'anchor', 'orientation', 'roles', 'recalled']) eq('alignment.' + path, facts.alignment[path]);
  exists('alignment.proof', Boolean(facts.alignment.proof));
  exists('fieldBox', true);
  exists('explanationContext', Boolean(facts.explanationContext));
  if (facts.explanationContext) {
    const context = facts.explanationContext;
    exists('explanationContext.sourceClause', true);
    for (const key of ['shape', 'anchor', 'orientation', 'roles', 'cellSize', 'pitch'])
      eq('explanationContext.alignment.' + key, context.alignment[key]);
    exists('explanationContext.binary', Boolean(context.binary));
    if (context.binary) {
      eq('explanationContext.binary.constraintCount', context.binary.constraintCount);
      eq('explanationContext.binary.selectedControls.length', context.binary.selectedControls.length);
    }
  }
  eq('intermediate', facts.intermediate);
  eq('excludesActual', facts.excludesActual);
  exists('expected', facts.expected !== null && facts.expected !== undefined);
  for (const key of ['allowed', 'sourcePoints', 'samples', 'alternatives', 'correspondences']) eq(key + '.length', facts[key].length);
  facts.alternatives.forEach((alternative, index) => eq(`alternatives.${index}.sources`, alternative.sources));
  facts.correspondences.forEach((correspondence, index) => {
    for (const key of ['sameAsReference', 'satisfied', 'anchorCell', 'boardOffset'])
      eq(`correspondences.${index}.${key}`, correspondence[key]);
  });
  exists('successorPath', Boolean(facts.successorPath));
  if (facts.successorPath) {
    eq('successorPath.values.length', facts.successorPath.values.length);
    eq('successorPath.reachesAllowed', facts.successorPath.reachesAllowed);
  }
  exists('binary', Boolean(facts.binary));
  if (facts.binary) {
    const b = facts.binary;
    for (const key of ['marked', 'effect', 'constraintCount', 'mismatchesBefore', 'mismatchesAfter', 'omittedControlMismatches'])
      eq('binary.' + key, b[key]);
    exists('binary.offsets', Boolean(b.offsets));
    if (b.offsets) eq('binary.offsets', b.offsets);
    exists('binary.projected', b.projected !== undefined);
    if (b.projected !== undefined) eq('binary.projected', b.projected);
    exists('binary.effectEvidence', Boolean(b.effectEvidence));
    exists('binary.mark', Boolean(b.mark));
    for (const key of ['changes', 'tradeoffs', 'selectedControls']) eq('binary.' + key + '.length', b[key].length);
    for (const key of ['freeDimensions', 'assignmentsCompared', 'selectedClicks', 'comparedClickCounts'])
      eq('binary.comparison.' + key, b.comparison[key]);
    b.tradeoffs.forEach((tradeoff, index) => {
      const prefix = `binary.tradeoffs.${index}.restoration`;
      exists(prefix, Boolean(tradeoff.restoration));
      if (tradeoff.restoration) {
        eq(prefix + '.affectsOnlyRestoredCell', tradeoff.restoration.affectsOnlyRestoredCell);
        eq(prefix + '.keepsNewMatches', tradeoff.restoration.keepsNewMatches);
        eq(prefix + '.preserved.length', tradeoff.restoration.preserved.length);
      }
    });
  }
  const match = { all: parts };
  for (const part of parts) assert.ok(validReviewMatch(part), 'Invalid factual guard: ' + JSON.stringify(part));
  assert.ok(validReviewMatch(match));
  assert.ok(matchesReviewedFacts(facts, match));
  return match;
}

export function compileFt09EditorialCatalogue(proof, notes, options = {}) {
  const candidate = options.candidate ?? 'e';
  assert.match(candidate, /^[a-z][a-z0-9-]*$/, 'A candidate name is a document identifier, never a source substitute');
  if (candidate === 'e') assert.equal(proof.sourceSha, historicalE, 'The E review belongs to its immutable source');
  else assert.match(proof.sourceSha, /^[0-9a-f]{40}$/, 'Every later candidate requires its own frozen SHA');
  const candidateLabel = candidate.toUpperCase();
  assert.equal(proof.sourceDirty, false);
  assert.equal(proof.examples.length, 75);
  const byId = new Map();
  for (const packet of notes) {
    assert.equal(packet.sourceSha, proof.sourceSha);
    for (const note of packet.entries) {
      assert.ok(!byId.has(note.id), 'Each channel has one explicit editorial judgment');
      assert.ok(['accept', 'hold'].includes(note.recommendedVerdict));
      byId.set(note.id, { ...note, reviewer: note.reviewer ?? packet.reviewer });
    }
  }
  assert.equal(byId.size, 225);
  const examples = [], entries = new Map();
  const proofDocument = `${directory}/ft09-${candidate}-editorial-source-proof.json.gz`;
  const comparisonDocument = `${directory}/ft09-${candidate}-editorial-comparisons.json`;
  const producers = proof.sourceFingerprints.filter(source => !admissionOnly.has(source.path));
  for (const source of producers) assert.equal(digest(readFileSync(join(root, source.path))), source.sha256, source.path + ': producer changed since the native review');
  for (const action of proof.examples) {
    assert.ok(Object.values(action.machineChecks).every(value => value === true));
    assert.equal(action.precommand.phase, 'authorised_not_executed');
    assert.equal(action.precommand.sequence, action.sequence - 1);
    const channelReviews = {};
    for (const channel of ['reason', 'expectation', 'result']) {
      const id = `FT09:${action.level}:${action.sequence}:${channel}`, note = byId.get(id);
      assert.ok(note, id + ': missing actual reading');
      assert.equal(note.composedText, action.phrases[channel]);
      assert.equal(note.composedTextSha256, digest(action.phrases[channel]));
      assert.equal(note.legacyText, action.legacy[channel]);
      const clause = channel === 'reason' ? action.choice.clause : channel === 'expectation' ? action.expectedClause : action.resultClause;
      assert.equal(note.clauseShapeSha256, choiceClauseShapeSha256(clause));
      const rendered = resolutionSentence(channel === 'reason' ? choiceReasonClause(action.choice) : clause, action.palette, action.choice);
      assert.equal(rendered, note.composedText, id + ': current composer changed');
      const approved = note.recommendedVerdict === 'accept';
      if (approved) for (const key of ['grammaticalEnglish', 'understandableWithoutProofPanel', 'improvesExplanation', 'faithfulToDecision'])
        assert.equal(note[key], true, id + ': no partial editorial approval');
      const example = { ...note, verdict: approved ? 'approved' : 'rejected',
        reviewDecision: 'Explicit separately read source-bound comparison; compiler only verifies this judgment.',
        proof: { document: proofDocument, sequence: action.sequence, locations: action.locations } };
      delete example.recommendedVerdict;
      examples.push(example);
      channelReviews[channel] = { reviewed: approved, sourceAndCounterexampleReviewed: true,
        clauseShapeSha256: note.clauseShapeSha256, tests: note.counterexamples.map(({ path, name }) => ({ path, name })),
        actionReview: { sourceSha: proof.sourceSha, sourceDirty: false, game: 'FT09', level: action.level, sequence: action.sequence,
          phrase: note.composedText, journal: action.locations.detail, frozenReview: proofDocument },
        editorialReview: { schema: 'sic.explanation-editorial-review.v1', reviewed: approved,
          document: comparisonDocument, sha256: '', exampleId: id } };
    }
    const criterion = action.choice.criterion;
    if (!entries.has(criterion)) entries.set(criterion, { criterion, source: producers.map(source => source.path),
      decisivePremise: 'Retained pattern correspondences, measured effect support and the actual native comparison of eligible controls.',
      reviewDocument: `${directory}/ft09-${candidate}-editorial-review.md`, variants: [] });
    entries.get(criterion).variants.push({ id: `ft09-${candidate}-action-` + action.sequence,
      ...channelReviews.reason, match: ft09EditorialGuard(action.choice.facts),
      when: 'Only this source-bound factual branch and independently read clause shapes; colors and positions remain bound facts.',
      expectedReview: channelReviews.expectation, resultReview: channelReviews.result });
  }
  const comparisons = { schema: 'sic.explanation-editorial-comparisons.v1', sourceSha: proof.sourceSha, sourceDirty: false,
    proofDocument, policy: 'Rejected fields retain inherited orange text. Reviewed fields do not qualify their companions.', examples };
  const comparisonSha256 = digest(json(comparisons));
  for (const entry of entries.values()) for (const variant of entry.variants)
    for (const review of [variant, variant.expectedReview, variant.resultReview]) review.editorialReview.sha256 = comparisonSha256;
  // An approved sibling is not permission to display an explicitly refused
  // native phrase. Narrow admission when factual guards overlap; keep the
  // original judgments intact so the resulting loss of coverage is visible.
  const admission = suspendConflictingEditorialAdmissions({ game: 'FT09', entries: [...entries.values()],
    actions: proof.examples, judgments: examples });
  return { comparisons, catalogue: { schema: 'sic.choice-criteria-review.v1', owner: 'separate-native-editorial-review',
    sourceSha: proof.sourceSha, historicalCatalogue: `${directory}/review-ft09-candidate-${candidate === 'e' ? 'd' : 'e'}.json`,
    status: `Native ${candidateLabel} at ${proof.sourceSha} only. ${examples.filter(example => example.verdict === 'approved').length} of ${examples.length} independently read fields approved. Channel admission is independent.`,
    sourceFingerprints: producers, admissionCompatibility: { historicalFingerprints: proof.sourceFingerprints.filter(source => admissionOnly.has(source.path)),
      note: 'Admission modules do not produce prose. Current gates are verified by separate channel tests; no producer fingerprint is refreshed.',
      tests: ['tests/sic-resolution-explanation-migration.test.ts', 'tests/sic-choice-rationale-review.test.mjs'] },
    admissionConflicts: admission.conflicts,
    entries: admission.entries } };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [path, ...arguments_] = process.argv.slice(2); assert.ok(path, 'Expected native PROOF_JSON_OR_GZ');
  let candidate = 'e'; const paths = [];
  for (let index = 0; index < arguments_.length; index += 2) {
    const option = arguments_[index], value = arguments_[index + 1];
    assert.ok(value, option + ': missing value');
    if (option === '--candidate') candidate = value;
    else if (option === '--notes') paths.push(resolve(value));
    else throw new Error('Unknown option: ' + option);
  }
  assert.match(candidate, /^[a-z][a-z0-9-]*$/);
  if (candidate !== 'e') assert.ok(paths.length, 'A later candidate requires explicit separate review notes; E judgments cannot be copied');
  const sourceBytes = readFileSync(path), proofBytes = path.endsWith('.gz') ? gunzipSync(sourceBytes) : sourceBytes;
  const proof = JSON.parse(proofBytes);
  const notePaths = paths.length ? paths : defaultENotes.map(name => join(root, directory, name));
  const notes = notePaths.map(name => {
    const packet = JSON.parse(readFileSync(name));
    assert.equal(packet.sourceProofSha256, digest(proofBytes), name + ': actual native source proof required');
    return packet;
  });
  const { comparisons, catalogue } = compileFt09EditorialCatalogue(proof, notes, { candidate });
  // Preserve the existing E admission as an immutable archive before generating
  // a later candidate. The new catalogue remains a separate review artifact;
  // activating it is a distinct, visible edit after review and gate checks.
  if (candidate !== 'e') {
    const original = readFileSync(join(root, directory, 'review-ft09.json'));
    const current = JSON.parse(original);
    if (current.sourceSha === historicalE) {
      const archivePath = join(root, directory, 'review-ft09-candidate-e.json');
      try { assert.equal(readFileSync(archivePath).toString(), original.toString(), 'Existing E archive must remain immutable'); }
      catch (error) { if (error.code === 'ENOENT') writeFileSync(archivePath, original); else throw error; }
    }
  }
  const proofName = `ft09-${candidate}-editorial-source-proof.json.gz`;
  const comparisonsName = `ft09-${candidate}-editorial-comparisons.json`;
  const catalogueName = candidate === 'e' ? 'review-ft09.json' : `review-ft09-candidate-${candidate}.json`;
  writeFileSync(join(root, directory, proofName), gzipSync(proofBytes));
  writeFileSync(join(root, directory, comparisonsName), json(comparisons));
  writeFileSync(join(root, directory, catalogueName), json(catalogue));
  console.log(json({ sourceSha: proof.sourceSha, candidate, activated: candidate === 'e', catalogue: catalogueName,
    variants: catalogue.entries.reduce((sum, entry) => sum + entry.variants.length, 0),
    channels: Object.fromEntries(['reason', 'expectation', 'result'].map(channel => [channel,
      { approved: comparisons.examples.filter(example => example.channel === channel && example.verdict === 'approved').length,
        rejected: comparisons.examples.filter(example => example.channel === channel && example.verdict === 'rejected').length }])) }));
}
