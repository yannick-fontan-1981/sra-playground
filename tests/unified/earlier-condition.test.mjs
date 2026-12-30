import test from 'node:test';
import assert from 'node:assert/strict';
import {closing,EvolvingMeasures} from '../../src/gsa/factors/evolving-measures.mjs';
import {EarlierCondition,alignment,premises} from '../../src/gsa/factors/earlier-condition.mjs';
import {chronological,judge} from '../../scripts/unified/read-moments.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';

const groups=(x,y)=>({counts:new Map([['first',x],['next',y]])});
test('conjecture a zero and an equality, and leave other trajectories open',()=>{
  assert.equal(closing(6,-3),2);
  assert.equal(closing(-3,3),1);
  assert.equal(closing(4,-3),0);
  const m=new EvolvingMeasures();
  assert(!m.observe(groups(10,2)).near.length);
  assert(!m.observe(groups(8,2)).near.length);
  const pieces=m.observe(groups(6,2));
  assert.deepEqual(pieces.near,[{k:'counts/first=next',v:4,increment:-2,steps:2}]);
  const next=m.observe(groups(4,2));
  assert.equal(next.near.length,2);
  assert(m.observe(groups(2,2)).at.includes('counts/first=next'));
  assert(!m.observe(groups(2,2)).near.length);
  m.restart();assert(!m.observe(groups(0,2)).at.length);
});
const facts=a=>({scene:new Set(a),local:new Set(),balance:new Set(),trend:new Set()});
test('two accidentally equivalent conditions split a vote if they diverge',()=>{
  const a=premises([facts(['x']),facts(['x','both','one']),facts(['x'])],1);
  assert.equal(a.scene.length,1);
  assert.equal(alignment(a,facts(['one'])).combined,.5);
  assert.equal(alignment(a,facts(['one','both'])).combined,1);
  assert.equal(alignment(a,facts(['x'])).combined,0);
});
test('time selectivity and retrospective ordering are different outcomes',()=>{
  const a=[.6,.1,.9,.9].map((k,i)=>({values:{k},i,due:i===2}));
  const t=judge(a,'k',.5);
  assert.equal(t.credit,.5);assert(!t.correct);assert(t.early);assert(t.possible);
});
const view=x=>Array.from({length:9},(_,i)=>Array.from({length:12},(_,j)=>+(i===3&&j<=x)));
test('an interruption cannot create an ending, a previous credit is unavailable on the triggering frame',()=>{
  const state=new EarlierCondition();
  state.before(scan(view(4)));state.after(true,false);
  state.before(scan(view(2)));state.after(false,false);
  state.before(scan(view(3)));state.after(true,true);
  assert.equal(state.memory.length,0);
  const history=[5,4,3,2,1,0].map((x,i)=>({view:view(x),action:1,credit:i===2}));
  const elections=chronological(history,{});
  assert.equal(elections[2].witnesses,0);assert.equal(elections[3].witnesses,1);
  history[4].view=view(6);history[4].credit=true;
  const repeated=chronological(history,{});
  assert.deepEqual(elections[3].values,repeated[3].values);
});
