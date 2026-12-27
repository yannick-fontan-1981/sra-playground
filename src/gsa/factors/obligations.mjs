import {orders} from './routes.mjs';
// Regress an obligatory conjunction into testable intermediate effects.
// An optimistic cut proposes goals. Each stage contributes real simulated
// transitions to a single itinerary, under the original move budget.
import {actions,reach,topology,distances,reflected} from './travel-space.mjs';
import {assignment} from './diverse-search.mjs';
import {alternatives} from './search.mjs';
import {identify,wins,closed} from './processes.mjs';

const held=(t,i)=>t.threats.includes(i)||t.crates.includes(i)||t.mirrors.includes(i);
const area=(g,i,j)=>Math.max(Math.abs(i%g.w-j%g.w),Math.abs(Math.floor(i/g.w)-Math.floor(j/g.w)));
const fit=(a,b,dist)=>assignment(a.map(p=>b.map(i=>dist(i,p))),b.length);
function phases(g,start,rules,left,menu,avoid,cost){
 const ops=actions(g,start,menu,rules);
 const distance=reach(g);
 const toward=t=>fit(g.sites,t.agents,distance);
 const path=[],parts=[];
 let state=start;
 function segment(label,holds,estimate,limit,page=ops){
   if(holds(state))return true;
   let met=false;
   const trial={holds:t=>holds(t)&&(met=true),worth:()=>0,charge:v=>v};
   const out=alternatives(state,page,[trial],{identify,estimate,limit,
     remaining:left-path.length,complete:()=>met,avoid:op=>!path.length&&avoid?.has(op.command)});
   cost.expanded+=out.expanded;
   const steps=out.paths[0]?.path;
   if(!steps?.length)return false;
   path.push(...steps);
   state=steps.at(-1).edge.state;
   parts.push({label,length:steps.length,expanded:out.expanded});
   return true;
 }
 return {toward,distance,segment,ops,get state(){return state},
   finish(via,spec){
     if(!segment('finish',s=>wins(g,s),t=>toward(t)*2,40000)||!path.length)return;
     return {path,expanded:cost.expanded,via,chain:{...spec,parts}};
   }};
}
function* required(g,s){
 for(const c of g.conditions){
   if(c.op!=='all'||c.plates.length<2)continue;
   const gates=c.linked.filter(t=>!t.reversed&&closed(s,t));
   if(!gates.length)continue;
   const hypothetical=g.sites.map(i=>distances(g,i,[],true));
   if(s.agents.some(p=>hypothetical.every(d=>d[p]<0)))continue;
   const barred=g.sites.map(i=>distances(g,i,gates.map(t=>t.i),true));
   if(s.agents.some(p=>barred.every(d=>d[p]<0)))yield c;
 }
}
function* sources(g,s,end){
 for(const [j,pivot]of s.mirrors.entries()){
   const dirs=g.reflectors[j]?.directions;
   if(!dirs)continue;
   for(const [k,d]of dirs.entries())
     for(const pair of reflected(g,end,d,dirs[1-k]))
       if(pair.pivot===pivot)yield {pivot,source:pair.other,end};
 }
}
// A placed carrier can be the input of a second effect. Pair a
// reflection onto an isolated plate with displacement of its pivot.
export function* dependencies(g,s,obligation){
 for(const end of obligation.plates){
   if(g.step.slice(1).some(a=>a[end]>=0&&!g.wall[a[end]]&&!g.water[a[end]]))continue;
   for(const a of sources(g,s,end)){
     const gate=g.barrier[a.pivot];
     if(!gate?.dir||!gate.reversed||closed(s,gate))continue;
     const moved=g.step[gate.dir][a.pivot];
     if(moved===end||!obligation.plates.includes(moved))continue;
     for(const control of gate.condition.plates)for(const b of sources(g,s,control)){
       if(a.pivot===b.pivot||!s.crates.includes(b.source))continue;
       yield {a,b,moved,plates:obligation.plates};
     }
   }
 }
}
function conjoint(g,s,rules,left,menu,avoid,cost,obligation){
 const owner=rules.findIndex(t=>t.permute);
 const carrier=rules.findIndex(t=>t.area);
 if(owner<0||carrier<0||!s.crates.length||!menu.includes(5))return;
 const zone=topology(g,true);
 const target=zone[g.sites[0]];
 if(target<0||g.sites.some(i=>zone[i]!==target))return;
 for(const spec of dependencies(g,s,obligation)){
   const {a,b,plates}=spec;
   if(zone[a.source]<0||zone[b.source]<0)continue;
   const q=phases(g,s,rules,left,menu,avoid,cost);
   const dist=q.distance;
   const banks=Array.from(zone,(z,i)=>z===zone[a.source]?i:-1).filter(i=>i>=0);
   const lanes=banks.filter(i=>i%g.w===b.source%g.w||Math.floor(i/g.w)===Math.floor(b.source/g.w));
   const nearest=lanes.sort((x,y)=>dist(x,b.source)-dist(y,b.source))[0];
   if(nearest==null)continue;
   const gap=(g.w+g.h)*1.5;
   const rank=t=>{
     if(!t.crates.length)return gap*10;
     const box=t.crates.reduce((i,j)=>dist(i,a.source)<=dist(j,a.source)?i:j);
     return 4*dist(box,a.source)+(t.agents[owner]===b.source?dist(t.agents[carrier],box):
       gap+2*dist(nearest,t.agents[owner]));
   };
   const position=t=>t.crates.includes(a.source)&&t.agents[owner]===b.source&&t.turn===carrier;
   if(!q.segment('position',position,rank,32000))continue;
   if(!q.segment('couple',t=>plates.every(i=>held(t,i)),undefined,1,q.ops.filter(t=>t.command===5)))continue;
   const drive=q.ops.filter(t=>t.command>0);
   if(!q.segment('join',t=>zone[t.agents[carrier]]===zone[t.agents[owner]],undefined,40000,drive))continue;
   if(!q.segment('carry',t=>t.agents.every(i=>zone[i]===target),undefined,50000,drive))continue;
   const plan=q.finish('couple',spec);
   if(plan)return plan;
 }
}
// When the same translation would align several loads, try securing
// them as a group. Detach the actuator before going to the other bank.
function detach(g,s,rules,left,menu,avoid,cost,{plates}){
 const driver=rules.findIndex(t=>t.area);
 if(driver<0||!s.threats.length||!s.crates.length)return;
 const zone=topology(g);
 const home=zone[s.agents[driver]];
 const local=plates.filter(i=>zone[i]===home);
 const distal=plates.filter(i=>zone[i]!==home);
 if(!distal.length||local.length<2||s.threats.length<local.length||s.crates.length<distal.length)return;
 const far=zone[distal[0]];
 if(far<0||distal.some(p=>zone[p]!==far))return;
 const extent=rules[driver].area;
 const center=s.agents[driver];
 if(s.threats.some(i=>area(g,i,center)>extent))return;
 const anchors=local.filter(site=>local.every(i=>{
   const j=i-site+s.threats[0];
   return s.threats.includes(j)&&i%g.w-site%g.w===j%g.w-s.threats[0]%g.w;
 }));
 if(!anchors.length)return;
 const nearby=t=>local.every(i=>t.threats.includes(i));
 const clear=t=>nearby(t)&&t.turn===driver&&local.every(i=>area(g,i,t.agents[driver])>extent);
 const q=phases(g,s,rules,left,menu,avoid,cost);
 const dist=q.distance;
 const side=i=>zone[i]===far||g.barrier[i]&&g.step.slice(1).some(c=>zone[c[i]]===far);
 const targets=g.gates.filter(t=>!t.submerged&&!closed(s,t)&&side(t.i)&&
    g.step.slice(1).some(c=>g.water[c[t.i]])).map(t=>t.i);
 if(!targets.length)targets.push(...distal);
 const first=q.ops.filter(t=>t.command>0||t.command===-1-driver);
 if(!q.segment('align',nearby,t=>fit(local,t.threats,dist),8000,first))return;
 if(!q.segment('release',clear,undefined,4000))return;
 const arrival=t=>t.agents.every(side)&&nearby(t)&&t.crates.filter(side).length>=distal.length;
 const unit=g.w+g.h;
 const across=t=>{
   let v=0;
   for(const i of t.agents)if(!side(i))v+=unit*2+2*Math.min(...targets.map(p=>dist(i,p)));
   v+=unit*4*local.filter(i=>!t.threats.includes(i)).length;
   return v+unit*5*Math.max(0,distal.length-t.crates.filter(side).length);
 };
 if(!q.segment('cross',arrival,across,78000))return;
 const at=t=>plates.every(i=>held(t,i));
 const place=t=>{
   const cargo=t.crates.filter(side);
   if(cargo.length<distal.length)return unit*12;
   return fit(distal,cargo,dist)*5+2*Math.min(...cargo.map(i=>dist(t.agents[driver],i)))+q.toward(t);
 };
 if(!q.segment('secure',at,place,36000))return;
 return q.finish('detach',{local,distal,targets});
}
export function conjunctions(g,s,rules,left,menu,avoid,cost){
 if(s.agents.length<2||s.agents.length!==g.sites.length||!s.crates.length||!rules.some(r=>r.area))return;
 for(const group of required(g,s)){
   const path=conjoint(g,s,rules,left,menu,avoid,cost,group)||
      detach(g,s,rules,left,menu,avoid,cost,group);
   if(path)return path;
 }
}
// An already open crossing can depend on one of the departing actors.
// Try a substitute on the support, then transfer an actor and carry
// material for *both* crossings. The last step must reach actual goals.
export function throughOpenGate(g,s,rules,left,menu,avoid,cost){
 const driver=rules.findIndex(t=>t.area);
 const shift=rules.findIndex(t=>t.permute);
 if(driver<0||shift<0||driver===shift||s.agents.length!==g.sites.length||!g.sites.length)return;
 const zone=topology(g,true);
 const start=zone[s.agents[shift]],target=zone[g.sites[0]];
 if(start<0||target<0||start===target||!g.sites.every(i=>zone[i]===target)||
    s.agents.some(i=>zone[i]!==start))return;
 for(const {plates,linked,op}of g.conditions){
   if(op!=='all'||!plates.includes(s.agents[shift])||!plates.every(i=>held(s,i)||i===s.agents[shift]))continue;
   const jump=linked.filter(t=>!t.reversed&&!closed(s,t)&&zone[t.i]===target)
     .flatMap(t=>g.step.slice(1).map(v=>v[t.i]).filter(i=>g.water[i]&&!s.bridges.includes(i)));
   if(!jump.length)continue;
   const free=t=>t.bridges.concat(t.crates.filter(i=>!plates.includes(i)));
   // One possible support for the approach, another for the gap on
   // the goal side. This is a candidate decomposition, not a minimum.
   const supply=2;
   if(free(s).length<supply)continue;
   const q=phases(g,s,rules,left,menu,avoid,cost);
   const fixed=t=>plates.every(i=>held(t,i));
   const keep=ops=>ops.map(v=>({...v,project(t){
     const u=v.project(t);
     if(u&&(fixed(u.state)||u.state.agents.every(i=>zone[i]===target)))return u;
   }}));
   const walk=q.ops.filter(v=>v.command>0||v.command===-1-shift);
   const exit=t=>zone[t.agents[shift]]>0&&zone[t.agents[shift]]!==start&&zone[t.agents[shift]]!==target&&fixed(t);
   const missing=t=>plates.filter(i=>!held(t,i)).length;
   if(!q.segment('secure',fixed,t=>4*missing(t),1000,walk))continue;
   if(!q.segment('transfer',exit,undefined,7000,keep(walk)))continue;
   const far=zone[q.state.agents[shift]],radius=rules[driver].area;
   const cargo=t=>free(t).filter(p=>area(g,p,t.agents[driver])<=radius).length;
   const approach=t=>t.agents.every(i=>zone[i]===far)&&cargo(t)>=supply&&t.bridges.length>=supply;
   const options=keep(q.ops.filter(v=>v.command>0||v.command===-1-driver));
   const gathering=t=>q.toward(t)-4*Math.min(supply+1,cargo(t))-5*t.bridges.length;
   if(!q.segment('join',approach,gathering,32000,options))continue;
   const gap=t=>Math.min(g.w+g.h,...jump.flatMap(j=>free(t).map(i=>q.distance(i,j))));
   const rank=t=>2*q.toward(t)+3*gap(t)+30*t.agents.filter(i=>zone[i]!==target).length;
   if(!q.segment('arrive',t=>wins(g,t),rank,48000,keep(q.ops)))continue;
   return q.finish('retain',{plates,jump,supply});
 }
}
// Several placements may achieve an identical first objective while
// stranding a needed resource. Reopen ties in the earlier stages using
// the same physical operators, restrictions and remaining move budget.
export function recompose(compose,g,s,rules,left,menu,avoid,cost,enabled){
 const at=cost.expanded;
 const first=compose(g,s,rules,left,menu,avoid,cost);
 if(first||!enabled||cost.expanded===at)return first;
 const ops=actions(g,s,menu,rules);
 for(const sequence of orders(ops)){
   if(cost.expanded-at>=100000)break;
   const next=sequence.filter(o=>o.command>0).map(o=>o.command);
   if(menu.includes(6))next.push(6);
   const candidate=compose(g,s,rules,left,next,avoid,cost);
   if(candidate){
     candidate.frame=next.slice(0,4);
     return candidate;
   }
 }
}
// Two opposing gates governed by the same contact can serve as
// an airlock. If closing one pushes its occupant onto the other, a
// reversible activation is a better candidate than permanent support.
export function* interlocks(g,s){
 for(const c of g.conditions)for(const a of c.linked){
   if(!a.dir||!closed(s,a)||a.reversed||a.submerged)continue;
   const b=g.barrier[g.step[a.dir][a.i]];
   if(!b||b.condition!==c||!b.reversed||closed(s,b)||b.submerged)continue;
   const exit=g.step[a.dir][b.i];
   if(exit<0||g.wall[exit])continue;
   yield {first:a.i,next:b.i,exit,plates:c.plates};
 }
}
function* angles(g,s,plate,zone,distance){
 const mounts=[];
 for(const [j,p]of s.mirrors.entries()){
   const directions=g.reflectors[j].directions;
   if(!directions||zone[p]<0||zone[p]===zone[plate])continue;
   for(const [k,d]of directions.entries())for(const {pivot,other,range}of reflected(g,plate,d,directions[1-k])){
     if(zone[pivot]!==zone[p]||zone[other]!==zone[p])continue;
     mounts.push({j,pivot,source:other,plate,home:zone[p],range,adjust:distance(pivot,p)});
   }
 }
 yield* mounts.sort((a,b)=>a.adjust-b.adjust||a.range-b.range);
}
// When the needed operator is itself behind a shutter, try borrowing a
// movable support, and recovering it for use by the next control.
function releaseOperators(g,q,zone,home){
 const outside=t=>t.agents.filter(i=>zone[i]!==home&&!g.sites.includes(i));
 for(const p of outside(q.state)){
   const gate=g.gates.find(t=>t.condition&&closed(q.state,t)&&g.step.slice(1).some(v=>zone[v[t.i]]===zone[p]));
   if(!gate||gate.reversed)return false;
   if(!q.segment('release',t=>!closed(t,gate),undefined,2000))return false;
   const count=outside(q.state).length;
   if(!q.segment('join',t=>outside(t).length<count,undefined,3000))return false;
 }
 if(outside(q.state).length)return false;
 return q.segment('retrieve',t=>t.crates.some(i=>zone[i]===home),undefined,2000);
}
export function cycleBarrier(g,s,rules,left,menu,avoid,cost){
 if(!s.mirrors.length||!s.crates.length||!menu.includes(5))return;
 const zone=topology(g),distance=reach(g),before=cost.expanded;
 const pushers=rules.flatMap((r,i)=>r.translation&&!r.area&&r.from[0]>0?[i]:[]);
 for(const gap of interlocks(g,s)){
   const {first,next,exit,plates}=gap;
   const pressed=t=>plates.every(i=>held(t,i));
   for(const p of plates)for(const setup of angles(g,s,p,zone,distance)){
     if(cost.expanded-before>40000)return;
     const {j,pivot,source,home}=setup;
     if(!g.sites.some(i=>zone[i]===zone[exit])||zone[exit]===home)continue;
     const q=phases(g,s,rules,left,menu,avoid,cost);
     if(!releaseOperators(g,q,zone,home))continue;
     const align=t=>{
       const span=g.w+g.h;
       const load=Math.min(span,...t.crates.map(i=>distance(i,source)));
       const grip=Math.min(span,...pushers.map(i=>distance(t.agents[i],t.mirrors[j])));
       return 8*distance(t.mirrors[j],pivot)+5*load+(pivot===t.mirrors[j]?0:3*grip);
     };
     const ready=t=>t.mirrors[j]===pivot&&t.crates.includes(source);
     if(!q.segment('aim',ready,align,12000))continue;
     if(!q.segment('hold',pressed,undefined,600))continue;
     const approach=t=>3*Math.min(...t.agents.map(i=>distance(i,first)))+(pressed(t)?0:g.w+g.h);
     if(!q.segment('enter',t=>pressed(t)&&t.agents.includes(first),approach,2000))continue;
     const actor=q.state.agents.indexOf(first);
     if(!q.segment('reverse',t=>t.agents[actor]===next,undefined,200))continue;
     if(!q.segment('leave',t=>pressed(t)&&t.agents[actor]===exit,undefined,800))continue;
     const plan=q.finish('alternate',{first,next,exit,setup,actor});
     if(plan)return plan;
   }
 }
}
// Work backwards from a remote exit. An unobstructed reflected
// endpoint may itself be unreachable on foot. Find a least-material
// corridor to that endpoint before deciding where to send the loads.
export function crossing(g,s,start,home){
 if(g.wall[start]||home[start])return [];
 const prior=new Int32Array(g.count).fill(-1);
 const effort=new Float64Array(g.count).fill(Infinity);
 const cost=i=>g.water[i]&&!s.bridges.includes(i)?g.count:0;
 effort[start]=cost(start);
 const queue=[start];
 for(const p of queue)for(const side of g.step.slice(1)){
   const i=side[p];
   if(i<0||g.wall[i])continue;
   const length=effort[p]+cost(i)+1;
   if(length>=effort[i]||length>=(s.crates.length+1)*g.count)continue;
   effort[i]=length;prior[i]=p;
   if(!home[i])queue.push(i);
 }
 const goals=Array.from(effort,(_,i)=>i).filter(i=>home[i]&&Number.isFinite(effort[i]));
 if(!goals.length)return;
 const end=goals.reduce((i,j)=>effort[i]<effort[j]?i:j);
 const need=[];
 for(let i=end;i>=0;i=prior[i])if(cost(i))need.push(i);
 return need;
}
export function* staging(g,s){
 const water=g.water.slice();
 for(const i of s.bridges)water[i]=0;
 const region=topology({...g,water},true);
 const first=region[s.agents[0]];
 if(first<0||s.agents.some(i=>region[i]!==first))return;
 const home=region.map(i=>+(i===first));
 const far=region[g.sites[0]];
 if(far<0||far===first||g.sites.some(i=>region[i]!==far))return;
 for(const [j,p]of s.mirrors.entries()){
   const face=g.reflectors[j].directions;
   if(!face||!home[p])continue;
   for(const exit of g.sites)for(const [k,d]of face.entries())
     for(const {pivot,other:source}of reflected(g,exit,d,face[1-k])){
       if(!home[pivot]||water[source]||region[source]===far)continue;
       const need=crossing(g,s,source,home);
       if(need?.length&&need.length<=s.crates.length)yield {j,exit,pivot,source,need};
     }
 }
}
export function buildApproach(g,s,rules,left,menu,avoid,cost){
 if(!s.crates.length||!s.mirrors.length||!menu.includes(5)||g.sites.length!==s.agents.length)return;
 const drivers=rules.flatMap((t,j)=>t.translation&&!t.area&&t.from[0]>0?[j]:[]);
 if(!drivers.length)return;
 const initial=cost.expanded;
 for(const spec of staging(g,s)){
   if(cost.expanded-initial>60000)break;
   const {j,pivot,source,need}=spec;
   const q=phases(g,s,rules,left,menu,avoid,cost);
   const dist=q.distance;
   const missing=t=>need.filter(p=>!t.bridges.includes(p));
   const rank=t=>{
     const holes=missing(t);
     if(!holes.length)return 0;
     if(t.crates.length<holes.length)return g.count;
     const gap=p=>Math.min(...t.crates.map(i=>dist(p,i)));
     return holes.reduce((n,p)=>n+2*gap(p)+12,gap(t.agents[t.turn]));
   };
   if(!q.segment('bridge',t=>!missing(t).length,rank,20000))continue;
   const aim=t=>4*dist(t.mirrors[j],pivot)+2*Math.min(...drivers.map(k=>dist(t.agents[k],t.mirrors[j])));
   if(!q.segment('aim',t=>t.mirrors[j]===pivot,aim,12000))continue;
   const aboard=t=>t.agents.filter(p=>g.sites.includes(p));
   for(let count=0;count<s.agents.length;count++){
     const ready=t=>aboard(t).length>=count&&t.agents.includes(source);
     const approach=t=>2*Math.min(g.count,...t.agents.filter(i=>!g.sites.includes(i)).map(i=>dist(i,source)))+
       Math.max(0,count-aboard(t).length)*(g.h+g.w);
     if(!q.segment('board',ready,approach,5000))break;
     if(!q.segment('transfer',t=>aboard(t).length>count,t=>q.toward(t),1200))break;
   }
   const done=q.finish('approach',spec);
   if(done)return done;
 }
}
