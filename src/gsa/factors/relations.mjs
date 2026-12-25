// Bind competing roles on the current observation. Movement and pointing
// are independent operations. A stationary site can be a destination,
// interaction locus and landmark at the same time.
import {unit,move,key,at,contains,taxicab,locus} from './scene.mjs';
import {aspects,frequent,believe,opKey,localKey,refusal} from './effects.mjs';
import {family,suitability} from './interaction.mjs';
import {alternatives} from './search.mjs';

export function ground(e,s){
  const ranked=s.objects.map(t=>aspects(e,s,t)).sort((a,b)=>b.score-a.score||b.t.area-a.t.area);
  const bodies=[];
  for(const r of ranked){
    if(!r.confidence||!r.observation.moves)continue;
    if(bodies.some(b=>contains(b.t.bbox,r.t.p)||contains(r.t.bbox,b.t.p)))continue;
    if(bodies.some(b=>b.t.kind!==r.t.kind&&b.score>r.score+.3))continue;
    bodies.push(r);
    if(bodies.length===4)break;
  }
  return {ranked,bodies};
}
const use=(e,c)=>e.tried.get(opKey(c))??0;
const fee=(length,risk)=>.12*Math.log2(1+length)+.26*risk;
function opening(s,r,p){
  const k=s.label(p);
  if(!k)return 0;
  if(k.i===r.t.i)return 1;
  const floor=frequent(r.observation?.floor);
  if(floor!=null&&k.color===floor)return 1;
  if(!k.bounded&&floor!=null)return 0;
  if(k.bounded&&k.scale<=r.rate*2)return .85;
  return .5;
}
function translation(e,s,menu,left,bodies){
  if(!bodies.length||!menu.some(move))return;
  const subjects=new Set(bodies.map(r=>r.t.i));
  const operations=menu.filter(move).map(d=>({
    command:{d},
    project(places){
      let risk=0;
      const state=places.map((p,i)=>{
        const r=bodies[i],x=at(p,unit[d],r.sign[+!!unit[d][1]]*r.rate);
        const free=refusal(e,s,r,p,x)?0:opening(s,r,x);
        if(!free)return p;
        risk+=1-free;
        return x;
      });
      return {state,risk};
    }
  }));
  const goals=[];
  for(const [i,a] of bodies.entries()){
    for(const [j,v] of bodies.entries()){
      if(j<=i||!v||v.t.shape!==a.t.shape)continue;
      goals.push({relation:'coincidence',actors:[a.t,v.t],holds:p=>key(p[i])===key(p[j]),
        worth:()=>2,charge:fee});
    }
    const target=new Map();
    for(const t of s.objects){
      if(subjects.has(t.i)||contains(a.t.bbox,t.p)||t.scale>a.rate*3)continue;
      const steps=[0,1].map(d=>Math.round((t.p[d]-a.t.p[d])/a.rate));
      if(!steps.some(Boolean))continue;
      const site=at(a.t.p,steps,a.rate);
      if(!contains(t.bbox,site)&&taxicab(site,t.p)>.55*a.rate)continue;
      const k=key(site);
      const visits=e.visited.get(k)??0;
      const importance=believe(e,s,t)+Math.min(.15,.05*t.encloses.length)-
        .18*Math.log2(1+t.copies)-.5*Math.min(2,visits);
      if(!target.has(k)||target.get(k).importance<importance)target.set(k,{t,site,importance});
    }
    for(const {t,site,importance} of target.values()){
      goals.push({relation:'contact',actors:[a.t,t],site,
        holds:p=>p[i][0]===site[0]&&p[i][1]===site[1],worth:()=>importance,charge:fee});
    }
  }
  if(!goals.length)return;
  const result=alternatives(bodies.map(t=>t.t.p),operations,goals,
    {identify:p=>p.join('/'),remaining:left,avoid:op=>use(e,op.command)>0,
      limit:Math.min(1600,Math.max(64,Math.floor(180000/goals.length)))});
  const goal=result.paths[0];
  if(!goal)return;
  return {command:goal.path[0].command,utility:.86+goal.value,
    relation:goal.goal.relation,terms:goal.goal.actors,
    projection:goal.path[0].edge.state,route:goal.path.map(x=>x.command.d),
    alternatives:result.paths.length,expanded:result.expanded,cut:result.cut};
}
function directProbes(e,s,menu,ranked){
  const candidates=ranked.slice(0,8);
  return menu.filter(move).map(d=>{
    const c={d};
    let information=0;
    for(const r of candidates){
      const p=at(r.t.p,unit[d],r.sign[+!!unit[d][1]]*r.rate);
      const potential=refusal(e,s,r,r.t.p,p)?0:opening(s,r,p);
      const before=e.visited.get(key(p))??0;
      information+=r.score*potential/((1+before)*(r.confidence?1:2));
    }
    const n=e.tested.get(d)??0;
    const controlled=candidates.filter(r=>r.confidence);
    const allRefused=controlled.length&&controlled.every(r=>{
      const q=at(r.t.p,unit[d],r.sign[+!!unit[d][1]]*r.rate);
      return refusal(e,s,r,r.t.p,q)>0;
    });
    return {command:c,utility:.37+.1/(n+1)+Math.min(.57,information/10)-use(e,c)-(allRefused?.8:0),
      terms:candidates.map(x=>x.t).slice(0,2),relation:'response'};
  });
}
function pointProbes(e,s,menu){
  if(!menu.includes(6))return [];
  const choices=[];
  for(const t of s.objects){
    const p=t.point,c={d:6,p},past=e.emissions.get(localKey(s,c));
    const value=.60+.64*(t.ranks.addressed-.5)+.14*(t.ranks.responded-.5)+.08*(t.ranks.reached-.5);
    const utility=value+.25*(past?(past.yes-past.no)/(1+past.no+past.yes):0)-
      use(e,c)-(e.failures.has(t.signature)?.6:0);
    choices.push({command:c,terms:[t],relation:'responseTo',utility});
  }
  return choices;
}
export function propose(e,s,menu,left,options,methods,forecaster){
  const {ranked,bodies}=ground(e,s);
  const plans=[...directProbes(e,s,menu,ranked),...pointProbes(e,s,menu)];
  const route=!options.noPlan&&translation(e,s,menu,left,bodies);
  if(route)plans.push(route);
  if(menu.includes(5)){
    const c={d:5},evidence=e.emissions.get(localKey(s,c));
    plans.push({command:c,terms:[],relation:'activation',
      utility:.35+(evidence?.yes?.2:0)-use(e,c)});
  }
  const fit=suitability(e.activity,s,menu,methods);
  for(const plan of plans){
    const evidence=fit.get(family(plan.command.d));
    plan.operation=evidence;
    plan.utility+=evidence.score;
    if(forecaster){
      plan.bodies=bodies;
      plan.forecast=forecaster.consider(s,plan.command,plan);
      if(!options.silent)plan.utility+=plan.forecast.score;
    }
  }
  const sorted=plans.filter(x=>Number.isFinite(x.utility)).sort((a,b)=>b.utility-a.utility);
  if(!sorted.length)return;
  const best=sorted[0];
  return {...best,bodies,options:sorted.length,margin:best.utility-(sorted[1]?.utility??0)};
}
export function pointRole(s,c){return c.p?locus(s,c.p):undefined}
