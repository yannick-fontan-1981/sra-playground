// Solve a transport obligation backwards: a barrier bordering an
// otherwise isolated destination can itself be a landing. A reflection
// has a source at the same distance on the other side of its diagonal.
// No inferred landmark authorizes a move without a forward projection.
import {reach,actions,reflected} from './travel-space.mjs';
import {alternatives} from './search.mjs';
import {identify,wins} from './processes.mjs';
import {assignment} from './diverse-search.mjs';

export function landings(g,s,zone){
 const out=[];
 const goals=new Set(g.sites.map(i=>zone[i]));
 const starts=new Set(s.agents.map(i=>zone[i]));
 const valid=i=>i>=0&&!g.wall[i],metric=reach(g);
 for(const c of g.conditions)for(const t of c.linked){
   if(t.reversed||t.submerged||!goals.has(zone[t.i])||starts.has(zone[t.i]))continue;
   for(const [j,m]of g.reflectors.entries()){
     if(!m.directions||!valid(s.mirrors[j]))continue;
     for(const [k,d]of m.directions.entries()){
       const e=m.directions[1-k];
       for(const {pivot,other:origin,range:r}of reflected(g,t.i,d,e)){
         if(zone[pivot]!==zone[s.mirrors[j]])continue;
         if(zone[origin]!==zone[pivot]||zone[t.i]===zone[pivot])continue;
         out.push({j,gate:t.i,plates:c.plates,pivot,origin,r,adjust:metric(s.mirrors[j],pivot)});
       }
     }
   }
 }
 return out.sort((x,y)=>(x.adjust+x.r)-(y.adjust+y.r));
}
function projectedCost(g,initial,rules,zone,landing){
 const metric=reach(g),{pivot,origin,plates,j,gate}=landing;
 const chamber=zone[pivot],far=zone[gate];
 const projectors=initial.mirrors.filter(i=>zone[i]!==chamber);
 const distance=(p,list)=>Math.min(g.w+g.h,...list.map(i=>metric(i,p)));
 const effective=initial.threats.length?rules.flatMap((t,i)=>t.area?[i]:[]):[];
 const goals=t=>assignment(g.sites.map(i=>t.agents.map(p=>metric(i,p))),t.agents.length);
 return t=>{
   const home=t.agents.filter(i=>zone[i]!==far);
   if(!home.length)return goals(t)*3+t.threats.length*10;
   let cost=90*home.length+.8*goals(t)+t.threats.length*4;
   for(const i of home){
     if(zone[i]!==chamber)cost+=50+distance(i,projectors);
     else cost+=metric(i,origin)*3;
   }
   const m=t.mirrors[j];
   if(m!==pivot)cost+=42+metric(m,pivot)*6+distance(m,home)*1.5;
   for(const site of plates){
     if(t.crates.includes(site))continue;
     if(!t.crates.some(i=>zone[i]===chamber))cost+=56;
     const gap=Math.min(...t.crates.flatMap(i=>home.map(p=>metric(i,p))),20);
     cost+=64+distance(site,t.crates)*5+gap*2;
   }
   // Prefer sending an operator capable of clearing a hazard before
   // placing a more vulnerable body near its final location.
   if(effective.length){
     const escort=effective.map(i=>t.agents[i]);
     if(escort.some(i=>zone[i]===far))cost-=200;
     else if(home.length<t.agents.length)cost+=240;
     else cost+=4*Math.min(14,distance(origin,escort))+
       (t.agents.some((p,i)=>p===origin&&!effective.includes(i))?30:0);
   }
   return cost;
 };
}
export function seekLanding(g,s,rules,left,menu,zone,avoid,cost){
 if(!menu.includes(5)||!s.crates.length||!s.mirrors.length||s.agents.length!==g.sites.length)return;
 const spec=landings(g,s,zone)[0];
 if(!spec)return;
 const operators=actions(g,s,menu,rules);
 const estimate=projectedCost(g,s,rules,zone,spec);
 const disclosed=g.conditions.some(c=>c.plates===spec.plates&&c.linked.length>1);
 const prepare=t=>!disclosed&&spec.plates.every(i=>t.crates.includes(i));
 const probing=!disclosed&&!prepare(s);
 let done=false;
 const goal={holds:t=>(wins(g,t)||probing&&prepare(t))&&(done=true),worth:()=>0,charge:v=>v};
 const result=alternatives(s,operators,[goal],{identify,remaining:left,estimate,limit:80000,
   complete:()=>done,avoid:op=>avoid?.has(op.command)});
 if(cost)cost.expanded+=result.expanded;
 if(result.paths[0])return {expanded:result.expanded,via:probing?'prepareLanding':'landing',
   path:result.paths[0].path,landing:spec};
}
