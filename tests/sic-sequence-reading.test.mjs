import assert from 'node:assert/strict';
import test from 'node:test';
import {createSequenceReading} from '../src/sic/sequence-reading.ts';

function sample(sequence,period=null,history=['one','two']){
  const timing={samples:history};
  const frame=[[sequence]];
  return {sequence,choice:{criterion:'lit-route.exposure-ranking-and-measured-phase.v1',evidence:['e'],facts:{
      kind:'sample',period,timing,samples:history.length,pauseFrames:2,origin:[4,6],target:[4,6]}},
    command:{id:5},publicBefore:{level:1,frame:[[sequence-1]],availableActionIds:[5]},
    publicAfter:{level:1,frame,frames:[frame],availableActionIds:[5]},
    receipt:{nativeCheck:{matched:true}}};
}
test('a longer matching record remains an open timing question',()=>{
  const read=createSequenceReading();
  assert.deepEqual(read(sample(1)),{});
  const later=sample(2,null,['one','two','three','four']);
  later.receipt.nativeCheck.matched=false;
  assert.match(read(later).reason,/4 observations without confirming a repeat/);
});
test('a break, a revised sample, or a known period prevents the wait explanation',()=>{
  for(const edit of [x=>x.sequence++,x=>x.publicBefore.level++,x=>x.publicBefore.frame=[[8]],
    x=>x.choice.facts.period=2,x=>x.choice.facts.timing.samples[0]='other',x=>x.choice.evidence=[]]){
    const read=createSequenceReading();read(sample(1));
    const later=sample(2,null,['one','two','three','four']);edit(later);
    assert.deepEqual(read(later),{});
  }
});
test('a selected token must still be active and the clicked slot empty',()=>{
  for(const active of [1,0,null]){
    const a=sample(1),b=sample(2);
    const facts={targets:[1,2],source:1,slot:0,contents:[null,null],slotBox:[3,6,4,7]};
    a.choice.criterion='slots.select_matching_token';b.choice.criterion='slots.place_selected_token';
    a.choice.facts={...facts,stage:'select_matching_token',matchingSources:[1],expectedActive:1};
    b.choice.facts={...facts,stage:'place_selected_token',active};b.palette=['#000000','#FFFFFF'];
    b.command={id:6,data:{x:4,y:6}};
    const read=createSequenceReading();read(a);
    if(active===1)assert.match(read(b).reason,/slot 1 is still empty/);else assert.deepEqual(read(b),{});
  }
});
