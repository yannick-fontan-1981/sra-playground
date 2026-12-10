import assert from 'node:assert/strict';
import test from 'node:test';
import { railTransferChoice, type RailChoiceFacts } from '../src/sic/choice-rail-transfer-rationale.ts';
import { captureChoiceRationale, choiceReasonClause } from '../src/sic/choice-rationale.ts';
import { isReasoningClause, renderSentence } from '../src/sic/reasoning-english.ts';

const ref = (revision: number) => `rail-test:epoch:3:revision:${revision}:frame:0123456789abcdef`;
const current = ref(17);
const at = { observationRef: current, sequence: 16, level: 3, stepIndex: 0 };
const facts: RailChoiceFacts = {
  grid: { x: 0, y: 0, pitch: 5 }, sourceBoard: { trains: [], arms: [], rails: [], stock: [] },
  before: { row: 2, col: 0, length: 3 }, after: { row: 2, col: 2, length: 3 },
  move: { train: 0, rail: { row: 2, col: 4 }, col: 2, travel: 2 }, selection: 'preparation',
  prediction: { filled: 0, exposed: 0, disturbed: 0, transfers: 1, arms: [{ row: 1, col: 3 }] },
  effect: null, alternatives: [],
  continuation: { purpose: 'fill', moves: [{ train: 1, rail: { row: 4, col: 5 }, col: 3, travel: 1 }],
    nextBefore: { row: 4, col: 2, length: 3 }, nextAfter: { row: 4, col: 3, length: 3 },
    terminalEffect: { source: { row: 2, col: 4 }, arm: { row: 3, col: 4 }, destination: { row: 4, col: 4 },
      load: '001001001', fills: true, exposes: false } },
  retainedReturn: null,
};

test('a preparation binds the current carrier, next shift and later transfer without claiming an observed success', () => {
  const choice = railTransferChoice(facts, [current]);
  assert.ok(isReasoningClause(choice.clause));
  assert.ok(choice.expected && isReasoningClause(choice.expected));
  assert.equal(choice.criterion, 'rail.prepare_later_transfer');
  const text = renderSentence(choice.clause);
  assert.match(text, /no available alignment projects a filled slot/i);
  assert.match(text, /next move should move the carrier/i);
  assert.match(text, /projected transfer at pixel \(23, 18\) should move the load/i);
  assert.match(text, /matching slot at pixel \(23, 23\)/i);
  assert.doesNotMatch(text, /completed|was filled|confirmed/i);
  const changed = railTransferChoice({ ...facts, continuation: { ...facts.continuation!,
    nextAfter: { ...facts.continuation!.nextAfter, col: 4 } } }, [current]);
  assert.notEqual(renderSentence(changed.clause), text);
  assert.deepEqual(choice.facts.continuation, facts.continuation);
});

test('the selected ranking criterion is preserved instead of always claiming the shortest shift', () => {
  const otherMove = { train: 1, rail: { row: 4, col: 4 }, col: 1, travel: 3 };
  const base = { ...facts, selection: 'immediate' as const, continuation: null,
    prediction: { ...facts.prediction, filled: 1, exposed: 1, disturbed: 0, transfers: 2 },
    effect: facts.continuation!.terminalEffect };
  const rival = { filled: 1, exposed: 1, disturbed: 0, transfers: 2, move: otherMove };
  const cases = [
    [{ ...rival, filled: 0 }, 'fill_more_slots'],
    [{ ...rival, exposed: 0 }, 'expose_more_slots'],
    [{ ...rival, disturbed: 1 }, 'preserve_placed_loads'],
    [{ ...rival, transfers: 1 }, 'prefer_more_transfers'],
    [rival, 'prefer_shorter_shift'],
    [{ ...rival, move: { ...otherMove, travel: 2 } }, 'retain_search_order'],
  ] as const;
  for (const [alternative, criterion] of cases) {
    const choice = railTransferChoice({ ...base, alternatives: [alternative] }, [current]);
    assert.equal(choice.criterion, 'rail.' + criterion);
    assert.ok(isReasoningClause(choice.clause), criterion);
    assert.deepEqual((choice.facts.alternatives as unknown[])[0], alternative);
  }
});

test('Check distinguishes carrying loads unchanged from placing a load and uncovering a slot', () => {
  const unchanged = railTransferChoice({ ...facts, continuation: null,
    prediction: { ...facts.prediction, transfers: 0 } }, [current]);
  assert.match(renderSentence(unchanged.expected!), /each load stays unchanged on its carrier/i);
  assert.doesNotMatch(renderSentence(unchanged.expected!), /predicts a transfer/i);
  const effect = { ...facts.continuation!.terminalEffect!, fills: false, exposes: true };
  const uncover = railTransferChoice({ ...facts, effect, continuation: null }, [current]);
  const check = renderSentence(uncover.expected!);
  assert.match(check, /load occupies the receiving position/i);
  assert.match(check, /slot at pixel \(23, 13\) is visible/i);
  assert.doesNotMatch(check, /completed|confirmed/i);
  assert.match(check, /model predicts a transfer at pixel \(18, 8\)/i);
});

test('a retained route cites the preceding actual action and rejects future evidence', () => {
  const choice = railTransferChoice({ ...facts, selection: 'retained', retainedReturn: current }, [current]);
  const captured = captureChoiceRationale(choice, at);
  assert.ok(captured);
  assert.match(renderSentence(choiceReasonClause(captured)), /return of action 16 confirmed the predicted placement/i);
  const future = railTransferChoice({ ...facts, selection: 'retained', retainedReturn: ref(18) }, [current, ref(18)]);
  assert.equal(captureChoiceRationale(future, at), undefined);
});

test('a selected certificate is frozen before later facts or outcomes can change', () => {
  const changed = structuredClone(facts);
  const choice = railTransferChoice(changed, [current]);
  const text = renderSentence(choice.clause);
  changed.move.travel = 99;
  changed.continuation!.terminalEffect!.destination.col = 99;
  assert.equal(renderSentence(choice.clause), text);
  assert.equal((choice.facts.move as { travel: number }).travel, 2);
});

test('a restored continuation without the earlier return does not invent a confirmation', () => {
  const choice = railTransferChoice({ ...facts, selection: 'retained', retainedReturn: null }, [current]);
  assert.equal(choice.criterion, 'rail.continue_available_route');
  assert.doesNotMatch(renderSentence(choice.clause), /confirmed|earlier action/i);
  assert.ok(captureChoiceRationale(choice, at));
});
