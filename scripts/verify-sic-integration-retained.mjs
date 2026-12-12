/** Recheck frozen F/G and the current native rendering against the same admissions.
 * Require the new region clauses to agree with the connected changes in public frames.
 * Validate the source fingerprints against each parent after verifying every decision. */
import { isDeepStrictEqual } from 'node:util';
import { Readable } from 'node:stream';
import { createInterface } from 'node:readline';
import { measureChangedRegions } from '../src/logos-engine/v6-public-return-visuals.ts';
import { changedRegionFinding } from '../src/sic/resolution-reasoning.ts';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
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

// Restore each parent from the same bytes. Only reviewed source hashes can vary.
// Each row holds this merge, e2b16336, e9a20a99 and a892ea9f in that order.
const joined = {
  "src/sic/choice-rationale.ts": [
    "6bbf178e26669b0b0b636a1de4a3adf465713948f4e5c0c341cc210787d01846",
    "6bbf178e26669b0b0b636a1de4a3adf465713948f4e5c0c341cc210787d01846",
    "b0b4ce681489e0411a8a6399ce00f4bd27b98b923f9959d954e4fa35b0fca293",
    "b0b4ce681489e0411a8a6399ce00f4bd27b98b923f9959d954e4fa35b0fca293"
  ],
  "src/sic/reasoning-english.ts": [
    "84c0cdfaf69fd8a4ef5825d9c2ce7d01536637ecc1417747d99c7446232ac078",
    "3a19cdc6ab6301ea954ec2cd62ec06c814c0a4dc1a6b05f12b0921adf2fe833c",
    "1806d23935e204fe1dae7e3b52aaa3b06aa468e17fd328d4698a5848b8d205e8",
    "4d221b39a8ef123d0fcce3113e8990287c5c5dbe73b7ef3369c73b4b93767a41"
  ],
  "src/sic/resolution-reasoning.ts": [
    "d6a79384e5d63c8c7539aa6fc618b1789981942f75d18f3e5a922095d575c062",
    "e019310a7e2f062964b36f03ed60450e1a0f8a33193220188bc8019295518389",
    "12ae6e3d15bc8883b8d77308b9082a3003769cd322426659928781c3cd0f5ced",
    "aab6563ab7634799735bfabb23debb94a41e9cc1a7124a1c2a81a342b6dc1a60"
  ],
  "src/sic/resolution-language-en.ts": [
    "e5c75a27b7ea6cc0a583c07987e83130f9f2312f66b423de47bf22c00baf3b78",
    "e5c75a27b7ea6cc0a583c07987e83130f9f2312f66b423de47bf22c00baf3b78",
    "7c3f11fc6340b4729700b28627c19864ca4b33e2e85fcf3ad84d79b69bb5e715",
    "7c3f11fc6340b4729700b28627c19864ca4b33e2e85fcf3ad84d79b69bb5e715"
  ],
  "src/sic/resolution-summary.ts": [
    "33233577e48f5f01020d4309721b8612b8f1be33d6c98030e992119ffdcab1c9",
    "33233577e48f5f01020d4309721b8612b8f1be33d6c98030e992119ffdcab1c9",
    "9d5bcf60551a9ffa5635d530dd56b34273201c6e1e8249694ae961f2c8369269",
    "9d5bcf60551a9ffa5635d530dd56b34273201c6e1e8249694ae961f2c8369269"
  ],
  "src/sic/completion-evidence.ts": [
    "edc61ad5f3a95e8485516f592f2dfb880f1f827cd85d6ff37284fd237f1c2e78",
    "edc61ad5f3a95e8485516f592f2dfb880f1f827cd85d6ff37284fd237f1c2e78",
    "864d749fecc086762c832e9170806cbf259096a0c36f493e61fe77a53ccc6558",
    "864d749fecc086762c832e9170806cbf259096a0c36f493e61fe77a53ccc6558"
  ],
  "src/logos-engine/v6-native-runtime.ts": [
    "734d06c29df73a03dac4e83be01a7e729135be2c638385f2e4435ed5e69723c9",
    "03a00ed54325a35d6d1fe652c64120bbaed4bf129778a9eb00e467d24f9a18e6",
    "03a00ed54325a35d6d1fe652c64120bbaed4bf129778a9eb00e467d24f9a18e6",
    "03a00ed54325a35d6d1fe652c64120bbaed4bf129778a9eb00e467d24f9a18e6"
  ],
  "src/sic/prepared-return.ts": [
    "33154ec6374261e4f075bcf212d302e923417c56b79fd5bccb8d95b5f5421228",
    "aea7094d65a4161db61135b57bc12aa3bf5e30dbc433d3ad5160f6c1c07e7866",
    "33154ec6374261e4f075bcf212d302e923417c56b79fd5bccb8d95b5f5421228",
    "aea7094d65a4161db61135b57bc12aa3bf5e30dbc433d3ad5160f6c1c07e7866"
  ],
  "src/sic/choice-input-rationale.ts": [
    "02e84d39801d8eed401c9e36394a637d6a37fd5762d002a95bcbc2728900bb3b",
    "5f2066329c23fd5bed158e2fa39b7af14f4b987a93ee8a38cb2e831997b83ac6",
    "c0f38d9986523215b037e99ee59e8be45f8ed84db0df5a7efda879b5a4e278e3",
    "cf670c5be2588a3cb0752d6b2be1bde1fd2fce663b8381175151d357bef2f9e7"
  ],
  "src/sic/choice-prepared-rationale.ts": [
    "5744ddecdd189571fee6450727074de9621d5b85d21913cc4bdf9f2da1427f27",
    "3b33ea59400179e8df7ff03cb1d61539a4781482a06097afee382aff313def21",
    "70b8476b4e41ec427169883e97d8c39e121aff78f09147283ccb657195d44d3c",
    "2f6865cedfd1f5c2fbe656b46bd87bbb344d539cb050594b4356c72939124c77"
  ],
  "src/sic/test-prepared-effects.ts": [
    "3e4ffca7547d10c7664d634bd3e03b952c2fec7ce31df1ffe8b646ffd6c6ee32",
    "56e25cb1208cc2f146351117ebcbaed804a912b79567271f04abd11dcff901f2",
    "3e4ffca7547d10c7664d634bd3e03b952c2fec7ce31df1ffe8b646ffd6c6ee32",
    "56e25cb1208cc2f146351117ebcbaed804a912b79567271f04abd11dcff901f2"
  ],
  "src/sic/public-input-exploration.ts": [
    "660e5dfa9419694fac87b2f2d799daadfa1cc570e2cccb283e7d246ba3da9fbd",
    "bebd2491d3c3d317e660a3d5713b1467a6bfd08086cf9fbb44166650b08e8136",
    "40f3a3ed33023c7aaf1c0b6f88a2035e8490e22dc5242b5078ff5b67434a6b39",
    "202e85aa095ba15024ec94d9bf4f70c21a2ef0fa5dc34a0a0eee7db7967ae1bb"
  ],
  "src/sic/input-return.ts": [
    "4084a2512f1b8ff16523fcfe3ae4e901fa0aa314bbcd5ca82b722ce9d6393406",
    "47b64eb47f70c2ead71b43c57302329138cdff5dedd99efb009ea957f0f07efe",
    "4084a2512f1b8ff16523fcfe3ae4e901fa0aa314bbcd5ca82b722ce9d6393406",
    "47b64eb47f70c2ead71b43c57302329138cdff5dedd99efb009ea957f0f07efe"
  ],
  "src/sic/choice-actor-rationales.ts": [
    "75af8968bd54c3b9592516ff28fb6f535a208c0f03f34d9495982de8563274a2",
    "75af8968bd54c3b9592516ff28fb6f535a208c0f03f34d9495982de8563274a2",
    "06c8dc3a3fd32cb9e9c66a82a3c68896ddc80f775e7be3079a45b9ff63cf1266",
    "06c8dc3a3fd32cb9e9c66a82a3c68896ddc80f775e7be3079a45b9ff63cf1266"
  ],
  "src/sic/observed-actor-composition.ts": [
    "74d41a30eb717809cedc0a5bc5dfafdcc504f50d9f164e81d0a397d1aec6497f",
    "74d41a30eb717809cedc0a5bc5dfafdcc504f50d9f164e81d0a397d1aec6497f",
    "37544abce8c616c5f1b6d3b03ba0d94b8fdeab235c1cedff62d5bc537cf59838",
    "37544abce8c616c5f1b6d3b03ba0d94b8fdeab235c1cedff62d5bc537cf59838"
  ],
  "src/sic/choice-route-rationales.ts": [
    "105d17989072e31db01590c6df48845cb3a8ecf01f108e09a12a21c3ab02eaa4",
    "e906ceb243b49a71515f74808adee4888110633ec134d88ded6d6b08a490333d",
    "924daadd48606d9626d11c8fb881a1b6742cffc641133ccfac75dca4f03d7030",
    "e906ceb243b49a71515f74808adee4888110633ec134d88ded6d6b08a490333d"
  ],
  "src/sic/framed-contact.ts": [
    "6af7b0a63fbe6ea9c7dd353d3ba7c5d2c7b0d21d89d38935df4138953267a083",
    "e4a43c2058e9605aefc4fbc61af885517ffa7322b8c027b3afe10c39e41101dc",
    "6af7b0a63fbe6ea9c7dd353d3ba7c5d2c7b0d21d89d38935df4138953267a083",
    "e4a43c2058e9605aefc4fbc61af885517ffa7322b8c027b3afe10c39e41101dc"
  ]
};
const specific = {
  "docs/diagnostics/sic-clarity-lot-3/review-lot3.json": {
    "src/sic/choice-route-rationales.ts": [
      "105d17989072e31db01590c6df48845cb3a8ecf01f108e09a12a21c3ab02eaa4",
      "a37bcb05ff9dcf7710ac7e9e171eb35c016f8d503636532e6c127dce32df91f1",
      "924daadd48606d9626d11c8fb881a1b6742cffc641133ccfac75dca4f03d7030",
      "e906ceb243b49a71515f74808adee4888110633ec134d88ded6d6b08a490333d"
    ]
  }
};
const pinnedCatalogues = {
  "docs/diagnostics/sic-choice-rationale-109/review-ft09.json": [
    "fda0b2395767d80611ca05319a22de1dd2c51c6dda0062b0efb0e7d24df727f6",
    "def9bd2a04f03c8d3d43e657c1e7679d68ddeb3671cca0ae479a8f503cb946ca",
    "74042546e4c9aa45ea7ed3b56f1a9d3fb021563c99b3285c15a75d91b778499b"
  ],
  "docs/diagnostics/sic-choice-rationale-109/review-esct.json": [
    "9b947e44397ce47c9ce578b3396a0ed3f3b4bc211b3bf2840f1bf536b0f38e28",
    "079495413f0e24b6c18395be73a454a06a09882662618e9e5d82deeace81839b",
    "757677a0d7cf2824e987d222f848a857b14ae2e201d63c6f93ae27fef82a1af2"
  ],
  "docs/diagnostics/sic-choice-rationale-109/review-spor.json": [
    "c96c96614ccdfad1bb88dfae36c243fe813ad95e165d5e2696f7c103d59614fa",
    "5cd9f45934bce2ce304580a8d1fcd870ae6ab7adff91f75374e05b26d21f534a",
    "9355c64568201790b4e896aeba6dfddda47b627376e6dd66428cb4ec684fd505"
  ],
  "docs/diagnostics/sic-choice-rationale-109/review-recovery.json": [
    "094514b1acc5f2225d16a52ecf92538ffa3f305aecdf29a64ae260e0de83d990",
    "e7e979e77fad2f703c610d642e2efb3fb1abf80fe9617e0f411be7a2c410de36",
    "fc4b41a61bc38462209ac162121b8e2c02d7e44c5daf216f4bdacfe1cde75fcf"
  ],
  "docs/diagnostics/sic-choice-rationale-109/review-scope.json": [
    "dbc9f6ff0d4476f388e6c7c2bbe588fff940dc2b19caa20ad8fde34120c24f80",
    "40f238c01ed0fa8c9d5a794ce4db865ef93def022b97fc0329f378a82a9cba44",
    "dbc9f6ff0d4476f388e6c7c2bbe588fff940dc2b19caa20ad8fde34120c24f80"
  ],
  "docs/diagnostics/sic-choice-rationale-109/review-scope-b.json": [
    "420bc2c75d30998e73aacaf9291e92748ef513f293ccb9399fc09f46cd901158",
    "59aafd84d95181e0cc900bed2b95fef90e325e225f27a6aea42d89dd24744ebf",
    "420bc2c75d30998e73aacaf9291e92748ef513f293ccb9399fc09f46cd901158"
  ],
  "docs/diagnostics/sic-clarity-lot-3/review-lot3.json": [
    "689b0afd8ddac163d9a5dc47121bc25c456167936d6677c349d575788e64ed98",
    "80df2f9fbac93aa243d15d74abf865aa15755e58a02fdf864630b0541b8e32be",
    "5ba7b6f1c40510c34974c9540848a9eed2aea8735a7847b62dad7dc43694f6c9"
  ]
};
const checked = new Set();
for (const [file, parents] of Object.entries(pinnedCatalogues)) {
  const raw = bytes(file).toString();
  const restored = parents.map(() => raw);
  for (const {path, sha256} of JSON.parse(raw).sourceFingerprints) {
    if (!joined[path]) continue;
    const [source, ...old] = specific[file]?.[path] ?? joined[path];
    assert.equal(sha256, source, path);
    assert.equal(digest(bytes(path)), source, path);
    old.forEach((hash, i) => { restored[i] = restored[i].replace(source, hash); });
    checked.add(path);
  }
  assert.deepEqual(restored.map(digest), parents, file + ' exact parents');
}
assert.equal(checked.size, Object.keys(joined).length);

