import test from 'node:test';
import assert from 'node:assert/strict';
import {verifyDesign,full,interaction,effects} from '../../scripts/unified/role-factorial.mjs';

function cohort(won,second=0){
  return [won,second].map((v,i)=>({code:String(i),opening:'same',seed:1,view:'held',levels:2,
    won:v,finished:v===2,steps:Array(4+v),cost:[4,1]}));
}
test('interaction and necessary wins answer distinct questions',()=>{
  const z=cohort(0,0),a=cohort(1,2),b=cohort(1,2),both=cohort(2,2);
  assert.deepEqual(interaction(z,a,b,both),{won:-2,finished:0,gestures:-2,necessary:1,aboveBoth:1,belowBetter:0});
  assert.throws(()=>interaction(z,a,b,both.slice(1)));
  const changed=cohort(2,2);changed[0].opening='different';
  assert.throws(()=>interaction(z,a,b,changed));
});
test('all eight arms are required, a triple synergy needs every strict subset to fail',()=>{
  assert.equal(verifyDesign().length,3);
  assert.throws(()=>verifyDesign({...full,'110':full['010']}));
  const rows=Object.fromEntries(Object.keys(full).map(k=>[k,cohort(k==='111'?2:0,k==='111'?0:2)]));
  const f=effects(rows);
  assert.equal(f.count.necessary,1);assert.equal(f.count.uniqueLoss,1);
  assert.equal(f.triple.finished,0);
  rows['110']=cohort(2,2);
  const g=effects(rows);
  assert.equal(g.count.necessary,0);assert.equal(g.count.onlyTwo,1);assert.equal(g.triple.finished,-1);
});
