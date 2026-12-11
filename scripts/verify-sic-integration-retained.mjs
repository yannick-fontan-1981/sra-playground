/** Verify the exact F reset and post-chronology G admissions after the five lots.
 * Run after build-sic-choice-rationale-registry.mjs. No engine, no new approvals.
 * --refresh is a one-time migration from 966661d1 with its browser registry loaded.
 * The historical candidate catalogues and all human decisions stay immutable.
 */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { recomposeRecoveryDecision } from './verify-sic-recovery-frozen-review.mjs';
import { describeRecoveryReturn } from '../src/sic/recovery-return.ts';
import { observedBoardClause, projectResolutionReasoning } from '../src/sic/resolution-reasoning.ts';
import { resolutionSentence, resultClauses } from '../src/sic/resolution-language-en.ts';
import { explanationPresentation } from '../src/sic/resolution-explanation-migration.ts';

const path = name => fileURLToPath(new URL('../' + name, import.meta.url));
const directory = 'docs/diagnostics/sic-choice-rationale-109/';
const bytes = name => readFileSync(path(name));
const digest = value => createHash('sha256').update(value).digest('hex');
const json = name => JSON.parse(bytes(directory + name));
const canonical = value => JSON.parse(JSON.stringify(value ?? null));
const same = (a, b, label) => assert.deepEqual(canonical(a), canonical(b), label);
const fields = ['reason', 'expectation', 'result'];
const g = json('candidate-g-post-chronology-admission-freeze.json');
assert.equal(g.admissionSourceSha, '0c827bf5528733f7d86d3bb5b19717768cae1de3');
assert.equal(digest(bytes('src/sic/choice-rationale-reviewed.json')),
  '838d5d8bca2ebcea5aa12d94fdd7987cafe096933efe8c5993d1f4c6d6a26bcc', 'Every historical UI guard and phrase must be identical');

// Match the evidence available to the public viewer, including linked earlier observations.
function availableEvidence(levels) {
  const refs = new Set();
  for (const step of levels.flatMap(level => level.timeline)) {
    if (step.decisionBoard && step.choice) refs.add(step.choice.capturedAt.observationRef);
    if (step.reasoning?.evidenceRef) refs.add(step.reasoning.evidenceRef);
    for (const event of step.recoveryEvents ?? []) if (event.choice && event.board)
      refs.add(event.choice.capturedAt.observationRef);
    for (const source of [...step.evidence ?? [], ...step.recoveryEvents?.flatMap(event => event.evidence ?? []) ?? []]) {
      const action = source.beforeAction ?? source.action;
      if (source.observationRef && action !== null && levels.some(level => level.level === source.level
        && level.timeline.some(candidate => candidate.action === action))) refs.add(source.observationRef);
    }
  }
  return refs;
}

