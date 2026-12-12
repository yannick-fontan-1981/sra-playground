import assert from 'node:assert/strict';
import test from 'node:test';
import { railTransferChoice, type RailChoiceFacts, type RailTransferEffect } from '../src/sic/choice-rail-transfer-rationale.ts';
import { isReasoningClause, renderSentence } from '../src/sic/reasoning-english.ts';

const cell = (col: number, row: number) => ({ col, row });
const change = (col: number, row: number, load: string, fills = false): RailTransferEffect => ({
  source: cell(col, row), arm: cell(col, row + 1), destination: cell(col, row + 2), fills, exposes: false, load,
});
const step = (row: number) => ({ train: row, rail: cell(5, row), col: 2, travel: 1 });
const base = (): RailChoiceFacts => {
  const before = { ...cell(1, 2), length: 3 }, after = { ...before, col: 2 };
  const delivery = change(3, 6, 'a', true);
  return {
    grid: { x: 0, y: 0, pitch: 1 }, sourceBoard: { trains: [], arms: [], stock: [], rails: [] },
    before, after, move: step(2), selection: 'retained', prediction: {
      transfers: 4, arms: [cell(1, 1)], filled: 0, exposed: 0, disturbed: 0,
    },
    transferTrace: [change(1, 0, 'a'), change(3, 2, 'a'), change(3, 0, 'a'), change(3, 4, 'a')],
    alternatives: [], effect: null, retainedReturn: 'previous',
    continuation: { purpose: 'fill', moves: [step(8)], nextBefore: { ...before, row: 8 },
      nextAfter: { ...after, row: 8 }, nextTransfers: [delivery], terminalEffect: delivery },
  };
};
function describe(facts: RailChoiceFacts) {
  const choice = railTransferChoice(facts, ['previous']);
  assert.ok(isReasoningClause(choice.clause) && isReasoningClause(choice.expected));
  assert.deepEqual(choice.facts.transferTrace, facts.transferTrace);
  return { why: renderSentence(choice.clause), check: renderSentence(choice.expected!) };
}

test('The final slot leads the relay while the immediate check counts transfers and tests settled receivers', () => {
  const f = base(), result = describe(f);
  assert.match(result.why, /1 move after this shift.*matching slot at pixel \(4, 9\).*This shift should bring a load from pixel \(4, 3\) to pixel \(4, 7\)/);
  assert.match(result.check, /4 transfers.*receivers at pixel \(2, 3\), pixel \(4, 7\), and pixel \(4, 3\) are occupied/);
  assert.doesNotMatch(result.check, /matching slot|\(4, 9\)/);
  // A different load or a moving source does not support the shortcut.
  f.continuation!.terminalEffect!.load = 'b';
  assert.doesNotMatch(describe(f).why, /This shift should bring/);
  f.continuation!.terminalEffect!.load = 'a';
  f.continuation!.moves[0] = step(6);
  assert.doesNotMatch(describe(f).why, /This shift should bring/);
});

test('Preparing a relay does not bring its transfers forward to the current command', () => {
  const f = base();
  f.continuation!.moves.unshift(step(2));
  f.continuation!.nextTransfers = f.transferTrace;
  f.transferTrace = [];
  f.selection = 'preparation';
  f.prediction.transfers = 0;
  f.prediction.arms = [];
  const result = describe(f);
  assert.match(result.why, /2 moves after this shift.*matching slot.*next move should bring a load/);
  assert.match(result.check, /each load keeps its place/);
  assert.doesNotMatch(result.check, /receiver|matching slot/);
});

test('Equal counts justify the shorter shift but do not imply equal receiver locations', () => {
  const f = base();
  f.selection = 'immediate';
  f.continuation = null;
  f.transferTrace!.at(-1)!.fills = true;
  f.prediction.filled = 1;
  f.alternatives = [{ ...f.prediction, move: { ...step(2), travel: 3 } }];
  const result = describe(f);
  assert.match(result.why, /^The load .*matching slot .*Both alignments project 1 filled slot.*requires 1 cell.*requires 3 cells/);
  assert.doesNotMatch(result.why, /same effects/);
  assert.match(result.check, /transferred load occupies the matching slot/);
  f.alternatives[0]!.filled = 0;
  assert.doesNotMatch(describe(f).why, /Both alignments project|requires 1 cell/);
});

test('A relay that will immediately refill its source introduces the supply before the later delivery', () => {
  const f = base();
  const next = f.continuation!.nextTransfers!;
  next.push(change(3, 4, 'b'));
  const result = describe(f);
  assert.match(result.why, /This shift should bring a load from pixel \(4, 3\) to pixel \(4, 7\)\. 1 move after this shift.*from pixel \(4, 7\) to the matching slot at pixel \(4, 9\)/);
  assert.doesNotMatch(result.check, /matching slot|\(4, 9\)/);
  next[1]!.destination.col++;
  assert.match(describe(f).why, /matching slot.*This shift should bring/);
});
