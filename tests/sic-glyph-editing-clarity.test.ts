import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { locatedGlyphEditingChoice, composeGlyphReturn, readGlyphReturn, type GlyphReturn } from '../src/sic/glyph-editing-clarity.ts';
import { renderSentence, isReasoningClause } from '../src/sic/reasoning-english.ts';
import type { NativeBox } from '../src/logos-engine/v6-native-types.ts';
import { splitNativeState, hydrateNativeState } from '../src/logos-engine/v6-native-state-graph.ts';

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

const native = JSON.parse(gunzipSync(readFileSync(new URL('./fixtures/sic-glyph-editing-5816893f-records.json.gz', import.meta.url))).toString());
const record = (action: number) => native.records.find((r: any) => r.action === action);
const choiceText = (action: number) => {
  const r = record(action), f = r.facts;
  const c = locatedGlyphEditingChoice(f, [r.evidence.beforeRef], f.entryBoxes, f.issuedCommand);
  return { why: renderSentence(c.clause, []), check: renderSentence(c.expected!, []) };
};

test('native matching-symbol probes explain why SIC temporarily leaves a correct slot', () => {
  for (const a of [10, 35]) {
    const { why, check } = choiceText(a);
    assert.match(why, /matches the required pattern/);
    assert.match(why, /next step of the cycle.*other slots/);
    assert.match(check, /pattern.*changes/); assert.match(check, /selection stays/);
    assert.doesNotMatch(check, /selection moves/);
  }
});

test('native word plan links the actual source slot and rule to the next edit', () => {
  const moving = choiceText(16);
  assert.match(moving.why, /next edit.*\(39, 55\)/);
  assert.match(moving.why, /rule at pixel \(39, 8\).*required pattern.*\(39, 55\).*fixed source at pixel \(39, 44\)/);
  const edit = choiceText(17);
  assert.match(edit.check, /required pattern of the slot at pixel \(39, 55\)/);
  const peer = choiceText(19);
  assert.match(peer.check, /earlier appearance.*\(46, 55\)/);
});

test('all 187 native typed returns and choice clauses remain valid without altering measured facts', () => {
  assert.equal(native.records.length, 187);
  for (const r of native.records) {
    const c = locatedGlyphEditingChoice(r.facts, [r.evidence.beforeRef], r.facts.entryBoxes, r.facts.issuedCommand);
    assert.ok(isReasoningClause(c.clause), 'Why A' + r.action);
    assert.ok(isReasoningClause(c.expected), 'Check A' + r.action);
    const packed = splitNativeState(c, 'glyph-choice-A' + r.action);
    assert.deepEqual(hydrateNativeState(packed.root, packed.readFragment), c);
    const f = readGlyphReturn(r.return, r.evidence.beforeRef, r.evidence.afterRef);
    assert.ok(f, 'return A' + r.action); assert.deepEqual(f, r.return);
    assert.ok(isReasoningClause(composeGlyphReturn(f)));
  }
  const f = record(17).return;
  assert.match(renderSentence(composeGlyphReturn(f), []), /pattern of the slot at pixel \(39, 55\) matches the required pattern/);
});

test('native rule exploration prepares a named test without pretending to improve a solved candidate', () => {
  const prepare = choiceText(151);
  assert.match(prepare.why, /Down prepares the test of Up.*\(13, 9\).*change the pattern/);
  assert.match(prepare.why, /selected route minimizes the cost.*2 commands/);
  assert.doesNotMatch(prepare.why, /fits both|mismatch|fixed source/);
  const move = choiceText(170);
  assert.match(move.why, /test of Up.*\(52, 9\)/); assert.match(move.check, /selection reaches.*\(42, 9\)/);
  const verify = choiceText(132);
  assert.match(verify.why, /planned arrangement of the rules fits both fixed examples/);
  assert.match(verify.why, /verify the effect before the planned route/);
  assert.doesNotMatch(verify.why, /ranks.*first/);
});

test('native two-stage derivation and linked rule side keep the actual visible origins', () => {
  const word = choiceText(97).why;
  assert.match(word, /rule at pixel \(39, 7\).*intermediate symbols.*fixed source at pixel \(11, 44\)/);
  assert.match(word, /rule at pixel \(16, 23\).*required pattern.*\(11, 55\).*intermediate symbols/);
  const linked = choiceText(180).why;
  assert.match(linked, /model supplies.*from the result of the rule at pixel \(26, 9\).*input of the rule at pixel \(42, 9\)/);
  const final = choiceText(197).why;
  assert.match(final, /required symbol at pixel \(52, 21\).*fixed target at pixel \(15, 57\)/);
});
