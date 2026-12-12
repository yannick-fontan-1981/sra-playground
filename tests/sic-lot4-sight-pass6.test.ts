import test from 'node:test';
import assert from 'node:assert/strict';
import { observeDirectionalReturn } from '../src/sic/directional-return.ts';
import { directProbeFinding } from '../src/sic/input-return.ts';
import { inputChoiceRationale } from '../src/sic/choice-input-rationale.ts';
import { readPreparedReturn, composePreparedReturn } from '../src/sic/prepared-return.ts';
import { pairedPassageChoice } from '../src/sic/choice-paired-passage-rationale.ts';
import { isReasoningClause, renderSentence } from '../src/sic/reasoning-english.ts';

function trial(before:number[][],after:number[][],command:number) {
  const probe='ACTION'+command;
  const comparison={probe,alternative:'ACTION5',criterion:'encounter_order',witnessedReturns:0,alternativeReturns:0,otherInputs:4};
  const choice={...inputChoiceRationale(comparison,0,null,undefined,['a']),capturedAt:{sequence:1,level:3,stepIndex:0,observationRef:'a'}};
  const r=observeDirectionalReturn({command,sessionId:'s',sequence:2,fromLevel:3,toLevel:3,
    nativeCheck:{family:'sic_public_input_exploration',observationRef:'b'}},before,after,false);
  const read=()=>directProbeFinding(choice,r,{before,after});
  return {read,r,choice};
}
const grid=()=>Array.from({length:18},()=>Array(18).fill(0));
function mark(rows:number[][],x:number,y:number,c:number){
  for (let j=y;j<y+2;j++) rows[j].fill(c,x,x+3);
}
test('the unique matching shape may shift against the command without establishing control',()=>{
  for(const [x,y,dx,dy,c,command,direction] of [[3,4,0,7,3,1,'7 pixels down'],[9,7,-5,0,6,4,'5 pixels left']]){
    const before=grid(),after=grid();mark(before,x,y,c);mark(after,x+dx,y+dy,c);
    const {read,r,choice}=trial(before,after,command);
    assert.ok(isReasoningClause(read()));const words=renderSentence(read());
    assert.ok(words.includes(direction));assert.match(words,/Direct control remains unconfirmed/);
    assert.match(renderSentence(choice.clause),/positions of the visible shapes.*test order ranks/i);
    r.sequence++;assert.equal(read(),undefined);r.sequence--;
    mark(after,12,10,c);assert.equal(read(),undefined);
    const duplicate=trial(before,after,command).read();
    if(duplicate) assert.doesNotMatch(renderSentence(duplicate),/matching shape/);
  }
});
test('a change of color only certifies the region and replacement',()=>{
  const before=grid(), after=grid();mark(before,4,6,4);mark(after,4,6,8);
  const {read}=trial(before,after,3);
  assert.match(renderSentence(read()),/6 .*pixels became .*between pixel \(5, 7\) and pixel \(7, 8\)/);
  assert.doesNotMatch(renderSentence(read()),/moved|transport/);
});
test('a stationary shape outside a predicted mark misses that mark',()=>{
  const f=readPreparedReturn({schema:'sic.preview-return.v1',beforeRef:'a',afterRef:'b',from:[4,4],
    indicated:[10,6],actual:[4,4],status:'contradicted',peers:0},'a','b');
  assert.match(renderSentence(composePreparedReturn(f)),/stayed in place.*did not cover the indicated position/);
});
test('the local cost may equal the first crossing without covering the full plan',()=>{
  const from={point:[3,2],color:7},to={point:[8,5],color:7};
  const facts={kind:'approach',actor:{point:[1,2],color:3},goal:{point:[12,4],color:8},neutral:false,
    switching:false,remainingVisits:1,confirmedPair:false,completeCoverage:false,rejected:[],routeLength:2,
    route:[{point:[2,2]},{point:[9,5],crossing:{from,to}}]};
  const read=()=>renderSentence(pairedPassageChoice(facts,[]).clause);
  assert.equal(read().split('2 moves').length,2);
  assert.doesNotMatch(read(),/complete plan|marked exit/);
  facts.completeCoverage=true;facts.routeLength=11;
  assert.match(read(),/2 moves.*complete plan.*11 moves.*exit/);
});

import { catalogueFinding } from '../src/sic/catalogue-and-rotation-return.ts';
test('a comparable image can leave two specifically located cards in contention',()=>{
  const cards=[{point:[3,4]},{point:[6,4]},{point:[9,4]}],cmd={action_ref:'ACTION3',data:{}};
  const choice={criterion:'catalogue.single.seek_distinguishing_view', capturedAt:{observationRef:'a'},
    facts:{selected:{candidates:[0,2],command:cmd},display:{cards,palette:1}}};
  const f={schema:'sic.catalogue-return.v1',comparable:true,officialProgress:false,mode:'single',
    strategy:'seek_distinguishing_view',beforeRef:'a',afterRef:'b',command:cmd,activeBefore:1,activeAfter:1,
    fieldBefore:[0,0,9,9],fieldAfter:[0,0,9,9],beforeCandidates:[0,2],afterCandidates:[0,2],backgroundsAfter:[0]};
  const read=()=>catalogueFinding({command:3,nativeCheck:{observationRef:'b',observationFacts:f}},choice);
  assert.ok(isReasoningClause(read()));
  assert.match(renderSentence(read()),/excluded no cards.*first card.*pixel \(4, 5\).*third card.*pixel \(10, 5\).*remain possible matches/);
  f.afterCandidates=[0,1];assert.equal(read(),undefined);
});
test('a non-directional test can address animation without promising a final change',()=>{
  const choice=inputChoiceRationale({probe:'ACTION5',alternative:'ACTION3',criterion:'encounter_order',
    witnessedReturns:0,alternativeReturns:0,otherInputs:7},0,null,undefined,['a']);
  assert.match(renderSentence(choice.clause),/whether Space can change the board or produce a visible response during the animation/);
});
