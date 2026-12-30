import assert from 'node:assert/strict';
import test from 'node:test';
import {learnContexts,rankContexts,supported,shared} from '../../src/gsa/factors/context-preference.mjs';
import {orderBy} from '../../src/gsa/factors/conditional-order.mjs';

const pair=(flag,reverse=false)=>[true,false].map(high=>({conditions:[
  ...flag?['fragile']:[],...high?['large']:[]],offered:true,win:high!==reverse}));
const cues=b=>pair(b).map(t=>t.conditions);
const source=(n,r)=>Array.from({length:n},()=>[pair(r,r)]);
const all=[...source(7,false),...source(4,true)];

test('a common fact cannot rank an option and an unoffered row cannot supply the test context',()=>{
  assert.deepEqual([...shared([['here','x'],['here','y']])],['here']);
  assert.equal(shared([]).size,0);
  assert.throws(()=>shared([['color/2'],['color/2']]));
  assert.throws(()=>learnContexts(all,{minimum:1}));
  const extra=all.map(q=>[q[0].concat([{...q[0][1],offered:false,conditions:[]}])]);
  assert(learnContexts(extra).rules.find(t=>t.selected?.f==='fragile'));
});
test('a preference can be reversed under a different common circumstance',()=>{
  const model=learnContexts(all);
  const r=model.rules.find(t=>t.selected?.f==='fragile');
  assert(r&&supported(r,true));assert.equal(r.partitions,1);
  assert.deepEqual(rankContexts(model,cues(true)).scores,cues(true).map(orderBy(model)));
  const diff=(b,mode)=>{
    const [a,c]=rankContexts(model,cues(b),{mode}).scores;
    return Math.sign(a-c);
  };
  assert.equal(diff(true,'parent'),1);
  assert.equal(diff(true,'veto'),0);
  assert.equal(diff(true,'invert'),-1);
  assert.equal(diff(false,'invert'),1);
  assert.equal(diff(true,'weight'),-1);
  assert.equal(diff(false,'weight'),1);
  assert.throws(()=>rankContexts(model,cues(true),{mode:'unknown'}));
});
test('all copies of a witness get only one source of support',()=>{
  const train=[...source(7,false),Array.from({length:20},()=>pair(true,true))];
  const m=learnContexts(train);
  assert(m.rules.every(t=>!t.selected));
  assert.deepEqual(rankContexts(m,cues(true),{mode:'invert'}).scores,rankContexts(m,cues(true)).scores);
});
test('duplicated and complemented contexts have a single effective partition',()=>{
  const mirror=all.map(([rows])=>[rows.map(t=>({...t,conditions:t.conditions.concat(
    t.conditions.includes('fragile')?['sensitive']:['robust'])}))]);
  const r=learnContexts(mirror).rules;
  assert.equal(r.length,1);assert.equal(r[0].partitions,1);
  assert.equal(r[0].selected.f,'fragile');
});
test('the ordering follows neither menu position nor source order',()=>{
  const a=learnContexts(all),b=learnContexts(all.toReversed().map(g=>[g[0].toReversed()]));
  const x=rankContexts(a,cues(true),{mode:'invert'}).scores;
  const y=rankContexts(b,cues(true).reverse(),{mode:'invert'}).scores;
  assert.deepEqual(x,y.reverse());
});
test('a split requires actual conflicting outcomes in matched trials',()=>{
  const blank=all.map(([rows])=>[rows.map(t=>({...t,win:true}))]);
  assert.deepEqual(learnContexts(blank).rules,[]);
  assert.deepEqual(rankContexts(learnContexts([]),cues(true),{mode:'invert'}).scores,[0,0]);
});
