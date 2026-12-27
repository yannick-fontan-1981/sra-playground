// A turning point on a narrow approach can require material *beside*
// the walkable path. A load must leave room for the next operator to
// stand, and the pusher and puller may exchange sides during delivery.
// Hypotheses below describe a restricted class of reversible transports.
// There is always an unrestricted planner if a decomposition fails.
import {topology,distances,actions} from './travel-space.mjs';
import {crossing} from './obligations.mjs';
import {alternatives} from './search.mjs';
import {identify,transition,wins} from './processes.mjs';

const opposite=d=>d%2?d+1:d-1;
const numeric=(a,b)=>a-b;
const range=(g,i,j)=>Math.abs(i%g.w-j%g.w)+Math.abs(Math.floor(i/g.w)-Math.floor(j/g.w));
const occupied=(s,p)=>s.agents.includes(p)||s.crates.includes(p);
const firm=(g,s,i)=>i>=0&&!g.wall[i]&&(!g.water[i]||s.bridges.includes(i));
const axis=(g,d,i)=>d<3?Math.floor(i/g.w):i%g.w;
function suited(s,rules){
 if(s.agents.length!==2||s.mirrors.length||s.threats.length||s.covered?.length)return;
 const drivers=rules.map(t=>t?.translation&&!t.area?t.from[0]:0);
 if(!drivers.includes(1)||!drivers.includes(-1))return;
 const push=drivers.indexOf(1);
 return {push,pull:1-push};
}

// Search for a common first crossing. At an elbow of its approach,
// allow a move past the corner and a stance facing the new direction.
// Feed the remaining loads as a train while the other body waits inside.
export function* meetingPoints(g,s,rules){
 const roles=suited(s,rules);
 if(!roles||g.conditions.length||g.gates.length||!s.crates.length||g.sites.length!==s.agents.length)return;
 const water=g.water.slice();
 for(const i of s.bridges)water[i]=0;
 const zone=topology({...g,water},true),bank=zone[s.agents[0]];
 if(bank<0||s.agents.concat(s.crates).some(i=>zone[i]!==bank)||g.sites.some(i=>zone[i]===bank))return;
 const home=zone.map(v=>+(v===bank));
 const needs=g.sites.map(i=>crossing(g,s,i,home));
 if(needs.some(q=>!q?.length||q[0]!==needs[0][0]))return;
 const ports=[...new Set(needs.flat())],head=ports[0];
 const inside=i=>i>=0&&home[i];
 for(let out=1;out<=4;out++){
   const back=opposite(out),mouth=g.step[back][head];
   if(!inside(mouth))continue;
   let corner=g.step[back][mouth];
   while(inside(corner)){
     for(let feed=1;feed<=4;feed++){
       if(feed===out||feed===back)continue;
       const rise=opposite(feed);
       const stance=g.step[back][corner],beyond=g.step[feed][corner];
       if(![stance,beyond].every(i=>i>=0&&!g.wall[i]))continue;
       const access=[beyond,stance].filter(i=>!inside(i));
       const supply=access.concat(head);
       if(!access.length||new Set([...access,...ports]).size!==s.crates.length)continue;
       const rest=s.crates.length-supply.length;
       if(rest<=0||rest>1&&rules[roles.push].chain===false)continue;
       const train=[];
       let rear=corner;
       while(inside(rear)&&train.length<rest){
         train.push(rear);rear=g.step[rise][rear];
       }
       if(train.length!==rest||!inside(rear))continue;
       // A cut is useful if the staging area can be left behind.
       const blocked=g.step[rise][rear];
       if(!inside(blocked))continue;
       const agents=[];agents[roles.push]=rear;agents[roles.pull]=mouth;
       const bridge=s.bridges.concat(supply).sort(numeric);
       const state={...s,turn:roles.push,agents,crates:train.sort(numeric),bridges:bridge};
       yield {state,corner,feed,out,ports,blocked,supply,access,...roles};
     }
     corner=g.step[back][corner];
   }
 }
}

export function downstream(g,spec,rules,menu,left,limit=35000){
 const {ports,blocked,state}=spec;
 const w=g.water.slice();
 for(const i of state.bridges.concat(ports))w[i]=0;
 const d=distances({...g,water:w},spec.corner,[blocked]);
 if(g.sites.some(i=>d[i]<0)||state.agents.some(i=>d[i]<0))return {expanded:0};
 const ops=actions(g,state,menu,rules).map(op=>({command:op.command,project:t=>{
   const e=op.project(t);
   if(e&&e.state.agents.every(i=>d[i]>=0)&&e.state.crates.every(i=>d[i]>=0)&&
      e.state.bridges.every(i=>ports.includes(i)||state.bridges.includes(i)))return e;
 }}));
 let met=false;
 const goal={holds:t=>wins(g,t)&&(met=true),worth:()=>0,charge:v=>v};
 const a=alternatives(state,ops,[goal],{identify,remaining:left,limit,complete:()=>met});
 return {expanded:a.expanded,path:a.paths[0]?.path};
}

