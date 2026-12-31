import {test} from 'node:test';
import assert from 'node:assert/strict';
import {anticipateParts,verifyParts} from '../../src/gsa/knowledge/common/projected-parts.mjs';
import {measure} from '../../src/gsa/knowledge/atlas/address-effort.mjs';
import {initialEffort} from '../../src/gsa/knowledge/atlas/projects.mjs';
import {detached} from '../../scripts/unified/detached-model.mjs';

function fixture(){
  const an=()=>({rows:Array.from({length:3},()=>Array(8).fill(1))});
  const before=an(),after=an();
  const ds=[[0,0],[1,0],[0,1]];
  for(const [u,v] of ds){
    before.rows[1+v][1+u]=0;after.rows[1+v][6+u]=0;
  }
  before.rows[1][6]=0;
  after.rows[1][5]=0;
  const x={where:0,links:2,visited:new Set([0,1,3]),tracks:[{id:1}],
    parts:[{id:1,ds,tone:0,offset:[0,0]}],
    field:{points:[{p:[1,1],bbox:[0,0,2,2]},{p:[6,1],bbox:[5,0,7,2]}]}};
  const cost=measure(initialEffort(),{direct:true});
  const anticipate=()=>anticipateParts(x,before,{p:[6,1]},cost);
  return {x,before,after,cost,anticipate};
}

test('partial collision with the same material can preserve a predicted part',()=>{
  const {after,cost,anticipate}=fixture();
  const t=anticipate();
  assert.equal(t.view[0].toAcquire,2);
  const proof=verifyParts(t,after,cost);
  assert.deepEqual(proof.retained,[1]);
  assert.deepEqual(proof.checks[0],{id:1,arrived:3,required:3,gained:2,released:3,merged:1,valid:true});
});

test('the new location cannot grant identity without displacement, contrast and payment',()=>{
  for(const act of ['fixed','incomplete','flood','short']){
    const {after,before,cost,anticipate}=fixture();
    const t=anticipate();
    if(act==='fixed')for(const [x,y]of t.rows[0].old)after.rows[y][x]=before.rows[y][x];
    if(act==='incomplete')after.rows[2][6]=1;
    if(act==='flood')for(const row of after.rows)row.fill(0,5);
    if(act==='short')cost.budget.edges=1;
    const p=verifyParts(t,after,cost);
    assert(!p?.retained.length);
  }
});

test('no forecast on an inert copy, insufficient history or unrelated action',()=>{
  const {before,after,x,cost,anticipate}=fixture();
  x.links=1;assert.equal(anticipate(),undefined);
  x.links=2;assert.equal(anticipateParts(x,before,{d:5},cost),undefined);
  for(let j=0;j<3;j++)before.rows[j].splice(5,3,...after.rows[j].slice(5));
  assert.equal(anticipate(),undefined);
});

test('a carrier hypothesis is independent of access and never a command provider',async()=>{
  const {createCommon,receipt}=await detached('conditioned');
  assert(Object.keys(receipt).some(s=>s.endsWith('/projected-parts.mjs')));
  assert.throws(()=>createCommon({access:{parts:'automatic'}}));
  assert(!Object.keys(receipt).some(s=>s.endsWith('/address-recovery.mjs')));
});
