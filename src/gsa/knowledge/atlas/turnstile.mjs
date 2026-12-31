import {firstGoal}from '../../factors/search.mjs';
import {projection}from '../../factors/role-dynamics.mjs';
import {identify,wins,closed}from '../../factors/processes.mjs';
const steps=(g,x)=>g.step.slice(1).map(v=>v[x]).filter(i=>i>=0&&!g.water[i]&&!g.wall[i]);
const distance=(g,x,y)=>Math.abs(x%g.w-y%g.w)+Math.abs(Math.floor(x/g.w)-Math.floor(y/g.w));
const gap=(g,here,there)=>Math.max(Math.abs(here%g.w-there%g.w),Math.abs(Math.floor(here/g.w)-Math.floor(there/g.w)));
export function passage(g){
 for (const [j,c]of g.conditions.entries())for (const a of c.linked){
   if(!a.dir||c.plates.length!==1)continue;
   const v=g.step[a.dir][a.i],b=c.linked.find(t=>t.i===v&&a.reversed!==t.reversed);
   if(!b)continue;
   const last=g.step[a.dir][v];if(!g.sites.includes(last)||a.reversed)continue;
   return {link:j,site:c.plates[0],first:a.i,second:v,target:last,dir:a.dir}
 }
}
function tasks(m,gate){
 const {g,state:s,live}=m;
 const laws=live.map(row=>row.find(t=>t.area)??row[0]);
 const operator=laws.findIndex(t=>t.area);
 if(operator<0||!s.crates.length||s.agents.length!==g.sites.length)return;
 const radius=laws[operator].area;
 const c0=g.conditions[gate.link];
 const traps=g.gates.flatMap(t=>!t.dir||t.condition===c0||!t.condition?.plates.length?[]:
   s.agents.flatMap((x,i)=>steps(g,x).length===1&&steps(g,x)[0]===t.i?[{i,t}]:[]));
 if(traps.some(({t})=>closed(s,t)))return;
 const other=s.agents.map((x,i)=>i).filter(i=>i!==operator&&!g.sites.includes(s.agents[i]));
 const first=other.slice().sort((a,b)=>distance(g,s.agents[a],gate.first)-distance(g,s.agents[b],gate.first))[0];
 const pending=other.filter(i=>i!==first);
 const helper=pending.find(i=>live[i].some(t=>t.permute&&!t.range));
 if(helper==null)return;
 laws[helper]=live[helper].find(t=>t.permute&&!t.range);
 const plan=[];
 function walk(i,where,kind){
  plan.push(s=>{
     const x=typeof where==='function'?where(s):where;
     return {i,x,kind,done:t=>x==null||t.agents[i]===x,rank:t=>distance(g,t.agents[i],x)*2}
  })
 }
 function control(goal,kind){
  plan.push(()=>({i:operator,kind,done:goal,rank:t=>Math.min(...t.crates.map(u=>3*distance(g,u,gate.site)+2*Math.max(0,gap(g,t.agents[operator],u)-radius)))}))
 }
 for(const {i,t} of traps)walk(i,g.step[t.dir][t.i],'clear');
 const on=t=>t.crates.includes(gate.site);
 control(on,'open');
 if(!s.agents.includes(gate.target)){
  walk(first,gate.first,'enter');
  control(t=>t.agents[first]===gate.second&&t.crates.length>=s.crates.length&&t.crates.some(v=>steps(g,gate.site).includes(v)),'handoff');
  walk(first,gate.target,'settle');
  control(on,'reopen')
 }
 plan.push(t=>{
   const x=t.agents[operator];
   return {i:helper,x,kind:'release',done:r=>gap(g,r.agents[operator],gate.site)>radius&&on(r)&&r.agents.includes(gate.target),rank:()=>0}
 });
 for(const role of [operator,...pending])walk(role,s=>g.sites.filter(x=>!s.agents.includes(x)).sort((x,y)=>distance(g,s.agents[role],x)-distance(g,s.agents[role],y))[0],'finish');
 return {plan,laws}
}
export function phased(m,menu,remaining,budget,phases=[]){
 const {g,state}=m,gate=passage(g);
 if(!gate||!budget.walks||!budget.search||!budget.edges||!menu.includes(6))return;
 const proposal=tasks(m,gate);
 if(!proposal)return;
 const {plan,laws}=proposal;
 const limit=Math.min(12000,budget.search,Math.floor(budget.edges/4));
 if(!limit)return;
 budget.walks--;
 const expand=(s,k,task)=>{
  if(wins(g,s))return {s,k:plan.length};
  while(k<plan.length){
    task??=plan[k](s);
    if(!task.done(s))return {s,k,task};
    task=undefined;k++
  }
 };
 const root=expand(state,0);if(!root)return;
 const stage=Array(plan.length).fill(0);
 function* actions({s,k,task}){
   stage[k]++;
   const directions=s.turn===task.i?[1,2,3,4]:[-1-task.i];
   for(const d of directions)yield {command:d,project(){
     budget.edges--;
     const r=projection(g,s,d,laws[s.turn]);
     if(r.risk||r.state===s)return;
     const next=expand(r.state,k,task);
     if(next)return {state:next,kind:task.kind}
   }}
 }
 const result=firstGoal(v=>wins(g,v.s)).search(root,actions,{identify:v=>String.fromCharCode(v.k,v.task?.i??-1,v.task?.x??-1)+identify(v.s),remaining,limit,estimate:v=>v.task?(plan.length-v.k)*(remaining+g.count)+v.task.rank(v.s):0});
 budget.search-=result.expanded;
 phases.push(stage);
 const path=result.paths[0]?.path;
 if(!path?.length)return;
 const states=path.map(x=>x.edge.state.s);
 return {path:path.map(x=>x.command),steps:path.map(x=>x.edge.kind),assumptions:laws.map((law,i)=>m.candidates[i].indexOf(law)),intent:'complete',footprint:states.map(identify),foreseen:states}
}
