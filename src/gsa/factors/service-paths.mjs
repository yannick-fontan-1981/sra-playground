// Price the complete physical continuation, including intermediate effects.
export function rearmingLoops(steps){
  const previous=new Map(),loops=[];
  for(const [i,t]of steps.entries()){
    if(!t.contact)continue;
    const last=previous.get(t.contact);
    if(last!=null&&steps.slice(last+1,i).some(x=>x.contact!==t.contact)){
      const exit=steps.findIndex((x,j)=>j>i&&x.site!==t.site);
      const start=steps[last],finish=exit===-1?undefined:steps[exit];
      const span=steps.slice(last+1,exit<0?steps.length:exit+1);
      loops.push({last,i,exit,initial:start.setting,beforeExit:t.setting,after:finish?.setting,
        site:finish?.site,remaining:finish?.amount,stock:finish?.used,
        cost:span.reduce((n,x)=>n+(x.cost??1),0),side:span.filter(x=>x.contact&&x.contact!==t.contact).map(x=>x.contact)});
    }
    previous.set(t.contact,i);
  }
  return loops;
}
export function cycleComparison(loops,accept){
  const closed=loops.filter(t=>t.exit>=0&&t.after!=null);
  const lost=closed.filter(t=>accept(t.beforeExit,t)&&!accept(t.after,t));
  const viable=closed.filter(t=>accept(t.after,t)&&t.remaining!==0);
  return {closed:closed.length,lost:lost.length,
    winner:viable.sort((a,b)=>a.cost-b.cost||(b.remaining??0)-(a.remaining??0))[0]};
}

export function resolveDeadline({amount,capacity,debit=1,grant=0,refill=false},order){
  const trace=[];
  let accepted=false;
  for(const event of order){
    if(event==='pay')amount-=debit;
    else if(event==='collect')amount+=grant;
    else if(event==='refill'&&refill)amount=capacity;
    else if(event==='finish')accepted=amount>=0;
    trace.push({event,amount});
    if(amount<0||event==='expire'&&amount===0&&!accepted)return {trace,amount,blocked:event,accepted:false};
  }
  return {trace,amount,accepted};
}
export function deadlineTests(state,terminal){
  const events=['pay','collect','refill','expire'];
  const orders=[events,['pay','expire','collect','refill'],['collect','refill','pay','expire']];
  if(terminal)orders.push(['pay','finish','collect','refill','expire']);
  const cases=orders.map(t=>resolveDeadline(state,terminal&&!t.includes('finish')?t.concat('finish'):t));
  return {cases,sensitive:new Set(cases.map(v=>[!!v.blocked,v.amount,v.accepted].join('/'))).size>1};
}

export function serviceCosts(path,required){
  const settled=new Set(),lost=new Set(),timing=[];
  let spent=0;
  for(const t of path){
    spent+=t.cost??1;
    for(const k of t.lost??[])if(settled.delete(k))lost.add(k);
    for(const k of t.settle??[])if(!settled.has(k)){
      settled.add(k);timing.push({recipient:k,at:spent});
    }
  }
  return {timing,spent,lost:[...lost],done:required.every(k=>settled.has(k))};
}
export function bestOrder(schedules,remaining){
  const valid=schedules.filter(t=>t.done&&t.spent<=remaining).sort((a,b)=>a.spent-b.spent);
  return {shortest:valid[0],other:valid.find(t=>t.timing[0]?.recipient!==valid[0]?.timing[0]?.recipient),
    rejected:schedules.length-valid.length};
}

export function firingCandidates(history){
  const methods=['present','enter','delay'];
  return methods.filter(t=>history.every(e=>{
    if(e.fired==null||!e.at)return true;
    if(t==='delay'&&e.elapsed==null||t==='enter'&&e.was==null)return true;
    return e.fired===(t==='present'||(t==='enter'?!e.was:e.elapsed>=2));
  }));
}
export function repeatExperiment(hypotheses,alternatives,goal){
  let best;
  for(const trial of alternatives){
    if(!trial.steps.length)continue;
    const hits=new Set(),rows=[];
    for(const step of trial.steps){
      rows.push(step);
      if(step.at&&step.elapsed!=null&&step.was!=null){
        const keys=hypotheses.filter(t=>firingCandidates([{...step,fired:true}]).includes(t));
        if(keys.length&&keys.length<hypotheses.length)hits.add(keys.join());
      }
      if(goal(step))break;
    }
    const value=hits.size/(1+rows.length);
    if((hits.size||goal(rows.at(-1)))&&(!best||value>best.value||value===best.value&&rows.length<best.steps.length))
      best={name:trial.name,steps:rows,value};
  }
  return best;
}

