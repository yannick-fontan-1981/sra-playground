import assert from 'node:assert/strict';
import test from 'node:test';
import { captureChoiceRationale } from '../src/sic/choice-rationale.ts';
import { radialTurnChoiceRationale, type RadialTurnChoiceFacts } from '../src/sic/choice-radial-rationale.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';

const current = 'radial-clarity:epoch:1:revision:4:frame:abcdef02';
const earlier = 'radial-clarity:epoch:1:revision:3:frame:abcdef01';
const evidence = [current, earlier];
const at = { observationRef: current, sequence: 3, level: 1, stepIndex: 0 };
const base: RadialTurnChoiceFacts = {
  point: [16, 28], grid: [1, 1], before: [0, 1], target: [1, 2], turn: null,
  completesLayout: false, tileCount: 9, selectedCell: 4, unmatchedCells: [4, 6, 8], scanOrder: 'rows_then_columns',
};
function read(facts: RadialTurnChoiceFacts = base, refs = evidence) {
  const choice = radialTurnChoiceRationale(facts, refs);
  assert.ok(choice);
  const captured = captureChoiceRationale(choice, at);
  assert.ok(captured, 'The source facts must produce a capturable typed certificate');
  assert.ok(captured.expected, 'Why and Check are captured independently before this click returns');
  return { choice, captured, why: renderSentence(captured.clause), expected: renderSentence(captured.expected) };
}

test('the first asymmetric turn locates the tile, retains scan priority and separates both predicted returns', () => {
  const { why, expected, captured } = read();
  assert.match(why, /^Test a quarter turn of the tile at row 2, column 2 with Click at pixel \(17, 29\)\./);
  assert.match(why, /This tile has an upward opening and a rightward opening\./);
  assert.match(why, /direction of the rotation is unknown/);
  assert.match(why, /connected layout needs a rightward opening and a downward opening/);
  assert.match(why, /scan ranks this tile first among 3 unmatched tiles/);
  assert.match(expected, /rightward opening and a downward opening if it rotates 1 quarter turn in the clockwise direction/);
  assert.match(expected, /upward opening and a leftward opening if it rotates 1 quarter turn in the counterclockwise direction/);
  assert.match(expected, /Compare the returned openings with these predictions/);
  assert.match(expected, /other tiles keep their openings/);
  assert.doesNotMatch(why, /confirmed|connects|completed/);
  assert.deepEqual(captured.facts.unmatchedCells, [4, 6, 8]);
  assert.deepEqual(captured.evidence, evidence);
});

test('a symmetric tile cannot falsely establish clockwise versus counterclockwise rotation', () => {
  const { expected, why } = read({ ...base, before: [0, 2], target: [1, 3] });
  assert.equal((expected.match(/rightward opening and a leftward opening/g) ?? []).length, 2);
  assert.match(expected, /direction of the rotation would stay unclear/);
  assert.doesNotMatch(why, /confirmed|measured/);
});

test('a known turn names its earlier witness and keeps the projected continuation conditional', () => {
  const { why, expected, captured } = read({
    ...base, before: [0, 1, 2], target: [1, 2, 3], turn: 1, rotationProofRef: current, predicted: [1, 2, 3], projected: true,
  });
  assert.match(why, /retained plan predicts that this tile has/);
  assert.match(why, /return of action 3 confirmed a clockwise rotation/);
  assert.match(why, /this turn should supply a rightward opening, a downward opening, and a leftward opening/);
  assert.match(why, /predicted orientation matches the planned orientation of this tile/);
  assert.match(expected, /Check that the tile at row 2, column 2 has a rightward opening, a downward opening, and a leftward opening/);
  assert.equal(captured.facts.clicksToTarget, 1);
  assert.doesNotMatch(why, /completed level|connect all/);
});

test('an intermediate orientation does not masquerade as the planned orientation or the final connection', () => {
  const { why, expected, captured } = read({ ...base, before: [0], target: [2], turn: 1, rotationProofRef: current, predicted: [1] });
  assert.match(why, /should supply a rightward opening/);
  assert.match(why, /planned layout needs a downward opening/);
  assert.match(why, /planned orientation of this tile requires 2 clicks from the current orientation of this tile/);
  assert.match(expected, /has a rightward opening/);
  assert.doesNotMatch(expected, /has a downward opening/);
  assert.doesNotMatch(why, /orientation matches|connect all/);
  assert.equal(captured.facts.clicksToTarget, 2);
});

test('the last turn keeps connection prospective and gives a local check before official completion', () => {
  const { why, expected } = read({
    ...base, point: [42, 48], grid: [3, 4], before: [0], target: [1], turn: 1, rotationProofRef: current, predicted: [1],
    completesLayout: true, tileCount: 25, selectedCell: 23, unmatchedCells: [23],
  });
  assert.match(why, /Rotate the tile at row 5, column 4 with Click at pixel \(43, 49\)/);
  assert.match(why, /This turn should connect all 25 tiles/);
  assert.match(expected, /tile at row 5, column 4 has a rightward opening/);
  assert.match(expected, /other tiles keep their openings/);
  assert.doesNotMatch(why, /completed|winning animation|scan ranks/);
});

test('relocating the same opening pattern and reversing the measured command changes the explanation', () => {
  const { why, expected } = read({
    ...base, grid: [4, 1], point: [42, 18], turn: 3, rotationProofRef: current, before: [0, 1], target: [0, 3], predicted: [0, 3],
  });
  assert.match(why, /row 2, column 5 with Click at pixel \(43, 19\)/);
  assert.match(why, /confirmed a counterclockwise rotation/);
  assert.match(expected, /upward opening and a leftward opening/);
  assert.doesNotMatch(why, /pixel \(17, 29\)/);
});

test('priority is not invented for a tile that is not the source scan first mismatch', () => {
  const { why } = read({ ...base, unmatchedCells: [1, 4, 8] });
  assert.doesNotMatch(why, /scan ranks/);
});

test('a future observation cannot certify either the reason or the expected openings', () => {
  const future = 'radial-clarity:epoch:1:revision:5:frame:abcdef03';
  const choice = radialTurnChoiceRationale({ ...base, turn: 1, rotationProofRef: future, predicted: [1, 2] }, [future]);
  assert.ok(choice);
  assert.equal(captureChoiceRationale(choice, at), undefined);
});

test('an intervening observation is not relabeled as the return that measured the rotation', () => {
  const { why, captured } = read({ ...base, turn: 1, rotationProofRef: earlier, predicted: [1, 2] });
  assert.match(why, /return of the earlier action confirmed a clockwise rotation/);
  assert.doesNotMatch(why, /return of action 3/);
  assert.equal(captured.facts.rotationProofRef, earlier);
  assert.equal(radialTurnChoiceRationale({ ...base, turn: 1, predicted: [1, 2] }, evidence), undefined);
  assert.equal(radialTurnChoiceRationale({ ...base, turn: 1, rotationProofRef: earlier, predicted: [1, 2] }, [current]), undefined);
});


test('the last unmatched tile keeps the current click inside the total and does not invent a ranking among one', () => {
  const { why, expected, captured } = read({
    ...base, before: [3], target: [2], turn: 1, rotationProofRef: current, predicted: [0],
    selectedCell: 8, unmatchedCells: [8],
  });
  assert.match(why, /planned orientation of this tile requires 3 clicks from the current orientation of this tile/);
  assert.match(why, /1 tile remains unmatched/);
  assert.doesNotMatch(why, /first among 1|connect all|orientation matches/);
  assert.match(expected, /has an upward opening/);
  assert.equal(captured.facts.clicksToTarget, 3);
});
