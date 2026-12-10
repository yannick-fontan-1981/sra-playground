import assert from 'node:assert/strict';
import test from 'node:test';
import { retainNativeJson } from '../src/logos-engine/v6-native-owned.ts';
import { gaugeChoiceRationale, type GaugeChoiceFacts } from '../src/sic/choice-gauge-rationale.ts';
import { captureChoiceRationale } from '../src/sic/choice-rationale.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';

const palette = ['#FFFFFF','#CCCCCC','#999999','#666666','#333333','#000000','#E53AA3','#FF7BCC','#F93C31','#1E93FF','#88D8F1','#FFDC00','#FF851B','#921231','#4FCC30','#A356D6'];
const reference = 'series12:epoch:7:revision:195:frame:00000195';

// The relevant blue bar, its parent and the marker in the A195 certificate.
// The parent and child are reindexed together. Coordinates remain zero-based.
const turn = (): GaugeChoiceFacts => ({
  kind: 'turning', directionKnown: true, hypothesis: 1, operation: 'turn', move: { body: 1, operation: 'turn', quarterTurns: 2 },
  selectedBody: 1, selectedControl: [39,51], colors: [14,9], markerInk: 13, route: [], remaining: 22, retained: true, blocked: [],
  projectionModel: { segments: [{ direction: [1,0] }, { direction: [0,1], parent: 0 }] },
  before: { parts: [{ box: [15,39,49,41], pivot: [49,40], turns: 2 }, { box: [12,40,14,41], pivot: [13,40], turns: 0 }], markers: [[13,43]] },
  expected: { parts: [{ box: [15,39,49,41], pivot: [49,40], turns: 2 }, { box: [12,39,14,40], pivot: [13,40], turns: 2 }], markers: [[13,37]] },
  markerDependency: { before: [13,43], after: [13,37], target: [25,16], without: [13,46], requiredShift: [12,-27],
    suppliedShift: [0,-6], omission: 'obstacle', blockedAfter: 1, conditional: false, operation: 'turn' }
});
function render(f: GaugeChoiceFacts) {
  const raw = gaugeChoiceRationale(f, [reference]);
  assert.ok(raw);
  assert.deepEqual(retainNativeJson(raw), raw);
  const c = captureChoiceRationale(raw, { observationRef: reference, sequence: 194, level: 7, stepIndex: 0 });
  assert.ok(c);
  assert.deepEqual(c.facts, JSON.parse(JSON.stringify(f)));
  assert.deepEqual(c.evidence, [reference]);
  return { why: renderSentence(c.clause, palette), check: renderSentence(c.expected!, palette) };
}

test('one press can skip the orientation facing the parent without asserting an overlap', () => {
  const f = turn(), actual = render(f);
  assert.match(actual.why, /blue control at pixel \(40, 52\) can produce a half turn.*around pixel \(14, 41\)/);
  assert.match(actual.why, /quarter turn would point the blue bar.*toward the green bar at pixel \(16, 40\)/);
  assert.match(actual.why, /mark at pixel \(14, 44\) to reach the marked target at pixel \(26, 17\)/);
  assert.doesNotMatch(actual.why, /overlap|clockwise/);
  assert.match(actual.check, /mark at pixel \(14, 44\).*pixel \(14, 38\)/);
  for (const projectionModel of [null, { segments: [{}, { parent: 0, direction: [1,0] }] }]) {
    const changed = render({ ...f, projectionModel });
    assert.match(changed.why, /half turn/);
    assert.doesNotMatch(changed.why, /would point/);
    assert.equal(changed.check, actual.check);
  }
});

test('only a measured sign selects the screen direction, and the probe keeps both predictions', () => {
  const f = { ...turn(), move: { body: 1, operation: 'turn' } };
  const positive = render(f), negative = render({ ...f, hypothesis: -1 });
  assert.match(positive.why, /a counterclockwise rotation.*quarter turn/);
  assert.match(negative.why, /a clockwise rotation.*quarter turn/);
  assert.doesNotMatch(render({ ...f, hypothesis: undefined }).why, /clockwise|quarter turn|half turn/);
  const probe = render({ ...f, directionKnown: false, opposite: f.before });
  assert.match(probe.why, /direction of the rotation is unknown.*clockwise.*counterclockwise/);
  assert.doesNotMatch(probe.why, /can produce|would point/);
  assert.match(probe.check, /pixel \(14, 38\) or .*pixel \(14, 44\)/);
});

test('a future unmeasured turn keeps the obstruction conditional', () => {
  const f = turn();
  const press = render({ ...f, operation: 'extend', directionKnown: false, move: { body: 1, operation: 'extend' },
    markerDependency: { ...f.markerDependency!, operation: 'extend', conditional: true } });
  assert.match(press.why, /obstacle may block the modeled route after 1 press/);
  assert.doesNotMatch(press.why, /would block|counterclockwise/);
});
