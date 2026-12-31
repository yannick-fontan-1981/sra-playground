// Adjacent gates in opposition can make two consecutive placements
// impossible in a single configuration. A change in the guard can itself
// convey a body, but it can also lock a needed participant away.
import {firstGoal}from '../../factors/search.mjs';
import {projection}from '../../factors/role-dynamics.mjs';
import {identify,wins,closed}from '../../factors/processes.mjs';
import {form} from './pledges.mjs';
import {composeObligations} from './causal-order.mjs';

const steps=(g,x)=>g.step.slice(1).map(v=>v[x]).filter(i=>i>=0&&!g.water[i]&&!g.wall[i]);
const distance=(g,x,y)=>Math.abs(x%g.w-y%g.w)+Math.abs(Math.floor(x/g.w)-Math.floor(y/g.w));
const gap=(g,here,there)=>Math.max(Math.abs(here%g.w-there%g.w),Math.abs(Math.floor(here/g.w)-Math.floor(there/g.w)));
export function passage(g){
 const possible=[];
 for (const [j,c]of g.conditions.entries())for (const a of c.linked){
   if(!a.dir||c.plates.length!==1)continue;
   const v=g.step[a.dir][a.i],b=c.linked.find(t=>t.i===v&&a.reversed!==t.reversed);
   if(!b)continue;
   const last=g.step[a.dir][v];if(!g.sites.includes(last)||a.reversed)continue;
   possible.push({link:j,site:c.plates[0],first:a.i,second:v,target:last,dir:a.dir})
 }
 if(possible.length===1)return possible[0]
}

// Do the active roles have an ordinary path if this guard is restored?
// Look for a chamber with a unique exit which ends at an outward gate.
// The conclusion concerns axial travel. An exchange could bypass it.
function chambers(g,s,gate,q){
 const locs=g.gates.filter(t=>t.dir&&t.condition&&t.condition!==g.conditions[gate.link]&&
  t.condition.plates.length&&!g.sites.includes(g.step[t.dir][t.i]));
 if(!locs.length)return [];
 if(g.w>128||g.h>128||g.count>4096)return;
 const floor=Array.from({length:g.h},(_,y)=>Array.from({length:g.w},(_,x)=>{
   const i=y*g.w+x;
   return Number(!g.wall[i]&&!g.water[i]&&!g.barrier[i])
 }));
 const trapped=[];
 for(const [role,place]of s.agents.entries()){
  const source=g.cells[place].p;
  if(!floor[source[1]][source[0]]||g.sites.includes(place))continue;
  const reachable=form(q,'world.terrain.flood',{surface:floor,source},'entry-without-borrowing');
  if(!reachable)return;
  const zone=new Set(reachable.map(([x,y])=>g.w*y+x));
  if(g.sites.some(x=>zone.has(x)))continue;
  const exits=new Set([...zone].flatMap(x=>steps(g,x).filter(k=>g.barrier[k])));
  if(exits.size!==1)continue;
  const t=locs.find(t=>exits.has(t.i)&&!zone.has(g.step[t.dir][t.i]));
  if(t)trapped.push({role,condition:g.conditions.indexOf(t.condition),through:t.i,
   beyond:g.step[t.dir][t.i],access:!closed(s,t),size:zone.size,sites:t.condition.plates})
 }
 return trapped
}

