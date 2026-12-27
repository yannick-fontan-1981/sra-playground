import {closed} from './processes.mjs';
// A fragment from a second layer in an occupied cell suggests a
// receiver. The free arm and the arm matching the colour of an input
// are read in the local coordinates of the movable object.
export function fragments(g){
 if(g.signal==null||g.floor==null)return [];
 const marks=[];
 for(const [j,place]of g.base.mirrors.entries()){
   if(g.barrier[place])continue;
   const cell=g.cells[place],arms=g.reflectors[j]?.directions;
   if(!arms||!cell.vertices?.includes(g.signal))continue;
   const gap=arms.filter(d=>cell.ends[d-1]===g.floor);
   if(gap.length!==1)continue;
   const hue=cell.ends[arms.find(d=>d!==gap[0])-1];
   if(hue===g.signal||hue===g.floor)continue;
   const cons=g.conditions.filter(c=>!c.collective&&c.hue===hue);
   if(cons.length!==1)continue;
   const dir=gap[0]%2?gap[0]+1:gap[0]-1;
   marks.push({place,hue,dir,control:cons[0]});
 }
 return marks;
}
export function evaluateFragments(memory,marks,g,added){
 const findings=[];
 for(const {place,hue,dir}of marks){
   if(!added.includes(place))continue;
   const t=g.barrier[place];
   if(!t?.dir)continue;
   const matched=t.key===hue&&t.dir===dir&&t.reversed===true;
   findings.push({place,expected:dir,measured:t.dir,matched});
   if(matched)memory.support++;
   else memory.contradictions++;
 }
 return findings;
}
// Project a second model. A plausible receiver cannot silently
// become part of the observed map, even if it enables a plan.
export function overlay(memory,marks,g){
 if(memory.support<=memory.contradictions)return;
 const active=marks.filter(t=>!g.barrier[t.place]&&t.control.op==='all'&&
   !t.control.plates.every(i=>g.base.agents.includes(i)||g.base.crates.includes(i)||
     g.base.threats.includes(i)||g.base.mirrors.includes(i)));
 if(!active.length)return;
 const other={...g,gates:g.gates.slice(),barrier:g.barrier.slice()};
 other.conditions=g.conditions.map(c=>{
   if(!active.some(t=>t.control===c))return c;
   const updated={...c,linked:c.linked.slice()};
   for(const {place,dir,hue,control}of active){
     if(control!==c)continue;
     const trial={i:place,key:hue,open:true,reversed:true,dir,condition:updated};
     updated.linked.push(trial);
     other.gates.push(trial);
     other.barrier[place]=trial;
   }
   return updated;
 });
 return {other,support:memory.support,contradictions:memory.contradictions,
   inferred:active.map(({place,dir,control})=>({place,dir,control:control.plates.slice()}))};
}
// A row of like contacts can be fed by parallel moving shutters.
// A missing input surface may be covered by the very object it
// would deliver. Probe the upstream control; only a vacated surface
// can confirm the second link.
export function coveredSources(g,s){
 const probes=[];
 for(const control of g.conditions)for(const gate of control.linked){
   if(!gate.dir||!gate.reversed||closed(s,gate))continue;
   const direction=g.step[gate.dir],free=direction[gate.i];
   for(const group of g.conditions){
     if(group===control||!group.plates.includes(free)||!group.linked.length)continue;
     const candidate=s.crates.find(i=>!g.barrier[i]&&group.plates.includes(direction[i]));
     if(candidate==null)continue;
     for(const p of control.plates)probes.push({p,source:gate.i,covered:candidate,receiver:direction[candidate]});
   }
 }
 return probes;
}
