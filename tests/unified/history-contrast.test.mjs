import test from 'node:test';
import assert from 'node:assert/strict';
import {HistoryContrast,historyOf,askContext,historyLimits,predictContext}
  from '../../src/gsa/factors/history-contrast.mjs';

const a={d:6,p:[4,5]},b={d:6,p:[6,7]},u={d:1},v={d:2};
const prefix=(...c)=>({prior:historyOf(c)});
function split(){
  const g=new HistoryContrast();
  g.observe('x',a,'x','r1');g.observe('x',a,'y','r2');
  return g;
}
test('A single contradiction does not decide between a common delay, a channel or an operand',()=>{
  const g=split(),m=g.model('x',a);
  assert.equal(m.status,'split');
  assert.equal(predictContext(m,[]),false);
  assert.equal(predictContext(m,historyOf([a])),true);
  assert.equal(predictContext(m,historyOf([u])),undefined);
  assert.equal(predictContext(m,historyOf([b])),undefined);
  assert.equal(g.model('x',b).status,'no-contrast');
  assert.equal(g.model('different',a).status,'no-contrast');
});
test('An inquiry needs a disputed choice and enough time for preparation and recovery',()=>{
  const m=split().model('x',a),requests=[prefix(u)];
  const probes=[prefix(a),{...prefix(u),restore:2}];
  assert.equal(askContext(m,probes,{left:4,requests}).status,'defer');
  const r=askContext(m,probes,{left:5,requests});
  assert.equal(r.status,'probe');assert.equal(r.index,1);assert.equal(r.cost,4);
  assert.deepEqual(r.support,['r1','r2']);assert(r.gain>0);
  assert.equal(askContext(m,probes,{left:5,requests:[prefix(a)]}).status,'defer');
  assert.equal(askContext(m,probes,{left:5,requests:[]}).status,'unneeded');
  assert.equal(askContext(m,probes,{left:5,requests:[{...prefix(u),irrelevant:true}]}).status,'defer');
  assert.equal(askContext(m,[{...prefix(u),available:false}],{left:8,requests}).status,'defer');
  assert.throws(()=>askContext(m,probes,{requests}));
});
test('Use another control to separate alternative explanations before reading the next consequence',()=>{
  const g=split();
  g.observe('x',u,'x','r3');
  assert.equal(g.forecast('x',a).prediction,undefined);
  g.observe('x',a,'y','r4');
  g.restart();g.observe('x',v,'x','r5');
  const f=g.forecast('x',a);
  assert.equal(f.prediction,true);
  assert.deepEqual(f.support,['r1','r2','r4']);
  g.restart();
  assert.equal(g.forecast('x',a).prediction,false);
  g.observe('x',a,'y','r6');
  assert.equal(g.forecast('x',a).status,'unexplained');
  g.clear();assert.equal(g.forecast('x',a).status,'no-contrast');
});
test('The same vocabulary can learn a targeted repetition, including a longer prefix',()=>{
  const g=new HistoryContrast();
  g.observe('x',a,'x','a0');g.observe('x',a,'x','a1');
  g.observe('x',a,'z','a2');
  g.observe('x',b,'x','b0');g.observe('x',b,'x','b1');
  g.observe('x',a,'x','a3');
  assert.equal(g.forecast('x',a).prediction,false);
  g.observe('x',a,'x','a4');
  assert.equal(g.forecast('x',a).prediction,true);
  assert(g.model('x',a).terms.some(t=>t.scope==='same'&&t.minimum===2));
});
test('Counters saturate by abstention, past episodes cannot answer, repeated references are not evidence',()=>{
  const g=split();
  assert.throws(()=>g.observe('x',a,'x','r1'));
  for(let i=0;i<=historyLimits.prior;i++)g.observe('x',b,'x',i);
  assert.equal(g.forecast('x',a).status,'limited');
  assert.equal(g.context('other').length,0);
  assert.throws(()=>g.observe(undefined,b,'x',100));
  const m=g.model('x',a);
  assert.equal(askContext(m,Array(9).fill(prefix(a)),{left:10,requests:[prefix(a)]}).status,'limited');
  assert.equal(g.model('x',a,{attempts:1}).status,'limited');
});
