import {passable} from './geometry.mjs';
import {route} from './routes.mjs';
import {reach,reflected,distances} from './travel-space.mjs';
import {wins} from './processes.mjs';
// Regress a missing connection between separated regions through a
// reversible reflection. Prefer an exchange that delivers the material
// while moving its operator to the other bank.
export function relayCandidates(g,s,rules){
 const enter=passable(g);
 const agents=rules.flatMap((r,i)=>r.permute?[i]:[]);
 if(!agents.length||!s.crates.length)return [];
 const useful=i=>{
   const around=g.step.slice(1).map(a=>a[i]).filter(j=>enter(j)&&!g.water[j]);
   if(around.length<2)return false;
   const bank=distances(g,around[0]);
   return around.some(j=>bank[j]<0);
 };
 const out=[];
 for(const [a,m]of s.mirrors.entries()){
   const dirs=g.reflectors[a]?.directions;
   if(!dirs)continue;
   const region=distances(g,m);
   for(const [b,e]of dirs.entries()){
     const d=dirs[1-b];
     for(const c of g.conditions)for(const source of c.plates){
       for(const {pivot,other:hit,range}of reflected(g,source,e,d)){
         if(region[pivot]<0||!g.water[hit]||!useful(hit))continue;
         let catchment=hit;
         do{catchment=g.step[d][catchment]}while(enter(catchment)&&!s.crates.includes(catchment));
         if(!enter(catchment))continue;
         const loading=[];
         for(let j=g.step[e][pivot];j!==source;j=g.step[e][j])if(g.water[j])loading.push(j);
         out.push({a,d,e,source,pivot,range,hit,catchment,loading,agents});
       }
     }
   }
 }
 return out;
}
function relayEstimate(g,origin,rules,spec){
 const {a,d,e,source,pivot,range,hit,catchment,loading,agents}=spec;
 const n=g.w+g.h;
 const metric=reach(g);
 const spills=g.conditions.flatMap(c=>c.linked.filter(t=>t.dir&&origin.crates.includes(t.i)&&g.water[g.step[t.dir][t.i]]).map(t=>({plates:c.plates,hit:g.step[t.dir][t.i]})));
 const access=g.conditions.filter(t=>t.plates.includes(source)).flatMap(t=>t.linked).filter(t=>!t.reversed);
 const foreground=access.length?g.sites.filter(j=>distances(g,pivot)[j]>=0&&distances(g,pivot,access.map(t=>t.i))[j]<0):[];
 const other=g.sites.filter(t=>!foreground.includes(t));
 const f=t=>{
   const passed=t.bridges.includes(hit);
   const loaded=t.crates.includes(source);
   const aboard=agents.some(j=>t.agents[j]===source);
   const wait=foreground.filter(i=>!t.agents.includes(i));
   const before=wait.reduce((s,v)=>s+n+Math.min(...t.agents.map(i=>metric(v,i))),0);
   if(passed){
     const missing=spills.filter(p=>!t.bridges.includes(p.hit));
     const reach=other.map(i=>Math.min(...t.agents.map(j=>metric(i,j)))).reduce((a,b)=>a+b,0);
     return before*4+reach*2+missing.reduce((r,m)=>r+n+Math.min(...m.plates.flatMap(i=>t.agents.map(j=>metric(i,j)))),0);
   }
   const line=metric(pivot,t.mirrors[a]);
   let score=4*n+before+line*5;
   if(loaded)return score;
   const deficit=loading.filter(i=>!t.bridges.includes(i));
   score+=4*n+deficit.length*n;
   if(!t.crates.includes(catchment))score+=8*n;
   if(aboard)return score;
   score+=2*n+Math.min(...agents.map(j=>metric(t.agents[j],source)))*2;
   if(deficit.length){
     const near=Math.min(...deficit.flatMap(i=>t.crates.map(j=>metric(i,j))),n);
     score+=3*near+Math.min(...t.agents.flatMap((i,k)=>rules[k].permute?[]:t.crates.map(j=>metric(i,j))),n)*2;
   }
   return score;
 };
 return f;
}

export function bridgePlan(g,origin,rules,left,menu,{noRegional=false,cost}={}){
 if(!menu.includes(5)||!g.reflectors.length||!origin.mirrors.length||!rules.some(r=>r.permute))return;
 let expanded=0;
 for(const spec of relayCandidates(g,origin,rules).slice(0,8)){
   const r=route(g,origin,rules,left,{limit:18000,menu,regional:!noRegional,order:()=>relayEstimate(g,origin,rules,spec)});
   expanded+=r.expanded;
   if(cost)cost.expanded+=r.expanded;
   if(r.path?.length&&wins(g,r.path.at(-1).edge.state))return {path:r.path,expanded,spec};
   if(expanded>75000)break;
 }
}
