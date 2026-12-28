import assert from 'node:assert/strict';
import {experimenter,testWord} from './register-lab.mjs';
import {pairedBranches,replayGroup} from './branch-tests.mjs';
import {reserveTests,reserveForecast,checkReserves} from '../../src/gsa/factors/visible-reserves.mjs';
const tag='U214f';
const compare={
  before:({f,here})=>reserveTests(f,here),
  after({announced,f,prior,after,grid,credit,dead}){
    const compatible=checkReserves(f,announced,grid,credit,dead);
    const movement=announced.map(({states})=>states.some(n=>n.p.join()===after.p.join()));
    const reduction=after.h.flatMap((h,j)=>h<prior.h[j]&&h?[{j,was:prior.h[j],left:h}]:[]);
    return {forecasts:reserveForecast(announced),compatible,reduction,...(!credit&&!dead)&&{movement}};
  }
};
if(import.meta.main&&process.argv[2]==='--replay'){
  await replayGroup(tag,'factoredocclusiontests','STCK',experimenter(async ctx=>{
    if(!ctx.q.controls)return;
    const trials=[];
    for(const plan of ctx.q.controls.trials)trials.push(await testWord(ctx,plan,compare));
    return {trials};
  }));
}

export function layerEvidence(){
  const {ref,views,paid}=pairedBranches(tag);
  const scores=views.map(({view,active,finished,decisions})=>{
    let margin=0,covered=0,exact=0,distinct=0,anchors=0;
    for(const d of decisions){
      const q=d.modeling.question.inference;
      if(q.phase!=='execute')continue;
      const result=d.modelReceipt.inference.visible;
      assert.equal(!!result,active);
      if(!active)continue;
      const {compatible,projection}=result;
      assert(compatible[0]);
      if(!compatible.slice(1).some(Boolean))distinct++;
      for(const t of q.projected.missing){assert(t.visible&&t.unmeasured&&t.anchor);anchors++}
      assert.equal(projection.different.length,0);
      exact+=projection.same.length;
      for(const t of q.projected.predicted)if(t.origin==='margin')margin++;else covered++;
    }
    return {view,active,finished,margin,covered,exact,distinct,anchors};
  });
  const tests=[];
  for(const {i,trials}of paid.cases){
    const controls=ref.decisions[i].modeling.question.inference.controls;
    assert.equal(trials.length,controls.trials.length);
    for(const [index,{history}]of trials.entries()){
      const plan=controls.trials[index];
      for(const [j,t]of history.slice(plan.edits.length).entries()){
        const u=t.effect;
        assert(u.compatible[0]);assert(u.forecasts[0].ends.includes(u.match));
        assert(plan.path[j].includes(u.match));
        tests.push(u);
      }
    }
  }
  return {views:scores,costs:paid.costs,executions:tests.length,
    survival:tests.filter(t=>!t.compatible[2]).length,deferred:tests.filter(t=>!t.compatible[1]).length,
    motion:tests.filter(t=>t.movement&&!t.movement[1]&&t.reduction.length).length,
    decisive:tests.filter(t=>!t.compatible.slice(1).some(Boolean)).length,
    open:tests.filter(t=>t.compatible.every(Boolean)).length};
}
