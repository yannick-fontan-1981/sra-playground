// Symmetry of function is an expectation, not an observation of entry.
// The route must gain a destination which was inaccessible before the
// assumption. Expose the point at which it first depends on the premise.
import {at,key} from './scene.mjs';
import {inquiryRoutes,purpose} from './possible-contacts.mjs';

export const terrainCounts=()=>Object.fromEntries(
  'considered regions imagined feasible different protected split issued chosen matched passed contradicted undecided before credited'.split(' ').map(k=>[k,0]));
export function depends(s,actor,ctx,route,allowed){
  return preconditions(s,actor,ctx,route,allowed,true)?.[0];
}
export function preconditions(s,actor,ctx,route,allowed,first=false){
  const visited=new Set(),needs=[];
  const root=[actor.x,actor.y];
  const taken=new Set(actor.mask.map(p=>key(at(root,p))));
  const successors=new Map(ctx.rules.map(r=>[r.d,r.vector]));
  let origin=root;
  for(let j=0;j+1<route.commands.length;j++){
    const d=route.commands[j],v=successors.get(d);
    if(!v)return;
    const next=at(origin,v);
    for(const delta of actor.mask){
      const q=at(next,delta);
      if(taken.has(key(q)))continue;
      const tone=s.rows[q[1]]?.[q[0]];
      if(ctx.fits(delta,tone,q))continue;
      const region=s.label(q)?.i;
      if(!allowed.has(region))return;
      if(visited.has(region))continue;
      visited.add(region);
      needs.push({index:j,position:next,d,origin,where:q,region});
      if(first)return needs;
    }
    origin=next;
  }
  return needs;
}
export function materials(s,actor,ctx,denied){
  return s.all.filter(t=>t.color!==actor.color&&!ctx.materials.has(t.color)&&
    !denied.some(a=>a.tone===t.color&&s.label(a.point)?.i===t.i)&&t.a>=actor.a&&t.b>=actor.b&&t.area>=actor.area*2)
    .sort((x,y)=>y.area-x.area);
}
const strength=t=>t.support+t.rarity;
function preferred(a,b){
  if(!b)return true;
  return strength(a)>strength(b);
}
export function suppose(s,model,menu,left,history,options,known,contexts,stats,denied){
  const actor=model.past?.actor;
  if(!actor||contexts.length!==1||left<2||!known)return;
  stats.considered++;
  const [ctx]=contexts,base=known.routes[0];
  if(base?.support>0){stats.protected++;return}
  const pool=materials(s,actor,ctx,denied);
  stats.regions+=pool.length;
  const already=new Set(known.routes.map(t=>t.site.name));
  const entries=[];
  for(const x of pool.slice(0,3)){
    const allowed=new Set([x.i]);
    const ext={...ctx,fits:(delta,v,q)=>ctx.fits(delta,v,q)||allowed.has(s.label(q)?.i)};
    const imagined=inquiryRoutes(s,model,menu,left,history,{...options,systems:[ext]});
    stats.imagined++;
    const route=purpose(imagined);
    if(!route||route.cost<2||already.has(route.site.name))continue;
    const condition=depends(s,actor,ctx,route,allowed);
    if(!condition)continue;
    stats.feasible++;
    if(!preferred(route,base)){stats.protected++;continue}
    stats.different++;
    entries.push({all:imagined,route,condition,tone:x.color,area:x.area});
  }
  const [best,second]=entries.sort((a,b)=>b.route.score-a.route.score);
  if(!best)return;
  if(second&&Math.abs(best.route.score-second.route.score)<1e-8&&
    best.route.commands[0]!==second.route.commands[0]){stats.split++;return}
  return best;
}
