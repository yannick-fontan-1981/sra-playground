// A duty that remains active at victory consumes a reserve of passive
// carriers. Try assigning it to separate operators and exchanging one
// otherwise inaccessible carrier between them. Each subplan must leave
// the next operator an exit. Only forward simulations can commit a path.
import {actions,reach,topology} from './travel-space.mjs';
import {assignment} from './diverse-search.mjs';
import {alternatives} from './search.mjs';
import {identify,ray,transition,wins} from './processes.mjs';

const held=(t,i)=>t.threats.includes(i)||t.crates.includes(i)||t.mirrors.includes(i);
const area=(g,i,j)=>Math.max(Math.abs(i%g.w-j%g.w),Math.abs(Math.floor(i/g.w)-Math.floor(j/g.w)));
function trace(node){
 const result=[];
 for(;node.parent;node=node.parent)result.push({command:node.command,edge:{state:node.state}});
 return result.reverse();
}
export function* commitments(g,start){
 if(start.agents.length!==g.sites.length)return;
 for(const {op,plates,linked} of g.conditions){
   if(op!=='all'||!linked.some(t=>!t.reversed&&g.sites.includes(t.i)))continue;
   const fixed=plates.filter(i=>!g.sites.includes(i)&&!start.covered?.includes(i));
   if(fixed.length<2||fixed.length>start.crates.length+start.threats.length+start.mirrors.length)continue;
   yield fixed;
 }
}

// Retain different stances at equal cost for the same transfer.
// A movement changing a second load belongs to a different proposal.
function offers(g,start,rules,menu,avoid,carrier,cost,limit){
 const zone=topology(g);
 const place=start.agents[carrier],radius=rules[carrier].area;
 const islands=start.crates.filter(p=>zone[p]>=0&&zone[p]!==zone[place]&&
   !start.agents.some(i=>zone[i]===zone[p]));
 if(!islands.length)return [];
 const queue=[{state:start,count:0}],visited=new Set([identify(start)]),accepted=[];
 const ops=actions(g,start,menu,rules).filter(t=>t.command!==-1-carrier&&t.command!==5);
 const depth=new Map();
 for(let node of queue){
   const {state:s,count}=node;
   if(cost.expanded>=limit)break;
   cost.expanded++;
   for(let op of ops){
     const d=op.command;
     if(!count&&avoid?.has(d)||d>0&&s.turn===carrier)continue;
     const next=op.project(s)?.state;
     if(!next||next.agents[carrier]!==place||next.mirrors.length!==start.mirrors.length||
       next.crates.length!==start.crates.length)continue;
     const id=identify(next);
     if(visited.has(id))continue;
     visited.add(id);
     const child={state:next,command:d,parent:node,count:count+1};
     const exportFrom=next.agents[s.turn],to=s.agents[s.turn];
     if(islands.includes(exportFrom)&&next.crates.includes(to)&&rules[s.turn].permute&&
         area(g,to,place)<=radius){
       const k=exportFrom+'/'+to;
       if(!depth.has(k))depth.set(k,count);
       if(count===depth.get(k))accepted.push({exportFrom,to,shift:s.turn,node:child});
       continue;
     }
     if(next.crates.some((p,i)=>p!==start.crates[i]))continue;
     queue.push(child);
   }
 }
 return accepted;
}
function localPlan(g,offer,rules,menu,carrier,plates,remaining,cost,limit,dist){
 const {node:{state:start},to}=offer;
 const near=plates.filter(i=>start.agents.some((p,j)=>j!==carrier&&dist(i,p)+rules[carrier].area<dist(i,start.agents[carrier])));
 if(!near.length||near.length===plates.length)return;
 const fixed=start.crates.filter(p=>{
   const nearest=Math.min(...plates.map(i=>dist(p,i)));
   return p===to||!near.some(i=>dist(p,i)===nearest);
 });
 const frozen=t=>t.agents[carrier]===start.agents[carrier]&&fixed.every(i=>t.crates.includes(i));
 const pool=t=>t.crates.filter(i=>!fixed.includes(i)).concat(t.mirrors,t.threats);
 if(pool(start).length<near.length)return;
 const match=t=>near.every(i=>held(t,i));
 const value=t=>{
   const supply=pool(t);
   return 3*assignment(near.map(i=>supply.map(p=>dist(i,p))),supply.length);
 };
 const ops=actions(g,start,menu,rules).filter(t=>t.command!==-1-carrier).map(op=>({...op,project(s){
    const e=op.project(s);if(e&&frozen(e.state)&&e.state.crates.length===start.crates.length)return e;
 }}));
 let met=false;
 const out=alternatives(start,ops,[{holds:t=>match(t)&&(met=true),charge:a=>a,worth:()=>0}],
     {limit,identify,estimate:value,complete:()=>met,remaining});
 cost.expanded+=out.expanded;
 if(out.paths.length)return {path:out.paths[0].path,near};
}

