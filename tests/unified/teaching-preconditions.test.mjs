import test from 'node:test';
import assert from 'node:assert/strict';
import {Sequence,judgements,validateConditions} from '../../src/gsa/factors/precedence.mjs';
import {Omission} from '../../src/gsa/factors/omission.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {digest} from '../../scripts/unified/harness.mjs';

const tree=belief=>({yes:8,no:5,belief});
const priors=Object.fromEntries(judgements.map(k=>[k,tree(.5)]));
const conditions={inactive:tree(.8),active:tree(.6),unseen:tree(.7)};
const settings={conditionalTests:true};
const fresh=()=>new Sequence(priors,settings,conditions);
const command=x=>({d:6,p:[x,4]});
const a=command(2),b=command(6);
const probe=c=>({command:c,utility:.4,relation:'responseTo'});
function panel(v=0,w=0){
  const rows=Array.from({length:9},()=>new Array(11).fill(0));
  rows[4][2]=1+v;rows[4][6]=4+w;rows[4][8]=7;
  return scan(rows);
}
const [x,y,z]=[panel(),panel(1),panel(1,1)];
const board=(s,ref,menu=['ACTION6'])=>({o:{frame_hash:digest(s.rows),available_action_refs:menu,
  state:'NOT_FINISHED',observation_ref:ref},canUndo:true,canReset:true,left:10});
const old={hash:board(x).o.frame_hash,menu:'ACTION6',status:'NOT_FINISHED'};
function doStep(order,s,next,c,ref='measured'){
  const plan=probe(c);
  order.offer([plan]);
  const outcome=order.observe({s,plan,c,ref,observation:board(s,ref).o},next,false,board(next,ref+' result').o);
  return {plan,outcome};
}
test('new evidence from another skill can reopen a refusal but not overrule a known plan',()=>{
  const order=fresh();
  doStep(order,x,x,b,'earlier trial');
  doStep(order,x,y,a);
  const route={...probe(b),route:[0]};
  order.offer([route]);assert(!route.sequence.condition.reopen);
  const {plan,outcome}=doStep(order,y,z,b);
  assert(plan.sequence.condition.reopen);assert(plan.utility>.4);
  assert.equal(plan.sequence.condition.ref,'earlier trial result');
  assert.equal(plan.sequence.condition.label,'inactive');
  assert(outcome.condition.changed&&outcome.condition.matched&&outcome.enabled);
  order.restore();
  doStep(order,x,y,a);
  const replay=probe(b);
  order.offer([replay]);
  assert(!replay.sequence.condition.fresh);assert(!replay.sequence.condition.reopen);
  assert.equal(replay.sequence.condition.expected.yes,1);
  assert.equal(replay.sequence.condition.unseen.yes,1);
  assert.throws(()=>validateConditions({...conditions,labels:[]}));
});
test('contradiction suspends an inference and a result with no control never supplies a counterfactual',()=>{
  const order=fresh();
  doStep(order,x,y,a);
  const {plan,outcome}=doStep(order,y,z,b);
  assert.equal(plan.sequence.condition.label,'unseen');
  assert.equal(outcome.enabled,undefined);
  assert.equal(order.evidence.counts.size,1);
  assert([...order.evidence.counts.keys()][0].startsWith('unseen/'));
  order.restore();doStep(order,x,x,b);doStep(order,x,z,b);order.restore();doStep(order,x,y,a);
  const q=probe(b);order.offer([q]);
  assert(!q.sequence.condition);assert(!q.sequence.checked);
});
function begin(){
  const seq=fresh(),control=new Omission(settings);
  doStep(seq,x,y,a);
  const top=probe(b);seq.offer([top]);
  const first=control.initiate(seq,board(y),top,old,old,1);
  assert.equal(first?.host,'reset');
  return control;
}
test('a paid test omits a preparatory click and reproduces it before trying another address',()=>{
  const control=begin();
  control.restored(board(x));assert.deepEqual(control.next(board(x)).act,b);
  control.receive('alone',{s:x,plan:{}},board(x),false,x);
  assert.equal(control.returnTo(board(x),1).host,'reset');
  control.restored(board(x));assert.deepEqual(control.next(board(x)).act,a);
  assert(control.receive('reproduce',{s:x,plan:{}},board(y),false,y).reproduced);
  assert.deepEqual(control.next(board(y)).act,b);
  const result=control.receive('together',{s:y,plan:{}},board(z),false,z);
  assert(result.isolated);assert.equal(control.measures.complete,1);
  assert.equal(control.methods.size,1);
  const different=begin();
  different.restored(board(x,'changed',['ACTION6','ACTION5']));
  assert(!different.branch);assert.equal(different.measures.failed,1);
});

import {read,evidence} from '../../scripts/unified/harness.mjs';
import {agent,configuration} from '../../src/gsa/factors/agent.mjs';
import {trainingPacket} from '../../scripts/unified/panel.mjs';

test('conditional tests and independent withdrawal use the same anonymous models from outside the receiver family',async()=>{
  const policy='factoredconditionaltests',cut=policy+'withoutantecedenttests';
  const get=variant=>trainingPacket('counted-'+variant,'LP85');
  const [submitted,withdrawn,parent]=await Promise.all([get(policy),get(cut),get('factoredcontingent')]);
  const {preconditions,...rest}=submitted[0];
  assert.deepEqual(submitted,withdrawn);assert.deepEqual([rest],parent);
  const full=agent(configuration(policy),submitted);
  assert.deepEqual(full.sequence.preconditions,preconditions);
  assert(!agent(configuration(cut),withdrawn).sequence.preconditions);
  assert.throws(()=>agent(configuration(cut),[{...rest,preconditions:{...preconditions,id:1}}]));
  const result=read(evidence+'U218c-conditions.json.gz');
  const source=read(evidence+'U28-bank.json.gz');
  assert.equal(result.boundary,digest(source.identities));
  for(const [i,f]of result.folds.entries()){
    const {test,train}=source.cohorts[i];
    assert.deepEqual(f.test,test);
    assert(f.donors.every(c=>train.includes(c)&&!test.includes(c)));
    assert.equal(digest(f.model),f.hash);validateConditions(f.model);
  }
  assert.equal(result.errors.unseen.count,5428);
  assert.equal(result.errors.inactive.positive,346);
  assert.equal(result.errors.active.count-result.errors.active.positive,392);
});
