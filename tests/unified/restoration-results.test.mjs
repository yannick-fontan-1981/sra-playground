import test from 'node:test';
import assert from 'node:assert/strict';
import {confirmTrial,statistics,preservesHistory} from '../../scripts/unified/restoration-results.mjs';

function trial(){
  const best={command:{d:5},ref:'a',effect:'b',mass:1,ratio:1/Math.sqrt(3)};
  const supply={stage:'supply',best,demand:{d:4},denied:'r',controlled:true};
  const row={won:0,steps:[5,4,4,'undo',5,4].map((action,i)=>({level:1,action,after:[0,1,2,1,3,4][i]}))};
  const ds=['a','b','r','u','s','t'].map(source=>({source}));
  ds[2].modelReceipt={repair:{denied:'r',best}};
  ds[3].restoration={question:{failed:'r',prior:'a',effect:'b'}};
  ds[3].modelReceipt={exact:true};
  ds[4].modeling={question:{restoration:supply,steps:[5,4],hypotheses:[{relation:'partialReturn'}]}};
  ds[4].modelReceipt={repair:{confirmed:true,restored:1},observed:[{matched:true}]};
  ds[5].modeling={question:{restoration:{...supply,restored:'s',stage:'retry'},steps:[4],
    terms:[{box:[1,0,1,0]}],registration:{axis:[1,0]},hypotheses:[{relation:'enablesResponse'}]}};
  ds[5].modelReceipt={repair:{used:1,moved:true},observed:[{matched:true}]};
  const give=[[4,[0,7]]],take=[[4,[7,0]],[0,[3,0]],[1,[0,3]]];
  const events=[give,take,[],[],give,take].map(edges=>({inner:new Map(edges),all:new Map(edges)}));
  Object.assign(events[5],{before:[[0,3,0]],after:[[0,0,3]]});
  return {row,ds,events};
}
test('the denial, restoration and second intervention require the same action and input',()=>{
  const {row,ds,events}=trial();
  const trials=[4,5].map(i=>confirmTrial(row,ds,events,i));
  assert.equal(trials[1].consumed,1);
  assert.equal(statistics([{trials,denials:1,steps:6}]).responded,1);
  assert.equal(statistics([{trials,denials:1,steps:6}]).credits,0);
  for(const corrupt of [
    t=>t.row.steps[3].after=8,t=>t.row.steps[2].action=2,
    t=>t.events[5].all.delete(4),t=>t.events[4].all.delete(4),
    t=>t.events[5].after=[[0,3,0]],t=>t.events[2].inner.set(1,[3,4])
  ]){
    const t=trial();
    corrupt(t);
    assert.throws(()=>confirmTrial(t.row,t.ds,t.events,5));
  }
});
test('contradictory judgements about chronology and a controlled experiment remain separate',()=>{
  const {row,ds,events}=trial();
  const r=ds[5],q=r.modeling.question;
  q.hypotheses.unshift({relation:'enablesResponse',expect:false},{relation:'registrationStep'});
  r.modelReceipt.observed.unshift({matched:false,actual:true},{matched:true});
  assert(confirmTrial(row,ds,events,5).responsive);
  q.restoration.recovery='hypothesis';
  Object.assign(q.hypotheses.at(-1),{id:'hypothesis',expect:true,basis:{refusal:'r',preparation:'s'}});
  r.modelReceipt.observed.at(-1).id='hypothesis';
  assert(confirmTrial(row,ds,events,5).responsive);
  q.hypotheses.at(-1).basis.preparation='r';
  assert.throws(()=>confirmTrial(row,ds,events,5));
});
test('the verified reversal remains valid when a competing decision runs next',()=>{
  const {row,ds}=trial();
  ds[4].modeling.question={relation:'different'};
  assert(preservesHistory(row,ds,3));
  for(const change of [
    (r,d)=>{d[3].modelReceipt.exact=false},
    (r,d)=>{d[3].restoration.question.effect='elsewhere'},
    (r,d)=>{d[3].restoration.question.failed='invented'},
    r=>{r.steps[3].after=114},
    r=>{r.steps[3].action='reset'},
    r=>{r.steps[3].level=2},
    (r,d)=>{delete d[3].restoration}
  ]){
    const x=structuredClone({row,ds});
    change(x.row,x.ds);
    assert(!preservesHistory(x.row,x.ds,3));
  }
});
