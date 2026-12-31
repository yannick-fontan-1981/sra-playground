import assert from 'node:assert/strict';
import test from 'node:test';
import {compileAtlas} from '../../../src/gsa/knowledge/atlas/catalogue.mjs';
import {account} from '../../../src/gsa/knowledge/atlas/consult.mjs';
import {directAccount} from '../../../src/gsa/knowledge/atlas/direct.mjs';
import {restrictEffect,application,allocateInquiry} from '../../../src/gsa/knowledge/atlas/effect-domain.mjs';
import {arms,contrast} from '../../../scripts/unified/command-domains.mjs';
import {generate,evaluate} from '../../../scripts/unified/latent-commands.mjs';

const atlas=compileAtlas(),d=[[1,0],[1,0]],zero=[[0,0],[0,0]];
function examples(q,options={}){
  const settings={scopeEffect:true,...options};
  const rule={change:d},budget={tests:30};
  const update=(x,y,change)=>restrictEffect(rule,[[x,1],[y,6]],change,q,settings,budget);
  assert.equal(update(3,7,d),undefined);
  assert.equal(update(5,10,d),undefined);
  const result=update(8,2,zero);
  rule.condition=result?.condition;
  return {rule,result,update};
}

test('A refusal does not necessarily exclude the operator at all the other positions',()=>{
  const {rule,result,update}=examples(account(atlas));
  assert.deepEqual(result.condition,{kind:'threshold',limits:[{participant:0,axis:0,sign:1,range:[6,8]}]});
  assert.equal(application(rule,[[5,1],[3,6]]),'inside');
  assert.equal(application(rule,[[7,1],[3,6]]),'unsettled');
  assert.equal(application(rule,[[9,1],[3,6]]),'excluded');
  const instance=examples(account(atlas),{instanceOnly:true});
  assert.equal(application(instance.rule,[[9,1],[3,6]]),'provisional');
  assert.equal(application(instance.rule,[[8,1],[2,6]]),'excluded');
  assert.deepEqual(examples(directAccount({limit:32})).result,result);
  assert.equal(update(9,3,d).status,'no-separating-position');
});

test('An observed change cannot be invented by threshold induction or an insufficient budget',()=>{
  assert.equal(examples(account(atlas,{withdraw:['reasoning.induction.threshold']})).result.status,
    'no-premise-calculation');
  assert.equal(examples(account(atlas,{limit:1})).result.status,'branch-limit');
  const {rule,update}=examples(account(atlas));
  assert.equal(update(4,3,[[2,0],[0,0]]),undefined);
  assert.equal(rule.domain.length,3);
  const local=examples(account(atlas),{instanceOnly:true});
  assert.equal(local.update(8,2,d).status,'inconsistent-return');
});

test('Preferential sampling does not bind a command or transfer a response to a sibling',()=>{
  const observed={samples:1,rule:'silent',family:0};
  const keys=[observed,{family:0},{family:1}],options=keys.slice(1),q=account(atlas);
  const a=allocateInquiry(keys,options,q,{tests:10});
  assert.deepEqual(a.map(t=>t.score),[1/3,1/2]);
  assert.equal(options[0].family,1);
  assert(options.every(t=>t.change==null&&t.samples==null));
  assert.deepEqual(allocateInquiry(keys,keys.slice(1),directAccount({limit:32}),{tests:10}),a);
  assert.equal(allocateInquiry(keys,keys.slice(1),account(atlas,
    {withdraw:['reasoning.evidence.binary']}),{tests:10}),undefined);
});

test('A misleading contrast can be revised before the remaining attempts disappear',()=>{
  const board=contrast(generate((493+0x9e3779b9)>>>0,6),true,true);
  const no=evaluate(board,arms.noEstimate),yes=evaluate(board,arms.adaptive,true);
  assert(!no.credit);
  assert(yes.credit);
  assert.equal(yes.trace[0].status,'silent');
  assert.equal(yes.trace[1].changed,true);
  const {posterior,allocation}=yes.evidence[1].proposal.proof.displacement;
  assert.deepEqual(posterior.map(t=>t.score),[1/3,1/2]);
  assert(allocation.admitted<=8);
  assert.deepEqual(evaluate(board,arms.direct).trace,yes.trace);
});
