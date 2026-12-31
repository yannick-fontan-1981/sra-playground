// Bind functions to visits, not to frame numbers. Dates are local to
// a candidate plan. An interval ends only on an observed distinct exit.
import {displacement} from './conditional-claims.mjs';
import {held,accomplished} from './pledges.mjs';
import {reasoning,reviewFunction} from './function-relations.mjs';

function position(s,v,prior){
  if(!v.load)return s.agents[v.actor];
  const anchor=v.entered?v.entrance:v.approach;
  if(s.boxes[v.actor].includes(anchor))return anchor;
  const shift=displacement(prior,s,v.actor);
  if(shift?.from===anchor)return shift.to;
}
function loadedVisit(m,program,i,actor,site,clock){
  const from=projected(m.state,program,i-1);
  const move=displacement(from,program[i].state,actor);
  if(!move||move.to!==site)return;
  let j=i+1;
  while(j<program.length&&program[j].state.boxes[actor].includes(site))j++;
  const exit=j<program.length&&displacement(program[j-1].state,program[j].state,actor);
  return {approach:move.from,entrance:site,load:true,until:clock+j,
    outlet:exit?.from===site&&exit.to!==move.from?exit.to:undefined};
}
const holds=(s,t)=>held(s,t.from,t);
const projected=(initial,steps,j)=>j<0?initial:steps[j].state;

export function bindVisits(m,assignment,plan,generation,clock,budget){
  if(!plan)return;
  const {program}=plan,last=program.at(-1)?.state;
  if(!last||!last.agents.every((_,i)=>accomplished(m.g,last,{kind:'finish',i},m.rules)))return;
  const visits=[];
  for(const bundle of assignment?.report?.allocations??[])for(const slot of bundle.requirements){
    for(const id of slot.provides){
      const demand=assignment.report.claims[id];
      const via=demand.via;
      if(!Array.isArray(via))continue;
      const lo=demand.at??0,hi=demand.at==null?program.length:lo+1;
      let before=projected(m.state,program,lo-1);
      for(let i=lo;i<hi;i++){
        if(budget.tests<=0)return;
        budget.tests--;
        const next=program[i].state,actor=slot.to;
        const entrance=next.agents[actor];
        const load=demand.load&&loadedVisit(m,program,i,actor,via[0],clock);
        if(demand.load?!load:(!via.includes(entrance)||entrance===before.agents[actor])){before=next;continue}
        // A path may use another viable occupancy than the proposed one.
        // Do not label such a movement evidence for the proposed holder.
        if(!holds(before,slot)){before=next;continue}
        let exit=i+1;
        while(exit<program.length&&program[exit].state.agents[actor]===entrance)exit++;
        let at=i-1;
        while(at>=0&&holds(projected(m.state,program,at-1),slot))at--;
        const outlet=program[exit]?.state.agents[actor];
        visits.push({channel:visits.length,generation,actor,demand:id,via:slot.site,holder:slot.holder,
          from:slot.from,site:slot.site,approach:before.agents[actor],entrance,
          outlet:outlet!==before.agents[actor]?outlet:undefined,since:clock,start:clock+Math.max(0,at),
          entry:clock+i,until:clock+exit,entered:false,...load});
        before=next;
      }
    }
  }
  return visits;
}

function active(m,v,latent){
  if(v.holder==='cargo'&&latent?.some(([role])=>v.from===role))return null;
  return holds(m.state,v);
}

export function forecastVisits(m,q,turn,settings,expected){
  const visits=m.plan?.visits;
  if(!visits?.length)return;
  const now=visits.filter(v=>!v.ended&&turn<=v.until);
  if(!now.length)return;
  const close=now.toSorted((a,b)=>a.entry-b.entry)[0];
  const present=active(m,close,m.latent);
  const assessment=reasoning(q,settings,4);
  const phase=assessment.infer('duration',new Set(['current','future','active','observable']),{
    now:turn,needAt:close.start,maintain:present===true&&turn>=close.start,
    applicable:true,known:present!=null
  },'next-outstanding-support');
  const stages={0:'discharged',1:'maintain',2:'establish',3:'defer','-1':'unknown'};
  const live=expected.alternatives.map(t=>({actor:position(t.state,close,m.state),holder:holds(t.state,close)}));
  return {channel:close.channel,generation:close.generation,...(close.load&&{load:true}),phase:stages[phase]??'unknown',present,
    entrance:close.entrance,actor:close.actor,holder:close.holder,site:close.site,
    from:close.from,entry:close.entry,until:close.until,live};
}

export function updateVisits(m,plan,turn,result,prior){
  if(!plan?.visits?.length)return;
  const wasLatent=m.latent;
  m.latent=result.latent;
  const updates=[];
  for(const v of plan.visits){
    if(v.ended)continue;
    const current=result.actual;
    const unclear=v.load&&(wasLatent?.some(([k])=>k===v.actor)||result.latent?.some(([k])=>k===v.actor));
    if(unclear&&turn>=v.entry)v.unmeasured=true;
    const location=current&&!unclear&&!v.unmeasured?position(current,v,prior):undefined;
    const observed=current&&active(m,v,result.latent);
    const contradiction=turn>=v.start&&turn<v.entry&&observed===false;
    const reading={channel:v.channel,actor:v.actor,generation:plan.generation,date:turn,location,
      applicable:!!current,active:observed,credit:result.status==='credit',contradiction};
    let status=reviewFunction(v,reading);
    if(!current||v.unmeasured||unclear)status='unknown';
    // A later traversal can have exactly the same participant, entrance
    // and outlet. Do not credit it with the evidence from this visit.
    if(turn===v.entry&&location===v.entrance&&prior&&position(prior,v)===v.approach&&
      active({state:prior},v,wasLatent)===true)v.entered=true;
    if(status==='released'||status==='revise')v.ended=true;
    if(status==='released'&&plan.visits.some(w=>w!==v&&!w.ended&&w.start<=turn&&
      w.from===v.from&&w.site===v.site&&w.holder===v.holder))status='used';
    if(!result.continued&&!v.ended&&current)status='reconsider';
    updates.push({id:v.channel,actor:v.actor,...(v.load&&{load:true}),location,
      active:observed,status,generation:v.generation});
  }
  return updates;
}
