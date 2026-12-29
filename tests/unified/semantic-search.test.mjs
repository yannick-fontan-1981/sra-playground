import test from 'node:test';
import assert from 'node:assert/strict';
import {scan,representation} from '../../src/gsa/factors/scene.mjs';
import {Reasoner,configuration} from '../../src/gsa/factors/agent.mjs';
import {SemanticSearch} from '../../src/gsa/factors/semantic-search.mjs';

const frame=(k=4)=>{
  const r=Array.from({length:11},()=>Array(11).fill(0));
  r[4][3]=k;r[4][6]=k;r[5][7]=2;r[4][8]=1;
  return scan(r);
};
const probe=p=>({relation:'responseTo',utility:.5,command:{d:6,p}});
test('a different executed command teaches only its own interpretation',()=>{
  const q=new SemanticSearch(),s=frame();
  q.before(s,representation(s,0,0));
  const a=probe([3,4]),b=probe([6,4]);
  q.decide(a,[a,b],20,()=>false,c=>c);
  assert.equal(q.history.size,0);
  q.observe(b.command,frame(2),false,false);
  assert.equal(q.history.get('point').length,1);
  assert.deepEqual(q.history.get('point')[0].command,b.command);
  assert.equal(q.history.get('point')[0].symbol,'fresh');
  q.boundary();
  assert.equal(q.previous,undefined);assert.equal(q.seen.size,0);
  assert.equal(q.history.get('point').length,1);
  assert.equal(new SemanticSearch().history.size,0);
});
test('an earned credit is recorded without interpreting the next level as its effect',()=>{
  const q=new SemanticSearch(),s=frame();
  q.before(s,representation(s,0,0));
  q.observe({d:5},undefined,true,false);
  assert.equal(q.history.get('activation')[0].symbol,'credit');
  assert.equal(q.previous,undefined);
});
test('a prior decision with a plan is protected regardless of the current count',()=>{
  const p=probe([3,4]),q=new SemanticSearch(),s=frame();
  q.before(s,representation(s,0,0));
  assert.equal(q.decide({...p,route:[6]},[p],3,()=>false,()=>{throw Error('unexpected')}),undefined);
  assert.equal(q.counts.compared,0);
});
test('the same agent configuration can be measured and withdrawn',()=>{
  assert.ok(configuration('factoredsemanticsearch').semanticSearch);
  const o=configuration('factoredsemanticsearchwithoutsemanticsearch');
  assert.ok(!o.semanticSearch&&o.responsePrior);
  const agent=new Reasoner([],{semanticSearch:true});
  agent.boundary();assert.ok(agent.semanticSearch);assert.equal(agent.stats.semanticSearch.executed,0);
});
