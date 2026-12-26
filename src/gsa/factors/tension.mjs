// Uniform motions are hypotheses, not commands. Seek an untested
// contact from a useful orientation and distinguish translation from
// independent motion by observing both ends of the link.
import {sides,reverse} from './joints.mjs';
import {attachments,carry,permits,project,moveGroup,name} from './formation.mjs';
import {unit} from './scene.mjs';
export function relationFrom(d,u){
 const [x,y]=unit[reverse[d]],[a,b]=unit[u];
 return [x*a+y*b,a*y-b*x];
}
export function trials(g,s,u){
 const result=[];
 for(let j=0;j<s.b.length;j++){
   const links=attachments(g,s,j).filter(t=>permits(g,t.form,t.d,u));
   const active=links.find(t=>t.k===s.turn);
   if(!active)continue;
   const future=carry(g,s,u,{j,links});
   if(future)result.push({future,j,links,active,from:relationFrom(active.d,u)});
 }
 return result;
}
export function probe(g,s,left,seen,limit=2200){
 const q=[{state:s,path:[]}],visited=new Set([name(s)]);
 const ids=sides.concat([5],s.a.map((_,k)=>-k-1));
 for(let i=0;i<Math.min(limit,q.length);i++){
   const {state:v,path}=q[i];
   const avoid=seen.get(name(v));
   if(path.length>=left)continue;
   for(let d of sides){
     if(avoid?.has(d))continue;
     for(let t of trials(g,v,d)){
       if(t.links.length<(g.measures?.get(g.hues[t.j])?.lower??1))continue;
       if(project(g,t.active.form,t.active.d,d)&&t.links.length>=g.need[t.j])continue;
       return {path:path.concat({command:d,edge:{state:t.future},probe:true}),expanded:i+1};
     }
   }
   if(path.length+1>=left)continue;
   for(let u of ids){
     if(avoid?.has(u))continue;
     const state=moveGroup(g,v,u);
     if(!state||visited.has(name(state)))continue;
     if(g.op==='constant'&&[...g.plates].some(([p,key])=>g.leads.has(key)&&
       state.a.includes(p)!==v.a.includes(p)&&!g.checked?.has(key))){
        return {path:path.concat({command:u,edge:{state},probe:true}),expanded:i+1};
     }
     visited.add(name(state));
     q.push({state,path:path.concat({command:u,edge:{state}})});
   }
 }
 return {expanded:Math.min(limit,q.length)};
}
