import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { framedChoice, framedFinding } from '../src/sic/choice-framed-rationale.ts';
import { railFinding, unambiguousRailOrigin } from '../src/sic/choice-rail-return.ts';
import { captureChoiceRationale } from '../src/sic/choice-rationale.ts';
import { createSicObservedRailTransfers } from '../src/sic/observed-rail-transfers.ts';
import { measureNativeObservation, publicFrameHash } from '../src/logos-engine/v6-native-observer.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';

const ref = (n: number) => 'framing:epoch:1:revision:' + n + ':frame:abc';
const capture = (x: unknown) => captureChoiceRationale(x, { observationRef: ref(5), sequence: 4, level: 1, stepIndex: 0 });
const probe = { point_x: 3, point_y: 2, patches: [{ bbox: [2, 1, 4, 1] }, { bbox: [2, 3, 4, 3] }],
  facts: { parallel_solid_band_mutually_unique: true, candidate_execution_count: 0 } } as any;
const sample = { source_claim_ref: 'shift', current_frame_ref: ref(2) };
const observed = { source_claim_ref: 'first', current_frame_ref: ref(3) };
test('paired bands justify an untried probe before a control or receiver is known', () => {
  const q = capture(framedChoice('test_banded_control', probe, ref(5), [], [], null, null));
  assert.ok(q);
  assert.match(renderSentence(q.clause), /unique pair.*untried point at pixel \(4, 3\)/);
  assert.match(renderSentence(q.expected!), /bands move or the nearby pieces move/);
  assert.doesNotMatch(renderSentence(q.clause), /train|arm|load/i);
  for (const update of [{ candidate_execution_count: 1 }, { parallel_solid_band_mutually_unique: false }]) {
    assert.equal(framedChoice('test_banded_control', { ...probe, facts: { ...probe.facts, ...update } },
      ref(5), [], [], null, null), undefined);
  }
});

test('the sign, axis and witness of the reused offset control the expectation', () => {
  for (const [axis, delta, wording] of [['column', 3, /rightward shift of 3 pixels/],
    ['row', -2, /upward shift of 2 pixels/]] as const) {
    const offer = { ...probe, facts: { ...probe.facts, point_span_locus_axis: axis, point_span_locus_expected_delta: delta,
      point_span_locus_binding_count: 1, point_span_current_support_exact: true, point_span_locus_support_claim_refs: ['shift'] } };
    const q = capture(framedChoice('reuse_measured_offset', offer, ref(5), [sample], [], null, null));
    assert.ok(q);
    assert.match(renderSentence(q.expected!), wording);
    assert.equal(framedChoice('reuse_measured_offset', offer, ref(5), [], [], null, null), undefined);
    assert.equal(capture(framedChoice('reuse_measured_offset', offer, ref(5),
      [{ ...sample, current_frame_ref: ref(6) }], [], null, null)), undefined);
  }
});

test('an analogy is a hypothesis and completion needs the unique copy on the cited frame', () => {
  const offer = { ...probe, facts: { ...probe.facts, framed_reception_locus_expected_delta: 2,
    framed_reception_locus_axis: 'column', framed_reception_analogy: true, framed_reception_locus_binding_count: 1,
    analogy_support_refs: ['first', 'shift'], framed_reception_locus_premise_refs: ['unobserved', 'shift'] } };
  const q = capture(framedChoice('test_reception_by_analogy', offer, ref(5), [sample], [observed], [0,0,0,0], [1,1,1,1]));
  assert.ok(q);
  assert.deepEqual(q.evidence, [ref(5), ref(3), ref(2)]);
  assert.match(renderSentence(q.clause), /different interior.*hypothesis/);
  assert.equal(framedChoice('test_reception_by_analogy', offer, ref(5), [sample], [], [0,0,0,0], [1,1,1,1]), undefined);
  const before = [[3,0,0,0], [0,0,0,0]], good = [[0,0,0,0], [0,0,0,3]];
  const r = { command: 6, clickPosition: [3,2], fromLevel: 1, nativeCheck: {
    family: 'sic_framed_reception', observationRef: ref(6), observationFacts: { schema: 'sic.framed-return.v1',
      beforeRef: ref(5), afterRef: ref(6), kind: 'animation', source: [0,0,0,0], target: [1,1,1,1], frameIndex: 0, completed: true } } } as any;
  const read = (frames: number[][][]) => framedFinding(r, q, true, { before, after: good, frames });
  assert.match(renderSentence(read([good])!), /Frame 1 showed.*pixel \(4, 2\).*disappeared.*completed level 1/);
  assert.equal(read([]), undefined);
  assert.equal(read([before, good]), undefined);
  assert.equal(read([[[0,0,0,0],[0,3,0,3]]]), undefined);
  assert.equal(read([[[3,0,0,0],[0,0,0,3]]]), undefined);
});

