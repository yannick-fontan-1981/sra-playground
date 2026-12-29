import test from 'node:test';
import assert from 'node:assert/strict';
import {configuration} from '../../src/gsa/factors/agent.mjs';
import {Inferences} from '../../src/gsa/factors/inferences.mjs';
import {Relative} from '../../src/gsa/factors/relational-motion.mjs';
import {returnExperiment} from '../../src/gsa/factors/opportunity.mjs';
import {contactQuestion,probeReturns,reversibleContact,returnCounters} from '../../src/gsa/factors/motion-study.mjs';
import {contacts} from '../../src/gsa/factors/contact-evidence.mjs';
import {world,empty,trial} from '../../scripts/unified/return-controls.mjs';
import {aggregateOnly} from '../../scripts/unified/graduate-test.mjs';

const worlds=['a','b'].map(side=>({side,reading:'start'}));
const read=w=>w.reading;
function simulate(split){
  return (w,a)=>{
    if(a==='see')return {...w,reading:split?w.side:'ambiguous'};
    if(a===w.side)return {...w,reading:'start'};
    return null;
  };
}
test('a restoration policy may branch only on a difference available to the observer',()=>{
  const decide=(split,options)=>returnExperiment(worlds,'see',['a','b'],simulate(split),read,options);
  const yes=decide(true,{remaining:2});
  assert.equal(yes.status,'restorable');assert.equal(yes.cost,2);
  assert.deepEqual(yes.plan.branches.map(b=>b.next.action),['a','b']);
  assert.equal(decide(false,{remaining:3}).status,'no-return-within-horizon');
  assert.equal(decide(true,{remaining:2,reserve:1}).plan,undefined);
  assert.equal(decide(true,{remaining:2,reserve:2}).status,'budget');
  assert.equal(decide(true,{remaining:4,limit:1}).status,'limit');
  assert.equal(decide(true,{remaining:3,cost:d=>d==='see'?2:1}).cost,3);
  assert.equal(decide(true,{remaining:2,cost:d=>d==='see'?2:1}).plan,undefined);
});
test('unmodelled, contradictory and unsupported return forecasts are never certificates',()=>{
  assert.throws(()=>returnExperiment([],'see',['a'],simulate(false),read,{remaining:3}));
  assert.throws(()=>returnExperiment(worlds,'see',['a'],simulate(false),w=>w.side,{remaining:3}));
  const partial=(w,a)=>w.side==='b'?undefined:simulate(true)(w,a);
  assert.equal(returnExperiment(worlds,'see',['a'],partial,read,{remaining:3}).status,'unknown');
  assert.equal(returnExperiment(worlds,'see',[],simulate(true),read,{remaining:3}).plan,undefined);
});
const live=Object.keys(contacts),menu=[1,2,3,4];
test('the same contact can restore the original poses or sacrifice an option after exchanging places',()=>{
  const g=world(3,4,[]),counts=returnCounters(),seen=new Set();
  const s=empty(1,0),t=empty(0,1);
  assert.equal(contactQuestion(g,t,menu,seen,live).d,4);
  assert.equal(reversibleContact(g,t,menu,seen,live,8,counts),undefined);
  const offer=reversibleContact(g,s,menu,seen,live,8,counts);
  assert.equal(offer.d,3);assert.equal(offer.certificate.cost,2);
  assert.equal(offer.certificate.laws,6);assert(offer.certificate.groups>1);
  assert.equal(counts.opportunities,2);assert.equal(counts.admissible,1);
  assert.equal(counts.abstained,1);assert.equal(seen.size,0);
  assert(!probeReturns(g,s,3,menu,live,2).plan);
  assert.equal(probeReturns(g,s,3,menu,['unknown'],8).status,'unknown');
  assert.equal(reversibleContact(g,s,menu,new Set([3,4]),live,8,counts),undefined);
  assert.deepEqual(s,empty(1,0));assert.deepEqual(t,empty(0,1));
});
test('a distant experiment may need more than the opposite direction and a changed menu matters',()=>{
  const g=world(4,3,[]),s=empty(4,6);
  const test=probeReturns(g,s,4,menu,live,5);
  assert.equal(test.cost,4);
  assert(!probeReturns(g,s,4,[4],live,5).plan);
  assert(!probeReturns(g,s,4,menu,live,4).plan);
});
test('turning off the guard restores the complete prior and never disables the remaining studies',()=>{
  const old=configuration('factoredcoupledchecks'),next=configuration('factoredreturnchecks');
  assert.deepEqual(configuration('factoredreturncheckswithoutreturnchecks'),old);
  assert.deepEqual(next,{...old,returnChecks:true});
  const study=new Inferences([],next);
  assert.equal(study.returnCounts,study.probes.find(t=>t instanceof Relative).returnCounts);
  assert.equal(new Inferences([],old).returnCounts,undefined);
  assert.deepEqual(aggregateOnly([1,2].map(()=>({learning:{returnChecks:returnCounters()}})),2).returnChecks,returnCounters());
});
test('every certified return can be replayed for each proposed law and preserves all future destinations',()=>{
  const r=trial([[3,3]]);
  assert(r.offered>0&&r.affected>0&&r.admitted>0);
  assert(r.admitted<r.offered);
  assert.equal(r.atRisk,0);
  assert.equal(r.replayed,live.length*r.admitted);
});

test('the live receiver retains the reversible question and abstains only on the unsafe alternative',()=>{
  function pick(a,b,guard){
    const g=world(3,4,[]),t=new Relative([],{mobilityTrials:true,returnChecks:guard});
    Object.assign(g,{frame:{view:{score:0}},tones:['mark'],sites:[]});
    Object.assign(t,{scene:g,started:true,state:empty(a,b)});
    const plan=t.propose({},menu,8);
    return {plan,counts:t.returnCounts};
  }
  const start=pick(1,0,false),next=pick(1,0,true);
  assert.deepEqual(start.plan.command,next.plan.command);
  assert.deepEqual(next.plan.proof.returnTest,{cost:2,laws:6,groups:2});
  assert(!start.plan.certificate);assert.equal(next.counts.admissible,1);
  const rejected=pick(0,1,true);
  assert.equal(pick(0,1,false).plan.command.d,4);
  assert.equal(rejected.plan,undefined);assert.equal(rejected.counts.abstained,1);
});
