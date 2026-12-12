import assert from 'node:assert/strict';
import test from 'node:test';
import {createEvidenceReading} from '../src/sic/evidence-reading.ts';
import {joinChoice} from '../scripts/sic-lot1-recheck.mjs';
import {inputChoiceRationale} from '../src/sic/choice-input-rationale.ts';

function make({id=3,criterion='input.encounter_order.input_order',sequence=1,shade=1,left=2}={}){
  const frame=Array.from({length:7},()=>Array(10).fill(0));
  frame[2][left]=frame[3][left]=frame[3][left+1]=shade;
  const other='ACTION'+(id===3?4:3);
  const comparison={probe:'ACTION'+id,alternative:other,witnessedReturns:0,alternativeReturns:0,otherInputs:1,
    nearestAlternatives:[{action:other,returns:0,deferred:false}],criterion:'encounter_order',evidence:[]};
  const source='test:epoch:1:revision:'+sequence+':frame:abcd';
  const changed=structuredClone(frame);
  changed[1][0]=shade;
  return {sequence,level:1,operationIndex:sequence,officialCompletion:false,command:{id},
    palette:['#111111','#ff0000','#00ff00'],
    choice:{criterion,facts:{comparison,depth:0,command:'ACTION'+id},evidence:[source]},
    publicBefore:{level:1,frame,availableActionIds:[3,4]},
    publicAfter:{frame,frames:[changed,frame],availableActionIds:[3,4]},
    receipt:{nativeCheck:{reason:'observed_public_input_return',matched:null},decision:{family:'probe',strategyObjective:{observationRef:source}}}};
}
for (const setup of [{id:3,left:3,shade:2},{id:4,left:5,shade:1}]){
  test('a temporary change is measured separately from the last frame of '+setup.id, async()=>{
    const x=make(setup),read=createEvidenceReading();
    const y=await read(x);
    assert.match(y.reason,/test order/);
    assert.match(y.result,/row 2 of frame 1.*frame 2.*original picture/);
    x.publicAfter.frames=[x.publicAfter.frame];
    const z=await createEvidenceReading()(x);
    assert.equal(z.reason,y.reason);
    assert.equal(z.expectation,y.expectation);
    assert.doesNotMatch(z.result,/first visible changes/);
  });
}
test('repeating an independent test requires consecutive matching boards and controls', async()=>{
  const read=createEvidenceReading(),prior=make({criterion:'controls.first_unmeasured'});
  prior.receipt.nativeCheck.reason='observe_response_to_available_input';
  await read(prior);
  assert.match((await read(make({sequence:2}))).reason,/separate test/);
  await read(prior);
  assert.doesNotMatch((await read(make({sequence:3}))).reason,/separate test/);
  await read(prior);
  assert.doesNotMatch((await read(make({sequence:2,shade:2}))).reason,/separate test/);
});
test('an inconsistent tie, an unavailable input and an inconsistent final frame cannot supply a rationale', async()=>{
  const read=createEvidenceReading(),x=make();
  x.choice.facts.comparison.alternativeReturns=2;
  assert.equal((await read(x)).reason,undefined);
  x.publicBefore.availableActionIds=[4];
  assert.deepEqual(await read(x),{});
  const y=make();y.publicAfter.frames.pop();
  assert.deepEqual(await read(y),{});
});
test('ambiguous identical outlines do not certify movement of an individual part', async()=>{
  const x=make(),rows=structuredClone(x.publicBefore.frame);
  rows[2][6]=rows[3][6]=rows[3][7]=1;
  x.publicAfter.frame=rows;x.publicAfter.frames=[rows];
  assert.equal((await createEvidenceReading()(x)).result,undefined);
});
test('a contradicted route cannot be passed off as a restored step',async()=>{
  const x=make({criterion:'input.only'});
  x.choice.facts={depth:2,comparison:{criterion:'only',probe:'ACTION4',otherInputs:0,nearestAlternatives:[]}};
  const b=make({left:4}).publicBefore.frame;
  x.publicAfter.frame=b;x.publicAfter.frames=[b];
  x.receipt.nativeCheck.matched=false;
  const rejected=await createEvidenceReading()(x);
  assert.match(rejected.reason,/2 steps.*Left.*Right/);
  assert.equal(rejected.result,undefined);
  x.receipt.nativeCheck.matched=true;
  assert.match((await createEvidenceReading()(x)).result,/1 known step remains before testing Right/);
});
test('join preserves every historical return, rejects drift and rebuilds only a pre-command certificate',()=>{
  const original=make(),copy=structuredClone(original);
  const ref=copy.choice.evidence[0];
  original.choice=null;
  copy.choice={...inputChoiceRationale(copy.choice.facts.comparison,0,null,undefined,[ref]),
    capturedAt:{observationRef:ref,sequence:0,stepIndex:0,level:1}};
  copy.machineChecks={capturedBeforeCommand:true,evidenceAvailableBeforeCommand:true};
  copy.receipt.nativeCheck.reason='must never transfer';
  const joined=joinChoice(original,copy);
  assert.equal(joined.receipt,original.receipt);
  assert.equal(joined.choice,copy.choice);
  assert.equal(original.choice,null);
  const divergent=structuredClone(copy);divergent.publicBefore.frame[0][0]=2;
  assert.throws(()=>joinChoice(original,divergent));
  const late=structuredClone(copy);late.choice.capturedAt.sequence=1;
  assert.throws(()=>joinChoice(original,late));
  const altered=structuredClone(copy);altered.choice.clause={};
  assert.throws(()=>joinChoice(original,altered));
  const missing=structuredClone(copy);missing.machineChecks.evidenceAvailableBeforeCommand=false;
  assert.throws(()=>joinChoice(original,missing));
});
