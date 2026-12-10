import test from 'node:test';
import assert from 'node:assert/strict';
import { locatedGlyphEditingChoice, composeGlyphReturn, readGlyphReturn, type GlyphReturn } from '../src/sic/glyph-editing-clarity.ts';
import { renderSentence, isReasoningClause } from '../src/sic/reasoning-english.ts';
import type { NativeBox } from '../src/logos-engine/v6-native-types.ts';

const before = 'fixture:epoch:6:revision:197:frame:aaa', after = 'fixture:epoch:6:revision:198:frame:bbb';
const boxes: NativeBox[] = Array.from({ length: 8 }, (_, i) => [2 + 10 * (i % 2), 2 + 8 * Math.floor(i / 2), 5 + 10 * (i % 2), 5 + 8 * Math.floor(i / 2)]);
const initial = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'], goal = ['a', 'b', 'c', 'd', 'e', 'f', 'x', 'h'];
const returned = (): GlyphReturn => ({ schema: 'sic.glyph-return.v1', beforeRef: before, afterRef: after, mode: 'rule', boxes,
  before: initial, focusBefore: 7, after: initial, focusAfter: 6, goal, measured: 'cursor', completedCycle: 0, examplesPreserved: true, completion: null });
const choiceFacts = () => ({ mode: 'rule' as const, before: initial, focus: 7, expected: initial, nextFocus: 6, goal, nextEdit: 4,
  routeLength: 3, comparedRoutes: [3, 4, 4], openCycle: false, observedEdit: false, unmeasured: 0, probeSide: null, shortestProbe: false,
  rules: 4, stages: 2, derivation: null });

test('next edit and immediate selection landing remain distinct', () => {
  const choice = locatedGlyphEditingChoice(choiceFacts(), [before], boxes, 'ACTION3');
  assert.ok(isReasoningClause(choice.clause)); assert.ok(isReasoningClause(choice.expected));
  const why = renderSentence(choice.clause, []), check = renderSentence(choice.expected!, []);
  assert.match(why, /next edit.*input of the rule at pixel \(4, 20\)/);
  assert.match(why, /Left.*result of the rule at pixel \(14, 28\).*input of the rule at pixel \(4, 28\)/);
  assert.match(why, /3 commands/); assert.match(why, /minimizes the cost among 4 compatible routes/); assert.match(check, /selection reaches.*\(4, 28\)/);
  assert.doesNotMatch(check, /\(4, 20\)/); assert.match(check, /symbols stay unchanged/);
});

test('cursor return does not pretend the next symbol edit already happened', () => {
  const f = readGlyphReturn(returned(), before, after)!; assert.ok(f);
  const text = renderSentence(composeGlyphReturn(f), []);
  assert.match(text, /symbols stayed unchanged/); assert.match(text, /selection moved from.*\(14, 28\).*\(4, 28\)/);
  assert.match(text, /1 mismatch remains/); assert.doesNotMatch(text, /changed from 1 mismatch to 1 mismatch|All patterns match/);
});

test('an edit can match a pattern observed elsewhere before the command', () => {
  const values = [...initial]; values[6] = 'b';
  const f = readGlyphReturn({ ...returned(), focusBefore: 6, after: values, focusAfter: 6, goal: null, measured: 'symbol' }, before, after)!;
  assert.ok(f); const text = renderSentence(composeGlyphReturn(f), []);
  assert.match(text, /earlier appearance.*result of the rule at pixel \(14, 4\)/);
  assert.match(text, /7 other patterns stayed unchanged/);
  assert.match(text, /selection stayed.*\(4, 28\)/);
});

test('foreign anchors and a side effect cannot certify an isolated learned edit', () => {
  assert.equal(readGlyphReturn(returned(), 'foreign', after), undefined);
  const changed = [...initial]; changed[2] = 'q';
  assert.equal(readGlyphReturn({ ...returned(), after: changed }, before, after), undefined);
  assert.equal(readGlyphReturn({ ...returned(), focusBefore: 6, after: changed, measured: 'symbol' }, before, after), undefined);
  assert.equal(readGlyphReturn({ ...returned(), completedCycle: 4 }, before, after), undefined);
});

test('completion needs a matching old-board pattern and unchanged examples in a retained frame', () => {
  const complete = { ...returned(), focusBefore: 6, after: goal, focusAfter: null, measured: null, completion: { level: 6, frameIndex: 3 } };
  const f = readGlyphReturn(complete, before, after)!; assert.ok(f);
  const text = renderSentence(composeGlyphReturn(f), []);
  assert.match(text, /Frame 4/); assert.match(text, /All patterns match the plan/); assert.match(text, /fixed examples stayed unchanged/);
  assert.equal(readGlyphReturn({ ...complete, examplesPreserved: false }, before, after), undefined);
  assert.equal(readGlyphReturn({ ...complete, after: initial }, before, after), undefined);
  assert.equal(readGlyphReturn({ ...complete, completion: { level: 6, frameIndex: null } }, before, after), undefined);
  const unknown = readGlyphReturn({ ...complete, after: null, examplesPreserved: null, completion: { level: 6, frameIndex: null } }, before, after)!;
  assert.ok(unknown); assert.match(renderSentence(composeGlyphReturn(unknown), []), /comparison of the symbols remains unconfirmed/);
});
