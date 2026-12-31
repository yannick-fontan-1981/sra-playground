// An address can be offered by changing its support, including when
// that address carries a mark of its own. Propose a displacement class
// by inverting the relation between the focus and the offered set.
// No geometry, displacement, material or palette is supplied by the host.
import {frames,places} from './lattice.mjs';
import {by,vector,at,key,positionLookup,midpoint} from './scene.mjs';
import {aspect} from './relative-edits.mjs';
import {enclosedCentre,surfaceBounds} from './surface-roles.mjs';
import {itinerary} from './obligation-tours.mjs';

export function symmetries(delta){
  const vectors=Array.from({length:8},(_,k)=>aspect(delta,k));
  return [...new Map(vectors.map(p=>[key(p),p])).values()];
}
function tile(rows,bbox){
  const [x,y,u,v]=bbox;
  return rows.slice(y,v+1).map(r=>r.slice(x,u+1));
}
export function commonCentre(lines){
  // Pixel reflections may exchange the two nearest samples on each
  // even axis. A distinct colour on that seam suspends the reading.
  const h=lines.length,w=lines[0].length,x=Math.floor(w/2),y=Math.floor(h/2);
  const c=lines[y][x];
  if([y,h-y-1].every(j=>[x,w-x-1].every(i=>lines[j][i]===c)))return c;
}
function address(rows,item,i,options){
  const {t,base,pattern,parts,p}=item;
  const {bbox}=t;
  const lines=tile(rows,bbox),center=midpoint(bbox);
  const middle=options.centred?commonCentre(lines):rows[center[1]][center[0]];
  const corners=[[0,0],[0,-1],[-1,0],[-1,-1]].map(([u,v])=>lines.at(v).at(u));
  const ink=parts.filter(x=>x.color!==base).sort((a,b)=>b.size-a.size);
  const enclosed=!!pattern&&middle!=null&&enclosedCentre(lines,middle);
  return {i,bbox,p:center,q:p,lines,middle,pattern,corners,ink,enclosed,base,unique:item.peers.length===1};
}
function align(cells,from,offered,ground){
  const offsets=symmetries(vector(from.q,offered[0].q));
  const lookup=positionLookup(cells.map(t=>({p:t.q,cell:t})));
  const destinations=t=>offsets.map(d=>lookup(at(t.q,d))?.cell).filter(Boolean);
  const next=destinations(from);
  if(offered.some(t=>!next.includes(t)))return;
  // Blank grounds that should have lit up and did not count against
  // this reading. A missing cell is neither evidence nor a free place.
  const missing=next.filter(t=>t.base===ground&&!t.pattern);
  if(missing.length)return;
  return {offsets,destinations};
}
export function indicatedSurfaces(s,menu,options={}){
  if(!menu.includes(6))return [];
  const proposals=[];
  for(const f of frames(s).slice(0,surfaceBounds.frames)){
    if(f.members.length>surfaceBounds.cells)continue;
    const field=places(s,f);
    const cells=field.cells.map((t,i)=>address(s.rows,t,i,options));
    const ground=field.base,empty=cells.filter(t=>!t.pattern&&t.base===ground);
    if(!empty.length)continue;
    const enclosed=cells.filter(t=>t.enclosed&&t.unique);
    const sources=cells.filter(t=>t.ink.length&&t.unique&&t.base===ground&&!t.enclosed);
    if(!enclosed.length||!sources.length)continue;
    for(const [signal,offered]of by(cells,t=>t.base)){
      if(signal===ground||!offered.some(t=>!t.pattern)||offered.length>8||offered.length<2)continue;
      const goals=enclosed.filter(t=>t.base===ground||options.layered&&t.base===signal);
      if(!goals.length)continue;
      for(const source of sources){
        const fit=align(cells,source,offered,ground);
        if(!fit)continue;
        const edges=cells.map(t=>fit.destinations(t).map(v=>({to:v.i,command:{d:6,p:v.p}})));
        const obligations=new Map();
        for(const goal of goals){
          // A colour enclosed by the destination can name other
          // participants. Preserve the rival in which it is decorative.
          const others=options.unlinked||goal.middle===ground?[]:cells.filter(t=>
            !goals.includes(t)&&t!==source&&t.ink.some(v=>v.color===goal.middle));
          obligations.set(goal.i,others.map(t=>t.i));
        }
        const roles={base:ground,source:{i:source.i,marks:[source.ink[0].color]},
          goals:goals.map(t=>t.i),fit:offered.length*empty.length/cells.length};
        const g={cells,step:f.step,indices:cells.map(t=>t.i)};
        proposals.push({g,roles,edges,indication:{signal,offered:offered.map(t=>t.i),
          offsets:fit.offsets,obligations}});
        if(proposals.length>=surfaceBounds.proposals)return proposals;
      }
    }
  }
  return proposals.sort((a,b)=>b.roles.fit-a.roles.fit);
}
function signalled(rows,t,hue){
  const [l,u,r,b]=t.bbox;
  return [rows[u][l],rows[u][r],rows[b][l],rows[b][r]].filter(c=>c===hue).length>2;
}
export function nextIndications(w,after){
  const {g,indication:a,edges,current}=w;
  const expected=new Set(edges[current].map(t=>t.to));
  a.offered=g.cells.filter(t=>t.i!==current&&signalled(after,t,a.signal)).map(t=>t.i);
  if(a.offered.some(t=>!expected.has(t)))w.active=false;
  return {anticipated:expected.size,offered:a.offered.length,consistent:w.active};
}
export function indicatedCourses(w,valid,remaining,meter,options={}){
  const {g,current,indication:a,roles,visited}=w;
  const plans=[];
  const graph=new Map(valid.map((edges,i)=>[i,edges.filter(e=>i!==current||
    a.offered.includes(e.to)).map(e=>({to:e.to,action:e.command}))]));
  for(const goal of roles.goals){
    if(current===goal)continue;
    const needed=a.obligations.get(goal).filter(i=>!visited.has(i));
    for(const required of needed.length?[needed,[]]:[[]]){
      if(meter.proposals>=surfaceBounds.proposals||meter.expanded>=surfaceBounds.expansions){
        meter.limited=true;return plans;
      }
      meter.proposals++;
      const result=itinerary(graph,current,required,goal,remaining,
        surfaceBounds.expansions-meter.expanded,undefined,!!required.length);
      if(!result)continue;
      meter.expanded+=result.expanded;
      if(result.cut)meter.limited=true;
      if(!result.path?.length)continue;
      const path=result.path.map(t=>({to:t.to,command:t.action}));
      const touched=new Set([...visited,...path.map(e=>e.to)]).size;
      plans.push({path,goal,required,scope:required.length?'association':'arrival',touched,
        complete:touched===g.cells.length});
    }
  }
  return plans.sort((a,b)=>b.required.length-a.required.length||a.path.length-b.path.length);
}
