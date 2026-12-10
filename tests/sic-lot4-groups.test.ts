import test from 'node:test';
import assert from 'node:assert/strict';
import { action, cellGroup, isReasoningClause, noun, renderSentence, renderTerm, site, termList } from '../src/sic/reasoning-english.ts';
test('unordered sets retain holes and order-sensitive paths keep each step',()=>{
  assert.equal(renderTerm(cellGroup(site(5,2),site(3,2),site(4,2))), 'row 2, columns 3–5');
  assert.equal(renderTerm(cellGroup(site(5,1),site(5,3),site(5,4),site(5,7))), 'column 5, row 1, column 5, rows 3–4, and column 5, row 7');
  for (const cells of [[site(1,1),site(1,1),site(1,2)],[site(1,1,'pixel'),site(1,2),site(1,3)]])
    assert.equal(renderTerm(cellGroup(...cells)), renderTerm(termList(...cells)));
  assert.doesNotMatch(renderTerm(termList(site(2,1),site(2,2),site(2,3))),/–/);
});
test('positive delays share an explicit anchor',()=>{
  const subject=noun('load'), object=noun('slot'), anchor=noun('shift',{article:'this'});
  for (const moves of [2,4]){
    const projection=action('reach',{subject,object,tense:'should',afterMoves:{moves,anchor}});
    assert.equal(isReasoningClause(projection),true);
    assert.equal(renderSentence(projection),moves+' moves after this shift, the load should reach the slot.');
    assert.equal(isReasoningClause({...projection,afterMoves:{moves:0,anchor}}),false);
  }
});
