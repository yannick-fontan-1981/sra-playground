import {contact,settled,slide} from './semantic-relations.mjs';

export const pose=s=>s.pieces.map(t=>[t.p,t.side]).sort((a,b)=>a[0]-b[0]);
export const pinned=(m,s)=>s.pieces.filter(t=>s.hold&&contact(m,t)).map(t=>t.p).sort((a,b)=>a-b);
export const seenPins=s=>s.pieces.filter(t=>t.stuck).map(t=>t.p).sort((a,b)=>a-b);
export function compact(m,s){
  const n=m.h*m.w;
  return [s.axis,+s.hold,...s.pieces.map(t=>t.side*n+t.p).sort((a,b)=>a-b)].join();
}
// On a straight line, dependencies on another piece's departure are
// acyclic. Work from the front back. Publish the moves simultaneously.
export function pulse(m,s){
  if(!s.axis)return;
  const d=s.axis,step=[0,-m.w,m.w,-1,1][d],occupants=new Map(s.pieces.map(t=>[t.p,t]));
  const allowed=new Set(),links=[],stops=[];
  const order=s.pieces.slice().sort((u,v)=>Math.sign(step)*(v.p-u.p));
  for(const t of order){
    const p=t.p,q=p+step;
    if(s.hold&&contact(m,t))stops.push([p,'pinned']);
    else if(contact(m,{p,side:d}))stops.push([p,'edge']);
    else if(m.walls.has(q))stops.push([p,'wall']);
    else if(occupants.has(q)&&!allowed.has(q))stops.push([p,'supported']);
    else{
      if(allowed.has(q))links.push([p,q]);
      allowed.add(p);
    }
  }
  const pieces=s.pieces.map(t=>({side:t.side,p:t.p+(allowed.has(t.p)?step:0)}));
  return {moved:allowed.size,state:{...s,pieces},links,stops};
}
export function falling(m,s,d){
  if(!d||d===7){
    const state=d?m.initial:s;
    return {frames:[state],state,charged:false,won:false,restored:d===7,links:[],stops:[]};
  }
  const axis=d===5?s.axis:d,hold=d===5?!s.hold:s.hold,remaining=s.remaining-1;
  let t={axis,hold,remaining,pieces:s.pieces};
  const frames=[t],links=[];
  let stops=[];
  for(;;){
    const p=pulse(m,t);
    if(!p||!p.moved){stops=p?.stops??[];break}
    links.push(p.links);
    t=p.state;
    frames.push(t);
  }
  const won=settled(m,t),restored=!won&&!remaining;
  const state=restored?m.initial:t;
  return {frames,state,charged:true,won,restored,links,stops};
}

// Independent endpoint computation packs the mobile intervals between
// fixed barriers. Keep the last field even when no position has changed.
export function endpoint(m,s,d){
  if(d===5&&!s.axis)return {...s,hold:!s.hold};
  return slide(m,s,d);
}
function path(n){
  const steps=[];
  while(n.parent){steps.push(n.d);n=n.parent}
  return steps.reverse();
}
export function shortest(m,start,limit,{toggle=m.toggle,ceiling=120000,blockRelease=false}={}){
  const root={s:start,ways:1,first:new Set()},seen=new Set([compact(m,start)]);
  let layer=[root],expanded=0;
  if(settled(m,start))return {steps:[],ways:1,first:[],expanded};
  for(let depth=1;depth<=limit;depth++){
    const next=new Map(),first=new Set();
    let win,ways=0;
    for(const n of layer){
      if(++expanded>ceiling)return {cut:true,expanded};
      for(let d=1;d<=(toggle?5:4);d++){
        if(blockRelease&&d===5&&n.s.hold&&pinned(m,n.s).length)continue;
        const s=endpoint(m,n.s,d);
        if(!s)continue;
        const head=n.parent?n.first:[d];
        if(settled(m,s)){
          win??={s,parent:n,d};
          ways+=n.ways;
          for(const a of head)first.add(a);
          continue;
        }
        if(win)continue;
        const key=compact(m,s);
        if(seen.has(key))continue;
        let node=next.get(key);
        if(!node){
          node={s,parent:n,d,ways:0,first:new Set()};
          next.set(key,node);
        }
        node.ways+=n.ways;
        for(const a of head)node.first.add(a);
      }
    }
    if(win)return {steps:path(win),ways,first:[...first],expanded};
    if(!next.size)return {exhausted:true,expanded};
    layer=[...next.values()];
    for(const key of next.keys())seen.add(key);
  }
  return {limit,expanded};
}
export function forecastRoute(m,s,steps){
  const route=[];
  let debt=new Set();
  for(const d of steps){
    const z=falling(m,s,d),a=pinned(m,s),b=pinned(m,z.state);
    const locked=s.pieces.flatMap((t,i)=>a.includes(t.p)?[i]:[]);
    const next=z.state.pieces.flatMap((t,i)=>b.includes(t.p)?[i]:[]);
    const released=locked.filter(t=>!next.includes(t));
    const restored=next.filter(t=>debt.has(t));
    debt=new Set([...debt,...released].filter(t=>!next.includes(t)));
    const quick=endpoint(m,s,d);
    if(z.restored||!quick||compact(m,quick)!==compact(m,z.state))return;
    route.push({d,contacts:next,links:z.links.flat().length,released,restored,
      debt:[...debt],won:z.won,stops:z.stops});
    s=z.state;
  }
  if(settled(m,s))return route;
}
