// Work backwards from a crossing to the control that has to stay
// occupied. A neighbouring open gate can seat a load there on closure.
// Model an occupied target as a chain of contacts, not a disappearance.
import { relayAxes, relayControlOccupied, relayGateClosed } from '../sic/observed-relay-plan.ts';
import { walks, crossing } from './crossing.mjs';
import { bestFirst } from './best-first.ts';
import { attend } from './serial-planning.mjs';
import { stepsUsed } from './conditional-surfaces.mjs';

const place=p=>[p%64,p>>6].join();
const distance=(p,q)=>Math.abs(p%64-q%64)+Math.abs((p>>6)-(q>>6));
const key=({s,who})=>[s.actors,s.loads,s.reflectors,s.subjects??[],s.supports,who].join('/');
const legal=(m,s,p)=>!m.gates.some(g=>g.cell===p&&relayGateClosed(g,s,m.plate))&&
  (m.floor.has(p)||s.supports.includes(p)||m.platforms.some(t=>
    t.cell===p&&t.activeWhenPressed===relayControlOccupied(s,t.control)));

export function interactions(m,s,f) {
  if(!m.platforms?.length)return [];
  const requests=[];
  for(const g of m.gates){
    const seen=f.scene.tiles.get(place(g.cell));
    if(!g.closedWhenPressed||g.control==null||!seen?.gate?.open||
      relayControlOccupied(s,g.control))continue;
    // For a proposed impulse, require a neighbouring demand in the
    // direction opposite the visible slit. A symmetric mark is ambiguous.
    const center=seen.pixels.length>>1,pitch=f.shape.pitch;
    const directions=relayAxes.filter(d=>
      seen.pixels[center-(Math.abs(d)===1?d:Math.sign(d)*pitch)]===f.shape.floor);
    if(directions.length!==1)continue;
    const [axis]=directions,target=g.cell+axis;
    const powers=m.platforms.filter(t=>t.control===target&&t.activeWhenPressed).map(t=>t.cell);
    if(!powers.length)continue;
    const relay=m.platforms.some(t=>t.cell===target+axis&&t.control===g.control&&t.activeWhenPressed);
    requests.push({origin:g.cell,target,control:g.control,axis,powers,relay});
  }
  return requests.sort((a,b)=>Number(b.relay)-Number(a.relay)||b.powers.length-a.powers.length);
}

// The last command of the approach has two competing returns. In one
// a gate stops on contact. In the other it advances the whole train by
// one cell. Only an observed receiver can establish which law applied.
export function transmit(m,s,request){
  const {origin:p,axis:d,control}=request;
  if(!relayAxes.includes(d)||!s.loads.includes(p)||!relayControlOccupied(s,control))return;
  const limit=s.actors.length+s.loads.length;
  const moving=new Map();
  for(let q=p;relayControlOccupied(s,q);q+=d){
    if(moving.size>=limit||s.reflectors.includes(q)||s.subjects?.includes(q)||q===control)return;
    moving.set(q,q+d);
  }
  const move=t=>moving.get(t)??t;
  const v={...s,actors:s.actors.map(move),loads:s.loads.map(move).sort((a,b)=>a-b)};
  if(![...moving.values(),...v.actors,...v.loads,...v.reflectors].every(q=>legal(m,v,q)))return;
  if(v.actors.some(q=>v.subjects?.some(p=>distance(q,p)<=1)))return;
  return v;
}