// Only the pinned source replacements may differ from the active 966661d1 catalogues.
// Reversing them must reconstruct the original catalogue byte for byte, including all refusals.
const originals = {
  ft09: '6a4f29968b740c39bf77ef48c5cdb0cee3575a53368f92ef2e6ccb021469408a',
  spor: '0475255ebce6ac2e84a080687691aa19ce04c76da2ad292cb246bad7ee5d617f',
  esct: '68dbc9f9c7e90632ab10f1b4bd9f0751c06f2ce54acd88fd5588eef604566a90',
  recovery: '8371e5d31c16cf5d9fc65895a3c871009833835b76e16410a382be40fdc9829b',
};
const replacements = {
  'src/sic/choice-input-rationale.ts': ['fd5c2d28e30a02ee2086c064a9d4b02cc4eac3d54b7054b4c51076e8082fe4ca',
    '8123d70c552832b507a90d6104464e0e0a4fb1a56cdd9f01474903482ccb591a'],
  'src/sic/observed-actor-composition.ts': ['37544abce8c616c5f1b6d3b03ba0d94b8fdeab235c1cedff62d5bc537cf59838',
    '56ed329c9966017bc7c9b620c6bf3dba601c0ca8291212aeadf90d4aeac5ca4b'],
  'src/sic/completion-evidence.ts': ['864d749fecc086762c832e9170806cbf259096a0c36f493e61fe77a53ccc6558',
    'edc61ad5f3a95e8485516f592f2dfb880f1f827cd85d6ff37284fd237f1c2e78'],
  'src/sic/test-prepared-effects.ts': ['47916289047d55f711db61230981d331c2746f053b2e38a6164a1e8024f15e4d',
    'd0338660b922df8e4e3ebabb92fafaa298b14643e50427c95a5498ef24848ce5'],
  'src/sic/choice-prepared-rationale.ts': ['c8260c8c86a1ac81aa9be94d51a45bbcf48f93bdfa46a5a05a9847dd0c4a6890',
    '472c3ae169570bf5befd7c5e9da01d0b35b73f7f4b72d8a4f8935637a303b1df'],
  'src/sic/reasoning-english.ts': ['d1ae779ed704c324268a309e13a117192d8f587323f2a1ced5c785c56c26f2e7',
    '2c2dd1ecc9cc2a9191315ad8e7dc62d24fee46d2d0aeb14ec6645283198ddd59'],
  'src/sic/resolution-reasoning.ts': ['759ee451145058fb23f7caedbce43ecedd0cdcc6fcfa6d80b41b1c8fb86f1b6f',
    '0d907b0c0455303e9ac645f834c0ad8faa6d46d2624a06ee7b4aa59f01e4be26'],
};
// Verify both revisions of the producer and reconstruct the exact original
// catalogue below. Only source fingerprints may change.
const fourth = {
  'src/sic/resolution-reasoning.ts': ['0d907b0c0455303e9ac645f834c0ad8faa6d46d2624a06ee7b4aa59f01e4be26',
    '0415099dc382a0ba46a81f87dcbf15c9d76665d5af82a9893ef86702cb3c1985'],
  'src/sic/reasoning-english.ts': ['2c2dd1ecc9cc2a9191315ad8e7dc62d24fee46d2d0aeb14ec6645283198ddd59',
    '0911c1730cef44bb5ca0430d87f1b165d62434ee69d501cb2d95f5088cf03206'],
  'src/sic/public-input-exploration.ts': ['768357ef18c9fbb0822242d87cebca1eaddaffda3211ff6f3b196cf0763c48e6',
    '4ec18e210797fd3c47a22468aa13204ed54764b3c78a2794ba7f3975f3db0a5f'],
  'src/sic/observed-actor-composition.ts': ['56ed329c9966017bc7c9b620c6bf3dba601c0ca8291212aeadf90d4aeac5ca4b',
    '74d41a30eb717809cedc0a5bc5dfafdcc504f50d9f164e81d0a397d1aec6497f'],
  'src/sic/choice-rationale.ts': ['a7a87bb4dd1aa56443fd54f967a0f9ac11feb90a681260d7adfc2704d26e37db',
    'aef92e408405bc0bd32c68b09c7e386975440e217e1e093b20aa013430a1c1a3'],
  'src/sic/choice-input-rationale.ts': ['8123d70c552832b507a90d6104464e0e0a4fb1a56cdd9f01474903482ccb591a',
    '4cb68e1e5b2a33211603a425f71f1ce2b399a84f5830021de3a60530343463b6'],
  'src/sic/choice-actor-rationales.ts': ['06c8dc3a3fd32cb9e9c66a82a3c68896ddc80f775e7be3079a45b9ff63cf1266',
    '75af8968bd54c3b9592516ff28fb6f535a208c0f03f34d9495982de8563274a2'],
};
// C7 adds an independently signed alternative. The original rendered
// candidate, UI registry and all earlier editorial labels remain pinned.
const seventh = {
  'src/sic/resolution-reasoning.ts': ['0415099dc382a0ba46a81f87dcbf15c9d76665d5af82a9893ef86702cb3c1985',
    '8c62ba770427826898db604fd4d7e043ed6d9f866f2a4c8667a6c82c0d60e9c4'],
  'src/sic/resolution-language-en.ts': ['7c3f11fc6340b4729700b28627c19864ca4b33e2e85fcf3ad84d79b69bb5e715',
    '6faa818d45c4bf62dbb6df91c897ee85b871ff6133e189b4ea9654d1f35832ce'],
};
// C8 changes only how observed evidence is conveyed to the renderer.
const eighth = {
  "src/sic/resolution-reasoning.ts": [
    "8c62ba770427826898db604fd4d7e043ed6d9f866f2a4c8667a6c82c0d60e9c4",
    "80588b4a83167c381cd824581d163cfc148966b8c626f408174b6f4858afe9e1"
  ],
  "src/sic/resolution-summary.ts": [
    "0572bb558ede291f260e01960cc9d97d2208a609c426eb0c49e9a5b0b8b8abda",
    "5c1bb5e77b3994e1cef6dface2289e067dee78913126f55f01f84cd6f4652bb5"
  ]
};
const ninth = {
  'src/sic/resolution-summary.ts': ['5c1bb5e77b3994e1cef6dface2289e067dee78913126f55f01f84cd6f4652bb5',
    'c05a029401e8e45d2b474bdddb8099cc1beacea22112ec3a2c95e4af401e4bd2'],
};
const eleventh = {
  'src/sic/resolution-language-en.ts': ['6faa818d45c4bf62dbb6df91c897ee85b871ff6133e189b4ea9654d1f35832ce',
    '2c2c7a2a0c7fb673e83b60913d30660b491ff5b0aedc6f8e42b41a6bef94243d'],
};
const twelfth = {
  'src/sic/resolution-language-en.ts': ['2c2c7a2a0c7fb673e83b60913d30660b491ff5b0aedc6f8e42b41a6bef94243d',
    '0450f84df83e7854907c22f989db9e2f58c1da38ced2862e576310c9c4feb478'],
};
const thirteenth = {
  'src/sic/resolution-language-en.ts': ['0450f84df83e7854907c22f989db9e2f58c1da38ced2862e576310c9c4feb478',
    'e5c75a27b7ea6cc0a583c07987e83130f9f2312f66b423de47bf22c00baf3b78'],
};
// Lot 3 and lot 2 branched independently. Pin each complete catalogue before
// combining their producers. Both must still reconstruct the same original.
// The pairs below are lot 2 (5b234eae872c) and lot 3 (9bed9402ea6f).
const parentCatalogues = {
  'ft09': ['dc2b63c98849fffbe003f0ff283ff167e4079f3b63f411fc3d3d0a9bef894848',
    '74042546e4c9aa45ea7ed3b56f1a9d3fb021563c99b3285c15a75d91b778499b'],
  'spor': ['8d7d213f08353e256802346fefeae07393db64757cef12b3ab0cbffbd3ea9497',
    '9355c64568201790b4e896aeba6dfddda47b627376e6dd66428cb4ec684fd505'],
  'esct': ['5e94c3f77b928e2f392846f8cb125b9d0d72bb8f0681da8d0ce9fc0b1a1f30e7',
    '757677a0d7cf2824e987d222f848a857b14ae2e201d63c6f93ae27fef82a1af2'],
  'recovery': ['d75f2a12fccaf1b4dc0e1f278a7d9e65f632be36c2c392432f689ad6e879db5e',
    'fc4b41a61bc38462209ac162121b8e2c02d7e44c5daf216f4bdacfe1cde75fcf'],
};
const lotThree = {
  'src/sic/choice-rationale.ts': ['a7a87bb4dd1aa56443fd54f967a0f9ac11feb90a681260d7adfc2704d26e37db',
    'b0b4ce681489e0411a8a6399ce00f4bd27b98b923f9959d954e4fa35b0fca293'],
  'src/sic/resolution-summary.ts': ['0572bb558ede291f260e01960cc9d97d2208a609c426eb0c49e9a5b0b8b8abda',
    '9d5bcf60551a9ffa5635d530dd56b34273201c6e1e8249694ae961f2c8369269'],
  'src/sic/prepared-return.ts': ['f5b53901b070ab9a1b0afeccd0647e4beafb5ab44b207b2365621e4bc260dda1',
    'aea7094d65a4161db61135b57bc12aa3bf5e30dbc433d3ad5160f6c1c07e7866'],
  'src/sic/choice-input-rationale.ts': ['fd5c2d28e30a02ee2086c064a9d4b02cc4eac3d54b7054b4c51076e8082fe4ca',
    'cf670c5be2588a3cb0752d6b2be1bde1fd2fce663b8381175151d357bef2f9e7'],
  'src/sic/public-input-exploration.ts': ['768357ef18c9fbb0822242d87cebca1eaddaffda3211ff6f3b196cf0763c48e6',
    '202e85aa095ba15024ec94d9bf4f70c21a2ef0fa5dc34a0a0eee7db7967ae1bb'],
  'src/sic/input-return.ts': ['1068c2a6b93d5a49ae782ebef78d62dc005ab2ccdba3d0543779d35a500442aa',
    '47b64eb47f70c2ead71b43c57302329138cdff5dedd99efb009ea957f0f07efe'],
  'src/sic/test-prepared-effects.ts': ['47916289047d55f711db61230981d331c2746f053b2e38a6164a1e8024f15e4d',
    '56e25cb1208cc2f146351117ebcbaed804a912b79567271f04abd11dcff901f2'],
  'src/sic/choice-prepared-rationale.ts': ['c8260c8c86a1ac81aa9be94d51a45bbcf48f93bdfa46a5a05a9847dd0c4a6890',
    '2f6865cedfd1f5c2fbe656b46bd87bbb344d539cb050594b4356c72939124c77'],
  'src/sic/reasoning-english.ts': ['d1ae779ed704c324268a309e13a117192d8f587323f2a1ced5c785c56c26f2e7',
    '4d221b39a8ef123d0fcce3113e8990287c5c5dbe73b7ef3369c73b4b93767a41'],
  'src/sic/resolution-reasoning.ts': ['759ee451145058fb23f7caedbce43ecedd0cdcc6fcfa6d80b41b1c8fb86f1b6f',
    'aab6563ab7634799735bfabb23debb94a41e9cc1a7124a1c2a81a342b6dc1a60'],
};
// Only producers changed on both branches have a join fingerprint.
const combined = {
  'src/sic/choice-rationale.ts': '6bbf178e26669b0b0b636a1de4a3adf465713948f4e5c0c341cc210787d01846',
  'src/sic/resolution-summary.ts': 'ccc94b29080a804c6cdcc537b54f1bf9baf9a10008e6986f0afc464fc1889fc5',
  'src/sic/choice-input-rationale.ts': '6eacbacf98de19a11a256fd223ca7983d6a19cd676d15de7e48bd15a791f0aa0',
  'src/sic/public-input-exploration.ts': 'a0619bf93bcfccb944f9212967ed5aafb1db69dd2da1956f227735b23fc7c26e',
  'src/sic/test-prepared-effects.ts': '56e25cb1208cc2f146351117ebcbaed804a912b79567271f04abd11dcff901f2',
  'src/sic/choice-prepared-rationale.ts': '4a3675af611a670853c8ac9dd7bb7a23d0672f433de0a14d5587a148b8d4b303',
  'src/sic/reasoning-english.ts': '22118e660e841f0965faa42653fad77457165ccef9cdfd39483907e5f2385a6a',
  'src/sic/resolution-reasoning.ts': '81ab15756812e8dc8ac07a7771727b0d0ad6d729e0eef6752bf6b1aacb84a72f',
};
// The integrated lot 3 continued after the first join. Rebuild both heads
// of PR 324 (49668af6 and e11361ea) as well as the two pre-join catalogues.
// Only producer fingerprints can change. Texts, decisions and refusals are
// protected by the complete catalogue digests and the native checks above.
const releaseParents = {
  'esct': ['9d3a2f6064dd8627c4e99ec717f549bb7d7e18c0822cb393f75c14311fc7193e', '809fbd1c058a4b11e99396e1c1a2d52b7f4b861872021f79df535eda1d497248'],
  'ft09': ['599dd441f5b0af925ddab9788f3481d7cbb1f3a80bd369a1fa4cd23e173ca7bd', '1f838b72fa0b35590aac1db5ebc3ac9d34849e80a180d1970f7a15d16a3b1ad7'],
  'recovery': ['b24d9fff3b1ec55a9790996cf5d3ecb7e79dd8e604697727bafa21a6e561d3d4', 'e061cf4094b999d441f5e02e7ec2917e33a60166ff129da66c68edc1bce02ab9'],
  'spor': ['c34a3bd136518b14d6a5ae9a9fee46d9884773526746d2fdca484684d42f8207', 'ae11f434065866a6ad86cf4deee3532eb85085290dd21dd5b5147b3166eb2253'],
};
const mainSinceLotThree = {
  'src/sic/choice-input-rationale.ts': 'b6494dfe32da095dd6c48ade11e10b46cd83602713b47beb24d770b95aad4450',
  'src/sic/choice-prepared-rationale.ts': '78c0d16b1d07d6a33871b44fccdc55203878be7e2837784d45e99c354085c284',
  'src/sic/reasoning-english.ts': '5136b5f24f56d0fcd083c9ee87b75c49f7777c836da610c572ee1848e5600c62',
  'src/sic/resolution-reasoning.ts': 'dcd1a6894d12972c22b52f1df8d402a94944ba405fc93abecd64a7b3d4ffcf1c',
  'src/sic/resolution-summary.ts': 'eac55b3ab3347d24d3277bf6cd31998fb4960ab6488ebe722ff4cac0f083ee49',
};
const releaseProducers = {
  'src/sic/choice-input-rationale.ts': '5f2066329c23fd5bed158e2fa39b7af14f4b987a93ee8a38cb2e831997b83ac6',
  'src/sic/choice-prepared-rationale.ts': '3b33ea59400179e8df7ff03cb1d61539a4781482a06097afee382aff313def21',
  'src/sic/public-input-exploration.ts': 'bebd2491d3c3d317e660a3d5713b1467a6bfd08086cf9fbb44166650b08e8136',
  'src/sic/reasoning-english.ts': '3a19cdc6ab6301ea954ec2cd62ec06c814c0a4dc1a6b05f12b0921adf2fe833c',
  'src/sic/resolution-reasoning.ts': 'e019310a7e2f062964b36f03ed60450e1a0f8a33193220188bc8019295518389',
  'src/sic/resolution-summary.ts': '33233577e48f5f01020d4309721b8612b8f1be33d6c98030e992119ffdcab1c9',
};
const checkedMain = new Set(), checkedRelease = new Set();
const checkedLotThree = new Set(), checkedCombined = new Set();
const checkedThirteenth = new Set();
const checkedTwelfth = new Set();
const checkedEleventh = new Set();
const checkedNinth = new Set();
const checkedEighth = new Set();
const checkedSeventh = new Set();
const checkedFourth = new Set();
for (const [key, original] of Object.entries(originals)) {
  const name = directory + 'review-' + key + '.json', raw = bytes(name).toString();
  let previous = raw, parentTwo = raw, parentThree = raw;
  let priorBranch = raw, priorMain = raw;
  for (const source of JSON.parse(raw).sourceFingerprints) {
    const pair = replacements[source.path], update = fourth[source.path];
    const actual = digest(bytes(source.path));
    if (pair && update) assert.equal(pair[1], update[0], source.path + ' campaign 3 source');
    const latest = seventh[source.path];
    const prior = update?.[1] ?? pair?.[1];
    if (latest && prior) assert.equal(latest[0], prior, source.path + ' pre-C7 producer');
    const branch = lotThree[source.path];
    const initial = pair?.[0] ?? update?.[0] ?? latest?.[0] ?? eighth[source.path]?.[0] ?? branch?.[0] ?? joined[source.path]?.[1] ?? source.sha256;
    const currentPair = eighth[source.path];
    const preEighth = latest?.[1] ?? prior ?? currentPair?.[0] ?? initial;
    if (currentPair) {
      assert.equal(currentPair[0], preEighth, source.path + ' pre-C8 producer');
      checkedEighth.add(source.path);
    }
    const revision = ninth[source.path], preNinth = currentPair?.[1] ?? preEighth;
    if (revision) {
      assert.equal(revision[0], preNinth, source.path + ' pre-C9 producer');
      checkedNinth.add(source.path);
    }
    const preEleventh = revision?.[1] ?? preNinth, change = eleventh[source.path];
    if (change) {
      assert.equal(change[0], preEleventh, source.path + ' pre-C11 producer');
      checkedEleventh.add(source.path);
    }
    const preTwelfth = change?.[1] ?? preEleventh, addition = twelfth[source.path];
    if (addition) {
      assert.equal(addition[0], preTwelfth, source.path + ' pre-C12 producer');
      checkedTwelfth.add(source.path);
    }
    const preThirteenth = addition?.[1] ?? preTwelfth, reading = thirteenth[source.path];
    if (reading) {
      assert.equal(reading[0], preThirteenth, source.path + ' pre-C13 producer');
      checkedThirteenth.add(source.path);
    }
    const onTwo = reading?.[1] ?? preThirteenth, onThree = branch?.[1] ?? initial;
    let expected = onTwo;
    if (branch) {
      assert.equal(branch[0], initial, source.path + ' common producer');
      checkedLotThree.add(source.path);
      expected = onThree;
      if (onTwo !== initial) {
        expected = combined[source.path];
        assert.ok(expected, source.path + ' combined producer required');
        checkedCombined.add(source.path);
      }
    }
    const onBranch = expected;
    const onMain = mainSinceLotThree[source.path] ?? onThree;
    if (onMain !== onThree) checkedMain.add(source.path);
    expected = releaseProducers[source.path] ?? onBranch;
    if (expected !== onBranch) checkedRelease.add(source.path);
    if (joined[source.path]) {
      assert.equal(expected, joined[source.path][1], source.path + ' before lot 4');
      expected = joined[source.path][0];
    }
    const recorded = expected;
    priorBranch = priorBranch.replace(recorded, onBranch);
    priorMain = priorMain.replace(recorded, onMain);
    parentTwo = parentTwo.replace(recorded, onTwo);
    parentThree = parentThree.replace(recorded, onThree);
    if (latest) checkedSeventh.add(source.path);
    assert.equal(actual, expected, source.path + ' current producer');
    assert.equal(source.sha256, recorded, name + ' source fingerprint');
    if (update) checkedFourth.add(source.path);
    previous = previous.replace(expected, initial);
  }
  assert.equal(digest(previous), original, name + ' historical catalogue');
  assert.deepEqual([digest(parentTwo), digest(parentThree)], parentCatalogues[key], name + ' both parent catalogues');
  assert.deepEqual([digest(priorBranch), digest(priorMain)], releaseParents[key], name + ' PR 324 parents');
}
assert.equal(checkedMain.size, Object.keys(mainSinceLotThree).length, 'All main replacements are accounted for');
assert.equal(checkedRelease.size, Object.keys(releaseProducers).length, 'All release replacements are accounted for');
assert.equal(checkedLotThree.size, Object.keys(lotThree).length, 'Every lot 3 source must be accounted for');
assert.equal(checkedCombined.size, Object.keys(combined).length, 'Every combined source must be accounted for');
assert.equal(checkedThirteenth.size, Object.keys(thirteenth).length, 'Every C13 source must be accounted for');
assert.equal(checkedTwelfth.size, Object.keys(twelfth).length, 'Every C12 source must be accounted for');
assert.equal(checkedEleventh.size, Object.keys(eleventh).length, 'Every C11 source must be accounted for');
assert.equal(checkedNinth.size, Object.keys(ninth).length, 'Every C9 source must be accounted for');
assert.equal(checkedEighth.size, Object.keys(eighth).length, 'Every C8 source must be accounted for');
assert.equal(checkedSeventh.size, Object.keys(seventh).length, 'Every C7 fingerprint must match a source record');
assert.equal(checkedFourth.size, Object.keys(fourth).length, 'Every C4 fingerprint must match a source record');

console.log(JSON.stringify({ games, resets, enriched, producerCount: checked.size }));
