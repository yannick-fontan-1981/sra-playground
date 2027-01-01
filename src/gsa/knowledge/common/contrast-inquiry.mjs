// The goal is to decide what kind of operation is worth constructing.
// A fulfilled experiment is never counted as a level, or as a route.
import {generation} from './generation.mjs';
import {unit,move,sameCommand} from '../../factors/scene.mjs';
import {contains} from './response-sites.mjs';

const rivals=['stationary','local-rewrite','shift','elsewhere'];
const same=(a,b)=>a&&b&&a[0]===b[0]&&a[1]===b[1];
const axis=d=>Number(unit[d][1]!==0);
function viable(t,x,d){
  const [l,u,r,b]=t.box,[i,j]=unit[d];
  return t.unique&&l+i>=0&&u+j>=0&&r+i<x.width&&b+j<x.height;
}
function wager(x,c,at,g){
  const shift=move(c.d);
  if(!g.spend('links',x.sites.length))return;
  const sites=[];
  for(const [i,t]of x.sites.entries()){
    if(shift?!viable(t,x,c.d):at!=null?at!==i:!contains(t.box,c.p??t.at))continue;
    sites.push(i);
    if(!shift||sites.length===3)break;
  }
  if(!sites.length)return;
  const t=x.sites[sites[0]];
  const type=shift?'shift':'local-rewrite';
  const prediction={type,sites,alternatives:rivals.filter(k=>k!==type),
    after:1,risk:'unknown-recovery',cost:1,
    follow:shift?{hit:'check-axis',miss:'compare-opposite'}:{hit:'compare-peer',miss:'other-effect'}};
  const peer=same(t.extent,x.extent);
  const useful=shift?x.question==='check-axis'&&axis(c.d)!==x.vector?.[0]||
      x.question==='compare-opposite'&&axis(c.d)===x.vector?.[0]&&unit[c.d][x.vector[0]]===-x.vector[1]:
    x.question==='compare-peer'&&peer||x.question==='other-effect'&&!peer;
  const material=shift?sites.length>1:t.equals>1;
  const exposure=128+Number(c.d===5)*32-t.prominence-Number(useful)*32-Number(material)*2;
  return {prediction,exposure};
}

function* candidates(x,menu,options){
  const directions=[1,2,3,4].filter(d=>menu.includes(d));
  // Control: first legal direction or contact at the screen centre.
  // It is allowed an ungrounded click, declared as such in the proof.
  if(options.simple){
    if(directions.length)yield [{d:directions[0]}];
    else if(menu.includes(6))yield [{d:6,p:[x.width>>1,x.height>>1]}];
    else if(menu.includes(5))yield [{d:5}];
    return;
  }
  for(const d of directions){
    if(x.vector&&axis(d)===x.vector[0]&&unit[d][x.vector[0]]===x.vector[1])continue;
    yield [{d}];
  }
  if(menu.includes(6))for(const [i,t]of x.sites.entries())yield [{d:6,p:t.at},i];
  if(menu.includes(5)&&!x.observed)yield [{d:5}];
}

export function validates(p,x){
  const c=p.steps[0],a=p.contrast;
  return a&&p.exercise&&p.steps.length===1&&a.after===1&&a.cost===1&&a.risk==='unknown-recovery'&&
    a.alternatives.includes('stationary')&&!a.alternatives.includes(a.type)&&a.follow.hit!==a.follow.miss&&
    (a.control||a.sites.length&&a.sites.length<=3&&a.sites.every(i=>x.sites[i]&&
      (move(c.d)?a.type==='shift'&&viable(x.sites[i],x,c.d):a.type==='local-rewrite'&&
        (c.d===5||same(c.p,x.sites[i].at)))));
}

export function distinguish(requests,{menu,remaining,cost},state){
  const source=state.available.get('response'),{options,generated}=source;
  const g=generation(cost,'contrast-to-test');
  const offers=[],refusals=[];
  const attempts=[{origin:'unbound-contrast',footprint:generated,prepared:g.stats}];
  const result={offers,attempts,refusals,eligible:requests.length};
  source.projections=[];
  for(const r of requests){
    const x=r.relation;
    if(!g.spend('links',x.sites.length))break;
    if(remaining<2&&!x.observed){
      refusals.push({reason:'no-use-after-experiment'});continue;
    }
    for(const [command,at]of candidates(x,menu,options)){
      if(!cost.budget.investigations||!cost.budget.probes){refusals.push({reason:'measurement-limit'});break}
      if(cost.available<2){g.cut('reserve-comparison');break}
      if(!g.spend('formed',1,1))break;
      let t=wager(x,command,at,g);
      if(options.simple&&(!t||command.d===6)){
        t={prediction:{type:'local-rewrite',sites:[],control:true,after:1,cost:1,risk:'unknown-recovery',
          alternatives:['elsewhere','stationary'],follow:{hit:'stop',miss:'stop-unattributed'}},exposure:0};
      }
      if(!t){g.stats.rejected++;continue}
      const {prediction:a,exposure}=t;
      if(x.observed||options.simple||options.one){
        a.follow={hit:'record-confirmation',miss:'record-refutation'};
      }
      // Charge the links to the forecast prior to binding this test.
      if(!g.spend('constraints',a.sites.length+1))break;
      const effect='distinguish',signal=a.type;
      offers.push({ref:r.ref,scope:[r.id],effect,steps:[command],exercise:true,
        basis:[{id:r.id,question:r.law.test,forecast:a}],done:[[]],earliest:1,
        sideEffects:[a.risk],exposure,info:[{in:1,test:r.law.test,signal}],contrast:a,
        measurement:{signal,alternative:'stationary',before:2,after:1}});
      source.projections.push({command,prediction:a});
      g.held(offers.length+source.projections.length);
    }
  }
  g.stats.frontier=offers.length;
  if(!offers.length&&!refusals.length)refusals.push({reason:'no-testable-contrast'});
  return result;
}

export function predictLocal(x,scene,command,cost){
  if(!cost.assess(0,x.projections?.length??0))return;
  const p=x.projections?.find(t=>sameCommand(command,t.command));
  if(!p)return;
  const a=p.prediction;
  return {command,prediction:a,test:true,view:{change:a.type,alternative:a.alternatives,within:1,
    window:a.sites.map(i=>x.report.sites[i].box),...command.p&&{contact:command.p},
    ...move(command.d)&&!a.control&&{along:unit[command.d]},next:a.follow,cost:a.cost,risk:a.risk,
    ...a.control&&{ungrounded:true,at:command.p??[scene.w>>1,scene.h>>1]}}};
}
