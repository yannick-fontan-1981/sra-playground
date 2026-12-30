import test from 'node:test';
import assert from 'node:assert/strict';
import {CoupledOperations,effort} from '../../src/gsa/factors/role-ensemble.mjs';
import {identify,indexWorld,transition,wins} from '../../src/gsa/factors/processes.mjs';
import {edition} from '../../src/gsa/factors/editions.mjs';

function line(actor=2,crate=3,goal=6){
  const count=9;
  return indexWorld({base:{turn:0,agents:[actor],crates:[crate],threats:[],mirrors:[],bridges:[]},
    w:count,h:1,tones:[2],count,sites:[goal],water:Array(count).fill(0),wall:Array(count).fill(0),
    conditions:[],gates:[],reflectors:[],step:[0,0,0,-1,1].map((d,i)=>
      Array.from({length:count},(_,j)=>i<3||j+d<0||j+d>=count?-1:j+d))});
}
const read=state=>({state,unclaimed:[]});
const menu=[1,2,3,4];
function setup(options,g=line()){
  const x=new CoupledOperations(undefined,options);
  x.start(g);x.model.read=state=>state&&read(state);
  return x;
}
const push={from:[1,0],to:[2,0],translation:true};
function run(options){
  const x=setup(options);
  const environment=line();
  let state=environment.base;
  const record=[];
  for(let i=0;i<12;i++){
    const trial=x.propose({},menu,12-i);
    if(!trial)break;
    const question=x.prepare(trial.command,i);
    assert.equal(question.ref,i);
    const op=trial.command.d;
    const n=transition(environment,state,op,[push])??state;
    const credit=wins(environment,n);
    const result=x.observe(state,n,trial.command,credit,trial);
    record.push({op,question,result,credit,phase:trial.proof.phase,terminal:trial.terminal});
    state=n;
    if(credit)break;
  }
  return {x,record,state};
}
test('A separating action can select a mechanism and resume a goal path',()=>{
  const {record,x,state}=run({});
  assert(record.some(t=>t.phase==='experiment'&&t.question.alternatives>1));
  assert.equal(x.stats.fixed,1);
  assert(record.at(-1).credit&&record.at(-1).terminal);
  assert.equal(state.agents[0],6);
  assert(x.stats.resumed>0);
  assert.equal(x.stats.onPlan,1);
  assert.equal(x.model,undefined);
  assert(x.stats.projected<=effort.search);
  assert(x.stats.tests<=effort.tests);
  assert.equal(x.stats.used,x.stats.selected);
});
test('A reply can teach an observer who had no right to nominate',()=>{
  const x=setup({passive:true}),before=x.model.state;
  assert.equal(x.propose({},menu,10),undefined);
  const trial=x.prepare({d:4},2);
  const reply=transition(line(),before,4,[push]);
  assert(trial.fields.includes('crates'));
  x.observe(before,reply,{d:4},false);
  assert.equal(x.stats.contributed,1);
  assert.equal(x.stats.selected,0);
  assert.equal(x.model.live[0].length,1);
  assert.equal(identify(x.model.state),identify(reply));
  x.boundary();assert.equal(x.model,undefined);assert.equal(x.pending,undefined);
  assert.equal(x.seen.size,0);assert.equal(x.plan,undefined);
});
test('Removing retention cancels the choice of law but preserves observation',()=>{
  const x=setup({forget:true}),before=x.model.state;
  const trial=x.propose({},menu,12);
  x.prepare({d:4},2);
  const reply=transition(line(),before,4,[push]);
  x.observe(before,reply,{d:4},false,trial);
  assert.equal(x.stats.forgotten,1);
  assert.equal(x.model.live[0].length,x.model.candidates[0].length);
  assert.equal(identify(x.model.state),identify(reply));
  const y=setup({noProbe:true});
  y.propose({},menu,12);assert.equal(y.stats.attempted,0);
});
test('A broken prefix, a missing sensor or a depleted budget cannot silently extend a route',()=>{
  const x=setup({},line(2,6,4));
  const t=x.propose({},menu,8);
  assert(t);
  x.prepare({d:1},1);
  const old=x.model.state;
  x.observe(old,old,{d:1},false);
  assert.equal(x.plan,undefined);
  assert.equal(x.propose({},menu,0),undefined);
  x.budget.tests=0;x.budget.search=0;
  assert.equal(x.propose({},menu,8),undefined);
  x.prepare({d:3},2);x.observe(old,undefined,{d:3},false);
  assert.equal(x.stats.missing,1);assert.equal(x.model,undefined);
});
test('New choices and their controls remain opt-in',()=>{
  const standard=edition('factoredoperatordenials');
  assert.equal(standard.rolePrograms,undefined);
  const chosen=edition('factoredcoupledroles');
  assert.deepEqual(chosen,{...standard,rolePrograms:true});
  assert.deepEqual(edition('factoredpassiveroles'),{...chosen,readOnlyRoles:true});
  assert.deepEqual(edition('factoredamnesicroles'),{...chosen,forgetRoles:true});
  assert.deepEqual(edition('factoredunaskedroles'),{...chosen,unaskedRoles:true});
});