function checkNative(code) {
  const slug = code.toLowerCase();
  const projection = json(slug + '-g-post-chronology-admission-projection.json');
  const expected = new Map(projection.rows.map(row => [row.id, row]));
  const viewer = JSON.parse(gunzipSync(bytes('public/sic-g-review/' + slug + '.json.gz')));
  assert.equal(viewer.admissionSha, g.admissionSourceSha);
  const knownEvidence = availableEvidence(viewer.levels), steps = viewer.levels.flatMap(level => level.timeline);
  const trace = json('candidate-g-local-native-checkpoint.json').games.find(game => game.game === code)
    .traces.find(item => item.path.endsWith('.audit.jsonl.gz'));
  const archive = bytes(trace.path);
  assert.equal(digest(archive), trace.sha256);
  const white = { reason: 0, expectation: 0, result: 0 };
  let n = 0;
  for (const line of gunzipSync(archive).toString().trim().split('\n')) {
    const row = JSON.parse(line);
    if (row.kind !== 'action') continue;
    const { receipt, decision, summary, publicBefore: before, publicAfter: after, sequence } = row;
    const step = steps[n], review = viewer.actions[n++];
    const label = code + ':' + row.level + ':' + sequence;
    assert.equal(row.sourceSha, g.nativeSourceSha);
    assert.equal(sequence, n);
    assert.equal(step.action, n);
    const won = after.levelsCompleted > before.levelsCompleted;
    const recomposed = projectResolutionReasoning(receipt, decision, won,
      { before: before.frame, after: after.frame, frames: after.frames });
    same(recomposed, summary.reasoning, label + ' native reasoning');
    same(observedBoardClause(receipt, won), summary.boardFinding, label + ' native board');
    same(step.reasoning, summary.reasoning, label + ' viewer reasoning');
    same(step.choice, summary.choice, label + ' captured choice');
    same(step.boardFinding, summary.boardFinding, label + ' viewer board');
    const render = clause => resolutionSentence(clause, viewer.palette, step.choice) ?? null;
    const legacy = { reason: step.rationale, expectation: step.expected, result: step.result };
    const clauses = { reason: [step.reasoning.why], expectation: [step.reasoning.expected], result: resultClauses(step) };
    for (const field of fields) {
      const id = label + ':' + field, baseline = expected.get(id), reviewed = review.fields[field];
      assert.equal(reviewed.id, id);
      assert.equal(reviewed.verdict, baseline.editorialVerdict, id);
      assert.equal(legacy[field] ?? null, reviewed.legacy, id);
      const texts = clauses[field].map(render).filter(Boolean);
      // Some ESCT comparisons bundle distinct findings. The panel still consumes single clauses.
      const candidate = texts.includes(reviewed.candidate) ? reviewed.candidate : [...new Set(texts)].join(' ') || null;
      assert.equal(candidate, reviewed.candidate, id + ' composed English');
      const presentations = clauses[field].map(clause => explanationPresentation({ field, clause, knownEvidence,
        choice: step.choice, palette: viewer.palette, gameCode: code, legacy: legacy[field], returnedRef: step.reasoning.evidenceRef }));
      const shown = presentations.find(item => item.status === 'composed_qualified') ?? presentations[0];
      assert.equal(shown.status, baseline.status, id + ' admission');
      assert.equal(shown.text, baseline.text, id + ' displayed English');
      if (shown.status === 'composed_qualified') {
        assert.equal(reviewed.verdict, 'approved', id);
        assert.equal(shown.text, candidate, id);
        white[field]++;
      }
      expected.delete(id);
    }
  }
  assert.equal(n, projection.actions);
  assert.equal(n, steps.length);
  assert.equal(expected.size, 0);
  return { actions: n, fields: n * 3, white, orange: n * 3 - Object.values(white).reduce((a, b) => a + b) };
}

function checkResets() {
  const comparisons = json('recovery-f-editorial-comparisons.json');
  const proof = JSON.parse(gunzipSync(bytes(comparisons.proofDocument)));
  const expected = new Map(comparisons.examples.map(row => [row.id, row]));
  assert.equal(proof.sourceSha, '4f9d2632957dfafcb9752a870435ca91d6ac4bc4');
  assert.equal(proof.recoveries.length, 5);
  let white = 0;
  for (const { raw: row } of proof.recoveries) {
    const choice = recomposeRecoveryDecision(row);
    same(choice, row.choice, 'Captured recovery cause');
    const returned = describeRecoveryReturn(row.operation, row.level, row.before.frame, row.after, row.targetBoard);
    same(returned.clause, row.resultClause, 'Immediate return');
    same(returned.facts, row.resultFacts, 'Recovery facts');
    const clauses = { reason: choice.clause, expectation: choice.expected, result: returned.clause };
    for (const field of fields) {
      const id = [row.game, row.level, row.sequence, 'recovery-reset', field].join(':'), item = expected.get(id);
      assert.equal(item.sourceSha, proof.sourceSha);
      assert.equal(resolutionSentence(clauses[field], row.before.palette, choice), item.composedText, id);
      const shown = explanationPresentation({ field, choice, clause: clauses[field], legacy: item.legacyText,
        knownEvidence: new Set(row.knownEvidence), palette: row.before.palette });
      assert.equal(shown.status === 'composed_qualified', item.verdict === 'approved', id);
      if (shown.status === 'composed_qualified') white++;
      expected.delete(id);
    }
  }
  assert.equal(expected.size, 0);
  assert.equal(white, 11);
  return { resets: 5, fields: 15, white };
}

const games = Object.fromEntries(['FT09', 'SPOR', 'ESCT'].map(code => [code, checkNative(code)]));
const resets = checkResets();
assert.deepEqual(Object.values(games).map(item => [item.fields, item.orange]), [[225, 0], [363, 59], [354, 125]]);

