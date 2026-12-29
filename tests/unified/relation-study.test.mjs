import assert from 'node:assert/strict';
import test from 'node:test';
import {RelationStudy,differentConditions} from '../../src/gsa/factors/relation-study.mjs';
import {Relative} from '../../src/gsa/factors/relational-motion.mjs';
import {configure,closed} from '../../src/gsa/factors/processes.mjs';
import {conditionFamily} from '../../src/gsa/factors/condition-branches.mjs';
import {inferCondition,subjects} from '../../src/gsa/factors/condition-readings.mjs';
import {preference,prediction} from '../../src/gsa/factors/condition-preference.mjs';

const position=n=>({agents:[n>0?0:5,n>1?1:6,n>2?2:7],turn:0,crates:[],mirrors:[],threats:[],bridges:[]});
const map=open=>({cells:Array.from({length:10},(_,i)=>({center:open&&i===8?0:1}))});
function scene(){
  const conditions=[{plates:[0,1,2],linked:[{i:8,open:false}]},{plates:[3,4],linked:[{i:9,open:false}]}];
  const g={conditions,...map(false),base:position(0),floor:0};
  for(const c of conditions)c.linked[0].condition=c;
  configure(g,g.base,{op:'all'});
  return g;
}
test('revising one binding preserves another, corrects its projection and can be withdrawn',()=>{
  const g=scene(),prior=g.relation,observer=new RelationStudy();
  let old=g.base;
  for(const n of [1,2,3,2,0,1,0,3]){
    const state=position(n),view=map(n>0);
    observer.learn(g,old,{map:view,state});
    g.conditions[0].linked[0].open=n>0;
    configure(g,state,observer.apply(g,prior));
    old=state;
  }
  assert.equal(g.relation.conditions[0].op,'some');
  assert.equal(g.conditions[1].op,'all');
  assert(!closed(position(1),g.conditions[0].linked[0]));
  assert(closed(position(0),g.conditions[0].linked[0]));
  assert(differentConditions(g.relation,prior));
  assert.equal(observer.counts.revised,1);
  assert(observer.counts.repaired>0);assert(observer.counts.reused>0);
  observer.learn(g,old,{map:map(false),state:old});
  assert.equal(observer.apply(g,prior),prior);assert.equal(observer.counts.withdrawn,1);
  observer.boundary();assert.equal(observer.memo.size,0);
});
test('a missing prior can be rebuilt without giving it a label from a future reading',()=>{
  const s=conditionFamily(3,{op:'constant'});
  const stream=[0,1,2,3,0,1,3,1,0,2,3].map(any=>({any}));
  const data=[];
  let edited=0;
  for(let i=1;i<stream.length;i++){
    const history=stream.slice(Math.max(0,i-2),i+1);
    const h=preference(s,data),predicted=prediction(s,h.preferred,history);
    if(i===1)assert.equal(predicted,false);
    const changed=(stream[i-1].any===3)!==(stream[i].any===3);
    if(changed&&predicted)edited++;
    data.push({history,changed});
  }
  assert(edited>0);assert.equal(preference(s,data).binding.op,'all');
  const record={k:3,who:subjects(position(0)),rows:data};
  assert.deepEqual(inferCondition(record),inferCondition(JSON.parse(JSON.stringify(record))));
});
test('holding out an inherited effect removes the weight even with a donor present',()=>{
  const memory=[{op:'cohort',weights:[0,0,0,0,10]}];
  const known=new Relative(memory,{fixedActivation:true});
  const masked=new Relative(memory,{fixedActivation:true,maskActivation:true,reviseActivation:true});
  assert.equal(known.fixedRelation.op,'all');assert.equal(masked.fixedRelation.op,'constant');
  assert.equal(masked.connections.support,undefined);
  masked.connections.see(3,2,3,true);
  assert.equal(masked.fixedRelation.op,'constant');
  assert(masked.activation);assert(!known.activation);
});

test('the same total can mean opposite things for two participants, even after a polarity change',()=>{
  const current=(n,b)=>({...position(n),crates:[b?2:10]});
  for(const inverted of [false,true]){
    const g=scene(),prior=g.relation,study=new RelationStudy(undefined,true);
    const c=g.conditions[0],gate=c.linked[0];
    let from=g.base=current(0,false);
    gate.open=inverted;g.cells=map(inverted).cells;
    for(const [n,b]of [[1,0],[1,1],[0,1],[0,0],[2,0],[2,1],[1,1],[1,0],[2,0],[1,1],[0,0]]){
      const state=current(n,b),open=inverted!==Boolean(n&&b);
      study.learn(g,from,{map:map(open),state});
      gate.open=open;from=state;
      configure(g,state,study.apply(g,prior));
    }
    assert(study.pairs.extended>0);
    assert(study.pairs.revised>0);
    assert.equal(c.pair?.subject.bits,'0001');
    assert(!g.conditions[1].pair);
    assert.equal(closed(current(2,0),gate),!inverted);
    assert.equal(closed(current(1,1),gate),inverted);
    configure(g,from,prior);
    assert(!c.pair);
    assert.equal(closed(current(2,0),gate),closed(current(1,1),gate));
    study.boundary();
    assert.equal(study.apply(g,prior),prior);
  }
});
test('a scope without a second observed role retains the single-input family',()=>{
  const study=new RelationStudy(undefined,true);
  const s=study.scopeFor({k:2,who:subjects(position(1))},'all');
  assert.equal(study.pairs.variants,0);
  assert(s.children.every(x=>typeof x.bindings.subject==='string'));
});
test('the pilot exports paired laws and circuit measurements even when no opportunity occurs',async()=>{
  const {Reasoner,configuration}=await import('../../src/gsa/factors/agent.mjs');
  const {relative,inferences,reviseActivation,testActivation,returnActivation,
    pairedActivation,circuitActivation}=configuration('factoredpairedactivation');
  const agent=new Reasoner([],{relative,inferences,reviseActivation,testActivation,returnActivation,
    pairedActivation,circuitActivation});
  agent.boundary();
  assert.equal(agent.stats.circuitActivation.combined,0);
  assert.equal(agent.stats.pairedActivation.revised,0);
  assert.equal(agent.stats.pairedActivation,agent.inferences.pairStudy);
  assert.equal(agent.stats.circuitActivation,agent.inferences.circuitStudy);
});
