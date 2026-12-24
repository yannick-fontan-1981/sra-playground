import test from 'node:test';
import assert from 'node:assert/strict';
import { Knowledge } from '../../src/gsa/knowledge.mjs';
import { distill, Lessons } from '../../src/gsa/lessons.mjs';

test('a declaration cannot prescribe a solution, identify a scene or certify itself',()=>{
  const good={origin:'human',given:['highlight','ambiguous'],expect:'one-moved',against:['both-moved']};
  assert.deepEqual(distill(good).given,['ambiguous','highlight']);
  for(const p of [{code:'demo'},{command:2},{given:['here']},{expect:'ACTION1'},
    {origin:'operator'},{against:[]},{against:['one-moved']},{level:2},{given:[1]},{given:Array(1)}])
    assert.throws(()=>distill({...good,...p}));
});
test('external teachers nominate tests. Only measured outcomes support or contradict a claim',()=>{
  const k=new Knowledge(),s=new Lessons(k);
  const cues=['opening','persistent','sources'];
  assert.equal(s.ask(['opening','sources'],'conduit').length,0);
  const [q]=s.ask(cues,'conduit');
  assert.equal(q.prior.state,'open');
  assert.deepEqual(s.receive('a','b',['shared-result']),[]);
  s.predict([q],'a');
  assert.throws(()=>s.predict([q],'a'));
  assert.equal(s.receive('a','b',['shared-result']).length,1);
  assert.deepEqual(s.receive('a','b',['shared-result']),[]);
  assert.equal(k.status(q.id).yes,1);
  s.predict([q],'c');
  const [t]=s.receive('c','d',['distinct-results']);
  assert.equal(k.status(q.id).state,'contested');
  const other=new Lessons(new Knowledge(k.checkpoint()));
  assert(!other.ask(cues,'conduit')[0].admissible);
  assert.equal(other.ask(cues,'contact')[0].prior.state,'open');
  k.contest(t.proof);
  assert(s.ask(cues,'conduit')[0].admissible);
  k.restore(t.proof);
  assert(!s.ask(cues,'conduit')[0].admissible);
});
test('alternatives are scoped, interventions remove the right origin and credit cannot borrow the next image',()=>{
  const k=new Knowledge(),s=new Lessons(k);
  const cues=['complete','required','receivers','endpoints','different','separate'];
  const q=s.ask(cues,'coverage');
  const [a,b]=q;
  assert.equal(a.origin,'human');
  assert.equal(b.origin,'llm');
  assert.equal(new Lessons(k,['sic']).ask(cues,'coverage').length,0);
  s.predict(q,'a');
  assert.throws(()=>s.receive('a','b',['credit']));
  assert.deepEqual(s.receive('a','b',['distinct-results','shared-result']),[]);
  s.predict(q,'b');
  assert.deepEqual(s.receive('b','c',['shared-result'],true).map(t=>t.id),[a.id]);
  assert.equal(k.status(b.id).state,'open');
  s.predict(q,'c');
  s.reset();
  assert.deepEqual(s.receive('c','d',['incomplete']),[]);
  assert.equal(k.status(a.id).state,'supported');
});
