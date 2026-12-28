import assert from 'node:assert/strict';
import {pairedBranches,replayGroup} from './branch-tests.mjs';
import {geometry} from './success-orders.mjs';
import {signature} from './interventions.mjs';
import {midpoint} from '../../src/gsa/factors/scene.mjs';
import {ink} from '../../src/gsa/factors/notation.mjs';
import {value} from '../../src/gsa/factors/phrases.mjs';
import {framesOf} from '../../src/gsa/factors/ribbons.mjs';
import {sameEncoding} from '../../src/gsa/factors/collections.mjs';

const tag='U214a';
export const seriesBasis=d=>d.modeling.question.hypotheses.find(t=>t.relation==='completeValue')?.basis;
if(import.meta.main&&process.argv[2]==='--replay'){
  let opening;
  await replayGroup(tag,'factoredfieldtests','SERI',async({i,issue,d,state,opening:first,branch,row})=>{
    if(first)opening=signature(state);
    const view=geometry(issue,state),q=seriesBasis(d);
    const g=framesOf(view.scene(state)).find(t=>sameEncoding(t.target.box,q.box)&&t.axis===q.axis);
    assert(g);assert.deepEqual(g.options.map(t=>t.t.bbox),q.choices);
    const trials=[];
    for(const [j,box]of q.choices.entries()){
      const cmd=view.act({d:6,p:midpoint(box)});
      const commands=[cmd];
      for(let k=i+1;k<row.steps.length&&row.steps[k].level===row.steps[i].level;k++)
        commands.push({action:row.steps[k].action,point:row.steps[k].point});
      const expected=value(g.options[j]);
      const trial=await branch(commands,(s,credit,at)=>{
        const reset=!credit&&signature(s)===opening;
        if(at!==0)return {reset};
        const copied=!credit&&value(ink(view.scene(s).rows,g.target.box,g.base))===expected;
        const prior=s.frames.some(frame=>value(ink(view.scene({frame}).rows,g.target.box,g.base))===expected);
        return {reset,copied,prior};
      },effect=>effect.reset);
      trials.push({choice:j,...trial});
    }
    return {trials};
  });
}

export function identicalSeries(ref,other){
  assert.equal(ref.row.opening,other.row.opening);
  assert.deepEqual(ref.row.steps.map(t=>[t.level,t.point,t.after]),other.row.steps.map(t=>[t.level,t.point,t.after]));
  for(const [i,d]of ref.decisions.entries()){
    const a=seriesBasis(d),b=seriesBasis(other.decisions[i]);
    assert.deepEqual([a.box,a.choices,a.index],[b.box,b.choices,b.index]);
  }
}
export function optionEvidence(){
  const {views,paid,ref}=pairedBranches(tag);
  const summary=views.map(t=>{
    const a=t.decisions.map(seriesBasis).map(p=>p?.fields).filter(Boolean);
    return {view:t.view,active:t.active,finished:t.finished,count:a.length,
      equal:a.flatMap(t=>t.rivals).length,growth:a.filter(t=>t.accumulation?.alternative).length,
      experiment:a.flatMap(t=>t.experiments).filter(t=>t.probe?.split&&t.status==='open').length};
  });
  const rows=paid.cases.map(({i,trials})=>{
    const q=seriesBasis(ref.decisions[i]);
    assert.deepEqual(trials.map(t=>t.choice),q.choices.map((_,j)=>j));
    const selected=trials[q.index].history;
    assert.deepEqual(selected[0].cmd.point,ref.row.steps[i].point);
    assert(selected.every((t,j)=>t.after===ref.row.steps[i+j].after));
    const controls=trials.filter(t=>t.choice!==q.index);
    return {i,level:ref.row.steps[i].level,selected:selected.at(-1).credited,
      tests:trials.length,extra:controls.filter(t=>t.history.at(-1).credited).length,
      refuted:controls.filter(t=>t.history.at(-1).effect.reset).length,
      observed:trials.filter(t=>t.history[0].effect.copied||t.history[0].effect.prior).length,
      equal:q.fields?.rivals.filter(t=>!trials[t.j].history.at(-1).credited).length??0};
  });
  const sum=k=>rows.reduce((n,t)=>n+Number(t[k]),0);
  return {views:summary,costs:paid.costs,rows,total:sum('tests'),selected:sum('selected'),observed:sum('observed'),
    extra:sum('extra'),refuted:sum('refuted'),equal:sum('equal')};
}
