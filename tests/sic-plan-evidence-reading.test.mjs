import assert from 'node:assert/strict';
import test from 'node:test';
import {createPlanEvidenceReading} from '../src/sic/plan-evidence-reading.ts';

const palette=['#FFFFFF','#F93C31','#1E93FF','#FFDC00'];
const blank=()=>Array.from({length:15},()=>Array(22).fill(0));
function square(rows,x,y,c,hollow=false){
  for(let i=0;i<3;i++)for(let j=0;j<3;j++)if(!hollow||i!==1||j!==1)rows[y+j][x+i]=c;
}
function row(criterion,facts,command,frame,after){
  return {sequence:8,command,palette,choice:{criterion,facts,evidence:['before']},
    publicBefore:{level:1,frame,availableActionIds:[1,2,3,4,6]},
    publicAfter:{level:1,frame:after,frames:[after],availableActionIds:[1,2,3,4,6]}};
}
function pick(hollow){
  const frame=blank(), c=hollow?1:2;
  square(frame,2,9,c,hollow);
  square(frame,12,9,c,hollow);
  return row('slots.select_matching_token',{
    stage:'select_matching_token',slot:0,source:0,matchingSources:[0,1],active:null,expectedActive:0,
    sourceBox:[2,9,4,11],slotBox:[6,1,8,3],contents:[null],expectedContents:[null],
    targets:[hollow?'call:'+c:c],available:[true,true],expectedAvailable:[true,true]},
    {id:6,data:{x:3,y:10}},frame,blank());
}
for(const style of ['hollow','solid'])test('selection forecasts the later placement of a '+style+' token',()=>{
  const x=pick(style==='hollow'),read=createPlanEvidenceReading();
  const check=read(x).expectation;
  assert.match(check,new RegExp(style+'.*row 11, column 4.*row 3, column 8.*empty'));
  x.publicAfter.frame=x.publicBefore.frame;
  assert.equal(read(x).expectation,check);
});
test('an extra matching source leaves selection ambiguous',()=>{
  const x=pick(true);square(x.publicBefore.frame,17,9,1,true);
  assert.deepEqual(createPlanEvidenceReading()(x),{});
});
test('an occupied projection contradicts selection without placement',()=>{
  const x=pick(false);x.choice.facts.expectedContents=[2];
  assert.deepEqual(createPlanEvidenceReading()(x),{});
});
function approach(dx){
  const before=blank(),after=blank();
  square(before,5,3,3);square(after,5+dx,3,3);
  const cmd=dx===1?'ACTION4':'ACTION3';
  return row('cavity-access.measured-stop-or-contrasting-control.v1',{
    strategy:'compare_access_to_slot',openingEvidence:'before',command:cmd,
    slots:3,openings:[[14,1,16,3],[14,5,16,7],[14,9,16,11]],
    frontier:{depth:0,comparison:{criterion:'encounter_order',probe:cmd,alternative:'ACTION2',
      witnessedReturns:0,alternativeReturns:0,nearestAlternatives:[{action:'ACTION2',returns:0,deferred:false}]}}
  },{id:dx===1?4:3},before,after);
}
test('a smaller offset from the candidate column is not proof of control',()=>{
  assert.match(createPlanEvidenceReading()(approach(1)).result,/fell from 9 to 8 pixels.*does not establish direct control/);
  assert.match(createPlanEvidenceReading()(approach(-1)).result,/grew from 9 to 10 pixels/);
});
test('no attribution with two identical outlines, an unconfirmed frame or missing evidence',()=>{
  for(const mutate of [x=>square(x.publicBefore.frame,18,2,3),x=>x.publicAfter.frames=[],x=>x.choice.evidence=[]]){
    const x=approach(1);mutate(x);
    assert.deepEqual(createPlanEvidenceReading()(x),{});
  }
});
