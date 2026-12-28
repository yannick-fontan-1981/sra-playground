// An authored question can test several simultaneous effects. Keep each
// return on its own channel, including those which contradicted the program.
import assert from 'node:assert/strict';
import {digest} from './harness.mjs';
const same=(a,b)=>digest(a)===digest(b);
const key=k=>'control/'+k;
export function signed(before,law){
  const q=before.message.questions;
  const chosen=q.filter(t=>law.focus.includes(t.relation));
  assert(chosen.length,before.index+' '+law.focus.join());
  return chosen.map(t=>({id:t.relation,reference:t.id,expected:t.expected,compare:'archived'}));
}
export function checkSigned(predictions,after){
  return predictions.filter(t=>t.reference).map(t=>{
    const w=after.source.responses.find(a=>a.id===t.reference);
    return {id:t.id,actual:w?.actual,matched:w?.matched,proof:w?.proof};
  });
}
export function controls(before,predict){
  return before.alternatives.flatMap(t=>{
    const expected=predict(t);
    return expected==null?[]:[{id:key(t.kind),expected}];
  });
}
export function checkControls(predictions,after){
  return after.alternatives.filter(t=>predictions.some(v=>v.id===key(t.kind))).map(t=>({
    id:key(t.kind),actual:t.idle?'idle':t.same?'same':t.credit?'credit':'other'
  }));
}
export const landing={
  propose({before,law}){
    const {evidence:v,forecast:f}=before.message.plan;
    const {origin,displacement,receiver,actions,trajectory,hypotheses,elapsed,allowance}=v;
    assert.deepEqual(before.command.slice(1),f.entry);
    const chosen=actions.find(t=>same(t.site,f.entry));
    assert(chosen.viable);
    assert.equal(chosen.least,trajectory.length);
    const step=trajectory[0];
    assert.deepEqual([step.entered,step.arrived],[f.entry,f.arrival]);
    const path=trajectory.map(t=>t.entered);
    const inCell=(p,[a,b])=>p.every((v,i)=>Math.abs(v-[a,b][i])*2<Math.min(...displacement));
    return {facts:{origin,receiver,displacement,elapsed,allowance,actions,hypotheses},
      trajectory:path,step,
      proposals:[...signed(before,law),{id:'credit',expected:f.credit},
        ...controls(before,t=>{
          const p=t.command.slice(1);
          if(!p.length)return;
          if(inCell(p,f.entry))return 'same';
          if(!actions.some(a=>inCell(p,a.site)))return 'idle';
        })]};
  },
  observe({predictions,after}){
    return {returns:[...checkSigned(predictions,after),{id:'credit',actual:after.credit},
      ...checkControls(predictions,after)]};
  }
};
export function horizons(events){
  const levels=Object.groupBy(events,t=>t.proposal.level);
  const rows=[];
  for(const l of Object.values(levels))for(const [i,t]of l.entries()){
    const predicted=t.proposal.trajectory;
    if(!predicted)continue;
    const observed=l.slice(i).map(v=>v.proposal.action.slice(1));
    const credit=l.at(-1).observation.credit;
    const equal=credit&&same(predicted,observed);
    const diff=predicted.findIndex((v,k)=>!observed[k]||!same(v,observed[k]));
    rows.push({index:t.proposal.index,forecast:predicted.length,observed:observed.length,credit,equal,
      firstDifference:equal?null:diff>=0?diff+1:predicted.length+1});
  }
  return rows;
}
