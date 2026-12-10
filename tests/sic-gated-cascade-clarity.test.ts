import assert from 'node:assert/strict';
import test from 'node:test';
import type { NativePoint } from '../src/logos-engine/v6-native-types.ts';
import { captureChoiceRationale } from '../src/sic/choice-rationale.ts';
import { isReasoningClause, renderSentence } from '../src/sic/reasoning-english.ts';
import { gatedCascadeChoice, cascadeIntentFromStep, measureCascadeReturn, readCascadeReturn, composeCascadeReturn,
  type CascadeIntent } from '../src/sic/gated-cascade-clarity.ts';

const beforeRef = 'cascade:epoch:1:revision:0:frame:0123456789abcdef';
const afterRef = 'cascade:epoch:1:revision:1:frame:fedcba9876543210';
const start: NativePoint = [2, 2], next: NativePoint = [2, 6], guard: NativePoint = [2, 10];
const branch: NativePoint[] = [[10, 2], [14, 2]], receivers: NativePoint[] = [[18, 2], [22, 2]];
const layout = { cells: [start, next, guard, ...branch, ...receivers], cursorColor: 9, roles: { focus: 9, source: 2, target: 5, tip: 3 } };
const cursor = [9, 9, 9, 9, 0, 9, 9, 9, 9];
const tile = (body: number, tip = 5) => Array.from({ length: 9 }, (_, i) => i === tip ? 3 : body);
const draw = (rows: number[][], point: NativePoint, pixels: readonly number[]) => {
  for (let i = 0; i < 9; i++) rows[point[1] + Math.floor(i / 3)]![point[0] + i % 3] = pixels[i]!;
};
const board = () => {
  const rows = Array.from({ length: 16 }, () => Array<number>(28).fill(0));
  draw(rows, start, cursor);
  for (const point of branch) draw(rows, point, tile(2));
  for (const point of receivers) draw(rows, point, tile(5));
  return rows;
};
const base: CascadeIntent = { kind: 'approach', command: 2, start, next, goal: { kind: 'guard', at: guard },
  junction: branch[1]!, competingLength: 1, routeLength: 2, pitch: 4, branch, guards: [guard], forcedJunction: false,
  targets: receivers.map(at => ({ at, state: 'standing' })), connection: null, covered: null, prior: null };
const advance: CascadeIntent = { ...base, kind: 'continue', command: 5, next: start, goal: null,
  prior: { ref: beforeRef, branch, other: [] } };
const text = (value: ReturnType<typeof measureCascadeReturn>) => { assert.ok(value); return renderSentence(composeCascadeReturn(value)); };

test('selection names the guard, junction, target and immediate landing before execution', () => {
  const choice = gatedCascadeChoice(base, { selectedStep: { at: next } }, [beforeRef]);
  assert.ok(captureChoiceRationale(choice, { observationRef: beforeRef, sequence: 0, level: 1, stepIndex: 0 }));
  assert.ok(isReasoningClause(choice.expected));
  assert.match(renderSentence(choice.clause), /guard at pixel \(3, 11\)/);
  assert.match(renderSentence(choice.clause), /junction at pixel \(15, 3\)/);
  assert.match(renderSentence(choice.clause), /target at pixel \(19, 3\)/);
  assert.match(renderSentence(choice.clause), /planned approach uses 2 commands/);
  assert.equal(renderSentence(choice.expected!), 'Check that the cursor reaches pixel (3, 7).');
  assert.deepEqual(cascadeIntentFromStep({ resolutionExplanation: { choice } }), base);
  assert.equal(cascadeIntentFromStep({}), undefined);
});

test('a cursor landing answers the pending guard approach; a wrong landing cannot authorize continuation', () => {
  const first = board(), second = board(); draw(second, start, Array<number>(9).fill(0)); draw(second, next, cursor);
  const choice = gatedCascadeChoice(base, {}, [beforeRef]), frozen = JSON.stringify(choice);
  const actual = measureCascadeReturn(base, layout, first, second, beforeRef, afterRef, true);
  assert.match(text(actual), /cursor reached pixel \(3, 7\)/);
  assert.match(text(actual), /can continue the approach toward the guard at pixel \(3, 11\)/);
  draw(second, next, Array<number>(9).fill(0)); draw(second, guard, cursor);
  const wrong = text(measureCascadeReturn(base, layout, first, second, beforeRef, afterRef, true));
  assert.match(wrong, /planned landing at pixel \(3, 7\) remains unconfirmed/);
  assert.doesNotMatch(wrong, /can continue|occupies the guard/);
  assert.equal(JSON.stringify(choice), frozen);
});

test('selection transfer requires both a changed cursor and unchanged physical pieces', () => {
  const first = board(), second = board();
  const inactive = [7, 7, 7, 7, 0, 7, 7, 7, 7];
  draw(first, next, inactive); draw(second, start, inactive); draw(second, next, cursor);
  const intent: CascadeIntent = { ...base, kind: 'focus', command: 6, next: start, goal: { kind: 'focus', at: next } };
  assert.match(text(measureCascadeReturn(intent, layout, first, second, beforeRef, afterRef, true)), /selection transferred to the piece at pixel \(3, 7\)/);
  draw(second, branch[0]!, tile(4));
  const ambiguous = text(measureCascadeReturn(intent, layout, first, second, beforeRef, afterRef, true));
  assert.match(ambiguous, /transfer of the selection remains unconfirmed/);
  assert.doesNotMatch(ambiguous, /stayed in place|transferred to/);
});

