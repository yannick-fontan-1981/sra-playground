import {test} from 'node:test';
import assert from 'node:assert/strict';
import {commission,synthesize} from '../../src/gsa/knowledge/common/proof-consultation.mjs';
import {initialEffort} from '../../src/gsa/knowledge/atlas/projects.mjs';
import {measure} from '../../src/gsa/knowledge/atlas/address-effort.mjs';
import {openExamples,release} from '../../scripts/unified/relational/reservation-cases.mjs';

function run(name,options={},edit=()=>{},budget={}){
  const x=openExamples().find(v=>v.name===name);
  edit(x.frame);
  const cost=measure({...initialEffort(),...budget},options);
  const issue=commission(x.frame,cost,options);
  const receipts=release(x,issue.sent);
  const result=synthesize(x.frame,issue,receipts,cost);
  return {...issue,result,spent:cost.report(),x,receipts};
}
test('protect a later proof before consuming the cheap witness',()=>{
  const a=run('aliases'),b=run('aliases',{procedure:'first'});
  assert.deepEqual(a.sent.map(t=>t.offer),[2,1]);
  assert.deepEqual(b.sent.map(t=>t.offer),[0]);
  assert.deepEqual(a.result.possible,[2]);
  assert.equal(b.result.state,'open');
  assert.equal(a.plan.considered[0].admitted,false);
  assert.equal(a.plan.graph.keys.length,2);
  assert.deepEqual(a.sent,run('aliases',{procedure:'direct'}).sent);
  const pay=run('aliases',{silent:true});
  assert.deepEqual(pay.sent,b.sent);
  assert.deepEqual(pay.plan.considered.slice(0,2),a.plan.considered.slice(0,2));
  assert(pay.priced.spent.edges>b.priced.spent.edges);
});
test('a false independence assumption cannot release a second consultation',()=>{
  const a=run('aliases',{uniform:true});
  assert.equal(a.plan.status,'offered');
  assert.equal(a.blocked[0].reason,'already-committed');
  assert.equal(a.sent.length,1);
  assert.equal(a.result.state,'open');
});
test('one origin can legitimately inform dependent conclusions or two periods',()=>{
  for(const name of ['dependent','reuse']){
    const a=run(name);
    assert.equal(a.sent.length,2);
    assert.equal(new Set(a.result.proofs.map(t=>t.origin)).size,1);
    assert.equal(run(name,{exclusive:true}).plan.status,'shortage');
  }
  assert.equal(run('same-period').sent[0].offer,2);
  assert.equal(run('sequential').sent[0].offer,0);
});
test('optimistic shortage and missing evidence are distinct',()=>{
  const a=run('masked'),b=run('masked-short');
  assert.equal(a.plan.status,'observe');
  assert.equal(a.plan.diagnostic.missing[0].offer,2);
  assert.equal(b.plan.diagnostic.proof.deficit,1);
  assert.equal(b.sent.length,0);
  assert.equal(run('one-supply').plan.simple.individual,true);
  assert.equal(run('one-supply').plan.status,'shortage');
  assert.equal(run('circular').plan.graph.excluded['not-grounded'],1);
});
test('a contradiction is not an eligible edge and a stale report does not overrule a current one',()=>{
  const bad=run('aliases',{},x=>{
    const links=x.offers[2].links;links.unshift({...links[0],observed:false});
  });
  assert.equal(bad.plan.status,'observe');
  const stale=run('aliases',{},x=>{
    const links=x.offers[2].links;links.unshift({...links[0],observed:false,until:-1});
  });
  assert.equal(stale.sent.length,2);
});
test('a physical refusal invalidates a plan, no inference from silence',()=>{
  const a=run('present'),b=run('same-access-obstructed');
  assert.deepEqual(a.plan,b.plan);
  assert.equal(a.result.state,'completed');assert.equal(b.result.state,'open');
  assert.deepEqual(b.result.failures,[1]);
  const q=run('aliases'),cost=measure(initialEffort());
  for(const receipts of [[],[q.receipts[0],...q.receipts],q.receipts.slice(1)])
    assert.equal(synthesize(q.x.frame,q,receipts,cost).state,'open');
  assert.equal(run('no-joint-test').result.state,'no-single-test');
});
test('an incomplete domain, a non-unit contract and a cut do not prove insufficiency',()=>{
  for(const edit of [x=>x.complete=false,x=>x.duties[0].units=2,x=>x.offers[0].origin=null])
    assert.equal(run('aliases',{},edit).plan.status,'unknown');
  const cut=run('aliases',{},undefined,{edges:1});
  assert.equal(cut.plan.status,'unknown');assert(cut.spent.cuts);
  const starved=run('aliases',{},undefined,{probes:1});
  assert.equal(starved.sent.length,1);
  assert.equal(starved.result.state,'open');
});
