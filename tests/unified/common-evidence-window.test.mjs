import assert from 'node:assert/strict';
import test from 'node:test';
import {initialEffort} from '../../src/gsa/knowledge/atlas/projects.mjs';
import {measure} from '../../src/gsa/knowledge/atlas/address-effort.mjs';
import {realize} from '../../src/gsa/knowledge/common/surface-program.mjs';
import {inspectWindow} from '../../src/gsa/knowledge/common/evidence-window.mjs';
import {packet} from '../../src/gsa/knowledge/common/relations.mjs';
import {geometry} from '../../src/gsa/knowledge/common/surface-facts.mjs';
const base=(w,n,sites=[n-1])=>({
  relation:'mobility',places:Array.from({length:n},(_,i)=>[i%w,Math.floor(i/w)]),
  pool:{w,walls:[],water:[],conditions:[],gates:[],reflectors:[],simultaneous:false,disproved:[]},
  marks:sites.map(site=>({site,role:'agent',layer:null})),
  state:{turn:0,agents:[0],crates:[],mirrors:[],threats:[],bridges:[]},laws:[[{}]]
});

const context=(direct=false,budget={})=>({cost:measure({...initialEffort(),...budget},{direct}),memo:{},
  menu:[1,2,3,4,5,6],remaining:40});
const problem=(x,sample)=>{
  const [relation]=packet([x]);
  const tasks=[{relation,id:'entry',law:{members:[0],missing:[0]}}];
  if(sample!=null)tasks.push({relation,id:'probe',law:{sample,missing:[sample]}});
  return tasks;
};

const divided=()=>{
 const v=base(5,10);
 v.pool.water=[1,2,6,7];v.state.crates=[8];
 v.laws=[[{from:[1,0],to:[0,0],translation:false,permute:true,axial:true}]];
 return problem(v,5);
};

test('one walk can provide a contact and a crossing under the same law',()=>{
  const ctx=context(),items=divided();
  const before=realize(items,context(),{});
  const compared=realize(items,ctx,{parallel:true});
  assert.equal(before.offers.length,1);
  assert.equal(compared.offers.length,2);
  const joint=compared.offers.find(t=>t.scope.length===2);
  assert(joint);
  assert.deepEqual(joint.steps,[{d:2},{d:4},{d:4}]);
  assert.equal(joint.basis.find(t=>t.id==='probe').contact,1);
  assert.deepEqual(compared.attempts[0].competing.contacts,[1]);
  assert.equal(ctx.cost.report().spent.walks,2);
  const separate=realize(items,context(),{parallel:true,noJoint:true});
  assert.deepEqual(separate.offers.map(t=>t.steps),compared.offers.map(t=>t.steps));
  assert(separate.offers.every(t=>t.scope.length===1));
  const matched=context();
  const hidden=realize(items,matched,{parallel:true,withhold:true});
  assert.deepEqual(matched.cost.report().spent,ctx.cost.report().spent);
  assert.equal(hidden.offers.length,1);
});

test('failure to complete the joint search preserves its debit and a feasible question',()=>{
  const ctx=context(false,{search:8});
  const {offers,attempts:[a]}=realize(divided(),ctx,{parallel:true});
  assert.equal(a.competing.cut,'limited-expansions');
  assert.equal(a.competing.expanded,1);
  assert.equal(offers.length,1);
  assert.equal(offers[0].constraint,'unexplained-contact');
  assert.equal(ctx.cost.report().spent.search,a.expanded);
  assert.equal(ctx.cost.report().spent.walks,2);
  const final=realize(divided(),context(false,{walks:1}),{parallel:true});
  assert.equal(final.attempts[0].competing,undefined);
  assert.equal(final.offers.length,1);
});

function panel(){
  const v=base(5,25);
  v.state.agents=[2];v.state.mirrors=[12];
  v.pool.reflectors=[{incline:-1,directions:[1,4]}];
  v.pool.gates=[{i:14,dir:2,open:false,reversed:false,submerged:false,layered:false}];
  v.pool.conditions=[{plates:[2],gates:[14],op:'all'}];
  const [x]=packet([v]);
  const g=geometry(x);
  Object.assign(g,{floor:3,signal:7,relation:{op:'all'}});
  const subject={m:{g}};
  const read=(center,ends,actor=2)=>{
    const cells=[];
    cells[14]={corner:7,center,ends,flat:false};
    return {state:{...x.state,agents:[actor]},map:{cells}};
  };
  return {g,subject,read};
}

test('a predicted preview defers the gate observation, then accepts even a disproof without another event',()=>{
  for(const truth of [false,true]){
    const {g,subject,read}=panel(),{cost}=context();
    const masked=read(6,[6,6,6,6]),old=masked.map;
    const finalize=inspectWindow(subject,masked,cost,{});
    assert.equal(old.cells[14].flat,false);
    assert.equal(masked.map.cells[14].flat,true);
    assert.deepEqual(finalize(),[{i:14,sense:'occluded',expected:true}]);
    assert.equal(g.barrier[14].open,true);
    const exposed=read(truth?3:1,[0,0,7,0]);
    const response=inspectWindow(subject,exposed,cost,{})();
    assert.deepEqual(response,[{i:14,sense:'measured',open:truth,expected:true,prediction:true,age:1}]);
    assert.equal(g.barrier[14].open,truth);
    assert.equal(g.barrier[14].reversed,!truth);
    assert.equal(subject.revisit.size,0);
    assert.equal(inspectWindow(subject,exposed,cost,{}),undefined);
  }
});
test('neither a similar colour alone nor a projected position alone suffices',()=>{
  const {subject,read,g}=panel(),{cost}=context();
  assert.equal(inspectWindow(subject,read(6,[6,6,6,6],1),cost,{}),undefined);
  assert.equal(inspectWindow(subject,read(1,[0,0,7,0]),cost,{}),undefined);
  assert.equal(inspectWindow(subject,read(3,[3,3,3,3]),cost,{}),undefined);
  assert.equal(inspectWindow(subject,read(6,[6,6,6,6]),context(true,{edges:0}).cost,{}),undefined);
  assert.equal(g.barrier[14].open,false);
  assert.equal(subject.revisit.size,0);
});
