import test from 'node:test';
import assert from 'node:assert/strict';
import {Knowledge} from '../../src/gsa/knowledge.mjs';
import {MovementInquiry} from '../../src/gsa/movement-inquiry.mjs';
import {poseQuestions} from '../../src/gsa/alternative-probes.mjs';
import {configuration} from '../../src/gsa/unified.mjs';

const command='ACTION2';
const original={id:'ACTION1',kind:'prior',p:{command:{action_ref:'ACTION1'},rule:'frontier'}};
const point=(i,wall=false)=>({
  o:{frame_hash:'image/'+i,observation_ref:'before/'+i},
  left:15,inputs:[original.p.command,{action_ref:command}],
  rows:[[1,1,1,1,1],[1,3,wall?2:1,1,1],[1,1,1,1,1]],
});

function lab(mode='act'){
  const k=new Knowledge();
  const world={scope:'scene/1',knowledge:k,left:new Map([['actor',[1,1,1,1]]])};
  const agent=new MovementInquiry(world,mode);
  let claim;
  const begin=(i,wall=false)=>{
    const b=point(i,wall);
    world.observation=b.o.observation_ref;
    return b;
  };
  function record(before,match,query=true,credit=false){
    const source=before.o.observation_ref;
    const trial={command,source};
    const ref='after/'+source;
    const programs=[];
    if(query&&claim){
      const q=poseQuestions(source,agent.laws(command)[0],'change')[0];
      const link=k.expect({scope:world.scope,subject:q.schema.path,relation:'predicts-indicator',
        object:q.schema.indicator,when:q.schema.when,alternative:q.alternative});
      programs.push([link,q.schema.coherence,q.probe,q.forecast]);
    }
    const issued=agent.issue({investigation:{programs}},before,trial);
    if(!claim)claim=k.expect({scope:world.scope,subject:'actor',relation:'moves-by',object:[1,0],when:{input:2}});
    const proof=match==null?null:k.justify(claim,match,
      {kind:'displacement',ref,before:source,action:command});
    const observed=agent.settle({before,trial,after:{o:{observation_ref:ref}},credit});
    return {issued,observed,proof};
  }
  record(begin(1),true);
  const yes=record(begin(2),true);
  const no=record(begin(3,true),false);
  return {world,k,agent,begin,record,yes,no,claim};
}

test('the disambiguation is grounded, open at creation and revised by separate returns',()=>{
  const {agent,k,begin,record,yes,no,claim}=lab();
  const id=no.observed.created,def=k.meaning(id);
  assert(!yes.observed.created);
  assert.equal(k.status(id).state,'open');
  assert.equal(def.subject,claim);
  assert.equal(def.when.coherence,'C11');
  assert.deepEqual(def.when.examples.map(t=>t.proof),[yes.proof,no.proof]);
  const {issued,observed}=record(begin(4),true);
  assert.equal(issued.votes[0].expected,true);
  assert.equal(observed.revisions[0].matched,true);
  assert.equal(k.status(id).state,'supported');
  for(const proof of [yes.proof,observed.response.proof]){
    k.contest(proof);
    assert.equal(k.status(claim).state,'contested');
    assert.equal(k.status(id).state,'open');
    assert.equal(new Knowledge(k.checkpoint()).status(id).state,'open');
    k.restore(proof);
    assert.equal(k.status(id).state,'supported');
  }
  k.contest(no.proof);
  assert(!agent.current());
  assert.equal(k.status(id).state,'open');
  assert.equal(record(begin(5),true).issued,undefined);
  k.restore(no.proof);
  assert(agent.current());
  const reversal=record(begin(6),false);
  assert.equal(reversal.observed.retired,id);
  assert.equal(k.status(id).state,'contested');
  assert.doesNotThrow(()=>k.beliefs.graph());
  assert.throws(()=>k.justify(id,true,{kind:'bad',ref:'future',requiresObservations:['unknown']}));
  assert.throws(()=>k.justify(id,true,{kind:'bad',ref:'future',requiresObservations:observed.verdicts}));
  assert.equal(record(begin(7),true).issued.votes[0].status,'absent');
});

test('missing tracks and scene boundaries do not turn into negative evidence',()=>{
  const {agent,k,begin,record,no,world}=lab();
  const step=record(begin(4),null,true,true);
  assert.equal(step.observed.response,null);
  assert.deepEqual(step.observed.revisions,[{},{},{},{}]);
  assert.equal(k.status(no.observed.created).state,'open');
  world.left.set('second',[2,1,2,1]);
  const second=k.expect({scope:world.scope,subject:'second',relation:'moves-by',object:[1,0],when:{input:2}});
  k.justify(second,true,{kind:'displacement',ref:'after/before/2',before:'before/2',action:command});
  assert.equal(record(begin(5),null).issued,undefined);
  world.active='actor';
  assert.equal(record(begin(6),null).issued.votes[0].expected,true);
  agent.boundary();
  assert.equal(agent.laws(command).length,0);
  assert.equal(agent.learners[0].sequence,0);
});

test('inquiry is opt-in and separate from ordinary model acquisition',()=>{
  assert.equal(configuration('situated').motionInquiry,undefined);
  for(const [name,mode] of [['askmotion','act'],['reversemotion','reverse'],['witnessmotion','observe'],['frequentmotion','frequency']]){
    const {motionInquiry,...common}=configuration(name);
    assert.equal(motionInquiry,mode);
    assert.deepEqual(common,configuration('situated'));
  }
});

test('the majority policy is insensitive to geometry and to learned predicates',()=>{
  const {agent,begin,record}=lab('frequency');
  const b=begin(4,true);
  agent.learners.forEach(q=>{q.sequence=0});
  assert.equal(agent.offer(b,original,session(),[],true).id,command);
  const {issued}=record(b,false,false);
  assert.equal(issued.opportunity.turn,null);
  assert.equal(issued.opportunity.option.majority,true);
  assert.equal(issued.votes[0].expected,false);
  assert(!issued.opportunity.option.facts);
});

import {session} from '../../src/gsa/live.mjs';
test('a discriminating intervention can only replace a free, legal, untried gesture',()=>{
  const {agent,begin,record,k,no}=lab();
  const b=begin(4),run=session();
  const vote=(board=b,free=true,p=original)=>agent.offer(board,p,run,[],free);
  assert.equal(vote(b,false),undefined);
  assert.equal(vote({...b,left:2}),undefined);
  assert.equal(vote({...b,inputs:[original.p.command]}),undefined);
  assert.equal(vote(b,true,{...original,p:{...original.p,rule:'test-world-model'}}),undefined);
  assert.equal(vote({...b,o:{...b.o,frame_hash:'image/2'}}),undefined);
  k.contest(no.proof);
  assert.equal(vote(),undefined);
  k.restore(no.proof);
  const choice=vote();
  assert.equal(choice.id,command);
  assert.equal(choice.p.rule,'question-motion');
  assert.equal(choice.p.command,b.inputs[1]);
  assert.throws(()=>vote());
  const step=record(b,true,false);
  assert(step.issued.opportunity.selected);
  assert.equal(step.issued.basis.coherence,'C11');
  assert.equal(step.observed.revisions[0].matched,true);
  assert.equal(agent.spent.size,1);
  const witness=lab('observe');
  const start=witness.begin(4);
  assert.equal(witness.agent.offer(start,original,session(),[],true),undefined);
  assert.equal(witness.agent.offerMade.option.command,choice.id);
  assert.equal(witness.agent.offerMade.selected,false);
  assert.throws(()=>witness.record(start,true));
});