const fixture = JSON.parse(readFileSync(new URL('./fixtures/sic-rail-transfer-clarity.json', import.meta.url), 'utf8'));
const sampleAt = (n: number) => fixture.rows.find((row: any) => row.sequence === n);
const pixels = (n: number) => sampleAt(n).frameHex.map((s: string) => [...s].map(x => parseInt(x, 16)));
async function measure(n: number) {
  const board = pixels(n), level = sampleAt(n).level;
  return measureNativeObservation({ frame_rows: board, frame_hash: await publicFrameHash(board), level,
    levels_completed: level - 1, state: 'NOT_FINISHED', available_action_refs: ['ACTION6'] }, n, 'public-rail');
}

for (const n of [39, 26]) test('public rail return ' + n + ' distinguishes an empty alignment from a reception', async () => {
  const row = sampleAt(n), family = createSicObservedRailTransfers();
  const from = await measure(n), to = await measure(n + 1);
  family.restore({ witness: { epoch: from.level_epoch, grid: row.grid, wins: 2, evidence: [from.observation_ref] },
    ...(row.selection === 'retained' ? { continuation: { moves: [row.move, ...(row.remainingRoute?.moves ?? [])],
      purpose: row.remainingRoute?.purpose ?? 'fill' } } : {}) });
  const before = pixels(n), after = pixels(n + 1);
  const p = await family.propose(from, before, [], 10);
  assert.ok(p);
  const q = captureChoiceRationale((p.steps![0]!.resolutionExplanation as any).choice,
    { observationRef: from.observation_ref, sequence: n - 1, level: row.level, stepIndex: 0 });
  assert.ok(q);
  const outcome = await family.record(from, to, p.actions[0]!, before, after, p, 0, []);
  const { x, y } = p.actions[0]!.data;
  const r = { command: 6, clickPosition: [x,y], nativeCheck: { family: family.id, matched: true,
    observationRef: to.observation_ref, observationFacts: outcome.resolutionObservation } } as any;
  const result = railFinding(r, q, false, { before, after });
  assert.ok(result);
  const sentence = renderSentence(result);
  if (n === 39) {
    assert.match(sentence, /train moved from pixel \(50, 34\) to pixel \(40, 34\).*empty position at pixel \(35, 34\).*transfer arm at pixel \(35, 29\)/);
    assert.doesNotMatch(sentence, /occupied|filled|received/);
  } else assert.match(sentence, /load moved from pixel \(15, 34\) into the receiving position at pixel \(45, 44\)/);
  assert.equal(railFinding(r, q, false, { before, after: before }), undefined);
  const changed = structuredClone(r);
  changed.nativeCheck.observationFacts.observed.trains[row.move.train].col++;
  assert.equal(railFinding(changed, q, false, { before, after }), undefined);
  r.nativeCheck.observationRef = from.observation_ref;
  assert.equal(railFinding(r, q, false, { before, after }), undefined);
});

test('identical intermediate loads prevent attributing a final deposit to the first departure', () => {
  const old = { row: 1, col: 3, box: '101' };
  const relay = { row: 3, col: 2, bays: [{ box: '101' }] };
  assert.equal(unambiguousRailOrigin([old], ['101'], [relay], '101', 5, 3), undefined);
  assert.equal(unambiguousRailOrigin([old], ['101'], [relay], '101', 5, 4), old);
  assert.equal(unambiguousRailOrigin([old, { ...old, row: 2 }], ['101'], [], '101', 5, 3), undefined);
  assert.equal(unambiguousRailOrigin([old], ['101', '101'], [], '101', 5, 3), undefined);
});
