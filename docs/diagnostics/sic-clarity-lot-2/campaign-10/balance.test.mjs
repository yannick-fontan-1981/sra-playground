import test from 'node:test';
import assert from 'node:assert/strict';
import { captureChoiceRationale } from '../../../../src/sic/choice-rationale.ts';
import { receptionClarityChoice } from '../../../../src/sic/choice-reception-clarity.ts';
import { checkBalanceReading } from '../../../../src/sic/check-balance-reading.ts';

const ref = 'balance:epoch:2:revision:7:frame:abcd';
const palette = ['#FFFFFF','#CCCCCC','#999999','#666666','#333333','#000000',
  '#E53AA3','#FF7BCC','#F93C31','#1E93FF','#88D8F1','#FFDC00','#FF851B','#921231','#4FCC30','#A356D6'];
function sample(loss = true, transform = p => p, shade = x => x) {
  const [a,b,d,other,actor] = [[1,2],[2,2],[3,2],[6,3],[2,4]].map(transform);
  const changes = [
    {before:{pos:b,color:shade(9)},after:{pos:a,color:shade(9)},requiredColor:shade(9)},
    {before:{pos:d,color:shade(9)},after:{pos:b,color:shade(9)},requiredColor:shade(9)},
  ];
  if (loss) changes.push({before:{pos:other,color:shade(14)},after:{pos:other,color:shade(15)},requiredColor:shade(14)});
  const facts = {command:'ACTION6',actor,kind:'exposure',measured:true,
    exposure:{filledBefore:loss?2:1,filledAfter:2,total:4,newMatches:[a],lostMatches:loss?[other]:[],
      moved:[a],recolored:loss?[other]:[],restoresAll:true,continuedFrom:ref,
      beforeFacing:0,afterFacing:6,beforeActor:actor,afterActor:actor}};
  return captureChoiceRationale(receptionClarityChoice(facts,[ref],{changes,controlPoint:transform([7,5])}),
    {observationRef:ref,level:2,sequence:6,stepIndex:0});
}

test('projected gains, preserved occupancy and loss remain distinct before the command', () => {
  const c = sample(), before = JSON.stringify(c);
  const text = checkBalanceReading(c,palette,'expectation');
  assert.ok(text);
  assert.match(text,/blue at row 3, column 2 \(gains a match\)/);
  assert.match(text,/blue at row 3, column 3 \(keeps its match\)/);
  assert.match(text,/purple at row 4, column 7 \(loses its green match\)/);
  assert.match(text,/No piece should remain at row 3, column 4/);
  assert.match(text,/Expect 2 of 4 receivers matched/);
  assert.doesNotMatch(text,/moved|confirmed|completed|victory|next action/i);
  assert.equal(JSON.stringify(c),before);
  assert.equal(checkBalanceReading(c,palette,'reason'),undefined);
});

test('the same relation transfers to shifted and transposed sites and different colors', () => {
  const shift = checkBalanceReading(sample(false,p=>[p[0]+4,p[1]+7]),palette,'expectation');
  assert.match(shift,/blue at row 10, column 6 \(gains a match\)/);
  assert.match(shift,/blue at row 10, column 7 \(keeps its match\)/);
  const turn = checkBalanceReading(sample(true,p=>[p[1]+2,p[0]+3],x=>({9:8,14:11,15:10})[x]),palette,'expectation');
  assert.match(turn,/red at row 5, column 5 \(gains a match\)/);
  assert.match(turn,/red at row 6, column 5 \(keeps its match\)/);
  assert.match(turn,/cyan at row 10, column 6 \(loses its yellow match\)/);
});

test('an unmatched occupied receiver keeps its required color in the check', () => {
  const c = sample(false), f = structuredClone(c.facts);
  f.display.changes.push({before:{pos:[5,3],color:14},after:{pos:[5,3],color:15},requiredColor:8});
  f.exposure.recolored.push([5,3]);
  const next = captureChoiceRationale(receptionClarityChoice(f,c.evidence,f.display),c.capturedAt);
  assert.match(checkBalanceReading(next,palette,'expectation'),/purple at row 4, column 6 \(receiver needs red\)/);
});

test('a stable match outside the changed sites is retained in the final balance', () => {
  const c = sample(), f = structuredClone(c.facts);
  f.exposure.filledBefore++; f.exposure.filledAfter++;
  const next = captureChoiceRationale(receptionClarityChoice(f,c.evidence,f.display),c.capturedAt);
  assert.match(checkBalanceReading(next,palette,'expectation'),/The other 1 match should remain/);
  assert.match(checkBalanceReading(next,palette,'expectation'),/Expect 3 of 4 receivers matched/);
});

test('reject missing or contradictory bindings instead of rounding them into the balance', () => {
  for (const alter of [
    c=>{c.facts.exposure.newMatches.push([2,2]);},
    c=>{c.facts.exposure.lostMatches=[];},
    c=>{c.facts.exposure.recolored=[];},
    c=>{c.facts.exposure.moved=[];},
    c=>{c.facts.exposure.filledAfter=3;},
    c=>{c.facts.display.changes[0].after.pos=[2,2];},
    c=>{delete c.facts.display.changes[0].requiredColor;},
    c=>{c.facts.display.startComparison={misses:1,tested:1,commands:2,targets:[[1,2]]};},
    c=>{c.expected=undefined;},
    c=>{c.clause={kind:'sentences',clauses:[]};},
    c=>{c.evidence=[];},
    c=>{c.facts.exposure.continuedFrom='balance:epoch:2:revision:8:frame:future';},
    c=>{c.continuation={matched:true};},
  ]) {
    const c = sample(); alter(c);
    assert.equal(checkBalanceReading(c,palette,'expectation'),undefined,String(alter));
  }
  assert.equal(checkBalanceReading(sample(),[],'expectation'),undefined);
});
