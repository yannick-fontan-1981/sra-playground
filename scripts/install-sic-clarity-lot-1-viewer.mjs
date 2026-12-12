/** Install an exact, independently reviewed lot session. Never infers approval.
 * node scripts/install-sic-clarity-lot-1-viewer.mjs NATIVE_DIRECTORY REVIEW.json [OUTPUT]
 * NATIVE_DIRECTORY is the extracted Actions native/ directory or an already installed output.
 */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { gzipSync, gunzipSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';

const digest = value => createHash('sha256').update(value).digest('hex');
const readJson = path => JSON.parse(readFileSync(path, 'utf8'));
const readGzip = path => JSON.parse(gunzipSync(readFileSync(path)));
const channels = ['reason', 'expectation', 'result'];

export function applyExactReview(payload, proof, review) {
  assert.equal(payload.schema, 'sic.clarity-lot-1-viewer.v1');
  assert.equal(proof.schema, 'sic.clarity-lot-1-native-proof.v1');
  assert.equal(payload.sourceSha, proof.sourceSha);
  assert.equal(review.sourceSha, proof.sourceSha);
  assert.equal(payload.code, review.game);
  assert.equal(proof.sourceDirty, false);
  assert.equal(review.sourceDirty, false);
  assert.equal(proof.routeVerified, true);
  assert.equal(payload.routeVerified, true);
  assert.equal(payload.nativeReplay, false);
  const proofOperations = [...proof.examples, ...proof.recoveryExamples ?? []];
  assert.equal(review.examples.length, proofOperations.length * 3);
  assert.equal(payload.actions.length, proof.examples.length);
  const rows = new Map(review.examples.map(row => [row.id, row]));
  assert.equal(rows.size, review.examples.length, 'A duplicate verdict cannot replace another channel');
  const key = row => row.operation ? row.operation + ':' + row.sequence + ':' + row.occurrence : 'action:' + row.sequence;
  const native = new Map(proofOperations.map(row => [key(row), row]));
  const counts = { reason: { approved: 0, rejected: 0, pending: 0 }, expectation: { approved: 0, rejected: 0, pending: 0 },
    result: { approved: 0, rejected: 0, pending: 0 } };
  const installed = structuredClone(payload);
  const displayed = installed.actions.flatMap(action => [action, ...action.recoveries ?? []]);
  assert.equal(displayed.length, proofOperations.length, 'No retained recovery may disappear from review');
  for (const action of displayed) {
    const captured = native.get(key(action));
    assert.ok(captured);
    assert.equal(captured.level, action.level);
    for (const channel of channels) {
      const field = action.fields[channel], row = rows.get(field.id);
      assert.ok(row, 'Every displayed channel needs its own exact verdict');
      assert.equal(row.channel, channel); assert.equal(row.sequence, action.sequence); assert.equal(row.level, action.level);
      if (action.operation) { assert.equal(row.kind, 'recovery'); assert.equal(row.operation, action.operation); assert.equal(row.occurrence, action.occurrence); }
      assert.equal(row.sourceSha, proof.sourceSha); assert.equal(row.sourceDirty, false);
      assert.equal(row.composedText, field.candidate); assert.equal(row.legacyText, field.legacy);
      assert.equal(captured.phrases[channel], field.candidate); assert.equal(captured.legacy[channel], field.legacy);
      assert.equal(row.composedTextSha256, field.candidate ? digest(field.candidate) : null);
      assert.ok(['approved', 'rejected', 'pending'].includes(row.verdict));
      assert.ok(row.reviewNotes.trim(), 'A verdict must explain the comparison');
      if (row.verdict === 'approved') {
        assert.ok(field.candidate && row.grammaticalEnglish && row.understandableWithoutProofPanel
          && row.improvesExplanation && row.faithfulToDecision, 'Approval must satisfy every separate human gate');
        assert.ok(row.evidence?.length && row.decisiveFacts?.length && row.proof?.locations?.detail,
          'An approved phrase needs its recorded source proof');
      }
      if (row.coordinateGuide !== undefined) {
        assert.ok(typeof row.coordinateGuide === 'string' && row.coordinateGuide.trim());
        assert.ok(!action.coordinateGuide || action.coordinateGuide === row.coordinateGuide);
        action.coordinateGuide = row.coordinateGuide;
      }
      field.verdict = row.verdict; field.reviewNotes = row.reviewNotes;
      counts[channel][row.verdict]++;
    }
  }
  installed.scope = 'This retained native session was read in order. Each Why, Check and Observed has its own exact comparison. White candidates passed that review; rejected or pending candidates preserve the inherited orange explanation. The common Playground admission registry is unchanged.';
  installed.artifacts.comparisons = payload.code + '-editorial.json';
  installed.review = { sourceSha: review.sourceSha, counts, reviewedFields: review.examples.length };
  return installed;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [nativeDirectory, reviewPath, target = 'public/sic-lot-1-review'] = process.argv.slice(2);
  assert.ok(nativeDirectory && reviewPath, 'Supply the retained native directory and the exact review catalog');
  const review = readJson(reviewPath), code = review.game;
  assert.ok(/^[A-Z0-9]{4}$/.test(code));
  const proof = readGzip(join(nativeDirectory, code + '-source-proof.json.gz'));
  const payload = readGzip(join(nativeDirectory, 'viewer', code.toLowerCase() + '.json.gz'));
  const installed = applyExactReview(payload, proof, review);
  mkdirSync(join(target, 'viewer'), { recursive: true });
  const copy = (from, to) => { mkdirSync(dirname(to), { recursive: true }); if (resolve(from) !== resolve(to)) copyFileSync(from, to); };
  for (const suffix of ['source-proof.json.gz', 'receipt.json', 'route-comparison.json']) {
    copy(join(nativeDirectory, code + '-' + suffix), join(target, code + '-' + suffix));
  }
  copy(reviewPath, join(target, installed.artifacts.comparisons));
  writeFileSync(join(target, 'viewer', code.toLowerCase() + '.json.gz'), gzipSync(JSON.stringify(installed) + '\n', { level: 9 }));
  const receipt = { schema: 'sic.clarity-lot-1-viewer-install.v1', game: code, sourceSha: proof.sourceSha,
    reviewSha256: digest(readFileSync(reviewPath)), proofSha256: digest(readFileSync(join(nativeDirectory, code + '-source-proof.json.gz'))),
    counts: installed.review.counts, fields: installed.review.reviewedFields, nativeReplay: false };
  writeFileSync(join(target, code + '-viewer-install.json'), JSON.stringify(receipt, null, 2) + '\n');
  console.log(JSON.stringify(receipt));
}