function ready(m,s,who,left,guard,t,limit) {
  const free={...m,trigger:''};
  const expand=walks(free,guard);
  const rank=({s:x})=>{
    const remaining=x.loads.filter(p=>!m.platforms.some(mark=>mark.control===p));
    const dist=Math.min(64,...remaining.map(p=>distance(p,t.origin)));
    const pullers=x.actors.filter((_,i)=>m.pull?.[i]);
    return 10*dist+3*Math.min(32,...pullers.map(p=>distance(p,t.target)))+
      Math.min(32,...x.actors.map(p=>distance(p,t.control)));
  };
  const ready=({s:x})=>x.loads.includes(t.origin)&&x.actors.includes(t.target)&&
    !relayControlOccupied(x,t.control);
  let nodes=0;
  const first=bestFirst({s,who},key,rank,ready,x=>{nodes++;return expand(x)},left,limit)?.flat();
  if(!first)return {nodes};
  const prev=first.at(-1);
  const prepared=prev?.after??s;
  // Up to the final gesture the gate must stay open and all prospective
  // receivers in place. Suppress only the unresolved collision.
  const until={...free,gates:m.gates.filter(g=>g.cell!==t.origin)};
  const cost=stepsUsed(first,who);
  for(const [actor,p] of prepared.actors.entries()){
    if(p===t.target)continue;
    const path=attend(until,prepared,actor,t.control,left-cost,x=>
      x.after.loads.includes(t.origin)&&x.after.actors.includes(t.target)&&
      (x.after.actors[actor]===t.control||(!relayControlOccupied(x.after,t.control)&&guard(x))),limit);
    if(!path?.length)continue;
    const last=path.at(-1);
    const after=transmit(m,last.after,t);
    if(!after)continue;
    const step={...last,after};
    if(!guard(step))continue;
    return {path:first.concat(path.slice(0,-1),step),nodes};
  }
  return {nodes};
}

function seat(m,s,who,left,guard,t,limit){
  const near=(ps,p)=>Math.min(60,...ps.map(q=>distance(q,p)));
  const score=({s:x})=>x.loads.includes(t.target)?0:
    25+12*near(x.loads,t.origin)+2*near(x.actors,t.control)+
    near(x.actors.filter((_,i)=>m.pull?.[i]),t.origin);
  const expand=walks(m,guard);
  let nodes=0;
  const path=bestFirst({s,who},key,score,x=>x.s.loads.includes(t.target),
    x=>{nodes++;return expand(x)},left,limit)?.flat();
  return {path,nodes};
}

export function cascade(m,s,who,left,guard,requests) {
  if(!requests?.length||requests.length>s.loads.length||!requests.some(t=>t.relay))return;
  const trial={...m,observedPistons:{...m.observedPistons}};
  const phases=[];
  const prefix=[];
  let expanded=0,active=who,state=s;
  for(const t of requests){
    const cost=stepsUsed(prefix,who);
    const free=left-cost;
    if(free<=0)return;
    const keep=step=>guard(step)&&phases.every(p=>step.after.loads.includes(p.target));
    trial.observedPistons[t.origin]=t.axis;
    const plan=(t.relay?ready:seat)(trial,state,active,free,keep,t,8500);
    if(!plan.path?.length)return;
    expanded+=plan.nodes;
    prefix.push(...plan.path);
    const end=prefix.at(-1);
    if(!end.after.loads.includes(t.target))return;
    phases.push({...t,cost:stepsUsed(prefix,who),steps:prefix.length,expanded:plan.nodes});
    state=end.after;
    active=end.actor;
  }
  const final=crossing(trial,state,active,left-stepsUsed(prefix,who),guard,{cap:8200,wet:4});
  if(!final.path)return;
  m.observedPistons=trial.observedPistons;
  return {method:'coupled-pressure',result:{path:prefix.concat(final.path),nodes:expanded+final.nodes},
    provenance:{phases}};
}

// Isolate the observed portion of a closing train before learning a
// local force law. A load moved by a door should not be a counterexample
// to pulling a neighbour, even if both moved in the same direction.
export function indirectBodies(m,before,after){
  const ignore=new Set();
  for(const gate of m.gates){
    const d=m.observedPistons?.[gate.cell];
    if(!relayAxes.includes(d)||relayGateClosed(gate,before,m.plate)||
      !relayGateClosed(gate,after,m.plate))continue;
    if(relayControlOccupied(after,gate.cell))continue;
    for(let p=gate.cell;relayControlOccupied(before,p);p+=d){
      if(!relayControlOccupied(after,p+d))break;
      ignore.add(p);
    }
  }
  return ignore;
}
