import {twelfthRegistry} from '../../campaign-13/import-reviews.mjs';
import {eleventhRegistry} from '../../campaign-12/import-reviews.mjs';
import {tenthRegistry} from '../../campaign-11/import-reviews.mjs';
import {ninthRegistry} from '../../campaign-10/import-reviews.mjs';
import {eighthRegistry} from '../../campaign-9/import-reviews.mjs';
import {seventhRegistry} from '../../campaign-8/import-reviews.mjs';
import {sixthRegistry} from '../../campaign-7/import-reviews.mjs';
import {fifthRegistry} from '../../campaign-6/import-reviews.mjs';
import { strict as assert } from 'node:assert';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { hash, readFieldReviews } from '../../../../../scripts/sic-exact-field-catalogue.mjs';
import { withLotTwoReviews } from '../../campaign-2/common-integration/import-reviews.mjs';
import { checkLotTwoProjection, withLotTwoCampaigns } from './import-reviews.mjs';

const read = name => JSON.parse(readFileSync(new URL(name, import.meta.url)));
const initial = readFieldReviews(), second = withLotTwoReviews(initial), joint = withLotTwoCampaigns(initial);
const registry =fifthRegistry(sixthRegistry(seventhRegistry(eighthRegistry(ninthRegistry(tenthRegistry(eleventhRegistry(twelfthRegistry(read('../../../../../src/sic/exact-field-reviews.json')))))))));
// Keep the third campaign frozen. A later renewal must name both
// the exact previous certificate and its installed successor.
const renewed = new Map(read('../../campaign-4/admissions.json').renewals.map(([game,n,channel,old,current])=>
  [[game,n,channel].join('/'),{old,current}]));
const receipts = read('./returned.json');
const example = 'SELE/82/result';

test('Both campaigns preserve every reviewed address and the other lots', () => {
  assert.equal(joint.lotTwoSignatures.size, 2876);
  assert.equal(initial.records.has('R11L/42/reason'), false);
  assert.notEqual(second.records.get('R11L/42/reason')[0].composedHash,
    joint.records.get('R11L/42/reason')[0].composedHash);
  assert.equal(joint.records.get('RECR/86/result'), initial.records.get('RECR/86/result'));
  for (const [key, rows] of initial.records)
    if (!joint.lotTwoSignatures.has(key)) assert.equal(joint.records.get(key), rows, key);
  for (const [key, token] of joint.lotTwoSignatures) {
    const [game, action, field] = key.split('/');
    const replacement=renewed.get(key);
    if(replacement)assert.equal(replacement.old,token,key);
    assert.equal(registry[game][field][Number(action) - 1],replacement?.current??token,key);
  }
  assert.equal(Object.keys(receipts).length, 1918);
  for (const [key, after] of Object.entries(receipts)) {
    const [row] = joint.records.get(key);
    assert.equal(row.after, after, key);
    assert.equal(row.afterHash.slice(0, 16), after.slice(-16), key);
  }
  const [launch] = joint.records.get(example);
  const approval = read('../reviews/SELE.json').approvals.find(r => r.action === 82 && r.field === 'result');
  assert.equal(launch.composedHash, hash(approval.current));
  assert.equal(launch.after, ':epoch:5:revision:83:frame:2c9dcdbf65b651ff');
  assert.equal(launch.afterHash, approval.after);
});

test('A missing, stale or swapped return cannot authorize a field', () => {
  for (const value of [null, receipts[example].replace(':83:', ':82:'), receipts['SELE/117/result']]) {
    const changed = new Map(Object.entries(receipts));
    if (value) changed.set(example, value);
    else changed.delete(example);
    assert.throws(() => withLotTwoCampaigns(initial, changed), /SELE\/82\/result return/);
  }
  const records = new Map(initial.records);
  records.set(example, [{ lot: 3 }]);
  assert.throws(() => withLotTwoCampaigns({ ...initial, records }), /conflicts/);
});

test('The post-projection check detects loss of a reviewed sentence or a renewed digest', () => {
  const proof = [...joint.lotTwoSignatures].map(([key, signature]) => {
    const [game, n, field] = key.split('/');
    return { game, sequence: Number(n), field, signature };
  });
  const summaries = Object.fromEntries(proof.map(row => [row.game, {}]));
  assert.equal(checkLotTwoProjection(joint, { proof, summaries }), 2876);
  const renewal = proof.find(r => r.game === 'RECR' && r.sequence === 86 && r.field === 'result');
  assert.throws(() => checkLotTwoProjection(joint, { proof: proof.filter(r => r !== renewal), summaries }), /RECR\/86\/result/);
  renewal.signature = '0'.repeat(64);
  assert.throws(() => checkLotTwoProjection(joint, { proof, summaries }), /RECR\/86\/result/);
});
