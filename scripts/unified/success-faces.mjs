import assert from 'node:assert/strict';
import {pairedBranches,replayGroup} from './branch-tests.mjs';
import {geometry} from './success-orders.mjs';
import {faceTests} from '../../src/gsa/factors/lattice-faces.mjs';
import {build,predict,matches} from '../../src/gsa/factors/lattice-study.mjs';
import {encoded} from '../../src/gsa/factors/collections.mjs';
import {signature} from './interventions.mjs';

const tag='U213x';
const info=d=>d.modeling.question.inference;
if(import.meta.main&&process.argv[2]==='--replay'){
  let plans=[],input,first,prev;
  await replayGroup(tag,'factoredfacetests','ISOS',async({opening,issue,state,branch})=>{
    const view=geometry(issue,state),q=issue.inference;
    const scene=view.scene(state),before=signature(state);
    if(opening){
      ({input}=build(scene,256,{faceTests:true}));plans=[];first=before;
    }
    assert(matches(scene,input,predict(input,plans)));
    const trials=[];
    const pose=t=>view.act({d:6,p:t.p.map(x=>x*input.model.zoom+Math.floor(input.model.zoom/2))});
    if(opening){
      // Different cell, identical projection. Vary the order of the
      // generators, remove the screen, and check every prior scene.
      for(let a=0;a<input.axes.length;a++)for(let b=0;b<input.axes.length;b++){
        if(a===b)continue;
        const order=[a,b,...input.axes.map((_,i)=>i).filter(k=>k!==a&&k!==b)];
        const steps=[q.action];
        let test=faceTests(input,[],steps[0]);
        for(const axis of order){
          const move=test?.alternatives.find(t=>t.fits&&t.axis===axis);
          if(!move)break;
          test=faceTests(input,steps,move);steps.push(move);
        }
        if(steps.length!==order.length+1||!test?.collision||!test.hidden.length)continue;
        const result=await branch(steps.map(pose),(s,credit,j)=>({
          credit,predicted:!credit&&matches(view.scene(s),input,predict(input,steps.slice(0,j+1)))}));
        trials.push({method:'screen',order,witness:test.changed,covered:test.hidden,...result});
      }
    }else{
      const old=plans.slice(0,-1),prior=plans.at(-1),plan=prev.faces;
      const known=predict(input,plans);
      const check=target=>(s,credit)=>{
        if(credit)return {credit,prior:s.frames.some(frame=>matches(view.scene({frame}),input,target))};
        const scene=view.scene(s);
        return {predicted:matches(scene,input,target),same:matches(scene,input,known),
          empty:signature(s)===first};
      };
      if(plan.repeat){
        assert.equal(encoded(plan.repeat.p),encoded(prior.p));
        const cmd=pose(plan.repeat);
        trials.push({method:'same',axis:plan.repeat.axis,
          ...await branch([cmd],check(predict(input,[...plans,plan.repeat])))});
      }
      for(const step of plan.alternatives){
        trials.push({method:'axis',axis:step.axis,owner:step.from,blocked:!step.fits,
          ...await branch([pose(step)],check(step.fits?predict(input,[...plans,step]):known))});
      }
      trials.push({method:'peel',...await branch([{action:'undo'}],check(predict(input,old)))});
      if(state.availableActionIds.includes(7))trials.push({method:'other',
        ...await branch([view.act({d:7})],check(new Map()))});
    }
    plans.push(q.action);prev=q;
    if(trials.length)return {trials};
  });
}
export function faceEvidence(){
  const {views,paid,ref}=pairedBranches(tag);
  const counts=views.map(t=>{
    const a=t.decisions.map(info).flatMap(q=>q.faces??[]);
    return {view:t.view,active:t.active,finished:t.finished,count:a.length,
      before:a.filter(t=>t.previous).length,again:a.filter(t=>t.repeat).length,
      overlapping:a.filter(t=>t.restore>0).length,complete:a.filter(t=>t.hidden.length).length,
      same:a.filter(t=>t.collision).length};
  });
  const screens=paid.cases.flatMap(t=>t.trials.filter(u=>u.method==='screen'));
  const covered=screens.filter(t=>t.history.length===t.order.length+1&&
    t.history.every(k=>k.effect.predicted)&&t.rollbacks.length===t.history.length&&
    t.rollbacks.every(k=>k==='undo')&&t.covered.length);
  const cases=paid.cases.filter(t=>t.trials[0].method!=='screen').map(({i,trials})=>{
    const q=info(ref.decisions[i-1]),plan=q.faces,step=ref.row.steps[i-1];
    const entries=trials.map(t=>{
      assert.equal(t.history.length,1);
      const k=t.history[0];
      assert.equal(k.before,step.after);
      if(t.method==='peel')assert.equal(k.after,i>1?ref.row.steps[i-2].after:ref.row.opening);
      if(t.method==='same')assert.deepEqual(k.cmd.point,step.point);
      if(t.method==='axis')assert.equal(t.owner,q.step-1);
      return {method:t.method,axis:t.axis,blocked:t.blocked,...k.effect};
    });
    const peel=entries.find(t=>t.method==='peel');
    const other=entries.find(t=>t.method==='other');
    const same=entries.find(t=>t.method==='same'),axes=entries.filter(t=>t.method==='axis');
    return {i,first:q.step===1,expected:plan.restore,changed:plan.changed,
      duplicate:!!plan.collision,hidden:plan.hidden.length,peel,other,same,axes};
  });
  const layers=cases.filter(t=>t.expected);
  const summarize=a=>({attempted:a.length,matched:a.filter(t=>t.predicted).length,
    blocked:a.filter(t=>t.blocked&&t.same).length,prior:a.filter(t=>t.prior).length,
    same:a.filter(t=>t.same).length,credit:a.filter(t=>t.credit).length,
    empty:a.filter(t=>t.empty).length});
  return {views:counts,costs:paid.costs,checked:cases.length,screens:screens.length,covered:covered.length,
    distinguishable:covered.filter(t=>t.witness>0).length,
    repeat:summarize(cases.flatMap(t=>t.same??[])),initial:summarize(cases.filter(t=>t.first).map(t=>t.same)),
    orientations:summarize(cases.flatMap(t=>t.axes)),axes:cases.filter(t=>new Set(t.axes.filter(a=>a.predicted&&!a.blocked||a.prior).map(a=>a.axis)).size>=2).length,
    other:summarize(cases.flatMap(t=>t.other??[])),exposed:summarize(layers.map(t=>t.peel)),
    restored:layers.filter(t=>t.changed&&t.peel.predicted).length,
    collisions:layers.filter(t=>t.duplicate&&t.hidden&&t.peel.predicted).length,
    witnesses:layers.reduce((n,t)=>n+t.changed,0)};
}
