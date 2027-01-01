import assert from 'node:assert/strict';
import {test} from 'node:test';
import {jointWitness,fallbackWidth} from '../../src/gsa/knowledge/common/guarantee.mjs';
import {weave} from '../../src/gsa/knowledge/common/strategies.mjs';
import {initialEffort} from '../../src/gsa/knowledge/atlas/projects.mjs';
import {measure} from '../../src/gsa/knowledge/atlas/address-effort.mjs';
import {detached} from '../../scripts/unified/detached-model.mjs';
import {settings} from '../../scripts/unified/renewal-controls.mjs';
import {watched} from '../../scripts/unified/inquiry-study.mjs';
import {stocks} from '../../scripts/unified/endowment-study.mjs';
import {arms} from '../../scripts/unified/guarantee-trials.mjs';
import {trial} from '../../scripts/unified/redistribution-trial.mjs';
import {pairs,readData} from '../../scripts/unified/redistribution-results.mjs';

const row=(world,actions,read=[])=>({world,steps:actions.map(d=>({d})),read});
const price=()=>measure(initialEffort(),{direct:true});
const budget=()=>({cost:price(),remaining:5});
test('a common certificate reaches the slowest bound and cannot fabricate an outcome',()=>{
  const initial=[row(0,[1]),row(1,[2,1])];
  let checked=0;
  const test=jointWitness(2,initial,budget(),{replay:(world,steps)=>{
    checked++;
    assert.equal(world,0);
    assert.deepEqual(steps.map(a=>a.d),[2,1]);
    return row(world,[2]);
  }});
  assert.equal(checked,1);
  assert.equal(test.event.bound,2);
  assert.deepEqual(test.witnesses.map(r=>r.steps.length),[1,2]);
  assert.equal(jointWitness(2,initial,budget(),{}).event.reason,'common-proof-unavailable');
  assert.throws(()=>jointWitness(2,initial,budget(),{replay:()=>row(0,[1])}));
  assert.throws(()=>jointWitness(2,initial,budget(),{replay:()=>row(1,[2])}));
  assert.throws(()=>jointWitness(2,initial,budget(),{replay:()=>({...row(0,[2]),pending:['unknown']})}));
});

test('lack of evidence, impossibility and an outstanding obligation have separate meanings',()=>{
  const xs=[row(0,[1]),row(2,[1])];
  assert.equal(jointWitness(3,xs,budget(),{}).event.reason,'unproved-alternative');
  assert.equal(jointWitness(3,xs,budget(),{unreachable:[1]}).witnesses.length,2);
  assert.throws(()=>jointWitness(3,xs,budget(),{unreachable:[0]}));
  assert(!jointWitness(3,xs,budget(),{unreachable:[1],showOnly:true}).witnesses);
  xs[1].pending=['change-of-reference'];
  assert.equal(jointWitness(3,xs,budget(),{unreachable:[1]}).event.reason,'unpaid-continuation');
});

test('preflight counts only forks that compete under a common observable history',()=>{
  for(const singleRank of [false,true])for(const visible of [false,true])for(const same of [false,true]){
    const xs=[row(0,[2,1],[[1]]),row(1,[2,3],[[same?1:2]]),row(1,[4])];
    const rows=xs.map(r=>({world:r.world,steps:r.steps.map((command,i)=>({
      command,credit:i===r.steps.length-1,seen:r.read[i]??null
    }))}));
    const cost=price(),bound=fallbackWidth(xs,{singleRank,visible});
    const answer=weave({cost,rows,horizon:5,size:2,visible,risk:true,externalRank:singleRank});
    assert(!answer.reason);
    assert.equal(bound,cost.report().branches+1);
    const context=budget();
    context.cost.assess(context.cost.available-bound);
    assert.equal(jointWitness(2,xs,context,{singleRank,visible,reserve:true}).event.reason,'protect-existing-choice');
  }
});

test('a complete joint witness can rescue an otherwise unaffordable comparison',()=>{
  const context=budget(),rows=[];
  for(let i=1;i<8;i++)rows.push(row(0,[i]),row(1,[i,1]));
  rows.push(row(1,[1]));
  context.cost.assess(25);
  assert(fallbackWidth(rows)>context.cost.available);
  assert(jointWitness(2,rows,context,{reserve:true}).event.used);
});

test('endpoint screening never removes a law from the pre-action forecast',async()=>{
  const data=readData(),{createCommon}=await detached('incidence');
  for(const id of ['X/5/0','X/23/1','Z/23/0']){
    const {g,law}=pairs(data).find(t=>t.id===id);
    const {world,skins}=data.groups[g];
    const run=variant=>trial(createCommon,variant,world,skins[1],law,true);
    const result=run(arms.model),p=result.full[0].proof;
    assert(result.won);
    assert.equal(p.forecasts[0].possibilities.length,9);
    assert(p.attempts[0].impossible.length>0);
    assert.deepEqual(result.log.map(t=>t.command),run(arms.direct).log.map(t=>t.command));
    if(id==='X/23/1'){
      assert(!run(arms.jointUnbudgeted).won);
      assert(result.log.find(t=>t.blocked));
    }
    if(id==='Z/23/0')assert(p.attempts.at(-1).joint.used);
  }
});

test('a missed choice is reproduced on one reserve opening and restored without extra budget',async()=>{
  const {createCommon}=await detached('inquiry');
  const list=[...stocks()];
  for(const i of [29,32,35,47]){
    const go=variation=>watched(list[i].create,()=>createCommon({...settings.model,variation}));
    const previous=go({}),regression=go({joint:true,reserve:false});
    const priced=go({joint:true});
    assert(previous.credit&&priced.credit&&!regression.credit);
    assert.equal(regression.commands,0);
    assert.equal(regression.reason,'capacity');
    assert.equal(priced.events[0].branches,32);
    const memo=priced.events[0].details.at(-1).joint;
    assert.equal(memo.available,memo.fallback);
    assert.equal(memo.checked,0);
    assert.deepEqual(priced.events[0].command,previous.events[0].command);
  }
});
