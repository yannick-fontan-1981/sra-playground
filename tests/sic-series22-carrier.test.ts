import assert from 'node:assert/strict';
import test from 'node:test';
import { carrierChoiceRationale, type CarrierChoiceFacts } from '../src/sic/choice-structure-rationales.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';

const current = [[[1, 2], [2, 2]], [[4, 0]]];
const f: CarrierChoiceFacts = { stage: 'select', command: 'ACTION6', source: [1, 2], landing: [3, 2],
  grid: { unit: 3, pitch: 5, phase: [2, 1], offset: [0, 0], width: 42, height: 42 },
  dock: false, peerTrial: false, reframes: false, purpose: 'solve', beforePieces: 2, afterPieces: 2,
  retained: false, current, expected: current, path: [] };
const show = (change: Partial<CarrierChoiceFacts>) => {
  const result = carrierChoiceRationale({ ...f, ...change }, ['prior']).expected;
  return result && renderSentence(result);
};

test('selection and jump use the measured viewport and separate removal from preservation', () => {
  assert.match(show({})!, /selection appears at pixel \(9, 13\).*landing at pixel \(19, 13\) stays empty/);
  assert.match(show({stage:'jump', afterPieces:1, expected:[[[3,2]], [[4,0]]]})!, /to pixel \(19, 13\).*pixel \(14, 13\) disappears/);
  assert.match(show({stage:'jump', intermediate:[2,2], expected:[[[3,2],[2,2]], [[4,0]]]})!, /support stays at pixel \(14, 13\)/);
  assert.equal(show({stage:'jump', intermediate:[1,1]}), undefined);
  assert.equal(show({grid:{...f.grid!, offset:[3,0]}}), undefined);
});

test('a probe has no forecast and only the current measured leg can predict an outline destination', () => {
  const motion = { command: 'ACTION4', source: null, landing: null };
  assert.match(show({...motion,stage:'probe',expected:null,wantedVector:[1,0]})!, /Right moves the outline at pixel \(24, 3\).*piece moves with/);
  assert.match(show({...motion,stage:'move',knownVector:[1,0],expected:[current[0],[[5,0]]]})!, /from pixel \(24, 3\) to pixel \(29, 3\)/);
  assert.equal(show({...motion,stage:'move',expected:[current[0],[[5,0]]]}), undefined);
  assert.equal(carrierChoiceRationale(f, []).expected, undefined);
});
