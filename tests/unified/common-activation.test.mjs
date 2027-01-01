import assert from 'node:assert/strict';
import test from 'node:test';
import {noteActivation,untested} from '../../src/gsa/knowledge/common/contact-status.mjs';
import {exercised,towards,marginal} from '../../src/gsa/knowledge/common/activation.mjs';
import {agenda,resolve} from '../../src/gsa/knowledge/common/agenda.mjs';
import {geometry,expenditure} from '../../src/gsa/knowledge/common/surface-facts.mjs';
import {meter} from '../../src/gsa/knowledge/common/surface-search.mjs';
import {realize} from '../../src/gsa/knowledge/common/surface-program.mjs';
import {measure} from '../../src/gsa/knowledge/atlas/address-effort.mjs';
import {initialEffort} from '../../src/gsa/knowledge/atlas/projects.mjs';
const gate=(i,extra={})=>({i,reversed:false,open:false,dir:1,layered:false,submerged:false,...extra});
const view=(w=6,h=1)=>({
  relation:'mobility',places:Array.from({length:w*h},(_,i)=>[i%w,Math.floor(i/w)]),
  pool:{w,walls:[],water:[],gates:[gate(3)],conditions:[{plates:[1],gates:[3],op:'all'}],
    simultaneous:false,encountered:[],reflectors:[],disproved:[]},
  state:{turn:0,agents:[0],crates:[],mirrors:[],threats:[],bridges:[]},laws:[[{}]],
  marks:[{role:'agent',site:w-1,layer:null}]
});
const ctx=(budget={},remaining=20)=>({menu:[1,2,3,4],memo:{},remaining,
  cost:measure({...initialEffort(),...budget},{direct:true})});
function requests(x,n=20){
  const {book,requests}=agenda({frame:[[0]],menu:[1,2,3,4],remaining:n},[x]);
  return requests.map(r=>resolve(book,r));
}

test('an intermediate experiment can stand alone and never certifies the final alignment',()=>{
  const x=view();
  const opt={services:true,activateCuts:true,marginal:true};
  assert.equal(requests(x).length,1);
  noteActivation({},x);
  const jobs=requests(x);
  assert.equal(jobs.length,2);
  assert.equal(jobs[1].measure.needs,'scope-of-consequence');
  const {offers:[plan]}=realize(jobs,ctx(),opt);
  assert.equal(plan.constraint,'test-activation');
  assert.equal(plan.exercise.length,1);
  assert.equal(plan.steps.length,1);
  assert.deepEqual(plan.scope,[jobs[1].id]);
  assert.deepEqual(plan.basis[0].sites,[1]);
  assert.deepEqual(plan.ending.agents,[1]);
  assert.equal(exercised(geometry(x),plan.ending,plan.exercise[0]),true);
  assert.equal(untested(x).length,1);
  for(const off of [{activateCuts:false},{noMilestone:true}])
    assert.equal(realize(jobs,ctx(),{...opt,...off}).offers.length,0);
  for(const limit of [{probes:0},{investigations:0},{walks:0},{edges:1}])
    assert.equal(realize(jobs,ctx(limit),opt).offers.length,0);
  assert.equal(requests(x,1).length,1);
  assert.equal(realize(jobs,ctx({},1),opt).offers.length,0);
});

test('observation and changed binding reopen only the current consequence',()=>{
  const x=view(),memory={};
  x.pool.conditions[0].plates.push(2);
  x.state.crates=[1];
  noteActivation(memory,x);
  assert.deepEqual(untested(x)[0].missing,[2]);
  x.state.agents=[2];
  noteActivation(memory,x);
  x.state.agents=[0];
  noteActivation(memory,x);
  assert.deepEqual(untested(x),[]);
  x.pool.conditions[0].plates=[1,4];
  noteActivation(memory,x);
  assert.deepEqual(untested(x)[0].missing,[4]);
  for(const settings of [{reversed:true},{submerged:true}]){
    x.pool.gates=[gate(3,settings)];
    assert.deepEqual(untested(x),[]);
  }
  x.pool.gates=[gate(3)];
  x.pool.tested=[5];
  assert.throws(()=>requests(x));
});

test('an optional bypass can be consequential even if reachability does not change',()=>{
  const x=view(6,2);
  x.pool.water=[9];
  x.pool.tested=[];
  const g=geometry(x),{state:s}=x,claims=untested(x);
  const request={walk:expenditure(g,s),sites:[5]};
  const part=meter(ctx().cost);
  const result=marginal(g,s,request,claims,part,{});
  assert.equal(result.length,1);
  assert.deepEqual(part.stats.marginal[0].positions,[{site:5,before:0,after:1,required:true}]);
  assert.equal(marginal(g,s,request,claims,part,{localGate:true}).length,0);
  assert.equal(g.wall[3],0);
  s.bridges=[9];
  assert.deepEqual(marginal(g,s,request,claims,part,{}),[]);
  assert.equal(marginal(g,s,request,claims,meter(ctx({edges:10}).cost),{}),undefined);
});
test('the approach can change while the occupancy estimate remains fixed',()=>{
  const x=view(6,2),g=geometry(x),s=x.state;
  const rank=opts=>towards(g,[1],[5],meter(ctx().cost),opts);
  const h=rank({});
  const temp={...s,agents:[1]},fixed={...s,crates:[1]};
  assert(h(s)>h(temp));
  assert(h(temp)>h(fixed));
  assert.equal(rank({omitApproach:true})(s),rank({omitApproach:true})(temp));
  assert.equal(rank({transientHolders:true})(temp),h({...fixed,agents:[1]}));
  assert.equal(towards(g,[1],[5],meter(ctx({edges:1}).cost),{}),undefined);
});
