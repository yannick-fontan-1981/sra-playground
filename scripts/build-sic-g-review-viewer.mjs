/** Export the exact retained G summaries for the normal Resolution Summary UI.
 * No engine is started and no native receipt or editorial verdict is rewritten.
 * node scripts/build-sic-g-review-viewer.mjs [OUTPUT_DIRECTORY]
 */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { gunzipSync, gzipSync } from 'node:zlib';
import { resolve, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { choiceReasonClause } from '../src/sic/choice-rationale.ts';
import { resolutionSentence, resultClauses } from '../src/sic/resolution-language-en.ts';
import { recordedExplorationOutcome } from '../src/sic/resolution-summary.ts';

const root = fileURLToPath(new URL('..', import.meta.url));
const directory = 'docs/diagnostics/sic-choice-rationale-109';
const sourceSha = '81e97572a31cb2b1592d21ab0f71e86de0d32066';
const admissionSha = '0c827bf5528733f7d86d3bb5b19717768cae1de3';
const sourceBase = `https://github.com/yannick-fontan-1981/sra-playground/blob/${admissionSha}/`;
const hash = value => createHash('sha256').update(value).digest('hex');
const read = path => readFileSync(join(root, path));
const json = path => JSON.parse(read(path));
const canonical = value => value === null || typeof value !== 'object' ? value : Array.isArray(value)
  ? value.map(canonical) : Object.fromEntries(Object.keys(value).sort().map(key => [key, canonical(value[key])]));
const fingerprint = value => hash(JSON.stringify(canonical(value)));
const equal = (actual, expected, label) => assert.equal(fingerprint(actual ?? null), fingerprint(expected ?? null), label);
const link = (path, bytes) => ({ path, sha256: hash(bytes), url: sourceBase + path });
const priorities = { FT09: [63, 64, 75], SPOR: [23, 31, 48], ESCT: [40, 81, 82, 83, 84, 115] };
const checkpointPath = `${directory}/candidate-g-local-native-checkpoint.json`;
const checkpointBytes = read(checkpointPath), checkpoint = JSON.parse(checkpointBytes);
assert.equal(checkpoint.sourceSha, sourceSha);
const destination = resolve(process.argv[2] ?? join(root, 'public/sic-g-review'));
mkdirSync(destination, { recursive: true });
const manifests = [];

for (const code of ['FT09', 'SPOR', 'ESCT']) {
  const lower = code.toLowerCase(), retained = checkpoint.games.find(game => game.game === code);
  assert.ok(retained, code + ': checkpoint required');
  assert.equal(retained.sourceSha, sourceSha); assert.equal(retained.sourceDirty, false);
  const receiptBytes = read(retained.receipt.path), receipt = JSON.parse(receiptBytes);
  assert.equal(hash(receiptBytes), retained.receipt.sha256, code + ': receipt digest');
  assert.equal(receipt.sourceSha, sourceSha); assert.equal(receipt.sourceDirty, false);
  assert.equal(receipt.startLevel, 1); assert.equal(receipt.parallelWorkers, 1);
  const trace = retained.traces.find(item => item.path.endsWith('.audit.jsonl.gz'));
  assert.ok(trace, code + ': native action archive required');
  const archiveBytes = read(trace.path), uncompressed = gunzipSync(archiveBytes);
  assert.equal(hash(archiveBytes), trace.sha256, code + ': archive digest');
  assert.equal(hash(uncompressed), trace.uncompressedSha256, code + ': uncompressed archive digest');
  const proofPath = `${directory}/${lower}-g-editorial-source-proof.json.gz`;
  const proofArchive = read(proofPath), proofBytes = gunzipSync(proofArchive), proof = JSON.parse(proofBytes);
  const comparisonPath = `${directory}/${lower}-g-editorial-comparisons.json`;
  const comparisonBytes = read(comparisonPath), comparisons = JSON.parse(comparisonBytes);
  const notesPath = `${directory}/${lower}-g-${code === 'ESCT' ? 'editorial' : 'qualification'}-review-notes.json`;
  const notes = json(notesPath);
  assert.equal(proof.sourceSha, sourceSha); assert.equal(proof.sourceDirty, false);
  assert.equal(notes.sourceProofSha256, hash(proofBytes), code + ': source proof digest');
  assert.equal(comparisons.sourceSha, sourceSha);
  for (const producer of proof.sourceFingerprints.filter(item => item.path.startsWith('src/')))
    assert.equal(hash(read(producer.path)), producer.sha256, code + ': unchanged producer ' + producer.path);
  const examples = new Map(proof.examples.map(item => [item.sequence, item]));
  const judgments = new Map(comparisons.examples.map(item => [item.id, item]));
  assert.equal(judgments.size, receipt.actions * 3);
  const rows = uncompressed.toString('utf8').split('\n').filter(Boolean).map((line, index) => ({ record: JSON.parse(line), line: index + 1 }))
    .filter(item => item.record.kind === 'action');
  assert.equal(rows.length, receipt.actions); assert.equal(examples.size, receipt.actions);
  const palette = proof.examples[0].palette;
  const levels = [], actions = [];
  const sessions = new Set();
  for (const [{ record: row, line }, index] of rows.map((item, index) => [item, index])) {
    assert.equal(row.sourceSha, sourceSha); assert.equal(row.code, code);
    assert.equal(row.sequence, index + 1, code + ': chronological native actions');
    sessions.add(row.sessionId);
    const step = row.summary, example = examples.get(row.sequence);
    assert.ok(step && example, code + ': retained summary and editorial proof');
    assert.equal(step.action, row.sequence); assert.equal(step.latest, row.sequence); assert.equal(step.count, 1);
    assert.equal(example.level, row.level); equal(palette, example.palette, code + ': stable native palette');
    equal(step.choice, example.choice, code + ': captured choice ' + row.sequence);
    equal(step.reasoning?.why, choiceReasonClause(step.choice), code + ': native reason clause ' + row.sequence);
    equal(step.reasoning?.expected, example.expectedClause, code + ': native check clause ' + row.sequence);
    const recordedResults = resultClauses(step).filter(Boolean);
    const directResult = recordedResults.find(clause => fingerprint(clause) === fingerprint(example.resultClause));
    const resultBundle = !directResult && example.resultClause?.kind === 'sentences';
    if (resultBundle) equal(recordedResults, example.resultClause.clauses, code + ': native observed clauses ' + row.sequence);
    else equal(directResult, example.resultClause, code + ': native observed clause ' + row.sequence);
    const phrases = {
      reason: resolutionSentence(step.reasoning?.why, palette, step.choice) ?? null,
      expectation: resolutionSentence(step.reasoning?.expected, palette, step.choice) ?? null,
      // The 17 non-route ESCT comparisons retain a deduplicated sentence bundle.
      // This comparison-only text never replaces a native summary or renderer input.
      result: resultBundle
        ? [...new Set(recordedResults.map(clause => resolutionSentence(clause, palette, step.choice)).filter(Boolean))].join(' ')
        : resolutionSentence(directResult, palette, step.choice) ?? null,
    };
    const legacy = { reason: step.rationale, expectation: step.expected, result: step.result };
    const fields = {};
    for (const field of ['reason', 'expectation', 'result']) {
      const id = `${code}:${row.level}:${row.sequence}:${field}`, judgment = judgments.get(id);
      assert.ok(judgment, id + ': explicit field judgment');
      equal(phrases[field], example.phrases[field], id + ': composed native phrase');
      equal(legacy[field], example.legacy[field], id + ': inherited native phrase');
      equal(judgment.composedText, example.phrases[field], id + ': exact reviewed phrase');
      equal(judgment.legacyText, example.legacy[field], id + ': exact inherited comparison');
      assert.ok(['approved', 'rejected'].includes(judgment.verdict), id + ': explicit editorial verdict');
      fields[field] = { id, legacy: legacy[field] ?? null, candidate: phrases[field],
        verdict: judgment.verdict, reviewNotes: judgment.reviewNotes };
    }
    let level = levels.find(item => item.level === row.level);
    if (!level) {
      level = { level: row.level, actions: 0, decisions: 0, reasons: 0, checks: 0, contradictions: 0,
        phases: [], timeline: [], omitted: 0 };
      levels.push(level);
    }
    // Both arrays contain the unchanged recorded step. This review deliberately
    // presents chronological actions; it does not invent compressed key phases.
    level.timeline.push(step); level.phases.push(step); level.actions++;
    if (row.receipt?.decision || row.decision) level.decisions++;
    if (step.reasoning?.why) level.reasons++;
    if (step.check && (step.check.matched !== null || recordedExplorationOutcome(step.check.reason)
      || ['supported', 'refuted'].includes(step.check.experimentVerdict))) level.checks++;
    if (step.check?.experimentVerdict === 'refuted'
      || step.check?.matched === false && step.check.experimentVerdict !== 'undecided') level.contradictions++;
    if (step.completed) { assert.equal(level.completedAt, undefined); level.completedAt = step.action; }
    actions.push({ sequence: row.sequence, level: row.level, archiveLine: line,
      summarySha256: fingerprint(step), fields, locations: example.locations });
  }
  assert.equal(sessions.size, 1); assert.equal(levels.length, receipt.levels);
  for (const level of levels) {
    const recorded = receipt.levelStats.find(item => item.level === level.level);
    assert.ok(recorded?.won); assert.equal(level.actions, recorded.actions);
    assert.equal(level.completedAt, level.timeline.at(-1).action);
    level.omitted = level.actions - level.decisions;
  }
  const payload = { schema: 'sic.retained-native-review-viewer.v1', candidate: 'G', sourceSha, admissionSha,
    code, sessionId: [...sessions][0], palette, totals: { levels: levels.length, actions: rows.length, fields: rows.length * 3 },
    priorities: priorities[code], nativeReplay: false,
    timelinePolicy: 'Every timeline entry is the exact retained row.summary. Phases also contain the full chronological timeline, without phase compression. Level counters are calculated from these recorded actions.',
    provenance: { checkpoint: link(checkpointPath, checkpointBytes), receipt: link(retained.receipt.path, receiptBytes),
      trace: { ...link(trace.path, archiveBytes), uncompressedSha256: hash(uncompressed) },
      proof: { ...link(proofPath, proofArchive), uncompressedSha256: hash(proofBytes) },
      comparisons: link(comparisonPath, comparisonBytes),
      reviewUrl: sourceBase + `${directory}/${lower}-g-final-review.md` }, levels, actions };
  const payloadBytes = Buffer.from(JSON.stringify(payload) + '\n');
  const encoded = gzipSync(payloadBytes, { level: 9 });
  writeFileSync(join(destination, `${lower}.json.gz`), encoded);
  manifests.push({ code, sourceSha, ...payload.totals, archive: `${lower}.json.gz`, bytes: encoded.length,
    sha256: hash(encoded), uncompressedSha256: hash(payloadBytes), retainedSummaryChecks: rows.length,
    exactFieldComparisons: rows.length * 3 });
}
writeFileSync(join(destination, 'manifest.json'), JSON.stringify({ schema: 'sic.retained-native-review-manifest.v1',
  sourceSha, admissionSha, nativeReplay: false, games: manifests }, null, 2) + '\n');
console.log(JSON.stringify({ sourceSha, nativeReplay: false, games: manifests.map(({ code, levels, actions, fields, bytes }) =>
  ({ code, levels, actions, fields, bytes })) }));
