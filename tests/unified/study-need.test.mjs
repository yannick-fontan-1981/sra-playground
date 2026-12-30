import test from 'node:test';
import assert from 'node:assert/strict';
import {configuration} from '../../src/gsa/factors/agent.mjs';
import {eligibleForChoice} from '../../src/gsa/factors/relations.mjs';
import {coveredByTest} from '../../src/gsa/factors/study-need.mjs';
import {Inferences} from '../../src/gsa/factors/inferences.mjs';
import {CoupledOperations} from '../../src/gsa/factors/role-ensemble.mjs';
import {indexWorld} from '../../src/gsa/factors/processes.mjs';

const menu=[1,2,3,4];
const rival={command:{d:2},relation:'example',utility:1,trialInference:{proof:{phase:'test'}},study:{effect:()=>true}};
test('Only an admissible testable proposition can cover the request',()=>{
  assert(coveredByTest([rival],menu,3));
  assert(!coveredByTest([rival],menu,0));
  assert(!coveredByTest([rival],[1],3));
  for(const patch of [{study:{}},{utility:NaN},{trialInference:{}},{trialInference:undefined}])
    assert(!coveredByTest([{...rival,...patch}],menu,1));
  assert(coveredByTest([{...rival,trialInference:{terminal:true},study:undefined}],menu,1));
  assert(!coveredByTest(eligibleForChoice([rival],'example'),menu,3));
});
test('A withheld offer cannot prevent the new proposer from thinking',()=>{
  const inf=new Inferences([],{rolePrograms:true,requestRoles:true});
  inf.probes=[inf.coupled];
  const rights=[];
  inf.coupled.propose=(s,m,l,needed)=>{rights.push(needed)};
  const candidates=[rival];
  for(const name of [undefined,'example','different'])
    inf.offer({},menu,3,candidates,()=>eligibleForChoice(candidates,name));
  assert.deepEqual(rights,[false,true,false]);
});
function line(){
  const count=7;
  return indexWorld({base:{turn:0,agents:[2],crates:[3],threats:[],mirrors:[],bridges:[]},
    w:count,h:1,tones:[2],count,sites:[5],water:Array(count).fill(0),wall:Array(count).fill(0),
    conditions:[],gates:[],reflectors:[],step:[0,0,0,-1,1].map((d,i)=>
      Array.from({length:count},(_,j)=>i<3||j+d<0||j+d>=count?-1:j+d))});
}
test('When an existing test suffices, the study can learn without running a second search',()=>{
  const a=new CoupledOperations();
  a.start(line());
  assert.equal(a.propose({},menu,8,false),undefined);
  assert.equal(a.stats.projected+a.stats.tests,0);
  a.model.read=n=>({state:n,unclaimed:[]});
  const s=a.model.state;
  a.prepare({d:4},1);
  a.observe(s,{...s,agents:[3],crates:[4]},{d:4},false);
  assert.equal(a.stats.contributed,1);
  assert.equal(a.model.live[0].length,1);
  const x=a.propose({},menu,2,true);
  assert.equal(x.command.d,4);
  assert.equal(a.stats.opportunities,a.stats.needed+a.stats.covered);
  assert.equal(a.stats.needed,1);
  assert.equal(a.stats.covered,1);
});
test('An execution different from the forecast cannot narrow this question',()=>{
  const a=new CoupledOperations();
  a.start(line());a.model.read=n=>({state:n,unclaimed:[]});
  const s=a.model.state;
  a.prepare({d:4},1);
  a.observe(s,{...s,agents:[3],crates:[4]},{d:3},false);
  assert.equal(a.stats.contributed,0);
  assert.equal(a.stats.mismatch,1);
  assert.equal(a.model.live[0].length,a.model.candidates[0].length);
});
test('Activation, composition and the request for a proposal are distinct treatments',()=>{
  const standard=configuration('factoredoperatordenials');
  assert(!standard.rolePrograms&&!standard.requestRoles);
  const base=configuration('factoredretainedroles');
  assert(base.rolePrograms&&base.keepRoles&&base.reviseRoles&&base.unaskedRoles);
  assert(!base.requestRoles&&!base.composeRoles);
  const requested=configuration('factoredrequestedroles');
  assert.deepEqual(requested,{...base,requestRoles:true});
  assert.deepEqual(configuration('factoredcomposedroles'),{...requested,composeRoles:true});
  assert.deepEqual(configuration('factoredrequestedroleswithoutrequestroles'),base);
});
