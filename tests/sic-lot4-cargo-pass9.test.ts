import assert from 'node:assert/strict';
import test from 'node:test';
import { measureWitnessedArrival } from '../src/sic/witnessed-preview-transfer.ts';
import { composePreparedReturn, type PreviewReturnFacts } from '../src/sic/prepared-return.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';

test('One tracked piece is counted on both boards even when the arrival is contradicted', () => {
  const a = { observation_ref: 'test:epoch:1:a', level_epoch: 1 }, b = { ...a, observation_ref: 'test:epoch:1:b' };
  const offer = { before: a.observation_ref, actor: 'body', from: [4, 4], indicated: [4, 8], peers: [] };
  const body = { at: offer.from, box: [2, 2, 2, 2] };
  const read = (bodies: typeof body[]) => measureWitnessedArrival(offer as any, a as any, b as any,
    { body: [body] } as any, { body: bodies } as any);
  const measured = read([body]);
  assert.equal(measured.status, 'contradicted');
  assert.deepEqual(measured.counts, { before: 1, after: 1 });
  const facts: PreviewReturnFacts = { schema: 'sic.preview-return.v1', beforeRef: a.observation_ref,
    afterRef: b.observation_ref, from: [4, 4], indicated: [4, 8], actual: measured.actual,
    status: measured.status, peers: 0, counts: measured.counts };
  assert.match(renderSentence(composePreparedReturn(facts)), /stayed in place.*did not cover.*Both boards showed 1 matching piece/);
  for (const counts of [undefined, {before: 1, after: 2}, {before: 2, after: 1}]) {
    assert.doesNotMatch(renderSentence(composePreparedReturn({...facts, counts})), /Both boards/);
  }
  assert.equal(read([]).counts, undefined);
  assert.equal(read([body, { ...body, at: [2, 2] }]).counts, undefined);
  const moved = read([{ at: [4, 8], box: [2, 4, 2, 4] }]);
  assert.equal(moved.status, 'realized');
  assert.deepEqual(moved.counts, measured.counts);
});