// Enumerate possible causes of a known result, including material that
// disappeared into a gap. A stationary body and a displaced one can yield
// distinct predecessors. The final forward pass must verify *every* edge.
export function* precursors(g,s,spec,rules){
 const {push,pull,order,supply}=spec;
 const active=s.turn,v=s.agents[active];
 for(const d of order){
   const p=g.step[opposite(d)][v];
   if(!firm(g,s,p))continue;
   let agents=s.agents.slice(),crates=s.crates.slice();
   agents[active]=p;
   if(active===pull){
     const prior=g.step[opposite(d)][p];
     if(occupied(s,prior))continue;
     if(occupied(s,p)){
       if(!firm(g,s,prior))continue;
       if(s.agents[push]===p)agents[push]=prior;
       else{crates[crates.indexOf(p)]=prior;crates.sort(numeric)}
     }
     yield [d,{...s,agents,crates}];
     continue;
   }
   if(occupied(s,p))continue;
   yield [d,{...s,agents,crates}];
   let i=v;
   for(;;){
     const from=g.step[d][i];
     if(occupied(s,from)){
       crates=crates.slice();agents=agents.slice();
       if(s.agents[pull]===from)agents[pull]=i;
       else{crates[crates.indexOf(from)]=i;crates.sort(numeric)}
       yield [d,{...s,agents,crates}];
       if(rules[push].chain===false)break;
       i=from;
     }else{
       // Finish undoing a chain by restoring the spent carrier only
       // if its support was part of the current construction hypothesis.
       if(s.bridges.includes(from)&&supply.includes(from)){
         const before={...s,agents,crates:[...crates,i].sort(numeric),bridges:s.bridges.filter(x=>x!==from)};
         if(agents.concat(before.crates).every(v=>firm(g,before,v)))yield [d,before];
       }
       break;
     }
   }
 }
 yield [-1-active,{...s,turn:1-active}];
}

function forward(g,start,rules,spec,left,avoid,allowance){
 const queue=[{s:start,n:0}],seen=new Map([[identify(start),queue[0]]]);
 const commands=[...spec.order,-1-spec.push,-1-spec.pull];
 let expanded=0,depth=0;
 for(const p of queue){
   if(p.n===depth){
     if(p.n>=left||seen.size>allowance)break;
     depth++;
   }
   expanded++;
   for(const d of commands){
     if(!p.n&&avoid?.has(d))continue;
     const s=transition(g,p.s,d,rules);
     if(!s||s.bridges.some(i=>!start.bridges.includes(i)&&!spec.access.includes(i)))continue;
     const k=identify(s);
     if(seen.has(k))continue;
     const v={s,n:p.n+1,d,previous:p};
     queue.push(v);seen.set(k,v);
   }
 }
 return {seen,depth,expanded};
}
const measure=(g,axisId,items)=>items.map(i=>axis(g,axisId,i)).sort(numeric);
const shift=(g,axisId,items,prior)=>measure(g,axisId,items).reduce((v,t,j)=>v+Math.abs(t-prior[j]),0);
function rank(g,start,{feed,out}){
 const x=measure(g,feed,start.crates),y=measure(g,out,start.crates);
 return state=>{
   const spent=state.bridges.filter(i=>!start.bridges.includes(i));
   const loads=state.crates.concat(spent);
   const actors=start.agents.reduce((n,i,j)=>n+range(g,i,state.agents[j]),0);
   return shift(g,feed,loads,x)+1.25*shift(g,out,loads,y)+.3*actors+3*spent.length;
 };
}
function meet(g,start,spec,rules,front,left,width,limit){
 const score=rank(g,start,spec);
 const seen=new Set();
 let work=[{s:spec.state}],best,expanded=0;
 for(let depth=0;depth<=left&&work.length;depth++){
   const next=[];
   for(const t of work){
     const early=front.seen.get(identify(t.s));
     if(early&&early.n+depth<=left&&(!best||best.length>early.n+depth)){
       best={early,late:t,length:early.n+depth};
     }
     if(++expanded>limit)break;
     for(const [d,s]of precursors(g,t.s,spec,rules)){
       const n=s.bridges.length-start.bridges.length;
       if(!spec.supply.slice(0,n).every(i=>s.bridges.includes(i)))continue;
       const key=identify(s);
       if(seen.has(key))continue;
       seen.add(key);
       const f=score(s);
       next.push({s,d,f,next:t});
     }
   }
   if(expanded>limit||best&&depth+front.depth+1>=best.length)break;
   next.sort((a,b)=>a.f-b.f);
   work=next.slice(0,width);
 }
 if(!best)return {expanded};
 const steps=[];
 for(let v=best.early;v.previous;v=v.previous)steps.push(v.d);
 steps.reverse();
 for(let v=best.late;v.next;v=v.next)steps.push(v.d);
 return {expanded,steps,lead:best.early.n};
}
export function transport(g,start,rules,left,menu,avoid,cost,limit=200000){
 if(![1,2,3,4,6].every(d=>menu.includes(d)))return;
 const initial=cost.expanded;
 for(const spec of meetingPoints(g,start,rules)){
   const {feed,out,corner,supply,ports}=spec;
   spec.order=[opposite(out),out,feed,opposite(feed)];
   const end=downstream(g,spec,rules,menu,left);
   cost.expanded+=end.expanded;
   if(!end.path)continue;
   const room=left-end.path.length;
   const forwardPart=forward(g,start,rules,spec,room,avoid,40000);
   cost.expanded+=forwardPart.expanded;
   const budget=limit-(cost.expanded-initial);
   if(budget<=0)return;
   const link=meet(g,start,spec,rules,forwardPart,room,1400,budget);
   cost.expanded+=link.expanded;
   if(!link.steps)continue;
   let s=start;
   const path=[];
   for(const command of link.steps.concat(end.path.map(x=>x.command))){
     if(!path.length&&avoid?.has(command))break;
     s=transition(g,s,command,rules);
     if(!s)break;
     path.push({command,edge:{state:s}});
     if(wins(g,s))return {path,via:'transport',chain:{corner,supply,ports,feed,out,lead:link.lead,
       handover:link.steps.length,downstream:end.path.length,expanded:cost.expanded-initial}};
   }
 }
}
