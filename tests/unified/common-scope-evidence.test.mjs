import {test} from 'node:test';
import assert from 'node:assert/strict';
import {restrictions,comparePremise} from '../../src/gsa/knowledge/common/effect-revision.mjs';
import {compose} from '../../src/gsa/knowledge/common/constraint-composition.mjs';
import {initialEffort} from '../../src/gsa/knowledge/atlas/projects.mjs';
import {measure} from '../../src/gsa/knowledge/atlas/address-effort.mjs';
import {detached} from '../../scripts/unified/detached-model.mjs';
import {policies} from '../../scripts/unified/scope-options.mjs';
import {read} from '../../scripts/unified/referential-study.mjs';
import {archive} from '../../scripts/unified/trio-study.mjs';
import {session} from '../../scripts/unified/referential-session.mjs';
import {address,apply,display,effects} from '../../scripts/unified/referential-world.mjs';

const meter=(width=32,steps={})=>measure({...initialEffort(),...steps},{direct:true},{capacity:width});
test('a narrower effect must still be supported and cannot rewrite a settled site',()=>{
  const fixed=[2],first=[0,1],empty=[],next=[1],end=[3,4];
  const footprints=[[first,[1],[0]],[empty,next],[fixed],[end,[4],[3]]];
  const x={footprints},primary=[first,next,fixed,end];
  const {admitted}=restrictions(x,primary,meter());
  assert.deepEqual(admitted.map(t=>t.value),[[[0],[1],[2],[3]],[[1],[],[2],[4]]]);
  for(const t of admitted)for(const [i,row]of t.value.entries())
    assert(footprints[i].includes(row));
  const wrong=restrictions({footprints:[[[1,2],[1],[2]]]},[[1,2]],meter());
  assert.deepEqual(wrong.admitted,[]);
  assert.equal(restrictions(x,primary,meter(6)).cut,true);
});
test('only the forecast actually used by the plan can authorize further validation',()=>{
  const claim={relation:'constraint',exact:{changed:[1],pending:1},contains:{order:1}};
  const result={status:'contradicted',changed:[1],pending:1,order:[1,-1],relation:'constraint'};
  const compare=(other,bill=meter())=>comparePremise(claim,[{...result,...other}],bill);
  assert.equal(compare({}),'confirmed');
  for(const wrong of [{changed:[1,2]},{pending:2},{order:[-1]}])
    assert.equal(compare({...wrong,status:'confirmed'}),'contradicted');
  assert.equal(compare({relation:'contact'}),'unmeasured');
  assert.equal(compare({status:'unmeasured'}),'unmeasured');
  assert.equal(compare({},meter(32,{edges:0})),'unmeasured');
});
test('an incomplete primary search cannot justify scope expansion',()=>{
  const relation={relation:'constraint',places:[[1,1],[2,2]],footprints:[[[0],[1],[0,1]],[[0],[1],[0,1]]],
    values:[0,0],vocabulary:[0,1],permitted:[[1],[0]],orders:[1]};
  const args=[{id:'x',law:{missing:[0]},relation}];
  const find=steps=>compose(args,{menu:[6],remaining:1,cost:meter(32,steps)},policies.model.reference);
  assert(!find({search:0}).attempts.some(t=>t.operation==='reopen-scope'));
  assert(!find({walks:0}).attempts.some(t=>t.operation==='reopen-scope'));
  assert.equal(find({walks:2}).offers.length,0);
  const {offers}=find({});
  assert.deepEqual(offers.map(t=>t.steps[0].p),[[1,1],[2,2]]);
  assert.deepEqual(offers.map(t=>t.premise.exact.changed),[[0],[0]]);
});
const {createCommon:make}=await detached('constraint-inquiry');
const f=read(archive).groups[20],skin=f.skins[1];
const episode=(a,j=0)=>session(make,policies[a],f.world,skin,f.rules[j],true);

test('reopen a plausible local law, test it and revalidate the continuation',()=>{
  const model=episode('model'),withdraw=episode('noSource');
  assert(model.won&&!episode('prior').won&&!episode('paid').won&&!withdraw.won);
  assert.deepEqual(model.log.map(t=>t.at),[11,22]);
  assert.deepEqual(model.log.map(t=>t.at),episode('direct').log.map(t=>t.at));
  assert.equal(withdraw.log[0].at,13);
  const [x,y]=model.log;
  assert.equal(x.reopening.alternatives,4);
  assert.equal(x.effect.first,'contradicted');
  assert.equal(x.effect.check,'confirmed');
  assert(x.effect.resumed&&y.effect.reused);
  assert(!episode('laws').events[0].review.continued);
  assert.equal(y.effect.check,'unmeasured');
  assert(!episode('model',1).won);
});
test('an intervening choice cannot inherit the planned premise',()=>{
  const m=make(policies.model),{world,rules}=f;
  const choice=m.consider({frame:display(world,skin,world.start),menu:[6],remaining:world.limit});
  const command=episode('noSource').events[0].proof.command;
  assert.notDeepEqual(command,choice.command);
  assert(!m.commit({command}).aligned);
  const values=apply(world.start,effects(world,rules[0].scope),address(world,skin,command));
  const r=m.receive({credit:false,menu:[6],frame:display(world,skin,values)});
  assert(!r.continued&&!Object.hasOwn(r,'outcome'));
});
test('no activation by an external method, goal or law',()=>{
  for(const e of [{prompt:true},{reopenEffects:true},{reopenEffects:true,silent:true},
    {noOther:true},{noSource:true},{always:true},{noAdoption:true},{order:[1]}])
    assert.throws(()=>make({reference:e}));
});
