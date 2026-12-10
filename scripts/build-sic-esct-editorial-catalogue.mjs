/** Bind separately written ESCT field judgments to their frozen native proof.
 * node scripts/build-sic-esct-editorial-catalogue.mjs FROZEN_ROOT PROOF NOTES OUT_ROOT [--candidate g]
 * This compiler cannot infer an editorial judgment and does not activate a catalogue.
 */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { gunzipSync, gzipSync } from 'node:zlib';
import { choiceClauseShapeSha256, validReviewMatch, matchesReviewedFacts } from './sic-choice-rationale-review.mjs';
import { suspendConflictingEditorialAdmissions } from './sic-editorial-admission-conflicts.mjs';

const directory = 'docs/diagnostics/sic-choice-rationale-109';
const channels = ['reason', 'expectation', 'result'];
const historicalF = '4f9d2632957dfafcb9752a870435ca91d6ac4bc4';
const hash = value => createHash('sha256').update(value).digest('hex');
const json = value => JSON.stringify(value, null, 2) + '\n';

export function esctEditorialGuard(choice) {
  const f = choice.facts, parts = [];
  const eq = (path, value) => { if (value !== undefined) parts.push({ path, eq: value }); };
  const present = (path, value) => parts.push({ path, exists: value !== null && value !== undefined });
  if (choice.criterion.startsWith('route_intervention.')) {
    eq('selected.kind', f.selected.kind); eq('selected.toggle', f.selected.toggle);
    present('selected.basis', f.selected.basis); eq('selected.basis.kind', f.selected.basis?.kind);
    present('selected.rival', f.selected.rival); present('selected.rival.cue', f.selected.rival?.cue);
    present('before.cue', f.before.cue);
    for (const key of ['retainedInterception','retainedShield','priorRouteVerified','previousMatched']) eq('source.' + key, f.source[key]);
    parts.push({ path: 'source.prefixIndex', [f.source.prefixIndex > 0 ? 'gt' : 'eq']: 0 });
    parts.push({ path: 'source.totalPrefixSteps', [f.source.totalPrefixSteps > 1 ? 'gt' : 'eq']: 1 });
    for (const key of ['meetingTurn','shelter']) present('source.' + key, f.source[key]);
    eq('source.shelter.phase', f.source.shelter?.phase);
    for (const key of ['candidateRivals','candidateMoves','releaseOptions','forecast']) eq('source.' + key + '.length', f.source[key].length);
  } else if (choice.criterion.startsWith('outlines.')) {
    eq('strategy', f.strategy); for (const key of ['bound','opened','turned','merged']) eq(key, f[key]);
  } else if (choice.criterion.startsWith('prepared.')) { eq('phase', f.phase); eq('rule', f.rule); }
  else throw new Error('Unreviewed ESCT criterion: ' + choice.criterion);
  const match = { all: parts };
  assert.ok(validReviewMatch(match)); assert.ok(matchesReviewedFacts(f, match));
  return match;
}

