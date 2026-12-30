import test from 'node:test';
import assert from 'node:assert/strict';
import {compileField} from '../../src/gsa/factors/role-field.mjs';
import {scopeCounts,broadenRefusal,settleFork,remainsValid} from '../../src/gsa/factors/conditional-refusal.mjs';
import {requestPlan,demandCounts} from '../../src/gsa/factors/demand-policy.mjs';
import {configuration} from '../../src/gsa/factors/agent.mjs';

function world(coupled){
  const n=8,linksTo=Array.from({length:n},()=>Array(4).fill(-1));
  const edge=(x,a,y)=>linksTo[x][a-1]=y;
  edge(0,1,1);edge(0,2,2);edge(2,1,1);edge(1,3,3);
  if(coupled){
    edge(2,4,3);edge(4,2,5);edge(5,1,6);edge(6,3,7);edge(6,4,7);
  }else{
    edge(2,2,0);edge(0,3,4);edge(4,3,5);edge(5,3,6);edge(6,3,3);
  }
  const places=coupled?[0,4]:[0],state={mode:0,places};
  const field={points:linksTo.map((_,i)=>[i,i]),groups:[places.map((_,i)=>i)],actions:[1,2,3,4],
    selectable:[],linksTo,linked:[]};
  const goals=[{assignments:coupled?[[0,[3]],[1,[7]]]:[[0,[3]]]}];
  const ctx={state,goals,field,signs:places.map(()=>[1,1]),forbidden:new Set(['0/0/1']),
    history:[{from:state,op:{input:1},to:state}],repairs:1};
  const compile=c=>compileField(field,c.signs,goals,c);
  const d=compile(ctx);
  function run(options={}){
    const stats=scopeCounts(),plan=requestPlan(d,ctx,coupled?3:7,options,demandCounts(),stats);
    ctx.steps=plan.steps;
    return {plan,stats};
  }
  return {ctx,d,run,compile};
}
test('a second approach is weighed against a path valid under both explanations',()=>{
  const {d,ctx,run}=world(false);
  const {plan,stats}=run();
  assert.equal(plan.log.scope.choice,'bypass');
  assert.equal(plan.steps.length,4);
  assert.equal(stats.changes,1);
  assert(remainsValid(d,ctx.state,plan.steps));
  assert.equal(ctx.forbidden.size,1);
  const silent=run({quietScope:true});
  assert.equal(silent.plan.steps.length,3);
  assert.equal(silent.stats.changes,0);
  assert(run({ignoreReading:true}).stats.changes===1);
});
test('incompatible futures require a reading and use the actual state left by the probe',()=>{
  const {d,ctx,run,compile}=world(true);
  const {plan,stats}=run();
  assert.equal(plan.log.scope.choice,'test');
  assert(!plan.log.scope.shared);
  const proposed=ctx.discrimination;
  assert.equal(proposed.at,2);
  assert.equal(proposed.normalTail[0].op.input,3);
  assert.equal(proposed.alternateTail[0].op.input,4);
  ctx.paid=1;ctx.state=proposed.alternative;ctx.steps=undefined;
  ctx.forbidden.add('0/2/1');
  settleFork(ctx,stats,true,compile);
  assert.equal(stats.continued,1);
  assert.equal(ctx.steps[0].op.input,4);
  assert(remainsValid(compile(ctx),ctx.state,ctx.steps));
  assert(!remainsValid(d,ctx.state,proposed.normalTail));
  assert.equal(world(true).run({ignoreReading:true}).stats.predicted,0);
});
test('a prior successful alternative approach refutes a permanent denial of the site',()=>{
  const {d,ctx,run}=world(false);
  const {plan}=run({quietScope:true});
  ctx.history.unshift({from:{mode:0,places:[2]},op:{input:1},to:{mode:0,places:[1]}});
  const q=broadenRefusal(ctx,d,plan.steps);
  assert.equal(q.proof.reason,'contradiction');
  assert(!q.rival);
});
test('unexpected feedback invalidates the scheduled conditional route',()=>{
  const {ctx,run,compile}=world(true),{stats}=run();
  ctx.paid=1;ctx.state={mode:0,places:[0,6]};ctx.steps=undefined;
  settleFork(ctx,stats,true,compile);
  assert(!ctx.steps&&!ctx.discrimination);
  assert.equal(stats.recomputed,1);
  assert.deepEqual(configuration('factoredneedcontrastwithoutcomparerefusal'),configuration('factoredneedrenew'));
});
