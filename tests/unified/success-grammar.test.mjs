import test from 'node:test';
import assert from 'node:assert/strict';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {SuccessGrammar,describeEvent,signs} from '../../src/gsa/factors/success-grammar.mjs';
const frame=(x,ink=2,c=8)=>{
  const rows=Array.from({length:16},()=>Array(16).fill(0));
  for(const [i,k]of [[x,ink],[11,c]])for(const h of [4,5])for(const w of [i,i+1])rows[h][w]=k;
  return scan(rows);
};
const at=(x,ink=2,role='exception',color=8)=>{
  const v={scene:frame(x,ink,color)},c={d:6,p:[x,4]};
  const subject=v.scene.label(c.p);
  const claims=[{subject,other:[],path:['pair','C20','contrast',role,'address']}];
  return {v,c,claims,word:describeEvent(v,c,claims)};
};
const put=(m,a,b,credit=false)=>m.observe(a.v,a.c,a.claims,b?.v.scene,credit,false);
test('a working sequence is retained only after credit and is isolated by universe',()=>{
  const m=new SuccessGrammar(),a=at(2),b=at(5,4,'counterpart');
  put(m,a,b);
  assert.equal(m.forecast(b.word).value,0);
  put(m,b,null,true);
  assert.equal(m.counts.learned,2);
  assert.ok(m.forecast(a.word).role>m.forecast(b.word).role);
  assert.equal(m.history.length,0);
  put(m,a,b);
  assert.ok(m.forecast(b.word).role>m.forecast(a.word).role);
  assert.ok(m.forecast(b.word).ending>m.forecast(a.word).ending);
  assert.equal(new SuccessGrammar().forecast(a.word).value,0);
});
test('a translation and an ink substitution preserve the relational evidence alone',()=>{
  const a=at(2),b=at(6,7);
  const {appearance:one,...same}=signs(a.word),{appearance:two,...moved}=signs(b.word);
  assert.deepEqual(same,moved);
  assert.notEqual(one,two);
  const m=new SuccessGrammar();
  put(m,a,null,true);
  const f=m.forecast(b.word);
  assert.ok(f.value>0);assert.equal(f.appearance,0);
  assert.equal(f.value,m.forecast(a.word).value);
  assert.ok(![...m.store.keys()].some(k=>k.includes('2,4')));
});
test('a return to an earlier public state removes the detour, not its destination',()=>{
  const a=at(2),b=at(5,7,'counterpart'),m=new SuccessGrammar();
  put(m,a,b);put(m,b,a);put(m,a,null,true);
  assert.equal(m.counts.cyclic,2);
  assert.equal(m.counts.learned,1);
  assert.equal(m.forecast(b.word).role,0);
  put(m,b,b);
  assert.equal(m.counts.ignored,1);
  put(m,b,a);m.boundary();put(m,a,null,true);
  assert.equal(m.forecast(b.word).role,0);
  assert.equal(m.witnesses,2);
});
test('a failed attempt without a visible successor does not become an example',()=>{
  const a=at(2),b=at(5,3),m=new SuccessGrammar();
  put(m,b,a);m.observe(a.v,a.c,a.claims,undefined,false,true);
  assert.equal(m.history.length,0);assert.equal(m.witnesses,0);
  assert.equal(m.store.size,0);
});

import {configuration} from '../../src/gsa/factors/agent.mjs';
import {recallCounts,recallGain,sequenceSupport} from '../../src/gsa/factors/success-grammar.mjs';
import {forecasts} from '../../scripts/unified/history-grammar.mjs';
test('the online score reproduces the measured tie break and cannot overturn a strict prior',()=>{
  const m=new SuccessGrammar(),a=at(2),b=at(6,3,'counterpart');
  put(m,a,null,true);
  const good=m.forecast(a.word),other=m.forecast(b.word);
  assert.equal(good.appearance,0);
  const table=forecasts([good,other],[.4,.4]);
  assert.deepEqual(table.tiePhase,[sequenceSupport(good),sequenceSupport(other)]);
  const start={recall:other,fixed:.4},end={recall:good,fixed:.4},counts=recallCounts();
  assert.ok(recallGain(start,end,0,counts)>0);
  assert.equal(recallGain({...start,fixed:.5},end,0,counts),undefined);
  assert.equal(recallGain(start,end,1,counts),undefined);
  for(const r of m.store.values())assert.ok(![...r.count.keys()].some(t=>t.startsWith('appearance|')));
});
test('withdrawing the grammar keeps the previous decision policy',()=>{
  const control=configuration('factoredchoiceprior');
  const candidate=configuration('factoredsuccessgrammar');
  assert.ok(candidate.successGrammar&&candidate.meaningBranches&&candidate.functionalRoles);
  assert.deepEqual(configuration('factoredsuccessgrammarwithoutsuccessgrammar'),control);
});

import {resolveOpportunity} from '../../src/gsa/factors/success-grammar.mjs';
import {compareOpportunity} from '../../scripts/unified/review-opportunity.mjs';
test('the guard distinguishes confidence ties from competing prospects of completion',()=>{
  const a={ending:.1},b={ending:.3};
  assert.equal(resolveOpportunity(.6,a,b),true);
  assert.equal(resolveOpportunity(.6,b,a),false);
  assert.equal(resolveOpportunity(.4,b,a),true);
  assert.equal(resolveOpportunity(.6,a,a),false);
  assert.equal(resolveOpportunity(undefined,a,b),false);
  assert.deepEqual(configuration('factoredguardedsuccesswithoutguardedrecall'),configuration('factoredsuccessgrammar'));
});
test('the historical intervention does not break an experimental tie through its position',()=>{
  const x={ending:.01,conditional:0,depthSeen:1,form:0,role:0,context:0,relation:0};
  const y={...x,role:1,context:1,conditional:.5};
  const measure=(candidates,labels,protect)=>{
    const m=Object.fromEntries('comparisons positive top offeredTerminal found gains losses better worse changed terminalGained terminalLost'.split(' ').map(k=>[k,0]));
    compareOpportunity(m,[.6,.6],candidates,labels,protect);
    return m;
  };
  const direct=measure([x,y],[2,1],false);
  const protectedResponse=measure([x,y],[2,1],true);
  assert.equal(direct.losses,.5);
  assert.equal(protectedResponse.losses,0);
  assert.deepEqual(direct,measure([y,x],[1,2],false));
  assert.deepEqual(protectedResponse,measure([y,x],[1,2],true));
});