export async function compileEsctEditorialCatalogue(proofBytes, packet, sourceRoot, options = {}) {
  const candidate = options.candidate ?? 'f';
  assert.match(candidate, /^[a-z][a-z0-9-]*$/, 'A candidate name identifies separate review documents');
  const candidateLabel = candidate.toUpperCase();
  const proof = JSON.parse(proofBytes);
  assert.match(proof.sourceSha, /^[0-9a-f]{40}$/, 'A native review requires its own frozen source SHA');
  if (candidate === 'f') assert.equal(proof.sourceSha, historicalF, 'The F review belongs to its immutable source');
  else assert.notEqual(proof.sourceSha, historicalF, 'A later candidate cannot relabel the frozen F proof');
  assert.equal(proof.sourceDirty, false); assert.equal(packet.sourceSha, proof.sourceSha);
  assert.equal(packet.sourceProofSha256, hash(proofBytes));
  assert.equal(packet.candidate, candidateLabel, 'A later candidate requires separate explicit native review notes');
  assert.equal(proof.examples.length, 118); assert.equal(packet.entries.length, 354);
  assert.equal(proof.reconstructedRouteChoices, 101); assert.equal(proof.physicalReturns, 101);
  assert.deepEqual(proof.replay.budgetDifferences, []);
  assert.equal(proof.baseline.fullActionAndPublicReturnTraceEqual, true);
  const notes = new Map(packet.entries.map(note => [note.id, note])); assert.equal(notes.size, 354);
  const { resolutionSentence } = await import(pathToFileURL(join(sourceRoot, 'src/sic/resolution-language-en.ts')));
  const { choiceReasonClause } = await import(pathToFileURL(join(sourceRoot, 'src/sic/choice-rationale.ts')));
  const proofDocument = `${directory}/esct-${candidate}-editorial-source-proof.json.gz`;
  const comparisonDocument = `${directory}/esct-${candidate}-editorial-comparisons.json`;
  const producers = proof.sourceFingerprints.filter(source => source.path !== 'scripts/sic-choice-rationale-review.mjs');
  for (const source of producers) assert.equal(hash(readFileSync(join(sourceRoot, source.path))), source.sha256, 'Changed producer: ' + source.path);
  const examples = [], entries = new Map();
  for (const action of proof.examples) {
    for (const key of ['capturedBeforeCommand','knownEvidenceBeforeCommand','observationProjectionMatchesReceipt']) assert.equal(action.machineChecks[key], true);
    const route = action.choice.criterion.startsWith('route_intervention.');
    if (route) assert.equal(action.machineChecks.sourceFactsComposeText, true);
    assert.equal(action.choice.capturedAt.sequence, action.sequence - 1);
    const reviews = {};
    for (const channel of channels) {
      const id = `ESCT:${action.level}:${action.sequence}:${channel}`, note = notes.get(id);
      assert.ok(note); assert.ok(['accept','hold'].includes(note.recommendedVerdict));
      assert.equal(note.sourceSha, proof.sourceSha); assert.equal(note.channel, channel);
      assert.equal(note.composedText, action.phrases[channel]); assert.equal(note.legacyText, action.legacy[channel] ?? null);
      assert.equal(note.composedTextSha256, note.composedText ? hash(note.composedText) : null);
      const clause = channel === 'reason' ? action.choice.clause : action[channel === 'expectation' ? 'expectedClause' : 'resultClause'];
      const shape = clause ? choiceClauseShapeSha256(clause) : null;
      assert.equal(note.clauseShapeSha256, shape);
      const rendered = !clause ? null : channel === 'result' && !route && clause.kind === 'sentences'
        ? [...new Set(clause.clauses.map(part => resolutionSentence(part, action.palette, action.choice)).filter(Boolean))].join(' ')
        : resolutionSentence(channel === 'reason' ? choiceReasonClause(action.choice) : clause, action.palette, action.choice);
      assert.equal(rendered, note.composedText, id + ': exact frozen text');
      const approved = note.recommendedVerdict === 'accept';
      if (approved) {
        assert.ok(route && rendered && clause, 'Other producers remain pending independent source/counterexample review');
        for (const key of ['grammaticalEnglish','understandableWithoutProofPanel','improvesExplanation','faithfulToDecision']) assert.equal(note[key], true, id + ': incomplete judgment');
      }
      assert.ok(note.counterexamples.length && note.reviewNotes.trim());
      const example = { ...note, verdict: approved ? 'approved' : 'rejected', proof: { document: proofDocument, sequence: action.sequence, locations: action.locations } };
      delete example.recommendedVerdict; examples.push(example);
      reviews[channel] = { reviewed: approved, sourceAndCounterexampleReviewed: route,
        ...(shape ? { clauseShapeSha256: shape } : {}), tests: note.counterexamples.map(({path, name}) => ({path, name})),
        actionReview: { sourceSha: proof.sourceSha, sourceDirty: false, game: 'ESCT', level: action.level, sequence: action.sequence,
          phrase: rendered, journal: action.locations.detail, frozenReview: proofDocument },
        editorialReview: { schema: 'sic.explanation-editorial-review.v1', reviewed: approved, document: comparisonDocument, sha256: '', exampleId: id } };
    }
    const criterion = action.choice.criterion;
    if (!entries.has(criterion)) entries.set(criterion, { criterion, source: producers.map(source => source.path),
      decisivePremise: 'Retained route target, prior matched return, actual marker and before/after public intervention facts. Each field has an independent exact wording judgment.',
      reviewDocument: `${directory}/esct-${candidate}-editorial-review.md`, variants: [] });
    entries.get(criterion).variants.push({ id: `esct-${candidate}-action-${action.sequence}`, ...reviews.reason,
      match: esctEditorialGuard(action.choice),
      when: 'Only this semantic source branch and an independently approved exact clause shape. No game, action number, absolute coordinate or color is a predicate.',
      expectedReview: reviews.expectation, resultReview: reviews.result });
  }
  const restricted = suspendConflictingEditorialAdmissions({ game: 'ESCT', entries: [...entries.values()], actions: proof.examples, judgments: packet.entries });
  const comparisons = { schema: 'sic.explanation-editorial-comparisons.v1', sourceSha: proof.sourceSha, sourceDirty: false,
    proofDocument, policy: 'All 354 exact fields read; per-field acceptance is separate from quality score, replay success and activation. Missing or unclear fields retain legacy wording.', examples };
  const comparisonSha = hash(json(comparisons));
  for (const entry of restricted.entries) for (const variant of entry.variants) for (const review of [variant,variant.expectedReview,variant.resultReview]) review.editorialReview.sha256 = comparisonSha;
  return { comparisons, catalogue: { schema: 'sic.choice-criteria-review.v1', owner: 'separate-native-editorial-review', candidate: candidateLabel, sourceSha: proof.sourceSha,
    status: `Inactive catalogue. Complete clean local ESCT ${candidateLabel} reading only; activation and current UI requalification remain separate. Remote campaign is separately indexed.`,
    sourceFingerprints: producers, admissionObstructions: restricted.conflicts, entries: restricted.entries } };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [sourceArg, proofPath, notesPath, outArg, ...arguments_] = process.argv.slice(2);
  assert.ok(sourceArg && proofPath && notesPath && outArg, 'Expected FROZEN_ROOT PROOF NOTES OUT_ROOT');
  let candidate = 'f';
  for (let index = 0; index < arguments_.length; index += 2) {
    assert.equal(arguments_[index], '--candidate', 'Unknown option');
    assert.ok(arguments_[index + 1], 'Missing candidate');
    candidate = arguments_[index + 1];
  }
  const sourceRoot = resolve(sourceArg), out = resolve(outArg); assert.notEqual(out, sourceRoot);
  const encoded = readFileSync(proofPath), proofBytes = proofPath.endsWith('.gz') ? gunzipSync(encoded) : encoded;
  const result = await compileEsctEditorialCatalogue(proofBytes, JSON.parse(readFileSync(notesPath)), sourceRoot, { candidate });
  const destination = join(out, directory); mkdirSync(destination, { recursive: true });
  writeFileSync(join(destination, `esct-${candidate}-editorial-source-proof.json.gz`), gzipSync(proofBytes, { level: 9 }));
  writeFileSync(join(destination, `esct-${candidate}-editorial-comparisons.json`), json(result.comparisons));
  writeFileSync(join(destination, `review-esct-candidate-${candidate}.json`), json(result.catalogue));
  console.log(json({ sourceSha: result.catalogue.sourceSha, fieldsRead: result.comparisons.examples.length, activated: false,
    accepted: Object.fromEntries(channels.map(channel => [channel, result.comparisons.examples.filter(e => e.channel === channel && e.verdict === 'approved').length])),
    admissionObstructions: result.catalogue.admissionObstructions }));
}
