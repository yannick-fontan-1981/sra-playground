// Bounded displacement over one occupied intermediate site. Both
// perception paths supply finite public sites, identities and accessible
// destinations. Planning never reads the image or the host engine.
import { plan } from '../skill-planning.mjs';
import {follow,contact,closed} from './directed-access.mjs';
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
  const here=JSON.parse(origin), extended=!h.shortOnly&&v[1]!==h.rank;
  const next=(_,d,cost)=>shift(here,d,cost);
  const read=p=>!s.cells.has(p)?closed:bodies.has(p)?contact:undefined;
  const options=[];
  function record(click,victim){
    const end=h.paired.get(click)??click;
    if(end!==origin&&end!==victim&&bodies.has(end))return;
    options.push({origin,click,victim,end,extended});
  }
  for(const d of h.dirs){
    follow(origin,d,extended?s.cells.size:2,next,read,record,1);
    yield* options;
    options.length=0;
  }
}
export function contactGoal(h,bodies){
  if(h.population)return matchesPopulation(h.population,Array.from(bodies.values(),v=>v[0]));
  return h.goal==null?bodies.size===1:[...bodies.values()].every(v=>v[0]===h.goal);
}
export function applyContact(bodies,h,{origin,victim,end}){
  const v=bodies.get(origin);
  if(!v||!bodies.has(victim))return;
  const token=h.paint?.k===end?[h.paint.ink,v[1]]:v;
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
