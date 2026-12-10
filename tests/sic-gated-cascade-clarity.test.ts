import assert from 'node:assert/strict';
import test from 'node:test';
import type { NativePoint } from '../src/logos-engine/v6-native-types.ts';
import { captureChoiceRationale } from '../src/sic/choice-rationale.ts';
import { isReasoningClause, renderSentence } from '../src/sic/reasoning-english.ts';
import { cascadeRelayBasis } from '../src/sic/gated-cascade.ts';
import { gatedCascadeChoice, cascadeIntentFromStep, measureCascadeReturn, readCascadeReturn, composeCascadeReturn, cascadeSelectionTransfer,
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

test('covered-link approach keeps the measured incoming edge and distinguishes its unobserved continuation', () => {
  const intent: CascadeIntent = { ...base, kind: 'contact', goal: { kind: 'contact', at: guard },
    covered: { at: guard, incoming: next, next: [6, 10] }, routeLength: 2 };
  const choice = gatedCascadeChoice(intent, {}, [beforeRef]);
  const why = renderSentence(choice.clause);
  assert.match(why, /connection at pixel \(3, 7\) points into the square at pixel \(3, 11\)/);
  assert.match(why, /may cover a connection/);
  assert.match(why, /may point toward pixel \(7, 11\)/);
  assert.match(why, /planned approach uses 2 commands/);
  const reveal = gatedCascadeChoice({ ...intent, kind: 'expose_link', start: guard, next, routeLength: 1 }, {}, [beforeRef]);
  assert.match(renderSentence(reveal.expected!), /cursor reaches pixel \(3, 7\)/);
  assert.match(renderSentence(reveal.expected!), /connection at pixel \(3, 11\) points toward pixel \(7, 11\)/);
  assert.doesNotMatch(renderSentence(reveal.clause), /cursor covers the connection/);
});

test('control of the covered piece is linked to inspecting its possible direction, not to an already confirmed link', () => {
  const intent: CascadeIntent = { ...base, kind: 'contact', goal: { kind: 'contact', at: guard },
    covered: { at: guard, incoming: next, next: [6, 10] }, shortestApproach: true };
  const why = renderSentence(gatedCascadeChoice(intent, {}, [beforeRef]).clause);
  assert.match(why, /needs the control of the piece with an outline at pixel \(3, 11\) to move it away to test the direction of the possible connection at pixel \(3, 11\)/);
  assert.match(why, /shortest approach uses 2 commands on the measured grid/);
  assert.doesNotMatch(why, /revealed the connection|connection points toward/);
  const otherPiece = renderSentence(gatedCascadeChoice({ ...intent, goal: { kind: 'contact', at: next }, shortestApproach: false }, {}, [beforeRef]).clause);
  assert.doesNotMatch(otherPiece, /move it away|shortest/);
  assert.match(otherPiece, /planned approach uses 2 commands/);
});

test('only the selected measured relay identity links control to its gap or shared junction', () => {
  const preparedRelay = { at: guard, incoming: [start], outgoing: [[6, 10] as NativePoint], shared: false };
  const intent: CascadeIntent = { ...base, kind: 'contact', goal: { kind: 'contact', at: next }, preparedRelay,
    relayPiece: { at: next, mark: 0, guardMark: 5 } };
  const why = renderSentence(gatedCascadeChoice(intent, {}, [beforeRef]).clause);
  assert.match(why, /control of the piece with an outline at pixel \(3, 7\) to move it to the gap at pixel \(3, 11\)/);
  assert.match(why, /relay at pixel \(3, 11\) would carry the arrival from pixel \(3, 3\) to pixel \(7, 11\)/);
  const shared = renderSentence(gatedCascadeChoice({ ...intent, kind: 'focus', command: 6,
    preparedRelay: { ...preparedRelay, shared: true, outgoing: [start, [6, 10]] } }, {}, [beforeRef]).clause);
  assert.match(shared, /move it to the junction at pixel \(3, 11\)/);
  assert.match(shared, /may reach both branches/);
  for (const relayPiece of [undefined, { at: start, mark: 0, guardMark: 5 }, { at: next, mark: 5, guardMark: 5 }]) {
    const unknown = renderSentence(gatedCascadeChoice({ ...intent, relayPiece }, {}, [beforeRef]).clause);
    assert.doesNotMatch(unknown, /move it to the gap|would carry the arrival/);
  }
});

test('relay identity in a return must bind the chosen piece and its actually measured center', () => {
  const first = board(), second = board(), inactive = [7, 7, 7, 7, 0, 7, 7, 7, 7];
  draw(first, next, inactive); draw(second, start, inactive); draw(second, next, cursor);
  const intent: CascadeIntent = { ...base, kind: 'contact', goal: { kind: 'contact', at: next },
    preparedRelay: { at: guard, incoming: [start], outgoing: [[6, 10]], shared: false },
    relayPiece: { at: next, mark: 0, guardMark: 5 } };
  const measured = measureCascadeReturn(intent, layout, first, second, beforeRef, afterRef, true); assert.ok(measured);
  assert.equal(readCascadeReturn({ ...measured, intent: { ...intent, relayPiece: { ...intent.relayPiece!, at: start } } }, beforeRef, afterRef), undefined);
  assert.equal(readCascadeReturn({ ...measured, intent: { ...intent, relayPiece: { ...intent.relayPiece!, mark: 4 } } }, beforeRef, afterRef), undefined);
  assert.equal(readCascadeReturn({ ...measured, intent: { ...intent, relayPiece: { ...intent.relayPiece!, mark: 5 } } }, beforeRef, afterRef), undefined);
  const withoutOutline = { ...measured, samples: measured.samples.map(sample =>
    sample.at[0] === next[0] && sample.at[1] === next[1] ? { ...sample, before: tile(0) } : sample) };
  assert.equal(readCascadeReturn(withoutOutline, beforeRef, afterRef), undefined);
});

test('launch cites the actual reveal and keeps relay placement; a foreign reveal is not established', () => {
  const intent: CascadeIntent = { ...advance, revealed: { at: branch[0]!, next: branch[1]!, ref: beforeRef },
    preparedRelay: { at: guard, incoming: [start], outgoing: [next], shared: false } };
  const choice = gatedCascadeChoice(intent, {}, [beforeRef]);
  const why = renderSentence(choice.clause);
  assert.match(why, /earlier move revealed the connection at pixel \(11, 3\)/);
  assert.match(why, /points toward pixel \(15, 3\)/);
  assert.match(why, /relay at pixel \(3, 11\) would carry the arrival from pixel \(3, 3\) to pixel \(3, 7\)/);
  const foreign = gatedCascadeChoice({ ...intent, revealed: { ...intent.revealed!, ref: 'unbound' } }, {}, [beforeRef]);
  assert.doesNotMatch(renderSentence(foreign.clause), /earlier move revealed/);
});

test('the shared relay retains only measured outgoing branches and the straight plan retains its junction neighbor', () => {
  const shared = cascadeRelayBasis({ pitch: 4, setup: { preparation: { reveal: null, setup: {
    gap: next, route: [start, next, guard, [6, 6]], guards: [], sharedJunctions: [next], forceJunction: true } },
    tiles: [{ at: start, direction: [0, 1] }, { at: next, junction: true }, { at: guard, direction: [0, 1] },
      { at: [6, 6], direction: [1, 0] }, { at: [6, 10], direction: [1, 0] }] } });
  assert.deepEqual(shared, { at: next, incoming: [start], outgoing: [guard, [6, 6]], shared: true });
  const choice = gatedCascadeChoice({ ...base, kind: 'relay', goal: { kind: 'relay', at: next }, preparedRelay: shared }, {}, [beforeRef]);
  assert.match(renderSentence(choice.clause), /both branches through the connection at pixel \(3, 11\) and the connection at pixel \(7, 7\)/);
  const single = cascadeRelayBasis({ pitch: 4, setup: { preparation: { reveal: null, setup: {
    gap: next, route: [start, next, guard], guards: [] } }, tiles: [{ at: start, junction: true }, { at: next }, { at: guard, direction: [0, 1] }] } });
  assert.deepEqual(single, { at: next, incoming: [start], outgoing: [guard], shared: false });
});

test('contact transfers selection while leaving the prior piece on its guard; movement cannot pass as selection', () => {
  const first = board(), second = board(), inactive = [7, 7, 7, 7, 0, 7, 7, 7, 7];
  draw(first, next, inactive); draw(second, start, inactive); draw(second, next, cursor);
  const intent: CascadeIntent = { ...base, kind: 'contact', goal: { kind: 'contact', at: next }, guards: [start], contactGuard: start };
  const facts = measureCascadeReturn(intent, layout, first, second, beforeRef, afterRef, true); assert.ok(facts);
  assert.deepEqual(cascadeSelectionTransfer(facts), { from: start, to: next });
  assert.equal(cascadeSelectionTransfer({ ...facts, intent: { ...intent, start: guard } }), undefined);
  const actual = text(facts);
  assert.match(actual, /selection transferred to the piece at pixel \(3, 7\)/);
  assert.match(actual, /pieces stayed in place/);
  assert.match(actual, /earlier piece stayed at the guard at pixel \(3, 3\)/);
  assert.doesNotMatch(actual, /occupies the piece/);
  draw(second, start, Array<number>(9).fill(0));
  const moved = text(measureCascadeReturn(intent, layout, first, second, beforeRef, afterRef, true));
  assert.match(moved, /transfer of the selection remains unconfirmed/);
  assert.doesNotMatch(moved, /pieces stayed|selection transferred/);
});

test('clearing a route reports departure only when the actual former square loses its piece', () => {
  const first = board(), second = board(); draw(second, start, tile(2)); draw(second, next, cursor);
  const intent: CascadeIntent = { ...base, kind: 'clear_route', goal: { kind: 'clear_route', at: next }, branch: [start, ...branch] };
  const actual = text(measureCascadeReturn(intent, layout, first, second, beforeRef, afterRef, true));
  assert.match(actual, /cursor left the planned route at pixel \(3, 3\)/);
  assert.doesNotMatch(actual, /occupies the route/);
  draw(second, start, [7, 7, 7, 7, 0, 7, 7, 7, 7]);
  const blocked = text(measureCascadeReturn(intent, layout, first, second, beforeRef, afterRef, true));
  assert.match(blocked, /clearance of the planned route remains unconfirmed/);
  assert.doesNotMatch(blocked, /left the planned route/);
});

test('partial winning frames retain the active target that lost its outline and leave the group rule unresolved', () => {
  const first = board(), second = board(); draw(first, receivers[0]!, tile(2)); draw(second, receivers[0]!, Array<number>(9).fill(0));
  const intent: CascadeIntent = { ...advance, targets: [{ at: receivers[0]!, state: 'activated' }, { at: receivers[1]!, state: 'standing' }] };
  const actual = text(measureCascadeReturn(intent, layout, first, second, beforeRef, afterRef, true, { level: 4, frameIndex: 2 }));
  assert.match(actual, /target at pixel \(19, 3\) showed the active appearance before the command/);
  assert.match(actual, /target at pixel \(19, 3\) lost its outline/);
  assert.doesNotMatch(actual, /activation of the target at pixel \(19, 3\) remains unconfirmed/);
  assert.match(actual, /exact condition of the completion of the group remains unconfirmed/);
  assert.doesNotMatch(actual, /target at pixel \(23, 3\) showed/);
  draw(second, receivers[0]!, tile(2)); draw(second, receivers[1]!, tile(2));
  const all = text(measureCascadeReturn(intent, layout, first, second, beforeRef, afterRef, true, { level: 4, frameIndex: 2 }));
  assert.doesNotMatch(all, /exact condition.*unconfirmed/);
});
