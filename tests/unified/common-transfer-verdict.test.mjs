import assert from 'node:assert/strict';
import test from 'node:test';
import {arms} from '../../scripts/unified/continuity-transfer-schedule.mjs';
import {difference,report} from '../../scripts/unified/continuity-transfer-verdict.mjs';

test('one appearance, one law or one of two attempts cannot stand in for a paired success',()=>{
  const item=(a,b,c,possible=63)=>({possible,unknown:0,scores:{
    ...Object.fromEntries(Object.keys(arms).map(k=>[k,0])),defer:a,agree:b,original:c}});
  const result=report([item(15,14,3),item(12,15,63),item(63,15,48),item(0,0,0,0)]);
  assert.deepEqual(result.robust.paired.agree,{won:2,gain:1,loss:1});
  assert.deepEqual(result.robust.paired.original,{won:1,gain:2,loss:1});
  assert.equal(result.robust.n,4);
  assert.equal(result.robust.possible,3);
  assert.equal(result.robust.exclusive,1);
  assert.equal(result.robust.opposite,1);
  assert.equal(result.usual.paired.original.won,2);
  assert.equal(result.inverted.paired.defer.won,3);
  assert.equal(result.outside.paired.defer.won,1);
  assert.equal(result.all.paired.defer.won,1);
});
test('a repair after a refused operation cannot be credited to the first choice',()=>{
  const trial=(...actions)=>({actions,report:{receipts:actions.length?[{cost:2}]:[]}});
  const x=trial(0,1);
  assert.deepEqual(difference(x,trial(0,1,'reset',5)),{at:3,before:null,after:'reset',beforeOutcome:false});
  assert.equal(difference(x,trial(0,3)).beforeOutcome,true);
  assert.equal(difference(x,trial()).beforeOutcome,true);
  assert.equal(difference(x,x),null);
});

test('changing the source order leaves the last two generations equal on every frozen public command',async()=>{
  const {read}=await import('../../scripts/unified/continuity-transfer-trials.mjs');
  const {root}=await import('../../scripts/unified/continuity-transfer-verdict.mjs');
  const {checksum}=await import('../../scripts/unified/continuity-seals.mjs');
  const events=(x,k)=>x.rows.find(t=>t.name===k).episodes.map(t=>
    checksum([t.actions,t.returns,t.report.stop,t.report.receipts]));
  const changes={M1:0,M2:0,defer:0,accelerate:0};
  for(let i=0;i<4;i++){
    const a=read(root,i+'-XYZ'),b=read(root,i+'-YXZ');
    for(const key of Object.keys(changes)){
      const other=events(b,key);
      changes[key]+=events(a,key).filter((t,j)=>t!==other[j]).length;
    }
  }
  assert(changes.M1>0);
  assert.equal(changes.M2+changes.defer+changes.accelerate,0);
});
