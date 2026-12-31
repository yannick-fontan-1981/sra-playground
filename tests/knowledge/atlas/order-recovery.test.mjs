import assert from 'node:assert/strict';
import {test} from 'node:test';
import {account} from '../../../src/gsa/knowledge/atlas/consult.mjs';
import {compileAtlas} from '../../../src/gsa/knowledge/atlas/catalogue.mjs';
import {directAccount} from '../../../src/gsa/knowledge/atlas/direct.mjs';
import {initialEffort} from '../../../src/gsa/knowledge/atlas/projects.mjs';
import {separateFootprint,recoverOrder} from '../../../src/gsa/knowledge/atlas/order-recovery.mjs';
import {identify,transition} from '../../../src/gsa/factors/processes.mjs';

const atlas=compileAtlas();
function field(w=6){
  const h=5,count=w*h,axis=[[0,0],[0,-1],[0,1],[-1,0],[1,0]];
  const step=axis.map(([u,v])=>Array.from({length:count},(_,i)=>{
    const x=i%w+u,y=Math.floor(i/w)+v;
    return x<0||y<0||x>=w||y>=h?-1:y*w+x;
  }));
  return {w,h,count,axis,step,sites:[],barrier:[],gates:[],conditions:[],
    wall:Array(count).fill(false),water:Array(count).fill(false)};
}
const push={translation:true,from:[1,0],to:[2,0]};
const pull={translation:true,from:[-1,0],to:[0,0]};
function history(g,s,rules,path){
  const output=[];
  for(const d of path){
    s=transition(g,s,d,rules);
    if(!s)return;
    output.push(s);
  }
  return output;
}
function example(){
  const g=field();
  const start={turn:0,agents:[25,8],crates:[9],mirrors:[],bridges:[],threats:[]};
  const rules=[{},push];
  const path=[-2,4,4,-1,1,4];
  const foreseen=history(g,start,rules,path);
  const state=transition(g,start,1,rules);
  g.sites=foreseen.at(-1).agents;
  const plan={intent:'complete',path,assumptions:[0,0],foreseen,footprint:foreseen.map(identify)};
  const live=rules.map(x=>[x]);
  return {m:{g,state,candidates:live,live},plan,start,rules};
}

test('A received movement can pay for a later operation of a different ordering',()=>{
  for(const q of [account(atlas),directAccount({limit:32})]){
    const {m,plan,start,rules}=example();
    const data=structuredClone(plan),effort=initialEffort();
    effort.walks=effort.search=effort.edges=0;
    const {proof,renewed}=recoverOrder(m,start,plan,1,effort,q,{separateReads:true},32);
    assert.deepEqual([proof.type,proof.at,proof.matched,proof.spent],['independence',4,true,0]);
    assert.deepEqual(renewed.path,[-2,4,4,-1,4]);
    assert.equal(renewed.footprint.at(-1),plan.footprint.at(-1));
    assert.deepEqual(renewed.foreseen,history(m.g,m.state,rules,renewed.path));
    assert(effort.tests<initialEffort().tests);
    assert.deepEqual(plan,data);
  }
});

test('An overlap prevents certification and restoring the order remains a separate expense',()=>{
  const {m,plan,start}=example(),b=initialEffort();
  m.g.conditions=[{plates:[25],linked:[]}];
  const restore=(opt={})=>recoverOrder(m,start,plan,1,b,account(atlas),{separateReads:true,...opt},32);
  assert.equal(restore({separateOnly:true}),undefined);
  assert.equal(restore({auditRecovery:true}).renewed,undefined);
  const p=restore();
  assert.equal(p.proof.type,'permutation');
  assert.equal(b.walks,6);
  assert.equal(b.edges,initialEffort().edges-8);
  assert.equal(b.search,initialEffort().search-8);
  b.walks=0;
  assert.equal(restore(),undefined);
  m.g.conditions=[];
  m.live=[[{}],[push]];
  assert.equal(restore(),undefined);
  m.live=m.candidates;
  assert.equal(recoverOrder(m,start,plan,1,b,account(atlas,{withdraw:['reasoning.revision.scope']}),
    {separateReads:true},32)?.renewed,undefined);
});

test('Position substitution refuses uncertainty about beams, hazards and limits',()=>{
  const {m,start,plan}=example();
  const check=(budget=initialEffort())=>separateFootprint(m,start,plan,4,budget);
  assert(check());
  assert.equal(check({tests:1}),undefined);
  for(const law of [{area:2},{permute:true}]){
    m.live[1][0]=law;
    assert.equal(check(),undefined);
  }
  m.live[1][0]=push;
  start.threats=[9];
  assert.equal(check(),undefined);
  start.threats=[];
  m.g.conditions=[{plates:[12],linked:[{i:7,dir:2}]}];
  assert.equal(check(),undefined);
});

test('Substituted states match every replayed step on finite worlds with two owners',()=>{
  const g=field(4),fund=initialEffort;
  let tested=0,admitted=0,valid=0,bad=0;
  for(const rule of [{},push,pull]){
    const rules=[{},rule],choices=rules.map(r=>[r]);
    for(let a=0;a<g.count;a++)for(let b=0;b<g.count;b++){
      if(a===b||[a,b].includes(10))continue;
      const start={turn:0,agents:[a,b],crates:[10],bridges:[],mirrors:[],threats:[]};
      for(let x=1;x<=4;x++){
        const state=transition(g,start,x,rules);
        if(!state)continue;
        const m={g,state,candidates:choices,live:choices};
        for(let y=1;y<=4;y++){
          const prefix=[-2,y,-1],path=[...prefix,x,-2];
          const foreseen=history(g,start,rules,path);
          if(!foreseen)continue;
          const plan={path,foreseen,assumptions:[0,0],intent:'stage'};
          const other=history(g,state,rules,prefix);
          tested++;
          const sound=other&&identify(other.at(-1))===identify(foreseen[3]);
          if(sound)valid++;
          const ok=separateFootprint(m,start,plan,3,fund());
          if(!ok)continue;
          assert.deepEqual(ok.states,other);
          if(identify(ok.states.at(-1))!==identify(foreseen[3]))continue;
          admitted++;
          if(!sound)bad++;
        }
      }
    }
  }
  assert(tested>1000&&admitted>1000&&admitted<valid);
  assert.equal(bad,0);
  console.log({tested,valid,admitted,bad,declined:valid-admitted});
});
