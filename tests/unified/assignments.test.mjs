import test from 'node:test';
import assert from 'node:assert/strict';
import { assignments,correspond,explainDemands } from '../../src/gsa/assignments.mjs';
import { Lessons,distill } from '../../src/gsa/lessons.mjs';
import { Knowledge } from '../../src/gsa/knowledge.mjs';

test('assign all obligations jointly or abstain, including when two local favourites coincide',()=>{
  assert.deepEqual(correspond([[.9,.8],[.9,.3]],.5).mapping,[1,0]);
  assert.equal(correspond([[1,.8],[1,.8]],.5),undefined);
  assert.equal(correspond([[.7,.3],[1,.1]],.5),undefined);
  assert.equal(assignments([[[0],[1]],[[0],[1]]],2,1).status,'incomplete');
  assert.throws(()=>assignments([[[0,0]]],1));
  assert.throws(()=>assignments([[[0,2]]],1));
});

test('compare the finite relation with exhaustive search on every three by three incidence matrix',()=>{
  for(let mask=0;mask<512;mask++){
    const domains=[0,1,2].map(i=>[0,1,2].flatMap(k=>mask&(1<<(i*3+k))?[[k]]:[]));
    const expected=[];
    for(const a of domains[0])for(const b of domains[1])for(const c of domains[2]){
      if(new Set([...a,...b,...c]).size===3)expected.push([a,b,c]);
    }
    const answer=assignments(domains,3);
    assert.equal(answer.status,'complete');
    assert.deepEqual(answer.bindings.map(String).sort(),expected.map(String).sort());
  }
});

test('infer a surplus, a shared product and repeated delivery using tokens only',()=>{
  for(const [a,b,c,d]of [['hot','cold','warm','plain'],[2,7,0,5]]){
    const proof=explainDemands([a,b,d],[c,d,c]);
    assert.deepEqual(proof.bindings,[[[2],[1,0]]]);
    assert.deepEqual(proof.requests.map(r=>r.receivers),[[1],[0,2]]);
    assert.equal(proof.properties.surplus,1);
    assert.equal(proof.properties.duplicate,1);
    assert.equal(explainDemands([a,b,d],[d,c],()=>-1),undefined);
    assert.equal(explainDemands([a,d],[d,c,c]).properties.surplus,0);
    assert.equal(explainDemands([a,b,d],[c,d],()=>0,0),undefined);
  }
});

test('supported local proposals that collide can be reopened under the same work bound',()=>{
  const proof=explainDemands([1,2,3,4],['a','b'],pair=>pair.includes(1)&&pair.includes(2)?1:0);
  assert.equal(proof.bindings.length,6);
  for(const b of proof.bindings)assert.equal(new Set(b.flat()).size,4);
});

test('an inference has no teacher and must precede the observation proving it',()=>{
  const k=new Knowledge(),lab=new Lessons(k,[]);
  const cues=['sources','required'];
  const q=lab.infer('excess-suppliers',cues,'shared-result',['distinct-results']);
  assert.equal(k.status(q.id).state,'open');
  assert.throws(()=>distill({origin:'inferred',given:cues,expect:q.expect,against:q.against}));
  assert.throws(()=>lab.predict([{...q,origin:'human'}],'bad'));
  assert.deepEqual(lab.receive('before','next',['shared-result']),[]);
  lab.predict([q],'before');
  const [proof]=lab.receive('before','next',['shared-result']);
  assert.equal(proof.origin,'inferred');
  assert.equal(k.status(q.id).yes,1);
  assert.equal(k.beliefs.proofs.get(proof.proof).source.kind,'derived-test');
  lab.predict([q],'next');
  lab.receive('next','after',['distinct-results']);
  assert.equal(k.status(q.id).state,'contested');
  assert(!lab.infer('excess-suppliers',cues,'shared-result',['distinct-results']).admissible);
});
