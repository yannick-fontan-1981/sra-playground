import test from 'node:test';
import assert from 'node:assert/strict';
import {releases,jointlyAvailable} from '../../src/gsa/factors/admission.mjs';
import {routeHoldings} from '../../src/gsa/factors/relocation.mjs';
import {projectMotion} from '../../src/gsa/factors/motion-field.mjs';

function possible(from,requests,{vacancy,together}){
  // Independent reference: enumerate every subset of movers. For
  // sequential clearance enumerate orders of departure as well.
  const n=from.length,out=from.map(()=>false);
  function feasible(movers,occupied){
    if(!movers.length)return true;
    return movers.some((i,j)=>{
      if(occupied.includes(requests[i]))return false;
      const next=occupied.slice();next[i]=requests[i];
      return feasible(movers.filter((_,k)=>k!==j),next);
    });
  }
  subset:for(let mask=1;mask<(1<<n);mask++){
    const final=from.slice(),movers=[];
    for(let i=0;i<n;i++){
      const to=requests[i];
      if(!(mask>>i&1)){
        if(together&&to!==from[i])continue subset;
        continue;
      }
      if(to==null||to===from[i])continue subset;
      if(requests.some((t,j)=>t===to&&j!==i&&t!==from[j]))continue subset;
      if(vacancy==='initial'&&from.includes(to))continue subset;
      final[i]=to;movers.push(i);
    }
    if(new Set(final).size!==n||vacancy==='released'&&!feasible(movers,from))continue;
    for(const i of movers)out[i]=true;
  }
  return out;
}
test('all assignments on up to four sites with two vacancies and an unavailable edge',()=>{
  let count=0;
  for(let n=1;n<=4;n++){
    const from=Array.from({length:n},(_,i)=>i),values=[...from,n,n+1,null];
    for(let sample=0;sample<values.length**n;sample++){
      const requests=from.map(i=>values[Math.floor(sample/(values.length**i))%values.length]);
      for(const vacancy of ['initial','released','joint'])for(const together of [true,false]){
        const law={vacancy,together},proof={};
        const expected=possible(from,requests,law);
        const actual=releases(from,requests,law,proof);
        assert.deepEqual(actual,expected);
        assert.deepEqual(releases(from,requests,law),expected);
        const legs=from.flatMap((k,i)=>actual[i]?[[k,requests[i]]]:[]);
        if(legs.length){
          const after=routeHoldings([...from,null,null],legs);
          assert(after);
          for(const [k,v]of legs)assert.equal(after[v],k);
        }
        assert.equal(proof.reasons.length,n);
        count++;
      }
    }
  }
  assert.equal(count,15876);
});
test('logical address, not numerical order, determines each causal dependency',()=>{
  const a=Symbol(),b={},c=false,d='elsewhere',e=0,f=1;
  const v=[a,b,c,d,e],w=[b,c,a,e,f],proof={};
  assert.deepEqual(releases(v,w,{vacancy:'initial'}),[false,false,false,false,true]);
  assert.deepEqual(releases(v,w,{},proof),[false,false,false,true,true]);
  assert.deepEqual(proof.reasons,['cycle','cycle','cycle','released','empty']);
  assert.deepEqual(releases(v,w,{vacancy:'joint'}),v.map(()=>true));
  assert.deepEqual(releases(v,w,{together:true}),v.map(()=>false));
  assert.deepEqual(releases(v,[b,f,c,f,d],{}),v.map(()=>false));
  assert.equal(releases([1,1],[2,3]),undefined);
  assert.equal(releases([1],[2,3]),undefined);
  assert.equal(jointlyAvailable([1,2,null]),false);
  assert.throws(()=>releases([1],[2],{vacancy:'guess'}));
});
test('long release chain does not grow the call stack',()=>{
  const v=Array.from({length:50000},(_,i)=>i);
  const w=v.map(k=>k+1);
  assert(releases(v,w).every(Boolean));
  w[w.length-1]=null;
  assert(releases(v,w).every(t=>!t));
});
test('one field offers contrasting forecasts on chains, cycles and a group with one forbidden move',()=>{
  const scene={w:4,h:1,walls:new Set(),paint:new Map(),goals:[[],[],[],[]]};
  const s=indices=>({objects:indices.map((i,type)=>({i,type})),hazards:[],held:true,force:0});
  const project=(indices,law)=>projectMotion(scene,s(indices),4,law).objects.map(t=>t.i);
  assert.deepEqual(project([1,2],{}),[2,3]);
  assert.deepEqual(project([1,2],{vacancy:'initial'}),[1,3]);
  assert.deepEqual(project([1,3],{together:true}),[1,3]);
  assert.deepEqual(project([1,3],{together:false}),[2,3]);
  assert.deepEqual(project([0,1,2,3],{wrap:true}),[0,1,2,3]);
  assert.deepEqual(project([0,1,2,3],{wrap:true,vacancy:'joint'}),[1,2,3,0]);
});

import {separatingTrial} from '../../src/gsa/factors/opportunity.mjs';
const pair=[{delay:2,x:0},{delay:4,x:0}];
const options={identify:w=>w.x,remaining:5};
function preview({delay,x},action){
  if(action==='hazard')return null;
  if(action==='unknown')return;
  const q=action==='load'?x+1:x;
  const credit=action==='use'&&x>=delay;
  return {next:{delay,x:q},credit,reading:credit?null:'quiet'};
}
test('two causal hypotheses can hide a difference until an enabling sequence has been completed',()=>{
  const menu=()=>['use','load','stay','hazard'];
  const t=separatingTrial(pair,menu,preview,options);
  assert.deepEqual(t.commands,['load','load','use']);
  assert(t.unsafe>0);
  assert.equal(t.expected[2][0][0],true);
  assert.equal(t.expected[2][1][0],false);
  assert.equal(separatingTrial(pair,menu,preview,{...options,remaining:2}).status,'no-safe-test-within-budget');
  assert.equal(separatingTrial(pair,menu,preview,{...options,limit:1}).status,'limit');
  assert.equal(separatingTrial(pair,()=>['unknown','hazard'],preview,options).status,'unknown');
  assert.equal(separatingTrial(pair,()=>['stay'],preview,options).status,'no-safe-test-within-budget');
  assert.throws(()=>separatingTrial(pair,menu,()=>({credit:false,reading:{}}),options));
});
test('common success ends the observable experiment, and the first separating action outranks a longer one',()=>{
  const end=(w,a)=>a==='use'?{credit:true,reading:null}:{next:w,credit:false,reading:a==='read'?w.delay:0};
  assert.equal(separatingTrial(pair,()=>['use'],end,options).commands,undefined);
  assert.deepEqual(separatingTrial(pair,()=>['use','load','read'],end,options).commands,['read']);
});
