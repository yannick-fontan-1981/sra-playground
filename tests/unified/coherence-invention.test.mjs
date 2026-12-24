import assert from 'node:assert/strict';
import test from 'node:test';
import { Knowledge } from '../../src/gsa/knowledge.mjs';
import { WorldGraph } from '../../src/gsa/world-schema.mjs';
import { ontology } from '../../src/gsa/ontology.mjs';
import { CoherenceInvention,distinction,grounding,measureRelations } from '../../src/gsa/coherence-invention.mjs';

function fixture(memory=new Knowledge(),start=0){
  const learner=new CoherenceInvention(memory);
  let step=start;
  const graph=new WorldGraph('frame',0,ontology);
  function query(scope='scene/1',path='alone'){
    const claim=memory.expect({scope,subject:['compare','C01',path,'point','change'],
      relation:'predicts-indicator',object:'réponseLiée',when:{probe:'varier'},alternative:'independent'});
    return [claim,'C01',['varier','a'],['réponseLiée','b','a']];
  }
  function send(related,value,{program=query(),shape,models=0}={}){
    const before='obs/'+(++step),ref=before+'/out';
    const view={roles:2,objects:4,unassigned:4-related,tracks:1,tests:[],
      investigation:{programs:[program]}};
    graph.models=Array.from({length:models},()=>({schema:'enclosure'}));
    const issue=learner.issue(view,before,shape??before,graph);
    let proof;
    if(value!==null)proof=memory.justify(program[0],value,{kind:'tested-indicator',coherence:'C01',before,ref});
    const result=learner.settle({C01:value},ref);
    return {issue,result,proof};
  }
  return {memory,query,send,graph,learner};
}

test('the trigger requires a matching model and a specific expected coherence',()=>{
  const {memory,query}=fixture();
  const p=query();
  assert.deepEqual(grounding(memory,p).schema.families,['pair']);
  for(const q of [[p[0],'C04',p[2],p[3]],[p[0],'C01',['guess'],p[3]],[p[0],'C01',p[2],['maybe']]])
    assert.throws(()=>grounding(memory,q));
  const unlinked=memory.expect({scope:'elsewhere',subject:'something',relation:'happens',object:true});
  assert.throws(()=>grounding(memory,[unlinked,...p.slice(1)]));
  assert.throws(()=>measureRelations({roles:5,objects:4,unassigned:1,tracks:1,tests:[]}));
});

test('no distinction from an absent verdict, a co-occurrence or from a change of subject',()=>{
  const {send,query}=fixture();
  assert.equal(send(4,null).result.gaps.length,1);
  assert.deepEqual(send(4,true).result.created,[]);
  assert.deepEqual(send(2,false,{program:query('scene/2')}).result.created,[]);
  assert.deepEqual(send(2,false,{program:query('scene/1','C03')}).result.created,[]);
  assert.deepEqual(send(4,false).result.created,[]);
  assert.equal(distinction([{value:true,facts:{roles:2}},{value:false,facts:{}}]),undefined);
});

test('a novel schema test is made in advance and remains falsifiable',()=>{
  const {memory,send,query,graph}=fixture();
  const a=send(3,false);
  const b=send(3,true,{models:1});
  assert.equal(b.issue.tests.length,0);
  const [c]=b.result.created;
  assert.equal(c.rule.left,'expects/enclosure');
  assert.equal(c.negativeWitness.proof,a.proof);
  assert.equal(c.positiveWitness.proof,b.proof);
  assert.equal(memory.status(c.id).state,'open');
  assert.equal(send(3,true,{program:query('scene/2'),models:1}).issue.tests.length,0);
  const blind=send(3,null,{models:2});
  assert.equal(blind.issue.tests[0].expected,true);
  assert.equal(blind.result.assessed.length,0);
  const forward=send(3,true,{models:2});
  assert.equal(forward.result.assessed[0].matched,true);
  assert(graph.edges.some(t=>t.relation==='refines'));
  assert.equal(memory.status(c.id).state,'supported');
  const wrong=send(3,false,{program:query('scene/2'),models:2});
  assert(wrong.issue.tests[0].transfer);
  assert.equal(wrong.result.assessed[0].matched,false);
  assert.equal(memory.status(c.id).state,'contested');
  assert.equal(send(3,true,{models:1}).issue.tests.length,0);
});

test('a restored proof ledger transfers a validated concept only with living premises',()=>{
  const {memory,send}=fixture();
  const a=send(1,false);
  const b=send(4,true);
  const id=b.result.created[0].id;
  // Keep exactly one negative witness. A second, independent negative
  // would still justify that premise after withdrawal of the first.
  assert.equal(send(4,true).issue.tests[0].expected,true);
  const next=fixture(memory.fork(),50);
  const transfer=next.send(4,true,{program:next.query('scene/2')});
  assert(transfer.issue.tests[0].transfer);
  assert.equal(transfer.issue.tests[0].concept,id);
  next.memory.contest(a.proof);
  assert.equal(next.memory.status(id).state,'open');
  assert.equal(next.send(4,true,{program:next.query('scene/3')}).issue.tests.length,0);
  next.memory.restore(a.proof);
  assert(next.send(4,true,{program:next.query('scene/3')}).issue.tests[0].transfer);
});

test('repeating an opening does not certify a concept for a different scene',()=>{
  const {send,query}=fixture();
  send(1,false,{shape:'a'});
  send(4,true,{shape:'b'});
  const repeat=send(4,true,{shape:'b'});
  assert(!repeat.issue.tests[0].novel);
  assert.equal(send(4,true,{program:query('scene/2')}).issue.tests.length,0);
});
