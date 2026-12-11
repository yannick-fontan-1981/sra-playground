/** Recheck frozen F/G and the current native rendering against the same admissions.
 * Require the new region clauses to agree with the connected changes in public frames.
 * The optional refresh updates source fingerprints after verifying every decision. */
import { isDeepStrictEqual } from 'node:util';
import { Readable } from 'node:stream';
import { createInterface } from 'node:readline';
import { measureChangedRegions } from '../src/logos-engine/v6-public-return-visuals.ts';
import { changedRegionFinding } from '../src/sic/resolution-reasoning.ts';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { createGunzip, gunzipSync } from 'node:zlib';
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

const enriched = {}, equal = (a, b) => isDeepStrictEqual(canonical(a), canonical(b));
// Project the public receipt to the earlier total-only vocabulary. Neither
// the count, the frame number nor any choice or verdict can change.
function historicalReceipt(receipt) {
  const transient = receipt.publicResponse?.transient;
  const totals = changes => changes && ({ ...changes, samples: [] });
  return { ...receipt, changes: totals(receipt.changes),
    ...(transient ? { publicResponse: { ...receipt.publicResponse,
      transient: { ...transient, changes: totals(transient.changes) } } } : {}) };
}

async function checkNative(code) {
  const tally = enriched[code] = { regions: 0, reused: 0, fields: 0 };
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
  const records = createInterface({ input: Readable.from([archive]).pipe(createGunzip()), crlfDelay: Infinity });
  for await (const line of records) {
    const row = JSON.parse(line);
    if (row.kind !== 'action') continue;
    const { receipt: full, decision, summary, publicBefore: before, publicAfter: after, sequence } = row;
    const step = steps[n], review = viewer.actions[n++];
    const label = code + ':' + row.level + ':' + sequence;
    assert.equal(row.sourceSha, g.nativeSourceSha);
    assert.equal(sequence, n);
    assert.equal(step.action, n);
    const won = after.levelsCompleted > before.levelsCompleted;
    const receipt = historicalReceipt(full);
    const recomposed = projectResolutionReasoning(receipt, decision, won,
      { before: before.frame, after: after.frame, frames: after.frames });
    same(recomposed, summary.reasoning, label + ' native reasoning');
    same(observedBoardClause(receipt, won), summary.boardFinding, label + ' native board');
    same(step.reasoning, summary.reasoning, label + ' viewer reasoning');
    same(step.choice, summary.choice, label + ' captured choice');
    same(step.boardFinding, summary.boardFinding, label + ' viewer board');
    // Also check the full receipt. A delta is legal only if the entire
    // clause matches a fresh reading of the first connected component.
    const board = observedBoardClause(full, won);
    const live = projectResolutionReasoning(full, decision, won,
      { before: before.frame, after: after.frame, frames: after.frames });
    const changed = !equal(board, summary.boardFinding);
    if (changed) {
      const transient = full.publicResponse?.transient;
      const frame = transient ? after.frames[transient.frame - 1] : after.frame;
      assert.ok(frame && !won, label + ' observed frame');
      const measured = measureChangedRegions(before.frame, frame);
      const changes = transient?.changes ?? full.changes;
      assert.equal(measured.totalPixels, changes.totalPixels, label + ' pixel count');
      assert.equal(measured.regions.length, changes.regionCount, label + ' region count');
      same(measured.regions[0], { box: changes.samples[0].box, pixels: changes.samples[0].pixels }, label + ' first region');
      same(board, changedRegionFinding({ totalPixels: measured.totalPixels,
        regionCount: measured.regions.length, samples: measured.regions }, transient?.frame), label + ' measured board');
      tally.regions++;
    }
    if (!equal(live, summary.reasoning)) {
      assert.ok(changed, label + ' requires a new board clause');
      same(summary.reasoning.finding, summary.boardFinding, label + ' historical fallback');
      same(live, { ...summary.reasoning, finding: board }, label + ' only the measured fallback may change');
      tally.reused++;
    }
    const dynamic = { reason: [live.why], expectation: [live.expected],
      result: resultClauses({ ...step, reasoning: live, boardFinding: board }) };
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
      const current = dynamic[field].map(clause => explanationPresentation({ field, clause, knownEvidence,
        choice: step.choice, palette: viewer.palette, gameCode: code, legacy: legacy[field], returnedRef: live.evidenceRef }));
      const displayed = current.find(item => item.status === 'composed_qualified') ?? current[0];
      assert.equal(displayed.status, baseline.status, id + ' live admission');
      assert.equal(displayed.text, baseline.text, id + ' live displayed English');
      tally.fields++;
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

const games = {};
for (const code of ['FT09', 'SPOR', 'ESCT']) games[code] = await checkNative(code);
const resets = checkResets();
assert.deepEqual(Object.values(games).map(item => [item.fields, item.orange]), [[225, 0], [363, 59], [354, 125]]);


assert.deepEqual(enriched, {
  FT09: { regions: 69, reused: 0, fields: 225 },
  SPOR: { regions: 107, reused: 0, fields: 363 },
  ESCT: { regions: 88, reused: 13, fields: 354 },
});

// Only the pinned source replacements may differ from the active 966661d1 catalogues.
// Reversing them must reconstruct the original catalogue byte for byte, including all refusals.
const originals = {
  ft09: '6a4f29968b740c39bf77ef48c5cdb0cee3575a53368f92ef2e6ccb021469408a',
  spor: '0475255ebce6ac2e84a080687691aa19ce04c76da2ad292cb246bad7ee5d617f',
  esct: '68dbc9f9c7e90632ab10f1b4bd9f0751c06f2ce54acd88fd5588eef604566a90',
  recovery: '8371e5d31c16cf5d9fc65895a3c871009833835b76e16410a382be40fdc9829b',
};
// Each entry binds the initial source, main before lot 4 and the integrated source.
const replacements = {
  "src/sic/choice-rationale.ts": [
    "a7a87bb4dd1aa56443fd54f967a0f9ac11feb90a681260d7adfc2704d26e37db",
    "b0b4ce681489e0411a8a6399ce00f4bd27b98b923f9959d954e4fa35b0fca293",
    "b0b4ce681489e0411a8a6399ce00f4bd27b98b923f9959d954e4fa35b0fca293"
  ],
  "src/sic/resolution-summary.ts": [
    "0572bb558ede291f260e01960cc9d97d2208a609c426eb0c49e9a5b0b8b8abda",
    "9d5bcf60551a9ffa5635d530dd56b34273201c6e1e8249694ae961f2c8369269",
    "9d5bcf60551a9ffa5635d530dd56b34273201c6e1e8249694ae961f2c8369269"
  ],
  "src/sic/prepared-return.ts": [
    "f5b53901b070ab9a1b0afeccd0647e4beafb5ab44b207b2365621e4bc260dda1",
    "aea7094d65a4161db61135b57bc12aa3bf5e30dbc433d3ad5160f6c1c07e7866",
    "33154ec6374261e4f075bcf212d302e923417c56b79fd5bccb8d95b5f5421228"
  ],
  "src/sic/choice-input-rationale.ts": [
    "fd5c2d28e30a02ee2086c064a9d4b02cc4eac3d54b7054b4c51076e8082fe4ca",
    "cf670c5be2588a3cb0752d6b2be1bde1fd2fce663b8381175151d357bef2f9e7",
    "c0f38d9986523215b037e99ee59e8be45f8ed84db0df5a7efda879b5a4e278e3"
  ],
  "src/sic/public-input-exploration.ts": [
    "768357ef18c9fbb0822242d87cebca1eaddaffda3211ff6f3b196cf0763c48e6",
    "202e85aa095ba15024ec94d9bf4f70c21a2ef0fa5dc34a0a0eee7db7967ae1bb",
    "40f3a3ed33023c7aaf1c0b6f88a2035e8490e22dc5242b5078ff5b67434a6b39"
  ],
  "src/sic/input-return.ts": [
    "1068c2a6b93d5a49ae782ebef78d62dc005ab2ccdba3d0543779d35a500442aa",
    "47b64eb47f70c2ead71b43c57302329138cdff5dedd99efb009ea957f0f07efe",
    "4084a2512f1b8ff16523fcfe3ae4e901fa0aa314bbcd5ca82b722ce9d6393406"
  ],
  "src/sic/test-prepared-effects.ts": [
    "47916289047d55f711db61230981d331c2746f053b2e38a6164a1e8024f15e4d",
    "56e25cb1208cc2f146351117ebcbaed804a912b79567271f04abd11dcff901f2",
    "3e4ffca7547d10c7664d634bd3e03b952c2fec7ce31df1ffe8b646ffd6c6ee32"
  ],
  "src/sic/choice-prepared-rationale.ts": [
    "c8260c8c86a1ac81aa9be94d51a45bbcf48f93bdfa46a5a05a9847dd0c4a6890",
    "2f6865cedfd1f5c2fbe656b46bd87bbb344d539cb050594b4356c72939124c77",
    "70b8476b4e41ec427169883e97d8c39e121aff78f09147283ccb657195d44d3c"
  ],
  "src/sic/reasoning-english.ts": [
    "d1ae779ed704c324268a309e13a117192d8f587323f2a1ced5c785c56c26f2e7",
    "4d221b39a8ef123d0fcce3113e8990287c5c5dbe73b7ef3369c73b4b93767a41",
    "1806d23935e204fe1dae7e3b52aaa3b06aa468e17fd328d4698a5848b8d205e8"
  ],
  "src/sic/resolution-reasoning.ts": [
    "759ee451145058fb23f7caedbce43ecedd0cdcc6fcfa6d80b41b1c8fb86f1b6f",
    "aab6563ab7634799735bfabb23debb94a41e9cc1a7124a1c2a81a342b6dc1a60",
    "12ae6e3d15bc8883b8d77308b9082a3003769cd322426659928781c3cd0f5ced"
  ]
};
const refresh = process.argv.includes('--refresh'), updates = new Map();
for (const [key, original] of Object.entries(originals)) {
  const name = directory + 'review-' + key + '.json', raw = bytes(name).toString();
  let previous = raw, current = raw;
  for (const source of JSON.parse(raw).sourceFingerprints) {
    const triple = replacements[source.path], actual = digest(bytes(source.path));
    if (!triple) { assert.equal(actual, source.sha256, source.path); continue; }
    const [originalHash, prior, integrated] = triple;
    assert.equal(actual, integrated, source.path);
    assert.equal(source.sha256, refresh ? prior : integrated, name);
    previous = previous.replace(source.sha256, originalHash);
    current = current.replace(source.sha256, integrated);
  }
  assert.equal(digest(previous), original, name + ' historical catalogue');
  updates.set(name, current);
}
if (refresh) for (const [name, content] of updates) writeFileSync(path(name), content);
console.log(JSON.stringify({ games, resets, enriched, refreshed: refresh }));

// Bind the shared route modules without changing any prior verdict or refusal.
// Reverse the two substitutions to recover the exact catalogues on a892ea9f.
const priorSources = {
  'src/sic/choice-route-rationales.ts': ['e906ceb243b49a71515f74808adee4888110633ec134d88ded6d6b08a490333d',
    '924daadd48606d9626d11c8fb881a1b6742cffc641133ccfac75dca4f03d7030'],
  'src/sic/framed-contact.ts': ['e4a43c2058e9605aefc4fbc61af885517ffa7322b8c027b3afe10c39e41101dc',
    '6af7b0a63fbe6ea9c7dd353d3ba7c5d2c7b0d21d89d38935df4138953267a083'],
};
const priorCatalogues = {
  'docs/diagnostics/sic-clarity-lot-3/review-lot3.json': '5ba7b6f1c40510c34974c9540848a9eed2aea8735a7847b62dad7dc43694f6c9',
  'docs/diagnostics/sic-choice-rationale-109/review-scope.json': 'dbc9f6ff0d4476f388e6c7c2bbe588fff940dc2b19caa20ad8fde34120c24f80',
  'docs/diagnostics/sic-choice-rationale-109/review-scope-b.json': '420bc2c75d30998e73aacaf9291e92748ef513f293ccb9399fc09f46cd901158',
};
for (const [filename, expected] of Object.entries(priorCatalogues)) {
  let raw = bytes(filename).toString();
  for (const {path, sha256} of JSON.parse(raw).sourceFingerprints) {
    const pair = priorSources[path];
    if (!pair) continue;
    const [before, after] = pair;
    assert.equal(sha256, after, path);
    assert.equal(digest(bytes(path)), after, path);
    raw = raw.replace(after, before);
  }
  assert.equal(digest(raw), expected, filename);
}
