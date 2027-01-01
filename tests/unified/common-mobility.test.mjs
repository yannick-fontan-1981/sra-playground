import test from 'node:test';
import assert from 'node:assert/strict';
import {agenda,resolve} from '../../src/gsa/knowledge/common/agenda.mjs';
import {packet} from '../../src/gsa/knowledge/common/relations.mjs';
import {capacity,inaccessible,settleSupports} from '../../src/gsa/knowledge/common/means.mjs';
import {assemble} from '../../src/gsa/knowledge/common/occupation.mjs';
import {estimate} from '../../src/gsa/knowledge/common/proximity.mjs';
import {initialEffort} from '../../src/gsa/knowledge/atlas/projects.mjs';
import {measure} from '../../src/gsa/knowledge/atlas/address-effort.mjs';
import {detached} from '../../scripts/unified/detached-model.mjs';
const unit=(layer,role='agent')=>({layer,role});
const site=(site,layer=0,role)=>({site,...unit(layer,role)});
function strip(owners){
  const places=owners.map((_,j)=>[j,0]);
  return {relation:'mobility',owners,places,
    step:[0,null,null,-1,1].map(z=>owners.map((_,i)=>z==null||owners[i+z]==null?-1:i+z)),
    ties:[],marks:[site(owners.length-1)],supports:[[unit(1)],[]],laws:[1,1],
    state:{turn:0,agents:[0,1],boxes:[[],[]]}};
}
const world=()=>({cost:measure(initialEffort(),{direct:true}),remaining:10,memo:{},menu:[1,2,3,4,6]});
const derive=x=>{
  const {requests,book}=agenda({frame:[x.owners],menu:[1,2,3,4,6],remaining:10},[x]);
  return requests.map(t=>resolve(book,t));
};
test('one physical carrier may supply a common site but two adjacent obligations require two units',()=>{
  const x=strip([0,1,1,0]);
  const a=inaccessible(x,x.state,x.marks,()=>true);
  assert.deepEqual(a.absence,{layer:0,absent:[3]});
  const u={site:1,means:[unit(1)]};
  assert.equal(capacity(x.state,[u,u]).bindings.length,1);
  assert.equal(capacity(x.state,[u,{...u,site:2}]).reason,'capacity-conflict');
  x.state.boxes[1]=[2];
  x.supports[0].push(unit(1,'cargo'));
  const b=inaccessible(x,x.state,x.marks,()=>true);
  assert.deepEqual(b.requirements.map(t=>t.site),[1,2]);
  assert.equal(capacity(x.state,b.requirements).bindings.length,2);
});
test('a terminal support can force a provider only when the other resource has no spare unit',()=>{
  const x=strip([0,1,1,1]);
  x.state.boxes[1]=[2];
  x.supports[0].push(unit(1,'cargo'));
  const goals=[site(3),site(2,1,'cargo')];
  assert.deepEqual(settleSupports(x,goals).goals,[...goals,site(3,1)]);
  assert.deepEqual(settleSupports(x,[site(3)]).reasons,[]);
  x.state.boxes[1].push(3);
  assert.deepEqual(settleSupports(x,goals).reasons,[]);
  const transit=strip([0,1,0]);
  assert.deepEqual(settleSupports(transit,transit.marks).reasons,[]);
});
test('all correspondence hypotheses are rooted in occupancy, never in a supplied path',()=>{
  const x=strip([0,1,0,0]);
  x.state.boxes[0]=[2];x.marks.push(site(3,0,'cargo'));
  const req=derive(x);
  assert.deepEqual(req.map(t=>t.law.assumption),['agent-marks','cargo-marks','concurrent-marks']);
  assert.equal(req.at(-1).law.missing.length,2);
  for(const bad of [{order:[1,0]},{continueWith:4},{winner:0},{path:[0,1]}])
    assert.throws(()=>packet([{...x,...bad}]));
  const reordered=structuredClone(x);reordered.marks.reverse();
  assert.deepEqual(packet([x]),packet([reordered,x]));
});
test('a possible passage requires a physical holder and is rechecked before any reuse',()=>{
  const x=strip([0,1,0]);
  const r=derive(x);
  const plan=assemble(r,world()).offers[0];
  assert.deepEqual(plan.legs,[4,4]);
  assert.equal(plan.witnesses[0].site,1);
  assert.equal(assemble(r,world(),{withoutSupport:true}).offers.length,0);
  x.supports[0]=[];
  assert.equal(assemble(derive(x),{...world(),previous:plan}).offers.length,0);
  assert.equal(assemble(r,{...world(),remaining:1}).offers.length,0);
});
test('an estimate accounts for the stance behind a push without certifying the route',()=>{
  const x=strip([0,0,0,1]);
  const cost={pay:()=>true,extend:()=>true};
  x.state.agents=[1,3];x.state.boxes[0]=[0];
  const v=estimate(x,[site(2,0,'cargo')],cost);
  assert.equal(v(x.state),Infinity);
  assert.equal(estimate(x,[site(1)],{extend:()=>false}),undefined);
});
test('the isolated importer includes only the step operator and public sensors',async()=>{
  const {receipt,createCommon}=await detached('mobile');
  assert.deepEqual(receipt['gsa/knowledge/atlas/pledges.mjs'].parts,[[109,176]]);
  assert(!Object.keys(receipt).some(k=>/layered-plans|role-ensemble|coexistence|rival-support/.test(k)));
  assert.throws(()=>createCommon({movement:{command:1}}));
  assert.throws(()=>createCommon({movement:{guided:'yes'}}));
});
