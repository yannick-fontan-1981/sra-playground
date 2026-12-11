import test from 'node:test';
import assert from 'node:assert/strict';
import {createGaugeHistory,createMeasurementContextReading} from '../src/sic/measurement-context-reading.ts';
const checks={capturedBeforeCommand:true,evidenceAvailableBeforeCommand:true};
function series(id,color,shift,amount){
  const meter=[shift,1,shift+13,1];
  const frame=n=>[[],[...Array(shift).fill(5),...Array(n).fill(color),...Array(14-n).fill(7)]];
  const change=(ref,n,z,delta,previous)=>({
    machineChecks:checks,publicBefore:{frame:frame(n),availableActionIds:[id]},publicAfter:{frame:frame(z)},
    receipt:{nativeCheck:{matched:true,reason:'magnitude_adjustment_observed',observationRef:ref}},
    choice:{criterion:'animation_contact.raise_trajectory_clearance',facts:{meter,count:n,action:{action_ref:'ACTION'+id},
      adjustment:{delta,evidence:previous}},evidence:[previous]},command:{id}
  });
  const a=change('old',1,1+amount,1,'start'),b=change('first',4,6,amount,'old'),c=change('next',6,8,2,'first');
  const shot={choice:{criterion:'animation_contact.test_regulated_contact',facts:{meter,count:8},evidence:['next']},
    machineChecks:checks,publicBefore:{frame:frame(8)}};
  return [a,b,c,shot];
}
function history(rows){return rows.map(createGaugeHistory()).at(-1);}
for(const [id,color,shift,amount,label] of [[1,3,1,4,'Up'],[3,8,4,5,'Left']]){
  test('measured change transferred to a different gauge and input '+label,()=>{
    const rows=series(id,color,shift,amount);
    assert.match(history(rows),new RegExp(label+' previously added '+amount+' pixels.*2 pixels.*4 to 6.*reached 8'));
    assert.deepEqual(rows.map(createMeasurementContextReading()).at(-1),{}); // no actual shot receipt
  });
}
for(const [why,edit] of Object.entries({
  'prior evidence absent':r=>r.shift(),
  'ambiguous fill':r=>r[1].publicAfter.frame[1][5]=9,
  'contradicted return':r=>r[1].receipt.nativeCheck.matched=false,
  'different command':r=>r[1].command.id=4,
  'mismatched measurement':r=>r[2].choice.facts.adjustment.delta=3,
  'unlinked reference':r=>r[3].choice.evidence=['old'],
  'board changed':r=>r[3].publicBefore.frame[1][0]=2,
  'invalid capture':r=>r[1].machineChecks={...checks,capturedBeforeCommand:false}
}))test('no measured contrast with '+why,()=>{const r=series(1,3,1,4);edit(r);assert.equal(history(r),undefined);});
function plan(id=4,shift=0,opaque=false){
  const v=[shift+1,shift+2],to=[v[0],v[1]+(id===4?1:-1)];
  const before={held:1,objects:[3,-1],energy:2,charged:false,at:4,opened:0};
  const projected={...before,at:7,energy:14,charged:true};
  const facts={kind:'charge',known:true,projectedRoute:true,input:'ACTION'+id,current:v,expected:to,target:to,
    beforeEnergy:2,afterEnergy:14,inventoryBefore:[1],inventoryAfter:[1],freeSlots:0,remaining:11,meterAt:[2,1],
    sourceState:{before,projected}};
  if(opaque){
    Object.assign(facts,{kind:'unlock',opaqueDisplay:true,objectColor:shift,objectIndex:1,crossing:to,
      afterEnergy:1,reusable:true,slotBoxes:[[shift,0,shift+1,1]]});
    Object.assign(projected,{charged:false,energy:1,opened:1});
  }
  return {machineChecks:checks,palette:['#ee0011','#1166ee','#11ee11'],command:{id},
    choice:{criterion:'inventory-access.object-match-slot-and-reserve.v1',evidence:['start'],facts},
    publicBefore:{frame:[Array(7).fill(0),Array(7).fill(0)],availableActionIds:[id]},
    get publicAfter(){throw Error('future data')},get receipt(){throw Error('future data')}};
}
const read=x=>createMeasurementContextReading()(x);
for(const [id,s] of [[3,1],[4,2]]){
  test('need and forecast remain distinct '+id,()=>{
    const a=read(plan(id,s));assert.match(a.reason,/2 commands.*11/);assert.match(a.expectation,/predicts 14.*at least 11/);
  });
  test('masked object inferred from the selected crossing '+id,()=>{
    const a=read(plan(id,s,true));assert.match(a.reason,/behind the mask/);assert.match(a.expectation,/hides the object/);
  });
}
for(const [why,edit] of Object.entries({
  'ambiguous identity':f=>{f.inventoryBefore=[1,1];f.sourceState.before.held=[1,1];},
  'contradicted slot':f=>f.inventoryAfter=[null],
  'missing energy':f=>f.beforeEnergy=null,
  'unsealed route':f=>f.projectedRoute=false,
  'wrong direction':f=>f.input='ACTION3',
  'conflicting target':f=>f.target=[0,0]
}))test('reject '+why,()=>{const x=plan(4,1,true);edit(x.choice.facts);assert.deepEqual(read(x),{});});
test('forecast below the route requirement is insufficient',()=>{
  const x=plan();x.choice.facts.remaining=15;assert.deepEqual(read(x),{});
});
