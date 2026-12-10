import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { applyExactReview } from '../scripts/install-sic-clarity-lot-1-viewer.mjs';

const root = new URL('../', import.meta.url);
const read = path => JSON.parse(readFileSync(new URL(path, root), 'utf8'));
const gzip = path => JSON.parse(gunzipSync(readFileSync(new URL(path, root))));
const native = gzip('docs/diagnostics/sic-clarity-lot-1/native-0ebd49b4/KLOT-source-proof.json.gz');
const review = read('docs/diagnostics/sic-clarity-lot-1/reviews-0ebd49b4/KLOT-editorial-0ebd49b4.json');
const payload = gzip('tests/fixtures/sic-klot-retained-viewer.json.gz');

test('the retained viewer installs each independently judged channel without approving the others', () => {
  const result = applyExactReview(payload, native, review);
  assert.equal(result.actions[0].fields.reason.verdict, 'approved');
  assert.equal(result.actions[0].fields.result.verdict, 'rejected');
  assert.deepEqual(result.review.counts, { reason: { approved: 85, rejected: 15, pending: 0 },
    expectation: { approved: 89, rejected: 11, pending: 0 }, result: { approved: 0, rejected: 100, pending: 0 } });
});

test('a different source or a changed phrase cannot inherit an exact approval', () => {
  assert.throws(() => applyExactReview(payload, native, { ...review, sourceSha: '0'.repeat(40) }));
  const changed = structuredClone(payload);
  changed.actions[0].fields.reason.candidate += ' Therefore the level is already won.';
  assert.throws(() => applyExactReview(changed, native, review));
});

test('promoting a weaker return alone does not satisfy the independent human gate', () => {
  const changed = structuredClone(review);
  const observed = changed.examples.find(row => row.sequence === 1 && row.channel === 'result');
  assert.equal(observed.verdict, 'rejected'); observed.verdict = 'approved';
  assert.throws(() => applyExactReview(payload, native, changed), /every separate human gate/);
});
