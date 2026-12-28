// Bounded displacement over one occupied intermediate site. Both
// perception paths supply finite public sites, identities and accessible
// destinations. Planning never reads the image or the host engine.
import { plan } from '../skill-planning.mjs';
import {follow,contact,closed} from './directed-access.mjs';
import {siteTransition} from './site-effects.mjs';
import {activation} from './contact-phases.mjs';
import {batch} from './material-flow.mjs';
import { matchesPopulation } from './framed-counts.mjs';
const key = JSON.stringify;
export const sign = (bodies) =>
  [...bodies]
    .map(([k, v]) => k + ':' + key(v))
    .sort()
    .join('/');
const shift = ([x, y], [dx, dy], d) => key([x + dx * d, y + dy * d]);

export function* crossings(s,h,bodies,origin) {
  const v=bodies.get(origin);
  if(!v)return;
  const here=JSON.parse(origin),limit=ranges(s,origin,v[1],h),extended=limit>2;
  const next=(_,d,cost)=>shift(here,d,cost);
  const read=p=>!s.cells.has(p)||h.phaseAllows&&!h.phaseAllows(s.cells.get(p),p,origin)?closed:bodies.has(p)?contact:undefined;
  const options=[];
  function record(click,victim){
    const end=h.paired.get(click)??click;
    if(!occupancyOrder(bodies,{origin,victim,end},h.order))return;
    options.push({origin,click,victim,end,extended});
  }
  for(const d of h.dirs){
    follow(origin,d,limit,next,read,record,1);
    yield* options;
    options.length=0;
  }
}
export function contactGoal(h,bodies){
  if(h.population)return matchesPopulation(h.population,Array.from(bodies.values(),v=>v[0]));
  return h.goal==null?bodies.size===1:[...bodies.values()].every(v=>v[0]===h.goal);
}
export function applyContact(bodies,h,{origin,victim,end,click=end}){
  const v=bodies.get(origin);
  if(!v||!occupancyOrder(bodies,{origin,victim,end},h.order))return;
  const paints=h.paint&&(h.phase?activation(siteTransition(...[h.paint.k,origin,click,end].map(k=>JSON.parse(k))))[h.phase]:
    h.paint.k===end);
  const token=paints?[h.paint.ink,v[1]]:v;
  const changed=batch([{site:origin,from:[v]},{site:victim,from:[bodies.get(victim)]},
    {site:end,to:[token]}],k=>bodies.has(k)?[bodies.get(k)]:[],()=>1);
  if(!changed)return;
  const after=new Map(bodies);
  for(const k of changed.keys())after.delete(k);
  for(const [k,units]of changed)if(units.length)after.set(k,units[0]);
  return after;
}
export function captureSearch(s, h, start, available, left, ignore = new Set(), immediate = false, distance) {
  const initial = sign(start.bodies);
  return plan(start, {
    left,
    limit: 6000,
    id: (t) => sign(t.bodies) + ';' + t.focus,
    goal: ({ bodies }) => {
      if (immediate) return bodies.size < start.bodies.size;
      return contactGoal(h,bodies);
    },
    estimate: state => {
      if (immediate) return 0;
      const {bodies}=state;
      const d=distance?.(state);
      if(d!=null)return d;
      if (h.population?.exact) {
        const remaining=bodies.size-h.population.exact.length;
        return remaining<0?Infinity:remaining;
      }
      return h.population||h.goal!=null ? 0 : bodies.size-1;
    },
    expand: ({ bodies, focus }, cost) => {
      const arcs = [];
      for (const origin of bodies.keys()) {
        for(const move of crossings(s,h,bodies,origin)){
          const {click,end}=move;
          const selected=focus===origin;
          if(!cost&&((selected&&!available.has(click))||ignore.has(initial+':'+(selected?click:origin))))
            continue;
          const after=applyContact(bodies,h,move);
          arcs.push({...move,cost:selected?1:2,state:{bodies:after,focus:end}});
        }
      }
      return arcs;
    },
  });
}

// Direction vectors are measured in the support's local frame. Derive
// alternatives from triples of aligned sites instead of pixel distance.
export function* spans(field,limit=6){
  const {law,cells,bodies}=field;
  if(cells.size>400)return;
  const seen=new Map(),axes=new Set(law.dirs.map(key));
  for(const origin of bodies.keys()){
    const a=JSON.parse(origin);
    for(const other of bodies.keys()){
      if(other===origin)continue;
      const d=JSON.parse(other).map((v,j)=>v-a[j]);
      if(axes.has(key(d))||!cells.has(shift(a,d,2)))continue;
      const id=key(d.map(Math.abs).sort((u,v)=>u-v));
      if(!seen.has(id))seen.set(id,{count:0,dirs:new Map()});
      const group=seen.get(id);
      group.count++;
      for(const direction of [d,d.map(v=>-v)])group.dirs.set(key(direction),direction);
    }
  }
  for(const group of [...seen.values()].sort((a,b)=>b.count-a.count).slice(0,limit)){
    const extra=[...group.dirs.values()];
    yield {...law,dirs:extra};
    yield {...law,dirs:law.dirs.concat(extra)};
  }
}
export function ranges(field,origin,rank,law=field.law){
  const local=law.reach?.(rank,field.cells.get(origin),origin);
  return local??(!law.shortOnly&&rank!==law.rank?field.cells.size:2);
}
export function occupancyOrder(bodies,{origin,victim,end},order='released'){
  if(!bodies.has(origin)||!bodies.has(victim)||origin===victim)return false;
  if(order==='before')return !bodies.has(end);
  if(order==='departed')return end===origin||!bodies.has(end);
  return end===origin||end===victim||!bodies.has(end);
}
export function accessDiff(field,law,before,after){
  const gains=[],losses=[],unchanged=[];
  for(const origin of before.keys()){
    if(!after.has(origin))continue;
    const moves=b=>new Map([...crossings(field,law,b,origin)].map(({click,victim,end})=>
      [key([click,victim,end]),{origin,click,victim,end}]));
    const a=moves(before),b=moves(after);
    for(const [id,move] of a)(b.has(id)?unchanged:losses).push(move);
    for(const [id,move] of b)if(!a.has(id))gains.push(move);
  }
  return {gains,losses,unchanged};
}
export function revisionLaws(field){
  const h=field.law;
  const variants=[h];
  if(h.paint)for(const phase of ['passage','release','contact','inert'])variants.push({...h,phase});
  if(!h.shortOnly)variants.push({...h,reach:()=>2},{...h,reach:()=>field.cells.size});
  for(const law of spans(field,3))variants.push(law);
  if(h.paired.size)for(const order of ['before','departed'])variants.push({...h,order});
  return variants;
}
export function displacementEvidence(field,prior,command,after,laws){
  const surviving=[];
  for(const h of laws)for(const m of crossings(field,h,prior.bodies,prior.focus)){
    if(m.click!==command)continue;
    const predicted=applyContact(prior.bodies,h,m);
    if(!predicted||sign(predicted)!==sign(after.bodies))continue;
    const choices=new Set([...crossings(field,h,predicted,m.end)].map(t=>t.click));
    if(choices.size===after.available.size&&[...choices].every(k=>after.available.has(k))){
      surviving.push({law:h,end:m.end});
      break;
    }
  }
  return surviving;
}
