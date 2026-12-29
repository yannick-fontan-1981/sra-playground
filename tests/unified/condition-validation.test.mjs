import test from 'node:test';
import assert from 'node:assert/strict';
import {heldBack,prospective,validationCounts,preserveSuffix,projects}
  from '../../src/gsa/factors/condition-validation.mjs';
import {configure,indexWorld} from '../../src/gsa/factors/processes.mjs';

function setting(){
  const at=i=>({turn:0,agents:[i],crates:[],mirrors:[],threats:[],bridges:[]});
  const state=at(0),base={op:'constant'},gate={i:2,open:true},c={linked:[gate],plates:[1,3]};
  const step=[[],[],[],[-1,0,1,2],[1,2,3,-1]];
  const g=indexWorld({base:state,step,count:4,w:4,h:1,sites:[3],wall:[],water:[],gates:[gate],conditions:[c]});
  configure(g,state,base);
  const amended={...base,conditions:[{op:'some'}]};
  const item={binding:{subject:'any',op:'some'},hasEvidence:true,
    scope:{children:[{bindings:base}]},record:{rows:[]}};
  const study={memo:new Map([[c,item]])};
  const path=[0,1,2,3].map(i=>({command:4,edge:{state:at(i)}}));
  const test={proof:{phase:'projection'},future:state,model:[{}]};
  return {g,state,base,amended,study,item,path,test,stats:validationCounts()};
}
test('simulate a route already under way with and without the local revision',()=>{
  const {g,state,base,amended,study,path,test,stats}=setting();
  assert.equal(projects(g,state,base,path.slice(1),test.model),true);
  assert.equal(projects(g,state,amended,path.slice(1),test.model),false);
  assert.equal(g.relation,base);
  assert.equal(preserveSuffix(g,state,base,amended,study,path,test,stats),base);
  assert.equal(stats.retained,1);
  assert.equal(preserveSuffix(g,state,base,amended,study,undefined,test,stats),amended);
  test.future={...state,agents:[1]};
  assert.equal(preserveSuffix(g,state,base,amended,study,path,test,stats),amended);
  g.wall[2]=true;
  test.future=state;
  assert.equal(preserveSuffix(g,state,base,amended,study,path,test,stats),amended);
  assert.equal(stats.neither,1);
});
test('a later distinct contrast supports the revision, an inverse or a fit to itself does not',()=>{
  const {g,state,base,amended,study,item,path,test,stats}=setting();
  const pair=(a,b)=>({history:[{any:a},{any:b}],changed:true});
  item.record.rows.push(pair(0,1));
  prospective(item,pair(1,0),true,false,stats);
  assert.equal(heldBack(g,study,base,amended,stats),base);
  prospective(item,pair(0,2),true,false,stats);
  assert.equal(stats.passed,1);
  assert.equal(preserveSuffix(g,state,base,amended,study,path,test,stats),amended);
  item.binding.op='odd';
  assert.equal(heldBack(g,study,base,amended,stats),base);
});
test('when the amended law also permits the suffix, keep it in the planner',()=>{
  const {g,state,base,study,path,test,stats}=setting();
  const amended={...base,conditions:[{op:'all'}]};
  assert.equal(preserveSuffix(g,state,base,amended,study,path,test,stats),amended);
  assert.equal(stats.both,1);
});
import {prefixCounts} from '../../src/gsa/factors/plan-prefix.mjs';
test('a later obstruction may leave a currently shared step available for rechecking',()=>{
  const {g,state,base,amended,study,path,test,stats}=setting();
  const counts=prefixCounts();
  g.wall[2]=true;
  assert.equal(preserveSuffix(g,state,base,amended,study,path,test,stats,counts),base);
  assert.equal(stats.neither,1);
  assert.equal(counts.studied,1);
  assert.equal(counts.common,1);
  assert.equal(counts.carried,1);
  g.wall[1]=true;
  assert.equal(preserveSuffix(g,state,base,amended,study,path,test,stats,counts),amended);
  assert.equal(counts.studied,2);
  assert.equal(counts.carried,1);
});

import {archiveSignal,validateArchive,earlierMap,signalChecks} from '../../src/gsa/factors/signal-archive.mjs';
test('retain a calibration only when its complete projected suffix is reproducible',()=>{
  const {g,state,base,path,test}=setting(),stats=signalChecks();
  const memory=archiveSignal(g,path,stats);
  const gate=g.barrier[2];
  gate.open=false;
  configure(g,state,base);
  assert(!projects(g,state,base,path.slice(1),test.model));
  assert(validateArchive(g,state,path,test.model,memory));
  assert(!validateArchive(g,state,path.slice(),test.model,memory));
  assert.equal(stats.complete,1);
  assert.equal(g.barrier[2],gate);assert.equal(gate.open,false);
  assert.equal(gate.reversed,false);
  g.wall[3]=true;
  assert(!validateArchive(g,state,path,test.model,memory));
  assert.equal(stats.partial,1);
  g.conditions[0].plates.push(2);
  assert(!earlierMap(g,memory));
  assert.equal(stats.unbound,1);
});
