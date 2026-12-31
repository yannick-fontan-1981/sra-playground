// Bind a disjunction of unexplained indications to an already visible
// receiver. Only a repeated effect measured away from the carrier can
// support the proposed causal scope.
import {contains} from '../../factors/scene.mjs';
import {innerRole} from './address-space.mjs';
import {complete,fluents,transition} from '../../factors/completion.mjs';
import {conditions,visibleClaim,anticipate,measureClaim} from './episode-conditions.mjs';

const present=(scene,cell,token,inner=false)=>{
  const [a,b,u,v]=cell.bbox;
  const inset=inner&&Math.min(u-a,v-b)>1?1:0;
  for(let y=b+inset;y<=v-inset;y++)for(let x=a+inset;x<=u-inset;x++)
    if(scene.rows[y]?.[x]===token)return true;
  return false;
};

export function discover(state,s,cost,options){
  const {points,start,goals,base,condition}=state.field;
  if(goals.length!==1)return;
  const goal=goals[0];
  const context=[base,...points[start].tones];
  const roles=points.map(t=>t.tones.filter(token=>options.boundaryInk||present(s,t,token,true)));
  const cue=condition.tone;
  const support=options.layers&&!options.noSharedCue&&cue!=null&&!context.includes(cue)&&
    points[goal].base!==cue&&roles[goal].includes(cue)&&
    roles.some((ts,i)=>i!==start&&i!==goal&&points[i].base!==cue&&ts.includes(cue))&&
    innerRole(s,points[goal],cost,cue);
  if(support)(state.field.dual??=[]).push({role:'signal-on-control',site:goal,support});
  else context.push(cue);
  const list=conditions({receiver:goal,roles,context},cost,options);
  // Strong simpler comparison. Visit every other decorated site,
  // irrespective of any association with the proposed destination.
  if(options.anyMark){
    const parts=roles.flatMap((v,i)=>i!==goal&&i!==start&&new Set(v).size>1
      &&v.some(x=>!context.includes(x))?[i]:[]);
    if(!parts.length||parts.length>12||!cost.open())return;
    state.dependency={receiver:goal,token:null,parts,observed:new Set(),released:false,
      low:1,high:parts.length,constant:true,samples:[[0,0]]};
    return;
  }
  if(!list.length)return;
  if(list.length>1){
    state.rivals=list.map(visibleClaim);
    return;
  }
  state.dependency=list[0];
}

export function forecast(state,receipt,cost){
  if(!receipt||!state?.dependency)return receipt;
  const claim=anticipate(state.dependency,receipt.target,cost);
  return claim?{...receipt,condition:claim}:receipt;
}

export function adjust(state,n,receipt,arrived,cost,options){
  const c=state.dependency;
  if(!c)return;
  if(receipt.target===c.receiver&&!arrived){
    state.impeded=true;
    return {denial:true};
  }
  if(!receipt.condition)return;
  const place=state.field.points[c.receiver];
  // If the transported component would cover this observation, silence
  // is unknown. Do not substitute the absence of a color for a reading.
  const masked=receipt.claims.some(t=>contains(place.bbox,t.h.destination)||
    contains(t.h.instance.box,place.p));
  const changed=masked||c.token==null?undefined:!present(n,place,c.token);
  const result=measureClaim(c,receipt.condition,{reached:arrived,changed},cost,options);
  if(result?.altered&&!options.permanentRefusal){
    for(const targets of state.forbidden.values())targets.delete(c.receiver);
    state.impeded=false;
    state.exclusion=undefined;
  }
  return result;
}

function shortest(state,allowed,remaining,goal,required,cost,stats,local){
  const {budget}=cost;
  if(!budget.walks||!budget.search||!budget.edges||!cost.open()){
    stats.cut='budget';return;
  }
  const {where,field,forbidden}=state;
  const pool=fluents(),laws=new Map();
  const wanted=complete(pool,laws,required,goal);
  const first={flags:0n,at:where};
  const queue=[{state:first,path:[]}],seen=new Set();
  const stamp=t=>t.at+'/'+t.flags;
  seen.add(stamp(first));
  budget.walks--;
  stats.expanded=stats.generated=0;
  for(const {state:v,path}of queue){
    if(path.length>=remaining)continue;
    if(!budget.search){stats.cut='search';return}
    budget.search--;stats.expanded++;
    for(const e of field.edges[v.at]){
      if(!budget.edges){stats.cut='edges';return}
      budget.edges--;stats.generated++;
      if(e.barrier||!path.length&&!allowed.includes(e.to))continue;
      // A future recipient might be unblocked. Re-check it on the
      // actual observation before playing the last part of this plan.
      if(forbidden.get(v.at)?.has(e.to)&&!(e.to===goal&&v.flags===wanted))continue;
      const out=transition(v,e,laws);
      if(!out||seen.has(stamp(out.state)))continue;
      const next=path.concat(e.to);
      if(local?required.includes(e.to):e.to===goal)return next;
      seen.add(stamp(out.state));
      queue.push({state:out.state,path:next});
    }
  }
}

export function conditional(state,allowed,remaining,cost,options,trace){
  const c=state.dependency;
  if(!c)return;
  trace.condition=visibleClaim(c);
  if(c.invalid||c.released&&!options.fixedRequirement||options.onlyAfter&&!state.impeded)return;
  const required=c.parts.filter(i=>!c.observed.has(i));
  if(!required.length)return;
  if(required.length+1>remaining){
    trace.shortfall=required.length+1-remaining;
    return;
  }
  const {where,tail}=state;
  trace.question='what-could-change-the-receiver';
  trace.hypotheses=['incidental','one-contact','threshold','last-contact'];
  trace.missing=required;
  trace.rejected=!!state.impeded;
  const owed=options.firstPart?required.slice(0,1):required;
  const local=!!options.nearPart;
  const signature=[c.receiver,c.token,local,!!options.firstPart].join('/');
  if(!options.noReuse&&tail?.binding===signature&&tail.route.length<=remaining&&
    allowed.includes(tail.route[0])&&(local?owed.includes(tail.route.at(-1)):owed.every(i=>tail.route.includes(i)))&&
    cost.assess(1,tail.route.length)){
    trace.revalidated=tail.route.length;
    return {trace,plan:tail.route,reason:'continued-condition',binding:signature};
  }
  const stats={goal:c.receiver,requires:owed,start:where};
  trace.attempts.push(stats);
  const plan=shortest(state,allowed,remaining,c.receiver,owed,cost,stats,local);
  if(!plan?.length)return;
  trace.firstContrast=plan.findIndex(i=>owed.includes(i))+1;
  trace.indirect=plan.at(-1)===c.receiver;
  return {trace,plan,reason:'conditional',binding:signature};
}
