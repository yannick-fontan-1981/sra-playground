import assert from 'node:assert/strict';
import test from 'node:test';
import { compareReach, reviewReach, type Probe } from '../src/sic/inner-voice-control-reach.ts';
import { issuedConsensus } from '../src/sic/inner-voice-continuations.ts';
import { chooseBandProbe, observeBandProbe } from '../src/sic/framed-control-reach.ts';
import type { FramedOffer } from '../src/logos-engine/v6-framed-transfer-observation.ts';
const control = (command: string, channel: string, reach: number): Probe => ({
  command,
  channel,
  reach,
  bounds: channel + '/' + reach,
});
const sample = [control('first', 'a', 12), control('small', 'b', 4), control('same', 'b', 13)];
const b = { channel: 'b', source: 'observed' };
test('paired recommendations need an informative test and a separate extent bound', () => {
  for (const probes of [sample, [...sample].reverse()]) {
    const q = compareReach('state', probes, [], 2)!;
    assert.equal(q.selected, 'small');
    assert.ok(issuedConsensus(q.viability, 'state', 'small'));
    assert.ok(!issuedConsensus(q.viability, 'state', 'same'));
    assert.ok(q.prediction.contrast);
    assert.equal(q.prediction.effects, null);
    assert.equal(q.follow, 'first');
  }
  assert.equal(compareReach('state', sample, [b], 3), undefined);
  assert.equal(compareReach('state', sample, [], 1), undefined);
  assert.equal(compareReach('state', sample.slice(1), [], 5), undefined);
  assert.equal(compareReach('state', [...sample, sample[0]!], [], 5), undefined);
  const equal = sample.map((p) => ({ ...p, reach: 5 }));
  assert.equal(compareReach('state', equal, [], 2), undefined);
  assert.equal(compareReach('state', equal, [b], 2)?.selected, 'first');
  assert.equal(compareReach('state', equal, [b, { channel: 'a', source: 'p' }], 2), undefined);
  assert.equal(compareReach('state', equal, [{ ...b, source: '' }], 2), undefined);
});
test('motion, lack of movement, missing evidence and a refuted extent are separate observations', () => {
  const q = compareReach('state', sample, [], 2)!;
  const check = (n: number | null) => reviewReach(q, 'state', 'after', 'small', n);
  assert.deepEqual(check(1)?.models, [1]);
  assert.deepEqual(check(0)?.models, [0]);
  assert.equal(check(null)?.models, null);
  assert.equal(check(null)?.withinExtent, null);
  assert.equal(check(5)?.withinExtent, false);
  assert.deepEqual(check(5)?.models, [1]);
  assert.equal(check(-1), undefined);
  assert.equal(reviewReach(q, 'state', 'state', 'small', 1), undefined);
  assert.equal(reviewReach(q, 'state', 'after', 'other', 1), undefined);
  assert.equal(reviewReach(q, 'foreign', 'after', 'small', 1), undefined);
});
function pair(x: number, y: number, dy: number, ink: number) {
  return {
    bbox: [x - 1, y, x + 1, y + dy - 1],
    point_x: x,
    point_y: y + Math.floor(dy / 2),
    point_value: 9,
    patches: [-1, 1].map((d) => ({ bbox: [x + d, y, x + d, y + dy - 1], value: ink })),
    facts: { parallel_solid_band_mutually_unique: true, candidate_execution_count: 0 },
  } as FramedOffer;
}
test('rotated controls compare only compatible bands and bind the return to the actual point', () => {
  const a = pair(4, 2, 15, 1),
    b = pair(10, 3, 3, 1),
    c = pair(16, 3, 3, 1);
  const probe = chooseBandProbe([a, b], [], 'start', 5)!;
  assert.equal(probe.selected, 'ACTION6:10,4');
  assert.equal(chooseBandProbe([a, b, c], [], 'start', 5), undefined);
  assert.equal(chooseBandProbe([a, pair(10, 3, 3, 8)], [], 'start', 5), undefined);
  const action = { action_ref: 'ACTION6', data: { x: 10, y: 4 } };
  const response = {
    axis: 'row',
    action_point: [4, 10],
    current_frame_ref: 'end',
    orthogonal_interval: [8, 12],
    delta: [-3, 0],
  };
  const judge = (span: object[]) => observeBandProbe(probe, 'start', 'end', action, [[0]], [[1]], span);
  assert.equal(judge([response])?.distance, 3);
  assert.equal(judge([{ ...response, delta: [-3, 1] }])?.distance, null);
  assert.equal(judge([{ ...response, action_point: [4, 9] }])?.distance, null);
  assert.equal(judge([response, response])?.distance, null);
  assert.equal(judge([])?.distance, null);
  assert.equal(observeBandProbe(probe, 'start', 'end', action, [[0]], [[0]], [])?.distance, 0);
});
