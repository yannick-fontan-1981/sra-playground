// A matching pair suggests a transport hypothesis. Whether it is needed
// and whether it actually transports the actor are separate questions.
import { simulateRoute } from './landing-simulation.mjs';
import { edgeInk } from './mode-gates.mjs';

const key=p=>p.join();
const same=(a,b)=>key(a)===key(b);
const jumps=(p,q,offset)=>same(p.map((n,i)=>Math.abs(n-q[i])).sort((a,b)=>a-b),offset);
const exitAt=(pair,p)=>pair.find((_,i)=>same(pair[1-i],p));

export function passageRoute({sites,offset,pair,anchor,marks,goal},mode) {
  if (!['blocked','ordinary','linked'].includes(mode)) throw new RangeError('unknown passage model');
  const adj=new Map(sites.map(p=>[key(p),sites.filter(q=>jumps(p,q,offset))]));
  return simulateRoute({
    start:{at:anchor,left:marks.map(key)},key:JSON.stringify,
    goal:s=>!s.left.length && same(s.at,goal),
    actions:s=>(adj.get(key(s.at))??[]).filter(q=>
      !(s.left.length && same(q,goal)) && !(mode==='blocked' && exitAt(pair,q))),
    step:(s,entry)=>{
      const at=mode==='linked' ? exitAt(pair,entry)??entry : entry;
      return {at,left:s.left.filter(m=>m!==key(at))};
    },
  });
}

// Track the foreground on both ordinary ground and marked surfaces.
export function surfaceScene(rows,layout,width,collection,barriers) {
  const {anchor,offset,choices}=layout;
  const pitch=offset[0],margin=Math.floor(width/2);
  if (!choices.length || !pitch || pitch<width || offset[1]%pitch) return;
  const box=(frame,[x,y])=>frame.slice(y-margin,y-margin+width)
    .map(row=>row.slice(x-margin,x-margin+width));
  const tile=(frame,p)=>box(frame,p).flat();
  const floor=edgeInk(box(rows,anchor)),light=edgeInk(box(rows,choices[0].site));
  if (floor==null || light==null || floor===light) return;
  const sites=[],symbols=[];
  const {marks,goal}=collection;
  const gates=barriers?.gates??[], switches=barriers?.switches??[];
  const known=[anchor,goal,...marks,...gates.map(g=>g.point),...switches];
  for(let y=margin+(anchor[1]-margin)%pitch;y+width-margin<=rows.length;y+=pitch)
    for(let x=margin+(anchor[0]-margin)%pitch;x+width-margin<=rows[0].length;x+=pitch) {
      const p=[x,y],pixels=tile(rows,p),ink=edgeInk(box(rows,p));
      if (ink!==floor && ink!==light && !gates.some(g=>same(p,g.point))) continue;
      sites.push(p);
      if (known.some(q=>same(p,q))) continue;
      const shape=pixels.map(v=>v===light?floor:v);
      if (shape.some(v=>v!==floor)) symbols.push({p,shape});
    }
  const groups=[...Map.groupBy(symbols,s=>key(s.shape)).values()].map(items=>items.map(s=>s.p));
  const foreground=tile(rows,anchor).flatMap((v,i)=>v===floor?[]:[[i,v]]);
  function locate(frame) {
    const matches=sites.filter(p=>{
      const pixels=tile(frame,p);
      return foreground.every(([i,v])=>pixels[i]===v);
    });
    return matches.length===1?matches[0]:null;
  }
  if (!foreground.length || !locate(rows) || known.some(p=>!sites.some(q=>same(p,q)))) return;
  return {sites,offset,groups,gates,switches,floor,light,width,special:symbols.map(s=>s.p),anchor,marks,goal,locate,
    pattern:(frame,p)=>tile(frame,p).map(v=>v===light?floor:v),
    invitations:frame=>sites.filter(p=>edgeInk(box(frame,p))===light)};
}

export function markedScene(rows,layout,width,collection) {
  const scene=surfaceScene(rows,layout,width,collection);
  if (scene?.groups.length===1) return scene;
}

export function pairedScene(rows,layout,width,collection) {
  const scene=markedScene(rows,layout,width,collection);
  if (scene?.special.length===2) return {...scene,pair:scene.special};
}

export function passageReview(scene,trace) {
  const {pair,anchor,marks,goal,sites,offset}=scene;
  const routes=Object.fromEntries(['blocked','ordinary','linked'].map(mode=>
    [mode,passageRoute(scene,mode)]));
  const obligations=marks.map(mark=>({mark,withoutPair:passageRoute({...scene,marks:[],goal:mark,
    sites:sites.filter(p=>!same(p,goal))},'blocked').status}));
  const evidence=[];
  let previous=anchor;
  const left=new Set(marks.map(key));
  for (const {step,click,frame} of trace) {
    const at=scene.locate(frame),exit=exitAt(pair,click);
    if (exit) {
      const offered=scene.invitations(frame);
      const expected=p=>sites.filter(q=>jumps(p,q,offset) && !(left.size && same(q,goal)));
      const fits=p=>expected(p).length===offered.length &&
        expected(p).every(q=>offered.some(r=>same(q,r)));
      const moved=previous && at && !same(previous,at) && jumps(previous,click,offset);
      const verdict=!moved?'unknown':same(at,exit) && fits(exit)?'transport':
        same(at,click) && fits(click)?'ordinary':'unresolved';
      evidence.push({step,entry:click,at,offered,ifLinked:expected(exit),ifOrdinary:expected(click),verdict});
    }
    if (at) left.delete(key(at));
    previous=at;
  }
  const reciprocal=pair.every(p=>evidence.some(e=>same(p,e.entry) && e.verdict==='transport')) &&
    evidence.every(e=>e.verdict==='transport');
  return {pair,routes,obligations,evidence,reciprocal};
}
