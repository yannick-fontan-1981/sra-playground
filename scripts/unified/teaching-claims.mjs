// An authored question can test several simultaneous effects. Keep each
// return on its own channel, including those which contradicted the program.
import assert from 'node:assert/strict';
import {digest} from './harness.mjs';
const same=(a,b)=>digest(a)===digest(b);
export function delta(a,b,command){
  const indices=[];
  for(const [y,line]of a.rows.entries())for(const [x,t]of line.entries())if(t!==b.rows[y][x])indices.push([x,y]);
  return {old:a,next:b,edits:{indices},command:{d:command[0],p:command.slice(1)}};
}
const key=k=>'control/'+k;
export function signed(before,law){
  const q=before.message.questions;
  const chosen=q.filter(t=>law.focus.includes(t.relation));
  assert(chosen.length,before.index+' '+law.focus.join());
  return chosen.map(t=>({id:chosen.filter(v=>v.relation===t.relation).length===1?t.relation:t.relation+'/'+t.id,
    reference:t.id,expected:t.expected,compare:'archived'}));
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
    const observed=l.slice(i).map(v=>v.proposal.action.length===1?v.proposal.action[0]:v.proposal.action.slice(1));
    const credit=l.at(-1).observation.credit;
    const equal=credit&&same(predicted,observed);
    const diff=predicted.findIndex((v,k)=>!observed[k]||!same(v,observed[k]));
    rows.push({index:t.proposal.index,forecast:predicted.length,observed:observed.length,credit,equal,
      firstDifference:equal?null:diff>=0?diff+1:predicted.length+1});
  }
  return rows;
}

export const passages={
  propose({before,local,law}){
    const {evidence:v,forecast:f}=before.message.plan;
    const {from,required,partners,acquired,receiver,confirmed,changesKnown,route}=v;
    const [head]=route,projected=route.map(t=>t.d);
    assert.equal(head.d,before.command[0]);
    assert.deepEqual(head.via,f.via);
    assert.equal(head.at,f.at);
    const traced=head.via.map(p=>required.indexOf(p));
    assert(!traced.includes(-1));
    if(traced.length===2)assert.equal(partners[traced[0]],traced[1]);
    const balance=traced.reduce((n,j)=>n|(1<<j),acquired);
    assert.equal(balance,f.balance);
    const amount=required.filter((_,j)=>balance&(1<<j)).length;
    const revision=!!head.revision;
    const previous=local.at(-1)?.proposal;
    const hypotheses=[...signed(before,law),
      {id:'terminal',expected:f.credit},{id:'coverage',expected:amount}];
    // A geometric inverse need not undo a transfer. The pre-state of the
    // previous intervention is available before running this experiment.
    const inverse=before.alternatives.find(t=>t.kind==='reverse');
    if(inverse&&previous?.facts.via.length)hypotheses.push({id:'reinstated',expected:false});
    return {facts:{from,required,partners,acquired,receiver,confirmed,changesKnown,via:head.via,revision},
      ...route.at(-1).credit?{trajectory:projected}:{experiment:projected},
      proposals:hypotheses};
  },
  observe({local,before,predictions,after}){
    const coverage=before.message.questions.find(t=>t.relation==='distinct-visits');
    const count=after.source.responses.find(t=>t.id===coverage.id);
    const returns=checkSigned(predictions,after);
    returns.push({id:'terminal',actual:after.credit},{id:'coverage',actual:count?.actual});
    if(predictions.some(t=>t.id==='reinstated')){
      const k=after.alternatives.find(t=>t.kind==='reverse');
      returns.push({id:'reinstated',actual:k.hash===local.at(-1).proposal.before});
    }
    return {returns};
  }
};
