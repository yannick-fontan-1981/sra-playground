import test from 'node:test';
import assert from 'node:assert/strict';
import {conditionFamily} from '../../src/gsa/factors/condition-branches.mjs';
import {activationQuestion} from '../../src/gsa/factors/condition-question.mjs';
import {askToOpen,roundTrips,testCounts} from '../../src/gsa/factors/condition-travel.mjs';
import {indexWorld,configure,identify,transition} from '../../src/gsa/factors/processes.mjs';

function field(){
  const n=8,base={agents:[1],turn:0,crates:[],threats:[],mirrors:[],bridges:[]};
  const step=[[],...[-n,n,-1,1].map(d=>Array.from({length:n},(_,i)=>i+d<0||i+d>=n?-1:i+d))];
  const gate={i:6,open:false};
  const g=indexWorld({base,step,w:n,h:1,count:n,sites:[7],gates:[gate],wall:[],water:[],
    conditions:[{plates:[4,5],linked:[gate]}]});
  configure(g,base,{op:'all'});
  return g;
}
test('a useful experiment can have a long neutral prefix and a certified return',()=>{
  const g=field(),state=g.base,commands=[1,2,3,4],stats=testCounts();
  const query=askToOpen(g,state,commands,[{}],new Set(),7,undefined,stats);
  assert(query);assert.equal(query.proof.cost,6);assert(query.proof.separated>0);
  assert.deepEqual(query.path.map(t=>t.command),[4,4,4]);
  let s=query.path.at(-1).edge.state;
  for(let j=0;j<3;j++)s=transition(g,s,3,[{}]);
  assert.equal(identify(s),identify(state));
  for(const left of [1,5,6])assert(!askToOpen(g,state,commands,[{}],new Set(),left,undefined,stats));
  assert(!askToOpen(g,state,[1,2,4],[{}],new Set(),7,undefined,stats));
  assert(!askToOpen(g,state,commands,[{}],new Set([4]),7,undefined,stats));
});
test('a move displacing a crate or touching a gate cannot buy a claimed free experiment',()=>{
  const g=field();g.base.crates=[2];
  const rule={translation:true,from:[1,0],to:[2,0]};
  const paths=roundTrips(g,g.base,[3,4],[rule],new Set(),20);
  assert(paths.every(path=>path[0].command!==4));
  g.base.crates=[];g.base.agents=[6];
  assert.deepEqual(roundTrips(g,g.base,[3,4],[rule],new Set(),20),[]);
});
test('equivalent choices and unresolved measurements cannot fabricate a plan disagreement',()=>{
  const a=conditionFamily(2,{responses:['state'],delays:[0]});
  const scope={...a,children:a.children.filter(t=>['some','once'].includes(t.bindings.op))};
  const q={cost:1,restore:1,input:[{any:1}],commands:['play']};
  const same=activationQuestion(scope,[],[{any:0}],[q],{remaining:5});
  assert(!same.test);
  const rival=activationQuestion(scope,[],[{any:0}],[q,{...q,input:[{any:2}],commands:['double']}],{remaining:5});
  assert(rival.test);assert.equal(rival.test.index,1);
  assert(!activationQuestion(scope,[],[{any:0}],[{...q,input:[{}]}],{remaining:5}).test);
});
