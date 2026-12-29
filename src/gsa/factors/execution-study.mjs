import {cards,bodyRecord} from './actor-registers.mjs';
import {tick} from './instructions.mjs';
import {registerViews,editOnly,verifyBasis,duration,pauses,timingControl,rejected,resumeFrom,
  activationSeries,hiddenLengths,reentry} from './tape-trials.mjs';
import {turnDetours,damage,reviseTail,supportChain,approach,varyGround,temporaryBlock,
  deferredRisk,repeatIfUseful,settlement,mandatory} from './reaction-trials.mjs';

export function views(field,state,scene){
  const data=registerViews(field,state,cards(scene,field));
  data.body=bodyRecord(field,state,scene);
  return data;
}
export function checkViews(before,field,state,scene,input){
  const after=views(field,state,scene);
  const index=input.remove??before.panel.length;
  return {after,verified:editOnly(before,after,index,input.remove!=null)};
}
export function executionTests(field,state,scene){
  const events=[];
  const next=tick(field,state,undefined,e=>events.push(e));
  const refused=[],repairs=[];
  const counts=state.p.map(()=>0);
  for(const e of events){
    const cause=rejected(field,e.before,e.actor,e.value);
    if(cause&&refused.length<8)refused.push({cause,at:e.index,
      suffix:resumeFrom(field,e.after,e.actor,e.index+1)});
    for(const [i,h]of e.after.h.entries()){
      const loss=e.before.h[i]-h;
      if(loss<=0||repairs.length>=8)continue;
      const word=i?field.records[i]:state.word;
      const issued=Math.min(counts[i],e.before.h[i]);
      const record=damage(e.before,i,issued,loss);
      repairs.push({i,record,...!i&&h&&field.pads.has(e.after.p[i])&&
        {edit:reviseTail(word,record,word.slice(issued,h))}});
    }
    counts[e.actor]++;
  }
  const returns=[];
  for(const [i,p]of state.p.entries()){
    const q=next.p[i];
    if(p<0||q<0||p===q)continue;
    const a=field.board.field[p].p,b=field.board.field[q].p,out=field.source.out;
    const visible=bodyRecord(field,state,scene,i).length;
    const possible=hiddenLengths(a,out,scene.w,scene.h,visible,Math.min(64,Math.max(field.capacity,state.h[i])));
    if(possible.length>=2)returns.push({i,tests:reentry(a,b,out,scene.w,scene.h,possible)});
  }
  const contacts=supportChain(field,events).slice(0,8).map(link=>{
    const e=events[link.index];
    return {link,access:approach(field,link),ground:varyGround(field,e.before,e.actor,e.value,link.landing)};
  });
  const blocks=temporaryBlock(field,events).slice(0,4).map(q=>{
    const alternatives=field.positions.flatMap((_,k)=>q.event.before.p.includes(k)||field.risks.has(k)?[]:[k]);
    return {actor:q.event.actor,holder:q.holder,k:q.k,
      contrasts:alternatives.slice(0,4).map(k=>deferredRisk(field,q,k))};
  });
  const end=settlement(events);
  return {basis:verifyBasis(field,state,[[0,-1],[1,0]]),runs:duration(field,state),refused,returns,
    delays:pauses(events).slice(0,4).map(k=>timingControl(field,state,k)),
    repeated:activationSeries(field,state),interceptions:turnDetours(field,state),repairs,contacts,blocks,
    circuits:repeatIfUseful(field,state),closure:mandatory(field,state,end.first<0?undefined:end.first+1)};
}
