import assert from 'node:assert/strict';
import test from 'node:test';
import {asset,crossings} from '../../scripts/unified/crossing-projects-verdict.mjs';
import {read} from '../../scripts/unified/harness.mjs';
const b=read(asset),r=b.report;
const sample=(name,arm='model')=>b.items.find(t=>t.arm===arm&&t.result.code===name).result;

test('a fixed obstacle leads to an experiment, a refutation and two independent carriers',()=>{
  assert.equal(b.items.length,560);
  assert.equal(r.total,25598);
  assert(r.audit.every(t=>t.direct&&t.stable));
  const episode=sample('SS07');
  const [exp,plan]=crossings(episode,{risk:true,defer:true,services:true});
  assert.deepEqual([exp.at,exp.observed.confirmed,exp.observed.conflict,exp.observed.revision],
    [335,19,354,'exposed-condition']);
  assert.equal(episode.events[334].proof.requests[2].information.needs,'effect-on-blocking-condition');
  assert.deepEqual(plan.milestones.map(t=>t.after),[14,30]);
  assert.deepEqual(plan.observed,{executed:77,confirmed:76,credit:true});
  assert.deepEqual(r.joint.find(t=>t.code==='SS07').levels,[6,6,6,7]);
  const s=episode.events[354].proof.attempts[0].services;
  assert.deepEqual([s.stages[0].after.crates,s.stages[1].after.mirrors],[[52],[112,195]]);
  assert.equal(r.crossings.contest.SS07.at(-1).observed.confirmed,72);
  const bad=structuredClone(episode);
  bad.events[354].proof.attempts[0].services.stages[0].after.crates=[];
  assert.throws(()=>crossings(bad,{risk:true,defer:true,services:true}));
});
test('premature exclusion of an actor as a temporary holder loses a reachable credit',()=>{
  assert.deepEqual(['prior','model','instant','paid'].map(a=>sample('SS04',a).won),[2,5,6,2]);
  const turn=sample('SS04','instant').events[217].proof;
  const step=turn.attempts[0].services.stages[0];
  assert.deepEqual(step.after.agents,[206]);
  assert(!step.after.crates.includes(206));
  assert(turn.project.ending.crates.includes(206));
  assert.equal(r.crossings.instant.SS04.find(t=>t.at===218).observed.confirmed,40);
  assert.equal(r.data.instant.all.won,r.data.model.all.won);
});
test('the model is charged even where the search never yields a command',()=>{
  assert.deepEqual(r.crossings.model.SS02.map(t=>[t.expanded,t.delivered]),[[7500,false]]);
  assert.equal(r.deltas.SS05.prior.delta,0);
  assert.equal(r.deltas.SS05.prior.at,154);
});