export function terms({g,state:s,live},goals,open,q,settings){
 if(!goals||goals.role!=='agents'||s.agents.length!==g.sites.length)return;
 const gate=passage(g);
 if(!gate||s.agents.includes(gate.target)||!goals.missing.includes(gate.target))return;
 const traps=chambers(g,s,gate,q);if(!traps)return;
 const closed=traps.filter(v=>!v.access);
 if(closed.length){
  const inspect=open.filter(t=>closed.some(a=>a.condition===t.i));
  return {gate,traps,inspect}
 }
 const laws=live.map(row=>row[0]);
 const operator=laws.findIndex((law,i)=>law.area&&live[i].length===1);
 if(operator<0||!s.crates.length)return;
 const available=s.agents.map((x,i)=>i).filter(i=>i!==operator&&!g.sites.includes(s.agents[i]));
 const first=available.slice().sort((a,b)=>distance(g,s.agents[a],gate.first)-distance(g,s.agents[b],gate.first))[0];
 const others=available.filter(i=>i!==first);
 const helper=others.find(i=>live[i].some(t=>t.permute&&!t.range));
 const helperLaw=helper==null?undefined:live[helper].find(t=>t.permute&&!t.range);
 if(first==null||!others.length)return;
 const linked=traps.some(t=>t.sites.some(x=>s.crates.includes(x)));
 const operators=[
   {name:'enter',needs:['pressed','outside'],gives:['onFirst'],takes:[]},
   {name:'deliver',needs:['pressed','notPinned','landed'],gives:['allSites'],takes:[]},
   {name:'leave',needs:['onSecond'],gives:['landed','clear'],takes:['onSecond']},
   {name:'press',needs:['usable','clear'],gives:['pressed','pinned'],takes:['usable','notPinned',...linked?['exitOpen']:[]]},
   {name:'transfer',needs:['pressed','onFirst'],gives:['onSecond','usable'],takes:['pressed','onFirst','clear']},
   ...(helperLaw&&!settings.noExchange?[{name:'separate',needs:['pinned','pressed'],gives:['notPinned'],takes:['pinned']}]:[]),
   ...(traps.length?[{name:'escape',needs:['exitOpen'],gives:['outside'],takes:[]}]:[])
 ];
 const init=['clear',traps.length?'exitOpen':'outside',...s.crates.includes(gate.site)?['pressed','pinned']:['usable','notPinned']];
 const outline=composeObligations(q,init,operators,['allSites']);
 if(!outline)return;
 if(helperLaw)laws[helper]=helperLaw;
 return {gate,traps,operator,first,others,helper,laws,outline}
}

function tasks(m,proposal,settings){
 const {g,state:s}=m;
 const {gate,traps,laws,operator,helper,first,others,outline}=proposal;
 const radius=laws[operator].area;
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
 const on=t=>t.crates.includes(gate.site);
 for(const {name,restore}of outline.schedule){
   switch(name){
    case 'escape':for(const t of traps)walk(t.role,t.beyond,name);break;
    case 'press':control(on,name);break;
    case 'enter':walk(first,gate.first,name);break;
    case 'transfer':{
      const preserve=!settings.noRecovery&&restore.includes('pressed');
      control(t=>t.agents[first]===gate.second&&(!preserve||t.crates.length>=s.crates.length&&t.crates.some(v=>steps(g,gate.site).includes(v))),name);
      break
    }
    case 'leave':walk(first,gate.target,name);break;
    case 'separate':plan.push(()=>({i:helper,kind:name,done:r=>gap(g,r.agents[operator],gate.site)>radius&&on(r)&&r.agents.includes(gate.target),rank:()=>0}));break;
    case 'deliver':for(const role of [operator,...others])walk(role,s=>g.sites.filter(x=>!s.agents.includes(x)).sort((x,y)=>distance(g,s.agents[role],x)-distance(g,s.agents[role],y))[0],name);break;
    default:throw Error('unbound stage')
   }
 }
 return plan
}
// One joint search. Alternatives at earlier stages remain available on
// the same frontier, so a later failure can change a previous binding.
export function phased(m,menu,remaining,budget,proposal,settings,avoid){
 if(!proposal?.outline||!budget.walks||!budget.search||!budget.edges||!menu.includes(6))return;
 const {g,state}=m,{laws}=proposal,plan=tasks(m,proposal,settings);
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
   for(const d of directions)if(menu.includes(d<0?6:d)&&!(k===root.k&&s===state&&avoid?.has(d)))yield {command:d,project(){
     budget.edges--;
     const r=projection(g,s,d,laws[s.turn]);
     if(r.risk||r.state===s)return;
     const next=expand(r.state,k,task);
     if(next)return {state:next,kind:task.kind}
   }}
 }
 const result=firstGoal(v=>wins(g,v.s)).search(root,actions,{identify:v=>String.fromCharCode(v.k,v.task?.i??-1,v.task?.x??-1)+identify(v.s),remaining,limit,estimate:v=>v.task?(plan.length-v.k)*(remaining+g.count)+v.task.rank(v.s):0});
 budget.search-=result.expanded;

 const path=result.paths[0]?.path;
 if(!path?.length)return;
 const states=path.map(x=>x.edge.state.s);
 return {path:path.map(x=>x.command),phases:{gate:proposal.gate,traps:proposal.traps,operator:proposal.operator,first:proposal.first,helper:proposal.helper,outline:proposal.outline,expanded:stage,
    timeline:path.flatMap((x,i)=>!i||path[i-1].edge.kind!==x.edge.kind?[{i,kind:x.edge.kind}]:[])},assumptions:laws.map((law,i)=>m.candidates[i].indexOf(law)),intent:'complete',footprint:states.map(identify),...settings.exportEvidence&&{foreseen:states}}
}
