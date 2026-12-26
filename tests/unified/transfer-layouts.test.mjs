import test from 'node:test';
import assert from 'node:assert/strict';
import {qualify,signatures,holdout,geometry} from '../../scripts/unified/transfer-layouts.mjs';
import {configuration} from '../../src/gsa/factors/agent.mjs';
import {measured} from '../../src/gsa/factors/junctions.mjs';
import {effect} from '../../src/gsa/factors/courses.mjs';

test('A single central contact accounts for the entire side, even after a change',()=>{
  const box=[0,0,8,8],blank=()=>({w:9,h:9,rows:Array.from({length:9},()=>Array(9).fill(1))});
  const s=blank(),n=blank(),step={box,ports:{bg:1,after:[1,0,0,0],exact:true}};
  for(let y=0;y<=4;y++)n.rows[y].fill(2,3,6);
  assert.deepEqual(measured(n,box,1,true),[1,0,0,0]);
  assert.equal(effect(s,n,step),true);
  n.rows[0][1]=2;
  assert.equal(measured(n,box,1,true),undefined);
  assert.equal(effect(s,n,step),false);
  n.rows[0].fill(1);
  n.rows[0][2]=2;
  assert.equal(measured(n,box,1,true),undefined);
  assert.deepEqual(measured(n,box,1,false),[0,0,0,0]);
  assert.deepEqual(configuration('factoredseams'),{...configuration('factoredfrontier'),exactSides:true});
});

test('Two presentations of new layouts use only feasible paths and abstain under ambiguity',()=>{
  const seeds=[120*90271,1234567,56,61,88,321,2027];
  const {scores}=qualify(seeds);
  const a=scores.factoredfrontier,b=scores.factoredseams;
  assert(a.multiple&&a.ambiguousOffers&&a.shortBudgetOffers);
  assert.equal(b.uniqueValid,2*seeds.length);
  assert.deepEqual(b.failures,[]);
});

test('The reserved layouts reject either kind of prior geometry under new axes',()=>{
  const rays=[[1,2],[4],[5],[0],[5],[]],walls=[[3],[],[],[0],[],[]];
  const [a,b]=signatures(3,2,0,5,rays,walls);
  const transpose=[0,2,4,1,3,5];
  function turned(links){
    const output=[];
    for(const [i,row] of links.entries())output[transpose[i]]=row.map(j=>transpose[j]);
    return output;
  }
  assert.deepEqual(signatures(2,3,0,5,turned(rays),turned(walls)),[a,b]);
  assert.notEqual(signatures(3,2,0,5,rays,walls.map(()=>[]))[1],b);
  const [first]=holdout([],1).chosen;
  const {chosen,tried}=holdout([first],10);
  assert(tried>10);
  for(const i of [0,1]){
    const keys=[first,...chosen].map(k=>geometry(k).signatures()[i]);
    assert.equal(new Set(keys).size,11);
  }
});