// An immobilized carrier can retain an exit by exchange with a helper.
function carry(g,start,rules,menu,carrier,near,plates,remaining,cost,cap,dist){
 const chosen=transition(g,start,-1-carrier,rules);
 if(!chosen)return;
 const ops=actions(g,start,menu,rules).filter(o=>o.command>0&&o.command<=4);
 const zone=topology(g,true),far=new Set(g.sites.map(p=>zone[p]).filter(i=>i>=0));
 const remote=plates.filter(t=>!near.includes(t));
 const fix=t=>near.every(i=>held(t,i))&&t.crates.length===start.crates.length&&
   start.agents.every((p,j)=>j===carrier||p===t.agents[j]);
 const lanes=Array.from(zone,(z,i)=>far.has(z)?i:-1).filter(i=>i>=0);
 const access=s=>{
   const p=s.agents[carrier];
   if(remote.every(i=>area(g,i,p)>rules[carrier].area))return true;
   return rules.some((r,j)=>r.permute&&lanes.some(i=>{
     const agents=s.agents.slice();agents[j]=i;
     return [1,2,3,4].some(d=>ray(g,{...s,turn:j,agents},i,d,r.range)===p);
   }));
 };
 const moving=ops.map(op=>({...op,project(s){
   const e=op.project(s);
   if(!e||!fix(e.state)||remote.some(i=>held(s,i)&&!held(e.state,i)))return;
   return e;
 }}));
 const value=s=>{
   const cargo=s.crates.filter(p=>!plates.includes(p)),needs=remote.filter(i=>!held(s,i));
   if(!needs.length)return 0;
   const approach=Math.min(...cargo.map(i=>Math.max(0,area(g,i,s.agents[carrier])-rules[carrier].area)));
   const load=assignment(needs.map(i=>cargo.map(p=>dist(i,p))),cargo.length);
   return 3*(load+approach);
 };
 let met=false;
 const out=alternatives(chosen,moving,[{holds:s=>remote.every(i=>held(s,i))&&access(s)&&(met=true),charge:a=>a,worth:()=>0}],
     {limit:cap-cost.expanded,identify,estimate:value,complete:()=>met,remaining:remaining-1});
 cost.expanded+=out.expanded;
 if(out.paths.length)return [{command:-1-carrier,edge:{state:chosen}},...out.paths[0].path];
}

// Work backwards over static supports and reflected pairs to rank
// candidate exits. A predicted edge that releases a duty is rejected.
function passage(g,start,rules,menu,protectedSites,remaining,cost,limit){
 const edges=Array.from({length:g.count},()=>[]);
 const sink=p=>p<0||g.wall[p]||g.water[p]&&!start.bridges.includes(p)||protectedSites.includes(p);
 for(let p=0;p<g.count;p++)if(!sink(p)){
   for(const v of g.step.slice(1))if(!sink(v[p]))edges[p].push(v[p]);
 }
 if(menu.includes(5))for(const [i,v]of start.mirrors.entries()){
   const dirs=g.reflectors[i]?.directions;
   if(!dirs)continue;
   let p=v,q=v;
   for(let n=0;n<g.count;n++){
     p=g.step[dirs[0]][p];q=g.step[dirs[1]][q];
     if(p<0||q<0||g.wall[p]||g.wall[q])break;
     if(sink(p)||sink(q))continue;
     edges[p].push(q);edges[q].push(p);
   }
 }
 const tables=g.sites.map(p=>{
   const d=new Int16Array(g.count).fill(g.w+g.h),todo=[p];d[p]=0;
   for(const i of todo)for(const j of edges[i])if(d[j]>d[i]+1){d[j]=d[i]+1;todo.push(j)}
   return d;
 });
 const rank=s=>assignment(tables.map(v=>s.agents.map(i=>v[i])),s.agents.length);
 const ops=actions(g,start,menu,rules).map(op=>({...op,project(t){
    const e=op.project(t);if(!e||!protectedSites.every(i=>held(e.state,i)))return;
    return e;
 }}));
 let met=false;
 const out=alternatives(start,ops,[{holds:t=>wins(g,t)&&(met=true),charge:a=>a,worth:()=>0}],
   {limit,estimate:t=>1.2*rank(t),identify,complete:()=>met,remaining});
 cost.expanded+=out.expanded;
 return out.paths[0]?.path;
}

export function deliveryExchange(g,s,rules,left,menu,avoid,cost){
 if(!s.crates.length||!rules.some(r=>r.permute)||!menu.includes(6)||left<1)return;
 const carriers=rules.flatMap((r,j)=>r.area?[j]:[]);
 if(!carriers.length)return;
 const dist=reach(g,false),first=cost.expanded,cap=first+300000;
 for(const plates of commitments(g,s))for(const carrier of carriers){
   const candidates=offers(g,s,rules,menu,avoid,carrier,cost,Math.min(cap,cost.expanded+6000));
   const queue=[];
   for(const offer of candidates){
     if(cost.expanded>=cap)break;
     const {node}=offer;
     if(node.count>=left)continue;
     const local=localPlan(g,offer,rules,menu,carrier,plates,left-node.count,cost,Math.min(cap-cost.expanded,9000),dist);
     if(!local)continue;
     queue.push({offer,local,split:node.count+local.path.length});
   }
   // The cheapest exchange can leave a costly delivery. Accept the first
   // complete path whose total price fits the remaining public budget.
   for(const {offer,local,split}of queue.sort((a,b)=>a.split-b.split)){
     if(cost.expanded>=cap)break;
     const {node,exportFrom,to,shift}=offer;
     const start=local.path.at(-1).edge.state;
     const remote=carry(g,start,rules,menu,carrier,local.near,plates,left-split,cost,
       Math.min(cap,cost.expanded+16000),dist);
     if(!remote||split+remote.length>=left)continue;
     const exit=passage(g,remote.at(-1).edge.state,rules,menu,plates,left-split-remote.length,cost,Math.min(cap-cost.expanded,3000));
     if(!exit)continue;
     const path=trace(node).concat(local.path,remote,exit);
     if(path.length<=left&&wins(g,path.at(-1).edge.state))return {path,via:'deliveryExchange',expanded:cost.expanded-first,
       chain:{plates,near:local.near,carrier,shift,exportFrom,to,exchange:node.count,split,held:split+remote.length,
         duties:queue.length}};
   }
 }
}
