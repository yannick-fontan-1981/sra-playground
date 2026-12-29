import {copy,issue,success,tick,stamp} from './instructions.mjs';
import {displaced} from './backward-supports.mjs';
import {programState} from './register-contrasts.mjs';

export function responseWindow(field,state,order){
  const events=[];
  const end=tick(field,state,order,e=>events.push(e));
  const contacts=events.flatMap(({before,actor,index})=>{
    const p=before.p[actor];
    if(p<0)return [];
    return before.p.flatMap((q,j)=>j!==actor&&q>=0&&field.radial[p][q]!==-2?[{actor,index,j}]:[]);
  });
  return {end:stamp(end),contacts,credit:success(end),alive:end.p[0]>=0};
}
export function turnDetours(field,state){
  const order=state.p.flatMap((p,i)=>i&&p>=0?[i]:[]);
  if(order.length<2)return [];
  const first=responseWindow(field,state,order),out=[];
  for(let j=1;j<Math.min(order.length,5);j++){
    const alt=order.with(0,order[j]).with(j,order[0]);
    const second=responseWindow(field,state,alt);
    if(first.end===second.end&&first.contacts.length===second.contacts.length)continue;
    const repairs=[];
    if(state.h[0]<field.capacity)for(const c of field.alphabet){
      if(field.symbols.get(c).role!=='step')continue;
      const s=programState(state,[...state.word.slice(0,state.h[0]),c]);
      const a=responseWindow(field,s,order),b=responseWindow(field,s,alt);
      if(a.alive&&b.alive&&a.end===b.end&&a.contacts.length&&b.contacts.length)repairs.push(c);
    }
    out.push({j,first,second,repairs});
  }
  return out;
}
export function damage(state,actor,issued,loss){
  const original=state.h[actor];
  if(loss<0||issued>original||issued<0)return;
  const left=Math.max(0,original-loss);
  return {original,issued,left,before:left,after:Math.max(issued,left),
    editable:Math.max(0,left-issued)};
}
export function reviseTail(word,record,change){
  if(!record||word.length<record.original||change.length>record.editable)return;
  return {past:word.slice(0,record.issued),future:change.slice(),remaining:record.left};
}
export function supportChain(field,events){
  const links=[];
  for(const e of events)if(!e.actor){
    const effects=displaced(field,e.before,e.after,e.value);
    for(const effect of effects)links.push({...effect,index:e.index,positions:e.before.p});
  }
  return links.reverse();
}
export function approach(field,link,blocked=link.positions.slice(1)){
  const starts=[];
  for(const [i,row]of field.radial.entries()){
    if(row[link.p]===link.landing&&!blocked.includes(i))starts.push(i);
  }
  const seen=new Set([link.positions[0]]);
  for(const p of seen)for(const action of field.symbols.values()){
    const k=action.to?.[p];
    if(k>=0&&!blocked.includes(k)&&!field.risks.has(k))seen.add(k);
  }
  return {starts,reachable:starts.filter(i=>seen.has(i)&&!field.risks.has(i))};
}
export function receiving(field,state,actor,c){
  const n=copy(state);
  issue(field,n,actor,c);
  return n.p.flatMap((p,i)=>i===actor||p===state.p[i]?[]:[{i,prior:state.p[i],p,
    integrity:n.h[i],present:p>=0,landing:field.radial[state.p[actor]][state.p[i]]}]);
}
export function varyGround(field,state,actor,c,site){
  if(site<0)return;
  const safe=new Set(field.risks),risk=new Set(field.risks);
  safe.delete(site);risk.add(site);
  return {neutral:receiving({...field,risks:safe},state,actor,c),
    distinct:receiving({...field,risks:risk},state,actor,c)};
}
export function temporaryBlock(field,events){
  return events.flatMap(t=>{
    if(!t.actor)return [];
    const k=field.symbols.get(t.value).to?.[t.before.p[t.actor]];
    if(k==null||k<0)return [];
    const holder=t.before.p.indexOf(k);
    return holder>=0&&holder!==t.actor?[{event:t,holder,k}]:[];
  });
}
// Vary the starting occupancy of a contested step. Do not remove
// the other participant from the rest of the experiment.
export function deferredRisk(field,record,destination){
  const {event:e,holder}=record;
  if(destination<0||destination>=field.radial.length||field.risks.has(destination)||
    e.before.p.includes(destination))return;
  const future=s=>{
    const n=copy(s),i=e.actor;
    for(let j=e.index;j<n.h[i]&&n.p[i]>=0;j++)issue(field,n,i,field.records[i][j]);
    for(let k=i+1;k<n.p.length&&n.p[0]>=0;k++)if(n.p[k]>=0)
      for(let j=0;j<n.h[k]&&n.p[k]>=0;j++)issue(field,n,k,field.records[k][j]);
    const later=n.p[0]<0||success(n)?n:tick(field,n);
    return {at:n.p[i],later:later.p[i],alive:later.p[0]>=0};
  };
  const alternate=copy(e.before);
  alternate.p[holder]=destination;
  return {destination,blocked:future(e.before),free:future(alternate)};
}
export function roundTrip(before,after){
  const burden=s=>s.h.slice(1).reduce((a,b)=>a+b,0);
  return {home:before.p[0]>=0&&before.p[0]===after.p[0],gain:burden(before)-burden(after),
    safe:after.p[0]>=0&&after.h[0]===before.h[0],credit:success(after)};
}
export function repeatIfUseful(field,start,limit=8){
  let state=start;
  const history=[];
  for(let i=0;i<limit;i++){
    const next=tick(field,state),step=roundTrip(state,next);
    if(!step.home||!step.safe||step.gain<=0)return {history,blocked:step};
    history.push(step);state=next;
    if(step.credit)return {history,credit:true};
  }
  return {history,cut:true};
}
export function settlement(events){
  const first=events.findIndex(t=>success(t.after));
  const later=events.findIndex((t,k)=>first>=0&&k>first&&!success(t.after));
  return {first,later,credit:!!events.length&&success(events.at(-1).after)};
}
export function mandatory(field,state,stop){
  const events=[];
  tick(field,state,undefined,t=>events.push(t));
  const all=settlement(events);
  const prefix=stop==null?all:settlement(events.slice(0,stop));
  return {all,prefix,overturned:prefix.credit&&!all.credit,executed:events.length};
}
