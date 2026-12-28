import test from 'node:test';
import assert from 'node:assert/strict';
import {CriterionLab} from '../../src/gsa/criterion-lab.mjs';
import {CriterionMemory} from '../../src/gsa/principle-episode.mjs';
import {contrast} from '../../src/gsa/criterion-search.mjs';
import M42 from '../../docs/meta/M42.json' with {type:'json'};
import snapshot from '../../docs/meta/M43-checkpoint.json' with {type:'json'};

const {events}=M42.final;
const labAt=(n,data=M42.final)=>new CriterionLab({...data,events:data.events.slice(0,n)});
test('controls reveal a supported but dominated route separately from a loss of proof',()=>{
  assert.deepEqual(events.map(contrast),['waste','loss','gain','waste','loss','gain']);
  assert.equal(labAt(2).state().candidate,undefined);
  const lab=labAt(3);
  const {options,winner}=lab.audit();
  assert.equal(options.length,12);
  assert.equal(options.filter(o=>o.admissible).length,1);
  assert.deepEqual(winner.criteria,{composition:'refine',veto:['loss','waste']});
  assert.deepEqual(options.find(o=>o.criteria.composition==='refine'&&
    o.criteria.veto.join()==='waste').missed,['loss']);
  assert.equal(lab.substitute({composition:'shortest',veto:['loss','waste']}).rule.when,undefined);
  assert.equal(labAt(5).state().phase,'trial');
  assert.equal(labAt(6).state().phase,'adopted');
  assert.deepEqual(labAt(6).state().rule.when,winner.rule.when);
});
test('a different order challenges an already adopted criterion and reopens composition',()=>{
  const at=n=>labAt(n,snapshot.criteria).state();
  assert.deepEqual(at(4).criteria,{veto:['loss'],composition:'shortest'});
  assert.deepEqual(at(5).required,['loss','waste','gain']);
  assert.deepEqual(at(5).rule.plan,['inverse']);
  assert.equal(at(9).phase,'trial');
  assert.deepEqual(at(10).criteria,labAt(6).state().criteria);
  assert.deepEqual(at(10).rule,labAt(6).state().rule);
  assert.deepEqual(new CriterionMemory(snapshot).checkpoint(),snapshot);
});
test('a repeat, an unfinished arm or a different starting point cannot promote a candidate',()=>{
  const lab=labAt(3);
  assert.equal(lab.record(events[0]).stored,false);
  for(const alter of [e=>e.probe.pop(),e=>e.direct[0].source='x',e=>delete e.trial,
    e=>e.trial=e.probe,e=>e.facts.score=true,e=>e.probe[0].command=e.direct[0].command]){
    const event=structuredClone(events[3]);
    alter(event);
    assert.throws(()=>lab.record(event));
  }
  assert.deepEqual(lab.state().required,['loss','waste','gain']);
});
test('a refutation on a known frame withdraws the policy and survives restart',()=>{
  const lab=labAt(6);
  const {source,facts}=events[2];
  const ticket=lab.decide(source,facts);
  assert.equal(ticket.experiment,true);
  const result={outcome:'failed',refs:['different-frame']};
  assert.throws(()=>lab.observe({...ticket,revision:999},result));
  assert.equal(lab.observe(ticket,result).change,'withdraw');
  const replay=new CriterionLab(lab.checkpoint());
  assert.equal(replay.decide(source,facts).experiment,false);
  assert.equal(replay.state().phase,'withdrawn');
});
test('observations alone determine choices and replay ignores externally supplied winners',()=>{
  const lab=new CriterionLab({...M42.final,winner:'other',criteria:'other'});
  const state=lab.state();
  state.rule.when.length=0;
  const audit=lab.audit();
  audit.winner.rule.when[0][0]='spoof';
  assert.deepEqual(lab.state(),labAt(6).state());
  assert.equal(lab.choose(events),undefined);
  assert.equal(/"score"|"after"|"code"|"level"|"centre"/.test(JSON.stringify(lab.checkpoint().events)),false);
});
