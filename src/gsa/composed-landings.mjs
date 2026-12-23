// HID teaching model. Supply hypothesised roles, never future observations.
import { simulateRoute } from './landing-simulation.mjs';

const key=p=>p.join();
const eq=(a,b)=>key(a)===key(b);
const has=(points,p)=>points.some(q=>eq(q,p));
export function composeLandings({sites,anchor,goal,offset,marks=[],gates=[],switches=[],
  pairs=[],limited=[]},{toggle=true,transport=true,consume=true,excluded=[]}={}) {
  const adj=new Map(sites.map(p=>[key(p),sites.filter(q=>
    eq(p.map((v,i)=>Math.abs(v-q[i])).sort((a,b)=>a-b),offset))]));
  const exits=new Map();
  for (const [a,b] of pairs) {
    exits.set(key(a),b);
    exits.set(key(b),a);
  }
  const initial={at:anchor,left:marks.map(key).sort(),flipped:false,spent:[]};
  const won=s=>!s.left.length && eq(s.at,goal);
  const admits=(s,p)=>!s.spent.includes(key(p)) && (!s.left.length || !eq(p,goal)) &&
    !gates.some(g=>eq(g.point,p) && g.open===s.flipped);
  // A terminal display may still highlight reachable neighbours. The actor
  // can also obscure the goal indicator while occupying the destination.
  const highlights=s=>(adj.get(key(s.at))??[]).filter(p=>admits(s,p));
  // A planner may avoid a site without changing the observable board.
  const choices=s=>won(s)?[]:highlights(s).filter(p=>!has(excluded,p));
  const goalVisible=s=>!eq(s.at,goal);
  function step(s,click) {
    if (!has(choices(s),click)) return null;
    const at=(transport && exits.get(key(click))) || click;
    if (!admits(s,at) || has(excluded,at)) return null;
    const spent=consume && !eq(at,s.at) && has(limited,s.at)?
      [...s.spent,key(s.at)].sort():s.spent;
    return {at,left:s.left.filter(m=>m!==key(at)),
      flipped:toggle && has(switches,at)?!s.flipped:s.flipped,spent};
  }
  function plan(start=initial,budget=4096) {
    return simulateRoute({start,key:JSON.stringify,goal:won,actions:choices,step,budget});
  }
  function alternatives(start=initial,budget=4096) {
    return choices(start).map(click=>{
      const next=step(start,click);
      const route=next?plan(next,budget):{status:'no-route-in-model'};
      return {click,status:route.status,path:route.path && [click,...route.path]};
    });
  }
  return {initial,highlights,choices,goalVisible,step,won,plan,alternatives};
}
