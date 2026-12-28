// Forecast an interval between two decisions. A debit at the same
// instant as the last required tick is charged *before* claiming a
// viable completion. A later replenishment cannot rescue a dead path.
export function changes(t){
  const rows=new Map();
  function at(i){
    if(!rows.has(i))rows.set(i,{at:i,progress:0,spent:0});
    return rows.get(i);
  }
  for(const v of t.ticks)at(v.j).progress+=v.gain;
  for(const v of t.charges)at(v.j).spent+=v.lost;
  return [...rows.values()].sort((a,b)=>a.at-b.at);
}
export function interval(needed,reserve,events,{untilReturn=true}={}){
  let min=reserve,elapsed=0,stop,met;
  if(!Number.isFinite(needed)||!Number.isFinite(reserve)||needed<=0)return;
  for(const e of events){
    if(reserve<=0)break;
    if(stop!=null&&e.at<=stop)throw Error('Expected one simultaneous balance per observation');
    reserve-=e.spent;elapsed+=e.progress;
    min=Math.min(min,reserve);stop=e.at;
    if(elapsed>=needed){met??=stop;if(!untilReturn)break}
  }
  return {min,stop,met,elapsed,left:Math.max(0,needed-elapsed),reserve,
    alive:min>0,complete:min>0&&elapsed>=needed};
}
export class Intervals{
  groups=new Map();
  observe(condition,events,ref,{cut=false}={}){
    const k=JSON.stringify(condition);
    if(!this.groups.has(k))this.groups.set(k,new Map());
    const name=JSON.stringify(events.map(t=>[t.progress,t.spent]))+'/'+cut;
    const group=this.groups.get(k),old=group.get(name);
    if(!old)group.set(name,{events,ref,count:1,cut});
    else if(old.ref!==ref){old.count++;old.ref=ref}
  }
  project(condition,needed,reserve){
    const records=this.groups.get(JSON.stringify(condition));
    if(!records?.size)return;
    const cases=[...records.values()].map(({events,ref,count,cut})=>{
      const flow=interval(needed,reserve,events),early=interval(needed,reserve,events,{untilReturn:false});
      return {ref,count,cut,elapsed:flow.elapsed,minimum:flow.min,alive:flow.alive,complete:flow.complete,
        // A transition observed only until a win or exhaustion does
        // not predict a subsequent handover at another budget.
        open:cut&&!flow.complete&&flow.alive,early:early.complete};
    });
    return {cases,unsafe:cases.every(t=>!t.alive),supported:cases.every(t=>!t.open&&t.alive),
      completes:cases.every(t=>t.complete),returnMayDiffer:cases.some(t=>t.early!==t.complete)};
  }
}

// The subject can be stationary while other parties act. Losing the
// readout changes the epistemic state, it never certifies a free wait.
export function stillness(before,after,action){
  if(!before?.self||!after?.self)return;
  const id=p=>p.join(',');
  const groups=v=>v.peers?.map(t=>[t.rim,id(t.p)].join(':')).sort();
  const old=groups(before),now=groups(after);
  const shifted=id(before.self)!==id(after.self);
  const moved=shifted||!!(action?.moves?.length||action?.forced?.length);
  const remote=old&&now?JSON.stringify(old)!==JSON.stringify(now):undefined;
  const elapsed=before.time&&after.time?after.time.used-before.time.used:undefined;
  const spent=before.stock&&after.stock?before.stock.left-after.stock.left:undefined;
  if(moved)return {kind:shifted?'moved':'returned',remote,elapsed,spent};
  if(elapsed<0||spent<0)return {kind:'restored',remote,elapsed,spent};
  const forced=!!(action?.modes?.length||action?.ticks?.length||action?.charges?.length);
  const kind=remote||forced||spent>0||elapsed>0?'other':
    action&&remote===false&&spent===0&&elapsed===0?'unchanged':'unmeasured';
  return {kind,remote,elapsed,spent};
}
export function handover(needed,reserve,events,at){
  if(at==null)return;
  const active=events.filter(t=>t.at<=at);
  const paid=interval(needed,reserve,active);
  const threshold=interval(needed,reserve,active,{untilReturn:false});
  if(!paid||!threshold)return;
  return {...paid,at,early:threshold.complete,delayedLoss:threshold.complete&&!paid.complete};
}