test('a branch change is located and does not imply activation at an unchanged target', () => {
  const first = board(), second = board(); draw(second, branch[0]!, tile(4));
  const actual = text(measureCascadeReturn(advance, layout, first, second, beforeRef, afterRef, true));
  assert.match(actual, /1 square changed on the planned branch/);
  assert.match(actual, /square at pixel \(11, 3\)/);
  assert.match(actual, /activation of the target at pixel \(19, 3\) remains unconfirmed/);
  assert.match(actual, /can test the activation.*next advance/);
  draw(second, receivers[0]!, tile(2));
  const activated = text(measureCascadeReturn(advance, layout, first, second, beforeRef, afterRef, true));
  assert.match(activated, /target at pixel \(19, 3\) showed the active appearance/);
  assert.match(activated, /activation of the target at pixel \(23, 3\) remains unconfirmed/);
  assert.doesNotMatch(activated, /target at pixel \(23, 3\) showed the active appearance/);
});

test('continuation uses current target states, including an already active target', () => {
  const intent: CascadeIntent = { ...advance, targets: [{ at: receivers[0]!, state: 'activated' }, { at: receivers[1]!, state: 'standing' }] };
  const choice = gatedCascadeChoice(intent, {}, [beforeRef]);
  assert.match(renderSentence(choice.clause), /target at pixel \(19, 3\) shows the active appearance/);
  assert.match(renderSentence(choice.expected!), /target at pixel \(23, 3\) shows the active appearance/);
  assert.doesNotMatch(renderSentence(choice.expected!), /pixel \(19, 3\)/);
  const complete = gatedCascadeChoice({ ...intent, targets: intent.targets.map(target => ({ ...target, state: 'activated' })) }, {}, [beforeRef]);
  assert.match(renderSentence(complete.expected!), /confirms the completion/);
  assert.doesNotMatch(renderSentence(complete.clause), /remaining receivers|3 remaining/);
});

test('a revealed direction supports only its exact next cell, and a missing arrow remains open', () => {
  const first = board(), second = board(); draw(second, start, tile(2)); draw(second, next, cursor);
  const intent: CascadeIntent = { ...base, kind: 'expose_link', covered: { at: start, next: [6, 2] } };
  assert.match(text(measureCascadeReturn(intent, layout, first, second, beforeRef, afterRef, true)), /connection at pixel \(3, 3\) points toward pixel \(7, 3\)/);
  assert.match(text(measureCascadeReturn(intent, layout, first, second, beforeRef, afterRef, true)), /supported the planned connection/);
  const skipped = { ...intent, covered: { at: start, next: [10, 2] as NativePoint } };
  assert.match(text(measureCascadeReturn(skipped, layout, first, second, beforeRef, afterRef, true)), /contradicted the planned connection/);
  draw(second, start, Array<number>(9).fill(0));
  const absent = text(measureCascadeReturn(intent, layout, first, second, beforeRef, afterRef, true));
  assert.match(absent, /direction of the connection.*remains unconfirmed/);
  assert.doesNotMatch(absent, /supported|contradicted/);
});

test('official completion without an old-level witness does not manufacture a target effect', () => {
  const actual = measureCascadeReturn(advance, layout, board(), null, beforeRef, afterRef, true, { level: 6, frameIndex: null });
  assert.match(text(actual), /SIC completed level 6/);
  assert.match(text(actual), /response of.*remains unconfirmed/);
  assert.doesNotMatch(text(actual), /showed the active|can test/);
  const second = board(); draw(second, receivers[0]!, tile(2));
  const witnessed = measureCascadeReturn(advance, layout, board(), second, beforeRef, afterRef, true, { level: 6, frameIndex: 2 });
  assert.match(text(witnessed), /target at pixel \(19, 3\) showed the active appearance/);
  assert.match(text(witnessed), /activation of the target at pixel \(23, 3\) remains unconfirmed/);
});

test('foreign, incomplete and malformed receipts stay unavailable', () => {
  const actual = measureCascadeReturn(base, layout, board(), board(), beforeRef, afterRef, false); assert.ok(actual);
  assert.equal(readCascadeReturn(actual, beforeRef, 'foreign'), undefined);
  assert.equal(readCascadeReturn({ ...actual, samples: actual.samples.slice(0, -1) }, beforeRef, afterRef), undefined);
  assert.equal(readCascadeReturn({ ...actual, samples: [{ ...actual.samples[0], after: [] }] }, beforeRef, afterRef), undefined);
  assert.equal(readCascadeReturn({ ...actual, samples: [...actual.samples, actual.samples[0]] }, beforeRef, afterRef), undefined);
  assert.equal(measureCascadeReturn(base, layout, board(), board().slice(0, 10), beforeRef, afterRef, false), undefined);
  const ragged = board(); ragged[4] = [];
  assert.equal(measureCascadeReturn(base, layout, board(), ragged, beforeRef, afterRef, false), undefined);
  const nonfinite = board(); nonfinite[4]![4] = NaN;
  assert.equal(measureCascadeReturn(base, layout, board(), nonfinite, beforeRef, afterRef, false), undefined);
});
