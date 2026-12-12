import assert from 'node:assert/strict';
import test from 'node:test';
import { radialTurnChoiceRationale, type RadialTurnChoiceFacts } from '../src/sic/choice-radial-rationale.ts';
import { isReasoningClause, renderSentence } from '../src/sic/reasoning-english.ts';

test('an unmeasured turn can contrast the next mismatch on the same image, even across rows', () => {
  const sample: RadialTurnChoiceFacts = { point:[50,10],grid:[3,0],before:[1],target:[3],turn:null,
    completesLayout:false,projected:false,tileCount:16,selectedCell:3,unmatchedCells:[3,4,5,9,10,11,12,13,14],
    scanOrder:'rows_then_columns' };
  const read = (change:Partial<RadialTurnChoiceFacts>, evidence=['seen']) =>
    radialTurnChoiceRationale({...sample,...change}, evidence)!;
  const current = read({});
  assert.ok(isReasoningClause(current.clause));
  assert.match(renderSentence(current.clause), /first among 9 unmatched tiles\. The next mismatch is at row 2, column 1\./);
  assert.match(renderSentence(read({tileCount:9, grid:[0,1],unmatchedCells:[3,5]}).clause), /next mismatch is at row 2, column 3/);
  for (const uncertain of [read({},[]),read({projected:true}),read({tileCount:15}),read({grid:[0,1]}),
    read({unmatchedCells:[3]}),read({unmatchedCells:[2,3]}),read({unmatchedCells:[3,5,4]}),read({unmatchedCells:[3,16]})]) {
    assert.doesNotMatch(renderSentence(uncertain.clause), /next mismatch/);
    assert.match(renderSentence(uncertain.expected!), /downward opening.*clockwise.*upward opening.*counterclockwise/);
  }
});
