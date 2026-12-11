import test from 'node:test';
import assert from 'node:assert/strict';
import {pressureIntent} from '../src/sic/pressure-intent.ts';
import {recordedIntent} from '../src/sic/recorded-intent.ts';
import {applyReading} from '../src/sic-lot-1-projection.ts';

const pressure=()=>({criterion:'exchange.keep_pressure_while_crossing',evidence:['past'],facts:{
  before:{actor:'1,1',pieces:['7,4']},step:{action:{action_ref:'ACTION2'},after:{actor:'1,4',pieces:['7,4']}},
  swap:false,threatSwap:false,pressureTarget:'7,4',pressureHeld:true,pressureHeldAfter:true,
  opening:[],closing:[],openBefore:['4,4'],doors:{'4,4':{controls:['7,4']}},exit:'4,7'
}});
test('pressure is retained by a separate weight, not by the commanded actor',()=>{
  const x=pressure(), show=()=>pressureIntent(x,{id:2});
  assert.match(show().reason,/weight on the control at row 5, column 8 keeps the passage at row 5, column 5 open/);
  assert.match(show().expectation,/weight should stay/);
  x.facts.doors['4,4'].controls=['1,1'];assert.equal(show().reason,undefined);
  x.facts.step.after.pieces=['4,4'];assert.equal(show(),undefined);
});
test('contradictory swap and inconsistent opening never produce a prediction',()=>{
  const x=pressure(),show=()=>pressureIntent(x,{id:2});
  x.facts.swap=true;assert.equal(show(),undefined);
  x.facts.swap=false;x.facts.opening=['4,4'];assert.equal(show(),undefined);
});
test('a pull is still in the future during the approach',()=>{
  const x={criterion:'circuit.reach_gate_or_pull_stance',evidence:['known'],facts:{
    grid:{pitch:2,phase:[1,1]},before:{actor:'3,3',bodies:['1,5']},marks:[],
    step:{action:{action_ref:'ACTION2'},after:{actor:'3,5',bodies:['1,5']}},
    stance:'3,5',futurePiece:'1,5',nextBefore:{actor:'3,5',bodies:['1,5']},
    next:{action:{action_ref:'ACTION4'},after:{actor:'5,5',bodies:['3,5']}},
    effect:{bodies:[],vacatedBodies:[],opened:[],closed:[]},segmentRemaining:1,goal:'7,5'}};
  const show=()=>pressureIntent(x,{id:2});
  assert.match(show().reason,/Right would.*pull the piece at row 3, column 1/);
  assert.match(show().expectation,/stay in place/);
  x.facts.next.gateMotion={};assert.equal(show().reason,undefined);
  x.facts.grid.phase=[1,0];assert.equal(show(),undefined);
});
test('two recordings can coincide without proving that a crossing occurred',()=>{
  const x={criterion:'replay.prepare_timed_crossing',evidence:['f'],facts:{intention:'move',input:'ACTION1',
    current:[2,5],expected:[2,4],destination:[1,1],remaining:1,route:[{input:'ACTION1',position:[2,4]}],
    projection:{peers:[{at:[2,2],holding:false},{at:[2,2],holding:false}],due:[]}, replayTick:4}};
  const show=()=>recordedIntent(x,{id:1});
  assert.match(show().expectation,/2 recorded pieces at row 3, column 3/);assert.equal(show().reason,undefined);
  x.facts.expected=[2,3];assert.equal(show(),undefined);
});
test('a different receipt, operation or duplicate decision invalidates a reviewed change',()=>{
  const h='a'.repeat(64), source={sourceSha:'s',code:'test',actions:[{sequence:1,fields:{reason:{id:'r',verdict:'rejected'}}}]};
  const patch={schema:'sic.field-comparison.v3',sourceSha:'s',code:'test',viewerSha256:h,proofSha256:'b'.repeat(64),notes:['comparison'],fields:[[1,'reason','r','New.',0]]};
  assert.equal(applyReading(source,patch,h).actions[0].fields.reason.verdict,'approved');
  assert.equal(source.actions[0].fields.reason.verdict,'rejected');
  assert.throws(()=>applyReading(source,{...patch,proofSha256:undefined},h),/exact session/);
  assert.throws(()=>applyReading(source,patch,h+'0'));
  assert.throws(()=>applyReading(source,{...patch,fields:[[1,'reason','reset','New.',0]]},h));
  patch.fields.push(patch.fields[0]);assert.throws(()=>applyReading(source,patch,h));
});