// Only the pinned source replacements may differ from the active 966661d1 catalogues.
// Reversing them must reconstruct the original catalogue byte for byte, including all refusals.
const originals = {
  ft09: '6a4f29968b740c39bf77ef48c5cdb0cee3575a53368f92ef2e6ccb021469408a',
  spor: '0475255ebce6ac2e84a080687691aa19ce04c76da2ad292cb246bad7ee5d617f',
  esct: '68dbc9f9c7e90632ab10f1b4bd9f0751c06f2ce54acd88fd5588eef604566a90',
  recovery: '8371e5d31c16cf5d9fc65895a3c871009833835b76e16410a382be40fdc9829b',
};
// Reviewed on the complete FT09, SPOR and ESCT G traces plus all five F resets.
// The left values reconstruct the original catalogues byte-for-byte, including every refusal.
const replacements = {
  'src/sic/choice-actor-rationales.ts': ['06c8dc3a3fd32cb9e9c66a82a3c68896ddc80f775e7be3079a45b9ff63cf1266',
    '6922cf84f4e439888e269264d8c6af8ed952461cdab5a70e98e8e4392cc4e08d'],
  'src/sic/choice-input-rationale.ts': ['fd5c2d28e30a02ee2086c064a9d4b02cc4eac3d54b7054b4c51076e8082fe4ca',
    'd8674aac27789bee3bd64c5cb472a7b80c140fb9818dfbb835648ed1ea579479'],
  'src/sic/choice-prepared-rationale.ts': ['c8260c8c86a1ac81aa9be94d51a45bbcf48f93bdfa46a5a05a9847dd0c4a6890',
    'd1c817ec871ded17b78a29ca764b7949d724fbd4be2912aefdbb938f01a0c989'],
  'src/sic/completion-evidence.ts': ['864d749fecc086762c832e9170806cbf259096a0c36f493e61fe77a53ccc6558',
    '239b9bf0c5c7069c16adbe3116599a9eb64e6541a8d5ae0a0a989ea5dfa62fb5'],
  'src/sic/input-return.ts': ['1068c2a6b93d5a49ae782ebef78d62dc005ab2ccdba3d0543779d35a500442aa',
    '109cfed08b448f7bc2822a0c764d5253fb34de34a8d9d5f8464f5b1d89220136'],
  'src/sic/observed-actor-composition.ts': ['37544abce8c616c5f1b6d3b03ba0d94b8fdeab235c1cedff62d5bc537cf59838',
    'da8359dbfa9f8e3b3b9b806f88f62c69c18019d94fd8af2d7e04665dfd62d3e6'],
  'src/sic/public-input-exploration.ts': ['768357ef18c9fbb0822242d87cebca1eaddaffda3211ff6f3b196cf0763c48e6',
    '4d5cfd15bb19fff00b57b1ed49a8b9868d09dd9d5915e7319d74b3d92f71893d'],
  'src/sic/reasoning-english.ts': ['d1ae779ed704c324268a309e13a117192d8f587323f2a1ced5c785c56c26f2e7',
    '5df49a699de929bf96f952fae063da0cc2c83faf2797327da3ffeb8599bea136'],
  'src/sic/resolution-language-en.ts': ['7c3f11fc6340b4729700b28627c19864ca4b33e2e85fcf3ad84d79b69bb5e715',
    'd37b823a5df0e9e71b54db997686dfe5ecaf0ea3130c2678f1ceedf0363bff6d'],
  'src/sic/resolution-reasoning.ts': ['759ee451145058fb23f7caedbce43ecedd0cdcc6fcfa6d80b41b1c8fb86f1b6f',
    '9a384c0a9ca8154903cfe194754a3ae3e9caa1972f142686e1b6a5f6784b3b8e'],
  'src/sic/resolution-summary.ts': ['0572bb558ede291f260e01960cc9d97d2208a609c426eb0c49e9a5b0b8b8abda',
    '59ad213a1495c916bac137bb7ccef19ee46b0c72901d0ffba56476b0db3dc9fe'],
  'src/sic/test-prepared-effects.ts': ['47916289047d55f711db61230981d331c2746f053b2e38a6164a1e8024f15e4d',
    '07ebc03cd770cbe40d14c91e6e5305f1fedbd654933bf61f44b3161f510f213a'],
};
const refresh = process.argv.includes('--refresh'), updates = new Map();
for (const [key, original] of Object.entries(originals)) {
  const name = directory + 'review-' + key + '.json', raw = bytes(name).toString();
  let previous = raw, current = raw;
  for (const source of JSON.parse(raw).sourceFingerprints) {
    const pair = replacements[source.path], actual = digest(bytes(source.path));
    if (!pair) { assert.equal(actual, source.sha256, source.path); continue; }
    const [from, to] = pair;
    assert.equal(actual, to, source.path);
    assert.equal(source.sha256, refresh ? from : to, name);
    previous = previous.replace(to, from);
    current = current.replace(from, to);
  }
  assert.equal(digest(previous), original, name + ' historical catalogue');
  updates.set(name, current);
}
if (refresh) for (const [name, content] of updates) writeFileSync(path(name), content);
console.log(JSON.stringify({ games, resets, refreshed: refresh }));
