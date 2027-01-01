import test from 'node:test';
import assert from 'node:assert/strict';
import {initialEffort} from '../../src/gsa/knowledge/atlas/projects.mjs';
import {measure} from '../../src/gsa/knowledge/atlas/address-effort.mjs';
import {packet} from '../../src/gsa/knowledge/common/relations.mjs';
import {resemblance,membershipChange,readControl,activeMark} from '../../src/gsa/knowledge/common/membership-evidence.mjs';
import {agenda,resolve} from '../../src/gsa/knowledge/common/agenda.mjs';
import {probes} from '../../src/gsa/knowledge/common/membership-projects.mjs';
import {construct} from '../../src/gsa/knowledge/common/alternatives.mjs';
import {compare} from '../../src/gsa/knowledge/common/comparison.mjs';
import {detached} from '../../scripts/unified/detached-model.mjs';

function study({menu=[1,2,3,4,6],direct=false,withdraw=[],same=true,known=false,
  repeat=false,reverse=false,flatControl=false,old=2,extra=7,observed=[],remaining=12,budget={}}={}){
  const places=Array.from({length:10},(_,i)=>[i,0]),frame=[places.map(()=>0)];
  const input={menu,frame,remaining},cost=measure({...initialEffort(),...budget},{direct,withdraw});
  const agents=[0,old],state={turn:0,agents,crates:[],mirrors:[],threats:[],bridges:[]};
  const cells=places.map((source,i)=>{
    const c=i+10;
    return {source,i,tip:i===0?1:0,center:c,rim:3,lines:[[3,c],[same||i!==extra?c:5,3]]};
  });
  const pool={w:10,walls:[],water:[],gates:[],conditions:[{op:'all',plates:[extra],gates:[]}],
    simultaneous:false,disproved:[],reflectors:[],encountered:[]};
  const x={m:{g:{cells,tones:[10,old+10],conditions:[{plates:[extra],linked:known?[{}]:[]}]},state},
    report:{relation:'mobility',pool,state,places,laws:[[{}],[{}]],
      marks:[{site:8,role:'agent',layer:null},{site:9,role:'agent',layer:null}]}};
  resemblance(x,menu,cost,{});
  if(x.report.appearance)x.report.appearance.readings=observed;
  const {book,requests}=agenda(input,packet(repeat?[x.report,x.report]:[x.report]),{});
  const needs=requests.map(t=>resolve(book,t));
  const result=construct(needs,{...input,cost},{align:(items,ctx)=>probes(items,ctx,{flatControl})??{offers:[]}});
  if(reverse)result.offers.reverse();
  const decision=compare({requests:needs,offers:result.offers,input,cost});
  const plan=result.offers[decision.chosen];
  return {report:x.report,needs,plan,decision,cost:cost.report()};
}
test('an unknown appearance becomes a control question and competes with the incumbent',()=>{
  for(const [old,extra]of [[2,7],[7,2]])for(const settings of [{},{direct:true},{repeat:true},{reverse:true}]){
    const a=study({old,extra,...settings});
    assert.equal(a.decision.rows.length,2);
    assert.deepEqual(a.plan.steps,[{d:6,p:[extra,0]}]);
    assert.deepEqual(a.plan.done,[[]]);
    assert.equal(a.plan.measurement.before,4);assert.equal(a.plan.measurement.after,2);
    assert(a.cost.branches<=32);
  }
  assert.deepEqual(study({flatControl:true}).plan.steps,[{d:6,p:[2,0]}]);
});
test('the question cannot be supplied, a missing or inapplicable premise does not nominate a test',()=>{
  for(const o of [{menu:[1,2]},{same:false},{known:true},{remaining:1},{budget:{probes:0}},
    {budget:{investigations:0}},{withdraw:['reasoning.analogy.agreement']}]){
    assert.equal(study(o).plan,undefined,JSON.stringify(o));
  }
  const {report}=study();
  assert.throws(()=>packet([{...report,appearance:{...report.appearance,command:{d:1}}}]));
  for(const readings of [[{site:8,from:0,active:8}],[{site:7,from:0,active:8}],
    [{site:7,from:0,active:0,policy:'prefer'}]]){
    assert.throws(()=>packet([{...report,appearance:{...report.appearance,readings}}]));
  }
});
test('only positive and negative membership evidence together can displace a claimant',()=>{
  const pairs=[[2,7]],yes={site:7,from:0,active:7},no={site:2,from:7,active:7};
  assert.deepEqual(membershipChange(pairs,[yes],[0,2,7]),[]);
  assert.deepEqual(membershipChange(pairs,[no],[0,2]),[]);
  assert.deepEqual(membershipChange(pairs,[yes,no],[0,2,7]),[2]);
  assert.deepEqual(membershipChange(pairs,[no,yes],[0,2,7]),[2]);
  assert.equal(study({observed:[{site:7,from:0,active:0}]}).plan,undefined);
  assert.deepEqual(study({observed:[yes]}).plan.steps,[{d:6,p:[2,0]}]);
});
test('conflicting, missing or hidden active marks are not observations',()=>{
  const image=(...is)=>({map:{cells:is.map(i=>({tip:1,i}))}});
  assert(activeMark(image(0),0));
  assert(!activeMark(image(),0));assert(!activeMark(undefined,0));
  assert(!activeMark(image(0,1),0));assert(!activeMark(image(1),0));
  assert.equal(readControl(true,false,0,1),0);assert.equal(readControl(false,true,0,1),1);
  assert.equal(readControl(true,true,0,1),undefined);assert.equal(readControl(false,false,0,1),undefined);
});
test('the experimental player imports no old selector',async()=>{
  const {receipt}=await detached('term-inquiry');
  assert(Object.keys(receipt).some(k=>k.endsWith('/membership-models.mjs')));
  assert(!Object.keys(receipt).some(k=>/\/(learner|coexistence|role-experiment|project-relevance)\.mjs$/.test(k)));
});