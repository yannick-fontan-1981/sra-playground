// Search for a common achievable purpose under multiple unknown
// permissions. A blocked first step leaves a different remaining budget
// and a different position for the second attempt.
import {key} from './scene.mjs';
import {distances} from './obligation-tours.mjs';
import {inquiryRoutes} from './possible-contacts.mjs';
import {preconditions,materials} from './speculative-surface.mjs';
export const detourCounts=()=>Object.fromEntries(
  'considered systems checked proposed protected single multiple dependent composed paired both recoverable rerouted shortened interrupted'.split(' ').map(k=>[k,0]));
const value=p=>p.support+p.rarity;

export function fallback(first,alternative,limit){
  const from=key(first.origin),spent=first.index+1;
  if(!alternative?.graph.has(from)||spent>=limit)return;
  const routes=distances(alternative.graph,from,limit-spent-1);
  let best;
  for(const stance of alternative.stances){
    const remaining=routes.get(stance);
    if(!remaining)continue;
    const cost=spent+remaining.length+1;
    if(cost<=limit&&(best==null||cost<best))best=cost;
  }
  return best;
}
export function selectTrial(choices){
  // Protect an affordable second attempt, then minimize worst case
  // cost, then direct cost. Ties with different goals stay open.
  const list=choices.map(q=>({...q,price:Math.max(q.route.cost,q.recovery??0)}));
  const rank=(a,b)=>value(b.route)-value(a.route)||
    Number(b.recovery!=null)-Number(a.recovery!=null)||
    a.price-b.price||a.route.cost-b.route.cost||a.condition.index-b.condition.index;
  list.sort(rank);
  const top=list[0];
  if(top&&list.some(q=>rank(top,q)===0&&q.route.site.name!==top.route.site.name&&
    q.route.commands[0]!==top.route.commands[0]))return;
  return top;
}
function preserves(route,need,base,known,denied,s){
  if(!base||value(route)>value(base))return true;
  if(value(route)<value(base))return false;
  // The first test also makes contact with an earlier destination.
  // Protect the actual question and cost even if its role is unknown.
  const pending=known.routes.filter(t=>!t.site.items.some(z=>denied.some(a=>
    a.tone===z.color&&s.label(a.point)?.i===z.i)));
  return !pending.length||pending.some(t=>value(t)>=value(base)&&
    t.site.items.some(z=>z.i===need.region)&&t.cost>=need.index+1);
}

export function alternatives(s,model,menu,left,history,options,known,contexts,m,denied,focus){
  const actor=model.past?.actor;
  if(!actor||contexts.length!==1||!known||left<2)return;
  const base=known.routes[0];
  if(base?.support>0||focus&&known.routes.some(t=>t.site.name===focus.name&&t.cost<focus.cost))return;
  m.considered++;
  const [ctx]=contexts,pool=materials(s,actor,ctx,denied).slice(0,8);
  if(!pool.length)return;
  const ids=pool.map(t=>t.i),lookup=new Map();
  const explore=avoid=>{
    if(lookup.has(avoid))return lookup.get(avoid);
    const allowed=new Set(ids.filter(i=>i!==avoid));
    if(!allowed.size)return;
    const ext={...ctx,fits:(delta,v,q)=>ctx.fits(delta,v,q)||allowed.has(s.label(q)?.i)};
    const params={...options,order:'late',systems:[ext]};
    const all=inquiryRoutes(s,model,menu,left,history,params);
    const knownSites=known.sites;
    const graph=all.regions.get(ctx.ground)?.graph;
    const trials=[];
    m.systems++;
    for(const route of all.routes){
      if(route.cost<2||knownSites.has(route.site.name)||
        route.site.items.some(t=>ids.includes(t.i)||denied.some(a=>s.label(a.point)?.i===t.i)))continue;
      m.checked++;
      const requirements=preconditions(s,actor,ctx,route,allowed);
      if(!requirements?.length)continue;
      const [condition]=requirements;
      if(!preserves(route,condition,base,known,denied,s)){
        m.protected++;continue;
      }
      const x=s.all[condition.region];
      trials.push({all,route,condition,tone:x.color,area:x.area,
        count:requirements.length,requirements,graph});
    }
    const result={all,graph,trials};
    lookup.set(avoid,result);return result;
  };
  const start=explore();
  const initial=start.trials.slice(0,6);
  if(!initial.length)return;
  const choices=[];
  // At most two additional graph constructions. Reuse each refusal
  // world for every recipient which depends on the same region.
  for(const plan of initial){
    const id=plan.condition.region;
    const rest=(lookup.size<3||lookup.has(id))&&explore(id);
    const name=plan.route.site.name;
    const other=rest?.trials?.find(t=>t.route.site.name===name);
    const recovery=(q,alt)=>{
      if(!alt?.graph)return;
      const stances=alt.all.questions.filter(t=>t.site.name===name).map(t=>t.stance);
      return fallback(q.condition,{graph:alt.graph,stances},left);
    };
    plan.recovery=recovery(plan,rest);
    choices.push(plan);
    if(other){
      m.paired++;
      const blocked=other.condition.region;
      const backup=(lookup.size<3||lookup.has(blocked))&&explore(blocked);
      other.recovery=recovery(other,backup);
      if(plan.recovery!=null&&other.recovery!=null)m.both++;
      choices.push(other);
    }
  }
  const retained=focus&&choices.filter(t=>t.route.site.name===focus.name&&t.route.cost<focus.cost);
  const chosen=selectTrial(retained?.length?retained:choices);
  if(!chosen)return;
  m.proposed++;
  m[chosen.count>1?'multiple':'single']++;
  m.dependent+=chosen.count;
  if(chosen.count>1&&new Set(chosen.requirements.map(x=>x.index)).size>1)m.composed++;
  if(chosen.recovery!=null)m.recoverable++;
  if(chosen.route.commands[0]!==initial[0].route.commands[0])m.rerouted++;
  if(chosen.route.cost<initial[0].route.cost)m.shortened++;
  if(focus&&chosen.route.site.name!==focus.name)m.interrupted++;
  return chosen;
}
