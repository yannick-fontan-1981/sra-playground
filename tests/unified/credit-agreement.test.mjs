import test from 'node:test';
import assert from 'node:assert/strict';
import {read,digest,evidence} from '../../scripts/unified/harness.mjs';
import {compile} from '../../scripts/unified/compile-contributions.mjs';
import {lookup,predicates,contrastAt,compress} from '../../src/gsa/factors/contribution-table.mjs';
import {estimate,preparation} from '../../src/gsa/factors/contrast-credit.mjs';
import {CreditAgreement,columns,distinguish,improvement} from '../../src/gsa/factors/credit-agreement.mjs';
import {valueOf,totals} from '../../scripts/unified/one-preparation.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {configuration} from '../../src/gsa/factors/agent.mjs';
const view=(x,y=3)=>{
  const m=Array.from({length:7},()=>Array(10).fill(0));
  m[y][x]=2;m[3][7]=4;
  return scan(m);
};
const right={d:4},up={d:1},a=view(5),b=view(6);
const sample=read(evidence+'U447a-weights.json.gz');
const fold=sample.folds[0];
const pass=(command,plan)=>command;
const plan=command=>({command,relation:'response'});
test('the anonymous model is a closed set of predicates, independently compiled per held group',()=>{
  assert.deepEqual(compile(),sample);
  assert.equal(sample.signature,digest(predicates));
  for(const q of sample.folds){
    assert(!q.test.some(t=>q.donors.includes(t)));
    assert.equal(digest(q.models),q.hash);
    assert(q.models.every(r=>r.length===3&&r.every(Number.isFinite)));
  }
  for(const rules of [[[0,0,2]],[[4,2,.1]],[[1,2,.1],[1,2,.5]],[[0,predicates.length,.1]]])
    assert.throws(()=>lookup(rules));
  assert.throws(()=>lookup([])(['color/2']));
  assert.throws(()=>compress([{weight:.5,alternatives:[{tests:['role/actor/2'],orientation:1}]}]));
});
test('compilation preserves votes, including for shared features of a conjunction',()=>{
  const examples=read(evidence+'U446b-transfer.json.gz').models;
  for(const {trained}of examples){
    const rules=trained.joint.rules;
    const f=lookup(compress(rules));
    for(const c of [up,right,{d:6,p:[7,3]},{d:5}]){
      const terms=preparation(a,right,b)(c);
      assert(Math.abs(estimate(rules,terms)-f(terms))<1e-8);
    }
  }
});
test('an imagined identity control is silent for an unchanged scene',()=>{
  const score=lookup(fold.models);
  for(const c of [up,right,{d:6,p:[7,3]}]){
    assert.equal(contrastAt(a,right,a,score)(c).change,0);
    const r=contrastAt(a,right,b,score)(c);
    assert.equal(r.change,r.observed-r.identity);
  }
  assert.equal(distinguish([{score:{combined:2}},{score:{combined:2}}]),undefined);
  assert(!improvement({combined:5,role:5,delta:0,relation:0},{combined:1},1));
  assert(!improvement({combined:5,role:3,delta:1,relation:1},{combined:1},5));
});
test('verified credit may suggest a gesture after an observation, never over a protected route',()=>{
  const q=new CreditAgreement({apply:true});
  assert.deepEqual(Object.keys(q.stats),columns);
  const choose=guard=>q.decide(b,plan(up),[plan(right)],pass,()=>false,guard);
  assert(!choose(false));
  q.observe(a,right,b,false);q.observe(b,right,undefined,true);
  q.interrupt();
  q.observe(a,right,b,false);
  assert(!choose(true));
  assert.equal(q.stats.protected,1);
  const advice=choose(false);
  assert.equal(advice.choice.command.d,right.d);
  assert(advice.proof.retained.length>0);
  q.observe(b,right,undefined,true);
  assert.equal(q.stats.confirmed,1);
  q.interrupt(true);assert.equal(q.stats.restored,1);
  assert(!q.memory.prior);assert.equal(q.memory.episodes.length,2);
});
test('the candidate is reversible, the reference has no dependency on new weights',()=>{
  const cfg=configuration('factoredcreditagreement');
  assert(cfg.recallCredit&&cfg.checkContribution&&cfg.applyCredit);
  const initial=configuration('factoredmovableconditions');
  assert.deepEqual({...cfg,recallCredit:false,checkContribution:false,applyCredit:false},initial);
  assert.throws(()=>new CreditAgreement({confirm:true}));
  const q=new CreditAgreement({apply:false,confirm:true,weights:fold.models});
  q.observe(a,right,b,false);q.observe(b,right,undefined,true);q.observe(a,right,b,false);
  assert(!q.decide(b,plan(up),[plan(right)],pass,()=>false,false));assert.equal(q.stats.issued,0);
});
test('one-context evaluation counts disagreements on contribution separately from the absolute outcome',()=>{
  const f=read(evidence+'U447b-one-context.json.gz');
  assert.equal(digest(f.records),f.summary.proof);
  assert.deepEqual(totals(f.records),f.summary.groups.all);
  assert.equal(f.summary.groups.all.menus,223);
  assert.equal(f.summary.groups.all.ceiling,89);
  const scores=[{},{}];
  assert.throws(()=>valueOf(scores,[]));
});