export function supplySegments(amount,capacity,steps,used=new Set()){
  const consumed=new Set(used),charges=[];
  let since=0;
  for(const [i,t]of steps.entries()){
    const cost=t.cost??1;
    since+=cost;amount-=cost;
    if(amount<0)return {feasible:false,blocked:i,amount,charges};
    if(t.source!=null&&(!consumed.has(t.source)||t.renewable)){
      charges.push({at:i,source:t.source,required:since,arrival:amount});
      amount=capacity;since=0;consumed.add(t.source);
    }
  }
  return {feasible:true,amount,charges,since,consumed:[...consumed]};
}
export function sourceDependence(amount,capacity,steps,used=new Set()){
  const baseline=supplySegments(amount,capacity,steps,used);
  const tests=[];
  for(const id of new Set(baseline.charges.map(t=>t.source))){
    const other=supplySegments(amount,capacity,steps,new Set([...used,id]));
    tests.push({id,other,essential:baseline.feasible&&!other.feasible});
  }
  return {baseline,tests};
}

export function delegatedStep(entry,phases){
  let cost=1,risk=entry.risk??0,position=entry.site,exposed=[position];
  if(entry.controlled)return {position,cost,risk,exposed};
  for(const phase of phases){
    if(phase.command)cost++;
    risk+=phase.risk??0;
    position=phase.site;
    exposed.push(position);
    if(phase.controlled)return {position,cost,risk,exposed};
  }
  return {cost,risk,exposed,pending:true};
}
export function releaseComparison(candidates,accept,budget){
  return candidates.filter(t=>!t.pending&&t.cost<=budget&&accept(t.position)).sort((a,b)=>a.risk-b.risk||a.cost-b.cost)[0];
}

export function closure(start,operations,id,limit=128){
  const pool=new Map([[id(start),start]]),queue=[start];
  for(let j=0;j<queue.length;j++)for(const op of operations){
    for(const value of op(queue[j])??[]){
      if(value==null||pool.has(id(value)))continue;
      if(queue.length>=limit)return {values:queue,complete:false};
      pool.set(id(value),value);queue.push(value);
    }
  }
  return {values:queue,complete:true};
}
export function missingChanges(orbit,goal,properties,experiments){
  if(!orbit.complete||!orbit.values.length)return;
  const held=Object.keys(properties).filter(k=>orbit.values.every(t=>properties[k](t)===properties[k](orbit.values[0])));
  const missing=held.filter(k=>properties[k](goal)!==properties[k](orbit.values[0]));
  return {held,missing,tests:experiments.flatMap(t=>{
    if(!t.after)return [];
    const lost=held.filter(k=>properties[k](t.after)!==properties[k](t.before));
    if(!lost.some(k=>missing.includes(k)))return [];
    return [{id:t.id,lost,side:lost.filter(k=>!missing.includes(k))}];
  })};
}

export function meetingAt(steps,locate,offset=0){
  const encounters=[];
  for(let i=1;i<steps.length;i++){
    const a=steps[i-1].site,b=steps[i].site;
    const from=locate(i-1+offset),to=locate(i+offset);
    if(to==null||from==null)continue;
    if(b===to)encounters.push({i,type:'meet',site:b});
    else if(b===from)encounters.push({i,type:a===to?'cross':'vacated',site:b});
  }
  return encounters;
}
export function safeMeeting(routes,locate,exit,remaining){
  const possible=[];
  for(const t of routes)for(const event of meetingAt(t.steps,locate,t.offset)){
    if(event.type!=='meet')continue;
    const after=exit(t,event.i);
    const cost=(t.delay??0)+event.i+(after??Infinity);
    if(after!=null&&after>=0&&cost<=remaining)possible.push({event,cost,route:t.name});
  }
  return possible.sort((a,b)=>a.cost-b.cost)[0];
}
