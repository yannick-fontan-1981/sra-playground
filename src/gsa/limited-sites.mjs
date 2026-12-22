// HID only. A distinctive surface is a prompt for competing tests.
import { simulateRoute } from './landing-simulation.mjs';

const key=p=>p.join();
const same=(a,b)=>key(a)===key(b);
const contains=(points,p)=>points.some(q=>same(p,q));
const jump=(p,q,offset)=>same(p.map((n,i)=>Math.abs(n-q[i])).sort((a,b)=>a-b),offset);

export function limitedRoute({anchor,marks,goal,sites,special,offset},
  {mode='single',excluded=[],budget}={}) {
  if (!['blocked','ordinary','single'].includes(mode)) throw new RangeError('unknown surface model');
  const candidates=sites.filter(p=>!contains(excluded,p) && !(mode==='blocked' && contains(special,p)));
  const adj=new Map(sites.map(p=>[key(p),candidates.filter(q=>jump(p,q,offset))]));
  return simulateRoute({
    start:{at:anchor,left:marks.map(key),spent:[]},key:JSON.stringify,budget,
    goal:s=>!s.left.length && same(s.at,goal),
    actions:s=>(adj.get(key(s.at))??[]).filter(q=>
      !(s.left.length && same(q,goal)) && !s.spent.includes(key(q))),
    step:(s,at)=>({at,left:s.left.filter(k=>k!==key(at)),
      spent:mode==='single' && contains(special,s.at)?[...s.spent,key(s.at)].sort():s.spent}),
  });
}

export function limitedReview(scene,opening,trace,{budget}={}) {
  const {anchor,special,offset,locate,pattern,invitations}=scene;
  const routes=Object.fromEntries(['blocked','ordinary','single'].map(mode=>
    [mode,limitedRoute(scene,{mode,budget})]));
  const exclusions=special.map(site=>{
    const {status}=limitedRoute(scene,{excluded:[site],budget});
    return {site,status,requiredInModel:routes.single.status!=='projected' ||
      status==='limit' || same(site,anchor)?null:status==='no-route-in-model'};
  });
  const evidence=[];
  let previous=anchor,last=opening;
  for (const {step,click,frame,state} of trace) {
    const at=locate(frame);
    const lost=state==='GAME_OVER';
    if (contains(special,click)) {
      const verdict=lost?'loss-observed':!previous || !at?'unknown':
        same(previous,at)?(jump(previous,click,offset) && JSON.stringify(last)===JSON.stringify(frame)
          ?'refused':'unresolved'):same(at,click)?'landed':'displacement-candidate';
      evidence.push({step,site:click,at,verdict});
    }
    if (!lost && previous && at && !same(previous,at) && contains(special,previous)) {
      const changed=!same(pattern(opening,previous),pattern(frame,previous));
      const offered=contains(invitations(frame),previous);
      const reachable=jump(at,previous,offset);
      evidence.push({step,site:previous,at,changed,offered,reachable,
        verdict:!reachable?'unresolved':offered?'return-offered':
          changed?'single-use-candidate':'unresolved'});
    }
    previous=at;
    last=frame;
  }
  return {kind:'limited',special,routes,exclusions,evidence};
}
