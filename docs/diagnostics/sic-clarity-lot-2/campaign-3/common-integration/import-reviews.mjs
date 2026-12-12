// Optional adapter for a joint projection. No change to the historical reader,
// installed signatures or solver. Inputs are the two signed campaigns in order.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { address, hash } from '../../../../../scripts/sic-exact-field-catalogue.mjs';
import { withLotTwoReviews } from '../../campaign-2/common-integration/import-reviews.mjs';

const root = 'docs/diagnostics/sic-clarity-lot-2/';
const path = root + 'campaign-3/';
const returned = path + 'common-integration/returned.json';
const reference = /^:epoch:(\d+):revision:(\d+):frame:([0-9a-f]{16})$/;
const digest = /^[0-9a-f]{64}$/;
const short = value => value.slice(value.indexOf(':epoch:'));

export function withLotTwoCampaigns(base, returnedRefs) {
  const bytes = readFileSync(root + 'campaign-2/validated.json');
  const catalogue = withLotTwoReviews(base, bytes);
  const { records, sources } = catalogue;
  const read = (file, pinned) => {
    const data = readFileSync(file);
    sources[file] = hash(data);
    if (pinned) assert.equal(sources[file], pinned, file + ' changed');
    return JSON.parse(data);
  };
  const c2 = JSON.parse(bytes);
  const ledger = read(path + 'admissions.json', 'c12b99316b3214a063b17f7126f6cb4f74f69f2d550cd96c7821da24fc6edddd');
  const { archives } = read(path + 'sources.json', '468c0ffd6dde64b1431e56b864465f650233082f55945cc7544fcc19470d5b2a');
  const native = read(returned, '12f29f36a2cdae8df54fdf08b910f2bf67c40d7966ef1499e489d06970e1bf84');
  const refs = new Map(returnedRefs ?? Object.entries(native));
  const signed = new Map(ledger.accepted.map(([g, n, field, token]) => [address(g, n, field), token]));
  assert.equal(signed.size, ledger.accepted.length);
  const signatures = new Map(), renewed = new Set(), reviews = [];
  for (const { code, fields } of c2.games) {
    for (const f of fields) signatures.set(address(code, f.sequence, f.field), f.exactFieldDigest);
  }
  for (const game of Object.keys(c2.sources).sort()) {
    const file = path + 'reviews/' + game + '.json', review = read(file);
    reviews.push([game, sources[file]]);
    assert.equal(review.game, game);
    assert.ok(archives.some(a => a.source === review.source && a.run === review.run
      && a.artifact === review.artifact && a.games.includes(game)), game + ' native receipt');
    for (const a of review.approvals) {
      const { level, action: sequence, field: channel, current, inherited, signature, criterion } = a;
      const key = address(game, sequence, channel);
      assert.equal(signed.get(key), signature, key + ' signed approval');
      signed.delete(key);
      assert.ok((records.get(key) ?? []).every(r => r.lot === 2), key + ' conflicts with another lot');
      assert.ok(current.trim() && current !== inherited && digest.test(signature), key);
      const before = short(a.prior), start = reference.exec(before);
      assert.ok(start && Number(start[1]) === level, key + ' prior');
      const row = { lot: 2, file, sourceSha: review.source, game, level, sequence, channel, criterion,
        before, cited: a.dependencies.map(short), reviewId: key,
        composedHash: hash(current), legacyHash: hash(inherited ?? '') };
      if (channel === 'result') {
        const after = refs.get(key), end = reference.exec(after);
        assert.ok(end && Number(end[2]) === Number(start[2]) + 1
          && [level, level + 1].includes(Number(end[1])) && digest.test(a.after)
          && end[3] === a.after.slice(0, 16) && after === native[key], key + ' return');
        row.after = after;
        row.afterHash = a.after;
        refs.delete(key);
      }
      records.set(key, [row]);
      signatures.set(key, signature);
    }
    // A renewed certificate cannot authorize another sentence. Keep the original
    // catalogue review and demand the new digest in the native projection.
    for (const [n, field, oldToken, token] of review.unchangedText) {
      const key = address(game, n, field), original = records.get(key);
      assert.ok(original?.length && original.every(r => r.lot === 2 && r.file !== file), key + ' prior review');
      assert.ok(!renewed.has(key) && token !== oldToken && digest.test(token), key);
      if (signatures.has(key)) assert.equal(signatures.get(key), oldToken, key + ' previous certificate');
      signatures.set(key, token);
      renewed.add(key);
    }
  }
  assert.equal(hash(JSON.stringify(reviews)), '72fc39565a8b4eff0ec938dfe52273cd11aaa14f55fe91d972ea04f9b9eba9c3');
  assert.equal(signed.size, 0, 'unused approvals');
  assert.equal(refs.size, 0, 'unused public returns');
  return { ...catalogue, lotTwoSignatures: signatures };
}

// Call after createProjection(...).finish() for a full or game-scoped projection.
// Signatures are expectations only. A proof must come from the native calculation.
export function checkLotTwoProjection(catalogue, { proof, summaries }) {
  const actual = new Map(proof.map(r => [address(r.game, r.sequence, r.field), r.signature]));
  let checked = 0;
  for (const [key, token] of catalogue.lotTwoSignatures) {
    if (!Object.hasOwn(summaries, key.split('/')[0])) continue;
    assert.equal(actual.get(key), token, key + ' native signature');
    checked++;
  }
  return checked;
}
