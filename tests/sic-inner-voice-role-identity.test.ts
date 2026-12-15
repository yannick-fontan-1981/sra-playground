import assert from 'node:assert/strict';
import test from 'node:test';
import { roleQuestion, transferRole, learnRole } from '../src/sic/inner-voice-role-transfer.ts';
import { supportReception } from '../src/sic/framed-reception-transfer.ts';
import type { FramedOffer } from '../src/logos-engine/v6-framed-transfer-observation.ts';

test('same extent needs independent full marks, unlike a different shape with the same interface', () => {
  const a = { subject: 'old', shape: '3/3/5', port: 'point', mark: '0.1.2.4.7' };
  const b = { ...a, subject: 'new' };
  assert.equal(roleQuestion('t', a, b)?.id, 'C01');
  assert.equal(roleQuestion('t', a, { ...b, mark: '1.3.4.5.7' }), undefined);
  assert.equal(roleQuestion('t', a, { ...b, mark: undefined }), undefined);
  assert.equal(roleQuestion('t', a, { ...b, port: 'switch' }), undefined);
  assert.equal(roleQuestion('t', a, a), undefined);
  assert.equal(roleQuestion('t', a, { ...b, shape: '2/5/8', mark: '0.1.2.3.6.7.8.9' })?.id, 'C20');
  const rule = learnRole('a', { input: 'input', subject: 'old', site: 'local' }, [
    ['contacts', 'input', 'old'],
    ['at', 'old', 'local'],
  ]);
  const learned = { before: 'a', after: 'b', appearance: a, rule };
  const current = {
    source: 'c',
    input: 'op',
    site: 'target',
    appearance: b,
    relations: [
      ['contacts', 'op', 'new'],
      ['at', 'new', 'target'],
    ],
  };
  assert.deepEqual(transferRole(learned, current), ['a', 'b']);
  assert.equal(
    transferRole(learned, { ...current, relations: [...current.relations, ['at', 'new', 'rival']] }),
    undefined,
  );
  assert.equal(
    transferRole(learned, {
      ...current,
      opposed: [{ source: 'observation', atom: ['at', 'new', 'target'], time: 0, truth: false }],
    }),
    undefined,
  );
});
const sample = () => {
  const pair = {
    first_component_ref: 'A',
    second_component_ref: 'B',
    mask_digest: 'mark',
    mask_extent: [3, 3],
    first_inner_value: 9,
    first_border_value: 5,
  };
  const claims = ['other', 'correct'];
  const offer = {
    point_x: 10,
    point_y: 2,
    facts: {
      parallel_solid_band_mutually_unique: true,
      framed_reception_analogy: true,
      framed_reception_locus_complete: true,
      framed_reception_locus_binding_count: 1,
      framed_reception_locus_same_mask_marker: true,
      framed_reception_locus_source_ref: 'A',
      framed_reception_locus_marker_ref: 'B',
      framed_reception_locus_mask_digest: 'mark',
      framed_reception_locus_premise_refs: ['span', 'h1', 'h2'],
      analogy_support_refs: ['span', ...claims],
      analogy_hypotheses: claims.map((observed_claim) => ({
        observed_claim,
        source_ref: 'A',
        marker_ref: 'B',
        mask_digest: 'mark',
        epistemic_status: 'hypothesis_not_observed_reception',
      })),
    },
  } as FramedOffer;
  const spans = [{ context_epoch: 3, current_frame_ref: 'move', source_claim_ref: 'span' }];
  const origins = Object.fromEntries(
    claims.map((c, i) => [c, { input: 'point/' + i + ',2', before: 'pre' + i, after: 'post' + i }]),
  );
  const receipts = claims.map((source_claim_ref, i) => ({
    source_claim_ref,
    current_frame_ref: 'post' + i,
    context_epoch: 3,
    action_ref: 'ACTION6',
    border_preserved: true,
    marker_uniform: true,
    mask_digest: i ? 'mark' : 'other',
    mask_extent: [3, 3],
    source_inner_value: 9,
    source_border_value: 5,
    source_frame_bbox: [1, 1, 5, 5],
    marker_frame_bbox: [10, 10, 14, 14],
  }));
  const pairs = [pair],
    apply = () => supportReception(offer, 'now', 3, pairs, receipts, spans, origins);
  return { offer, spans, origins, receipts, pairs, apply };
};
test('each available reception needs its own measured outline as well as motion and provenance', () => {
  const t = sample(),
    proof = t.apply()!.facts;
  assert.deepEqual(proof.analogy_support_refs, ['span', 'correct']);
  assert.deepEqual(proof.analogy_proof, ['pre1', 'post1', 'move']);
  assert.deepEqual(proof.framed_reception_locus_premise_refs, ['span', 'h2']);
  assert.equal(proof.analogy_hypotheses.length, 1);
  assert.equal(t.offer.facts.analogy_hypotheses.length, 2);
  for (const damage of [
    (a: ReturnType<typeof sample>) => a.receipts.pop(),
    (a: ReturnType<typeof sample>) => a.spans.pop(),
    (a: ReturnType<typeof sample>) => (a.receipts[1]!.border_preserved = false),
    (a: ReturnType<typeof sample>) => a.receipts[1]!.context_epoch++,
    (a: ReturnType<typeof sample>) => a.pairs.push({ ...a.pairs[0]!, second_component_ref: 'other' }),
    (a: ReturnType<typeof sample>) => (a.receipts[1]!.mask_digest = 'other'),
    (a: ReturnType<typeof sample>) => a.receipts[1]!.source_border_value++,
    (a: ReturnType<typeof sample>) => (a.origins.correct!.after = 'stale'),
    (a: ReturnType<typeof sample>) => delete a.origins.correct,
  ]) {
    const a = sample();
    damage(a);
    assert.equal(a.apply(), undefined);
  }
});
