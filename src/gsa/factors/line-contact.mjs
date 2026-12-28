// Bounded displacement over one occupied intermediate site. Both
// perception paths supply finite public sites, identities and accessible
// destinations. Planning never reads the image or the host engine.
import { plan } from '../skill-planning.mjs';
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
  for(const d of h.dirs){
    let victim;
    for(let a=1;extended||a<=2;a++){
      const click=shift(here,d,a);
      if(!s.cells.has(click))break;
      if(bodies.has(click)){
        if(victim)break;
        victim=click;
        continue;
      }
      if(!victim)continue;
      const end=h.paired.get(click)??click;
      if(end!==origin&&end!==victim&&bodies.has(end))continue;
      yield {origin,click,victim,end,extended};
    }
  }
}
export function contactGoal(h,bodies){
  if(h.population)return matchesPopulation(h.population,Array.from(bodies.values(),v=>v[0]));
  return h.goal==null?bodies.size===1:[...bodies.values()].every(v=>v[0]===h.goal);
}
export function applyContact(bodies,h,{origin,victim,end}){
  const v=bodies.get(origin);
  const after=new Map(bodies);
  after.delete(origin);
  after.delete(victim);
  after.set(end,h.paint?.k===end?[h.paint.ink,v[1]]:v);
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
