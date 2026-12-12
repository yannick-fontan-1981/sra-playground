import assert from 'node:assert/strict';
import test from 'node:test';
import { occurrenceClarityChoice, type OccurrenceDisplayFacts } from '../src/sic/choice-occurrence-clarity.ts';
import { captureChoiceRationale } from '../src/sic/choice-rationale.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';

const before = 'memo-review:epoch:6:revision:59:frame:ee59';
const ref = 'memo-review:epoch:6:revision:60:frame:ee60';
const palette = ['#FFFFFF','#CCCCCC','#999999','#666666','#333333','#000000','#E53AA3','#FF7BCC','#F93C31','#1E93FF','#88D8F1','#FFDC00','#FF851B','#921231','#4FCC30','#A356D6'];
const f = { mode: 'supported' as const, minimum: 2, relation: 'unchosen' as const, withColor: false,
  candidates: 1, rules: 2, supports: 12, rotationVerified: false, scaleVerified: false, color: 10 };
const d: OccurrenceDisplayFacts = { chosen: { point: [20,47], color: 10 }, total: 7,
  reference: { point: [30,20], color: 8, clicked: false }, referenceRef: before,
  rotationAllowed: true, scaleAllowed: true, recalibratedSize: false, indicatorCount: 10 };

test('the previously unclicked figure is identified separately from the current candidate', () => {
  const raw = occurrenceClarityChoice(f, d, [ref,before]);
  const text = renderSentence(raw.clause,palette);
  assert.match(text,/SIC did not select the red piece of the earlier board at pixel \(31, 21\)/);
  assert.match(text,/shape of the cyan piece at pixel \(21, 48\) matches the shape of the red piece of the earlier board/);
  assert.match(text,/selects 1 of 7 pieces/);
  assert.match(text,/allows rotation and a change of size/);
  assert.doesNotMatch(text,/1 of 1/);
  assert.doesNotMatch(text,/on the earlier board/);
});

test('an initial rotation trial does not claim the transformed rule was already verified', () => {
  const raw = occurrenceClarityChoice({ ...f, mode: 'rotation_test', relation: 'previous' },
    { ...d, scaleAllowed: false },[ref,before]);
  const text=renderSentence(raw.clause,palette);
  assert.match(text,/earlier rule required the same orientation/);
  assert.match(text,/tests the effect of rotation on the progress of the sequence/);
  assert.doesNotMatch(text,/confirmed|verified|supported[^.]*rotation|change of size/);
});

test('a new scale trial retains the earlier same-size limitation, including when rotation is allowed', () => {
  const raw=occurrenceClarityChoice({...f,mode:'scale_test',relation:'previous'},d,[ref,before]);
  const text=renderSentence(raw.clause,palette);
  assert.match(text,/allows rotation and a change of size/);
  assert.match(text,/earlier rule required the same size/);
  assert.match(text,/tests the effect of a change of size/);
  assert.doesNotMatch(text,/confirmed|already verified/);
});

test('a transferred larger opening retains the scaling observation and the earlier completion', () => {
  const raw=occurrenceClarityChoice({ ...f, mode: 'transferred_start' },{ ...d,total:1,recalibratedSize:true },[ref,before]);
  const text=renderSentence(raw.clause,palette);
  assert.match(text,/game completed the earlier level/);
  assert.match(text,/at the larger scale with the earlier dimensions/);
  assert.match(text,/can test the same opening/);
});

test('Check targets one changed progress segment, preserves the others, and treats completion conditionally', () => {
  const raw=occurrenceClarityChoice(f,d,[ref,before]);
  const text=renderSentence(raw.expected!,palette);
  assert.match(text,/1 of 10 indicators changes color/);
  assert.match(text,/other indicators remain unchanged/);
  assert.match(text,/if the game completes this level/);
  assert.match(text,/official counter advances/);
});

test('the relation and prior-board location are captured before the action', () => {
  const raw=occurrenceClarityChoice(f,d,[ref,before]);
  const captured=captureChoiceRationale(raw,{ observationRef:ref,sequence:59,level:6,stepIndex:0 });
  assert.ok(captured?.expected);
  assert.equal(captureChoiceRationale({ ...raw,evidence:['memo-review:epoch:6:revision:61:frame:ee61'] },
    { observationRef:ref,sequence:59,level:6,stepIndex:0 }),undefined);
});

test('a measured strip identifies both ends before the change, never the future segment', () => {
  const measured = occurrenceClarityChoice(f,{...d,indicatorRange:[[3,5],[39,5]]},[ref,before]);
  const expected = renderSentence(measured.expected!,palette);
  assert.match(expected,/row of indicators from pixel \(4, 6\) to pixel \(40, 6\)/);
  assert.match(expected,/1 of 10 indicators changes color/);
  assert.doesNotMatch(renderSentence(occurrenceClarityChoice(f,d,[ref,before]).expected!,palette),/row of indicators/);
});
