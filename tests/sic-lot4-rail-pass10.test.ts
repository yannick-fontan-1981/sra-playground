import assert from 'node:assert/strict';
import test from 'node:test';
import { railTransferChoice, type RailChoiceFacts, type RailTransferEffect } from '../src/sic/choice-rail-transfer-rationale.ts';
import { isReasoningClause, renderSentence } from '../src/sic/reasoning-english.ts';

const cell = (col: number, row: number) => ({ col, row });
function scenario(right: boolean): RailChoiceFacts {
  const transfer = (col: number, row: number, fills = false, exposes = false): RailTransferEffect => ({
    source: cell(col, row), arm: cell(col, row + 1), destination: cell(col, row + 2), load: String(col), fills, exposes,
  });
  const trace = [transfer(2, 0), transfer(4, 0, false, true), transfer(6, 0), transfer(2, 2, true)];
  const before = { ...cell(right ? 1 : 3, 2), length: 5 }, after = { ...before, col: 2 };
  return {
    before, after, move: { train: 0, col: 2, rail: cell(right ? 9 : 0, 2), travel: 1 },
    grid: { x: 0, y: 0, pitch: 1 }, sourceBoard: { trains: [], arms: [], stock: [], rails: [] },
    selection: 'immediate', prediction: { transfers: 4, filled: 1, exposed: 1, disturbed: 0, arms: trace.map(e => e.arm) },
    effect: trace[1]!, transferTrace: trace, exposedSites: [trace[1]!.source], alternatives: [], continuation: null, retainedReturn: null,
  };
}
function read(f: RailChoiceFacts) {
  const c = railTransferChoice(f, ['initial']);
  assert.ok(isReasoningClause(c.expected));
  return renderSentence(c.expected!);
}
for (const right of [true, false]) test('Count transfers separately from endpoints and distinguish opposite slot changes, right=' + right, () => {
  const f = scenario(right), check = read(f);
  assert.match(check, right ? /rightward/ : /leftward/);
  assert.match(check, /1 rail cell.*rear at pixel \(3, 3\).*Expect 4 transfers.*a transferred load occupies the matching slot at pixel \(3, 5\) and the slot at pixel \(5, 1\) is visible/);
  assert.ok(check.length < 210);
  f.exposedSites = [cell(2, 4)];
  assert.doesNotMatch(read(f), /Expect 4 transfers/);
  f.exposedSites = [cell(4, 0)];
  f.prediction.transfers++;
  assert.doesNotMatch(read(f), /Expect 4 transfers/);
});
