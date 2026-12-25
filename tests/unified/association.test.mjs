import test from 'node:test';
import assert from 'node:assert/strict';
import {jointLaw,entailed} from '../../src/gsa/factors/contexts.mjs';
import {study,geometry,displace,partition,inverse} from '../../src/gsa/factors/permutation.mjs';
import {configuration} from '../../src/gsa/factors/agent.mjs';
import {studentPolicy} from '../../scripts/unified/teaching-removals.mjs';
import {trainingPacket} from '../../scripts/unified/panel.mjs';

const p=[1,2,3,4,5,0],v=[0,0,1,1,2,2],u=[0,1,0,2,1,2];
const g=geometry(p.map((_,i)=>[i,0]));
const put=(t,k,x,r=p)=>study(t,k,g,x,displace(x,r));
function paired(reverse=true){
  const q=new Map();
  put(q,'a',v);
  if(reverse)put(q,'b',displace(u,p),inverse(p));else put(q,'b',u);
  return q;
}
test('two non-identifying observations may jointly determine a law through its inverse',()=>{
  const q=paired(),old=structuredClone(q);
  for(const t of q.values())assert(!entailed(t.history,p));
  const together=jointLaw(q,q.keys());
  for(const [k,r] of [['a',p],['b',inverse(p)]]){
    const h=together.histories.get(k),proof=together.records.get(k);
    assert.equal(proof.input,k);
    assert(proof.surplus>0);
    assert.equal(proof.support,2);
    assert.equal(proof.sources.find(s=>s.name!==k).reverse,true);
    assert(entailed(h,p));
    const groups=partition(h);
    assert.deepEqual(groups.map(t=>t.options[0]),r);
    assert(h.some(t=>t.before.join()===old.get(k).history[0].before.join()));
  }
  assert.equal(jointLaw(q,['a','b'],null,{noReciprocal:true}),undefined);
  assert.equal(jointLaw(q,['a']),undefined);
  assert.equal(jointLaw(q,['a','b'],{dispute:true}),undefined);
  assert.deepEqual(q,old);
});
test('a same-direction analogy survives removal of the inverse and ceases after a counterexample',()=>{
  const q=paired(false),keys=[...q.keys()];
  const r=jointLaw(q,keys,undefined,{noReciprocal:true});
  assert(r.records.get('a').sources.every(t=>!t.reverse));
  assert.equal(jointLaw(q,keys,undefined,{noEqual:true}),undefined);
  put(q,'a',p);
  put(q,'b',p,[0,2,3,1,4,5]);
  assert.equal(jointLaw(q,keys),undefined);
});
test('reversing the order of the inputs and relabelling the occupants preserves the predicted permutation',()=>{
  const q=paired(),order=['b','a'];
  for(const record of q.values())for(const t of record.history)
    for(const k of ['before','after'])t[k]=t[k].map(x=>97-3*x);
  const f=jointLaw(q,order);
  assert.deepEqual(partition(f.histories.get('a')).map(t=>t.options[0]),p);
});
test('an uninformative operation cannot supply a missing partner',()=>{
  const q=paired(),keys=['a','echo'];
  put(q,'echo',p,[0,1,2,3,4,5]);
  assert.equal(jointLaw(q,keys),undefined);
});
test('the engine receives the same lessons as before and the control receives the same procedures',async()=>{
  const old='factoredrevision',current='factoredassociation',neutral='factoredneutralallatassociation';
  const x=configuration(studentPolicy(neutral));
  assert.deepEqual(x,configuration(current));
  assert(x.referenceSharing);
  assert.equal(configuration(current+'withoutassociation').referenceSharing,false);
  assert.equal(configuration(current+'withoutequivalence').noEqual,true);
  assert.equal(configuration(current+'withoutreciprocal').noReciprocal,true);
  const before=configuration(old);
  assert.equal(before.referenceSharing,false);
  assert.deepEqual(await trainingPacket(current,'SS01'),await trainingPacket(old,'SS01'));
  assert.deepEqual(await trainingPacket(neutral,'SS01'),await trainingPacket('factoredneutralallatrevision','SS01'));
});

import {verifyLink,audit} from '../../scripts/unified/novel-associations.mjs';
import {evaluateSeeds} from '../../scripts/unified/novel-evaluation.mjs';
test('a certificate cannot claim another input, more observations, or a better description than was available',()=>{
  const q=paired();
  const proof=jointLaw(q,q.keys()).records.get('a');
  const table=new Map([...q].map(([k,t])=>[k,t.history]));
  assert.doesNotThrow(()=>verifyLink(proof,table));
  assert.throws(()=>verifyLink({...proof,surplus:proof.surplus+0.01},table));
  assert.throws(()=>verifyLink({...proof,support:3},table));
  assert.throws(()=>verifyLink({...proof,input:'z'},table));
  assert.throws(()=>verifyLink({...proof,population:1},table));
  const f=structuredClone(proof);
  f.sources.forEach(t=>t.reverse=false);
  assert.throws(()=>verifyLink(f,table));
  table.delete('b');
  assert.throws(()=>verifyLink(proof,table));
});
test('removing both extensions recovers the preceding policy and the audit checks the proposed associations',async()=>{
  const f='factoredassociation',old='factoredrevision';
  assert.equal(configuration(f+'withoutsuspension').suspendRanking,false);
  const profile=configuration(f+'withoutassociationsuspension');
  assert.deepEqual(profile,configuration(old));
  const result=await evaluateSeeds([15],[f]);
  const proof=audit(result);
  assert(proof.validation.checked>0);
  const count=Object.values(proof.rows[0].byLaw).reduce((n,t)=>n+(t.issued??0),0);
  assert(count>0);
});
