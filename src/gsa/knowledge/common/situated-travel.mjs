// Generate one-step predicted effects in a partially revealed graph.
// A need can be absent from the current view, or lack a known producer.
import {at,key,taxicab} from '../../factors/scene.mjs';
import {predictSite} from './secondary-travel.mjs';
import {pattern,future} from './recurring-site.mjs';
import {mark,shade} from './temporal-means.mjs';

function benefit(x,u,g){
  if(!g.spend('comparisons',x.reach.length))return;
  let gain=0;
  for(const d of x.reach){
    const v=x.sites.get(key(at(u.p,d)));
    if(v&&!v.seen)gain++;
  }
  return gain;
}
function anticipate(x,t,role){
  const mask=mark(x.report.readings),hue=shade(x.report.readings);
  const expected={effect:role??'none'};
  if(role==='orientation'&&t.maps?.length)
    expected.patterns=t.maps.map(p=>p.map(i=>mask[i]).join(''));
  if(role==='ink'&&t.order)expected.hue=t.order.get(hue);
  return expected;
}
function unfold(n){
  const path=[];
  while(n.parent){path.push({d:n.d,to:n.site.index});n=n.parent}
  return path.reverse();
}
// With no available producer, inspect the reachable frontier. A restored
// reserve is itself a useful destination while the cost beyond is unknown.
function extend(x,ctx,allows,options,g,why,required){
  const {cost,remaining,menu}=ctx;
  if(!cost.budget.walks||!cost.budget.search||!g.spend('formed',1,1))return;
  cost.budget.walks--;
  const root=key(x.pose),seen=new Set([root]),queue=[{site:x.sites.get(root),depth:0}];
  const stats=why.search={expanded:0,feasible:0,frontier:0};
  let best;
  const limit=Math.min(remaining,x.bar?.last??remaining);
  for(let i=0;i<queue.length;i++){
    const n=queue[i];
    if(n.depth>=limit)continue;
    if(!cost.budget.search){g.cut('expansions');return}
    cost.budget.search--;stats.expanded++;
    for(const {to,d}of n.site.neighbors){
      if(!g.spend('links',4))return;
      if(!menu.includes(d)||x.blocked.has(n.site.index+'/'+d)||!x.sites.get(to).open)continue;
      const k=predictSite(x,to,allows,options),site=x.sites.get(k);
      if(!site?.open||seen.has(k))continue;
      seen.add(k);
      const cand={site,parent:n,d,depth:n.depth+1};
      const role=site.token&&!x.spent.has(k)?x.labels.get(site.token).role:undefined;
      if(!required.length&&x.targets.has(k))return {reason:'completion',path:unfold(cand)};
      if(x.targets.has(k)||role&&role!=='renewal')continue;
      const renew=role==='renewal';
      const exits=site.neighbors.filter(e=>!x.sites.get(e.to).seen).length;
      if(exits||renew){
        if(!g.spend('comparisons',site.neighbors.length))return;
        stats.feasible++;
        if(exits)stats.frontier++;
        const score=(renew?limit:0)+exits-site.visits-cand.depth;
        if(!best||score>best.score)
          best={score,cand,reason:renew?'renewal':'frontier'};
      }
      if(!renew)queue.push(cand);
    }
  }
  if(best&&required.length)return {path:unfold(best.cand),reason:best.reason};
}
function distant(x,ctx,allows,options,g,why,required){
  const route=x.residual;
  const previous=x.priorReason;
  const reuse=route?.length&&route.length<=ctx.remaining&&
    ['completion','renewal','frontier'].includes(previous)&&
    (previous==='completion')===!required.length&&
    !x.blocked.has(key(x.pose)+'/'+route[0].d)&&ctx.menu.includes(route[0].d)&&
    x.sites.get(route[0].to)?.open;
  let plan;
  if(reuse){
    const from=x.sites.get(key(x.pose));
    if(!g.spend('comparisons',from.neighbors.length))return;
    if(from.neighbors.some(t=>t.d===route[0].d&&predictSite(x,t.to,allows,options)===route[0].to))
      plan={path:route,reason:previous,reuse:true};
  }
  // Keep a construction in reserve for an obligation with no
  // established continuation. Its uncertainties change the useful path.
  if(!plan&&required.length&&x.target&&ctx.cost.budget.walks===1&&!options.noFinishBudget){
    why.reserved='unplanned-continuation';return;
  }
  if(!plan)plan=extend(x,ctx,allows,options,g,why,required);
  if(!plan)return;
  const dest=plan.path[0].to;
  const t=x.labels.get(x.sites.get(dest).token),role=x.spent.has(dest)?undefined:t?.role;
  return {...plan,test:!!role&&!t.events.length,inquiry:false,expected:anticipate(x,t,role)};
}
export function navigate(x,ctx,allows,g,options,why){
  const here=x.sites.get(key(x.pose)),{required,absent}=x.report.visibility;
  const means=[],renewable=[],predicted=new Map(),tracked=new Set(),conflicts=new Set();
  for(const t of x.labels.values()){
    if(!t.mobile||options.noClock||!allows('encounter','project'))continue;
    if(!g.spend('links',t.visits.length))return;
    const visible=t.visits.map(q=>q.id);
    const rhythm=pattern(visible,g);
    if(!rhythm)continue;
    const arrival=future({visible,rhythm},1,'project');
    if(!x.sites.get(arrival)?.open)continue;
    if(predicted.has(arrival)||conflicts.has(arrival)){
      predicted.delete(arrival);conflicts.add(arrival);continue;
    }
    tracked.add(t);
    predicted.set(arrival,t);
    why.encounter={period:rhythm.period,arrival,hits:rhythm.hits};
  }
  if(!g.spend('links',x.sites.size+here.neighbors.length))return;
  for(const site of x.sites.values()){
    if(!site.open)continue;
    let label=site.token&&x.labels.get(site.token);
    if(tracked.has(label)||conflicts.has(site.index))label=null;
    label=predicted.get(site.index)??label;
    if(!label)continue;
    if(label.role==='renewal'&&!x.spent.has(site.index))renewable.push(site);
    if(required.includes(label.role))means.push(site);
  }
  if(!required.length)means.push(x.sites.get(key(x.target.location)));
  const distance=(u,q)=>taxicab(u.p,q.p)/x.pitch;
  const nearest=(u,list)=>list.reduce((v,m)=>Math.min(v,distance(u,m)),Infinity);
  const needed=nearest(here,means),fuel=nearest(here,renewable),reserve=x.bar?.last??Infinity;
  const protect=renewable.length&&reserve<=fuel+1;
  // A new sighting need not cancel a sound continuation. It can
  // actually make an earlier projection more valuable when the
  // endpoint is both renewable and closer to a newly bound means.
  let preserve=false;
  if(!options.cancelOnDiscovery&&means.length&&required.length&&
      x.residual?.length&&x.residual.length<=reserve&&x.priorReason==='renewal'){
    const end=x.sites.get(x.residual.at(-1).to);
    if(!g.spend('comparisons',means.length+renewable.length+2))return;
    preserve=renewable.includes(end)&&nearest(end,means)<needed;
    if(preserve)why.preserve={now:needed,then:nearest(end,means),cost:x.residual.length};
  }
  if(!options.localOnly&&x.target&&(!required.length||!means.length||preserve||protect&&options.routeSupply)){
    const plan=distant(x,ctx,allows,options,g,why,required);
    if(plan)return plan;
    if(!required.length){why.stop='no-grounded-finish';return}
  }
  const objectives=protect?renewable:means;
  const reason=protect?'renewal':!required.length?'completion':means.length?'attribute':'expand-view';
  const candidates=[];
  const assessment=why.assessment=[];
  for(const {d,to}of here.neighbors){
    if(!ctx.menu.includes(d)||x.blocked.has(here.index+'/'+d)||!x.sites.get(to).open)continue;
    const final=predictSite(x,to,allows,options);
    const site=x.sites.get(final);
    if(!site?.open||here===site||x.targets.has(final)&&required.length)continue;
    let label=site.token&&x.labels.get(site.token);
    if(tracked.has(label)||conflicts.has(final))label=null;
    label=predicted.get(final)??label;
    const role=x.spent.has(final)?undefined:label?.role;
    const danger=role&&role!=='renewal'&&!required.includes(role)&&required[0]!=='reference';
    const missing=benefit(x,site,g);
    if(missing==null||!g.spend('comparisons',objectives.length+renewable.length+1))return;
    const gap=nearest(site,objectives),margin=reserve-1-nearest(site,renewable);
    const blocked=margin<0&&renewable.length&&role!=='renewal';
    // Lexicographic, with no calibrated bonus for a particular service.
    // Avoid destroying an acquired property or exhausting the available
    // reserve before valuing immediate work and unobserved regions.
    const score=[Number(!danger),Number(!blocked),Number(required.includes(role)),
      objectives.length?0-gap:missing-site.visits,objectives.length?0-site.visits:0];
    const summary={d,to:final,missing,visits:site.visits,score};
    assessment.push(summary);
    if(!g.spend('formed',1,1))return;
    const expected=anticipate(x,label,role);
    if(predicted.get(final))expected.intersection=final;
    if(!objectives.length&&missing>0&&!options.ignoreNewArea)expected.newArea=true;
    const test=!x.reliable||!!role&&!label.events.length;
    const inquiry=!x.reliable;
    candidates.push({score,path:[{d,to:final}],reason,test,inquiry,expected,
      encounter:predicted.get(final)});
  }
  if(!g.spend('comparisons',candidates.length*candidates.length))return;
  candidates.sort((a,b)=>b.score.map((v,i)=>v-a.score[i]).find(d=>d!==0)??0);
  if(!candidates.length)why.stop='no-admissible-approach';
  return candidates[0];
}
