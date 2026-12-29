import {costGoal,uniform,alternatives} from './search.mjs';
import {fundRoute} from './route-finance.mjs';
import {drawingChecks} from './drawing-checks.mjs';
// Compose movements and observed sign effects in the same search.
// Points inferred beyond an unobserved change are conditional.
import {contains,move,unit} from './scene.mjs';
import {center,aligned,resize} from './diagram-effects.mjs';

function support(g){
  const {s}=g;
  const labels=s.rows.map((row,y)=>row.map((c,x)=>{
    if(c===g.background||g.regions.some(q=>contains(q,[x,y])))return -1;
    let z=0;
    for(const [i,t]of g.links.entries()){
      if([t.at,...t.remote].some(q=>contains(q,[x,y])))z|=1<<i;
    }
    return z;
  }));
  const fits=p=>{
    for(let y=p.y;y<p.y+p.b;y++)for(let x=p.x;x<p.x+p.a;x++){
      const v=labels[y]?.[x];
      if(v==null||v<0||(v&~p.open))return false;
    }
    return true;
  };
  const line=(p,e,index)=>{
    const [x,y]=center(p),[dx,dy]=unit[p.d];
    const k=dx?(dx>0?e[0]:e[2]):dy>0?e[1]:e[3];
    for(let j=1;j<s.w+s.h;j++){
      const a=x+dx*j,b=y+dy*j;
      if(dx?dx*(a-k)>=0:dy*(b-k)>=0)return true;
      for(const m of [labels[Math.floor(b)]?.[Math.floor(a)],labels[Math.ceil(b)]?.[Math.ceil(a)]]){
        if(m==null||m<0||m&~(p.open|1<<index))return false;
      }
    }
    return false;
  };
  return {fits,line};
}
export const actionKey=c=>c.card?.id??c.d;
const refused=(g,c)=>!!g.refusals?.has(actionKey(c));
function destinations(g,p){
  const eligible=g.locations.filter(t=>t.a>=p.a&&t.b>=p.b);
  if(p.jumps===0&&p.a===g.actor.a&&p.b===g.actor.b&&eligible.some(t=>t.active))
    return eligible.filter(t=>t.active);
  return eligible;
}
export function strategy(g,memory,menu,remaining,flags={},budget){
  const {actor,subject,panel,links}=g;
  if(links.length>20)return;
  const start={...actor,origin:subject.origin,open:0,jumps:0};
  const {fits,line}=support(g);
  const goal=subject.goal;
  const arrive=p=>p.x>=goal[0]&&p.y>=goal[1]&&p.x+p.a-1<=goal[2]&&p.y+p.b-1<=goal[3];
  const options=panel.cards.map(card=>({card,laws:memory.type(card),inks:card.sign.slots.map(t=>t.address)}));
  const hinted=options.filter(q=>panel.lit.length&&q.card.keys.join()===panel.lit.join());
  const probes=options.filter(q=>!q.laws&&!refused(g,q));
  const curious=hinted.find(q=>probes.includes(q))??probes[0];
  const terminals=[costGoal(arrive,{worth:2*remaining+2,risk:1})];
  const match=(p,t)=>aligned(p,t.at)&&(flags.noObstruction||line(p,t.at,links.indexOf(t)));
  // A target that shares the printed ink and indicates a second object
  // is a useful place to aim an otherwise untested symbol.
  const related=curious&&links.filter(t=>curious.inks.includes(t.key));
  const issue=curious&&{card:curious.card,kind:'contrast'};
  if(curious&&(!related.length||related.some(t=>match(start,t))))return {issue,explore:true};
  const moves=menu.filter(move).map(d=>({command:{d},project:p=>{
    const [u,v]=unit[d],step=memory.stride(p,d);
    const state={...p,d,x:p.x+u*step,y:p.y+v*step};
    if(fits(state))return {state};
  }}));
  if(curious)terminals.push(costGoal(p=>related.some(t=>match(p,t)),{worth:remaining+1,risk:1}));
  const programs=[];
  for(const {card,laws,inks}of options){
    if(!laws||flags.noPlan)continue;
    const cost=card.keys.length,command={card,kind:laws.d,ref:laws.ref};
    if(laws.d==='extent')programs.push({command,project:p=>{
      const law=memory.size(p,card);
      if(!law||flags.noInverse&&law.inverse)return;
      const state={...p,...resize(p,law.size,law.corner,!flags.noAnchor)};
      state.origin=[state.x,state.y];
      if(fits(state))return {state,cost,inverse:law.inverse};
    }});
    if(laws.d==='release')for(const [i,t]of links.entries()){
      if(!inks.includes(t.key))continue;
      programs.push({command:{...command,at:t.at},project:p=>{
        if(!(p.open&1<<i)&&match(p,t))return {state:{...p,open:p.open|1<<i},cost};
      }});
    }
    if(laws.d==='location')for(const t of g.locations){
      if(!inks.includes(t.color))continue;
      programs.push({command:{...command,aim:t.center},project:p=>{
        if(p.jumps>=g.locations.length||!destinations(g,p).includes(t))return;
        const [x,y]=t.center;
        const state={...p,jumps:p.jumps+1,x:x-(p.a-1)/2,y:y-(p.b-1)/2};
        state.origin=[state.x,state.y];
        if(fits(state)&&(state.x!==p.x||state.y!==p.y))return {state,cost,
          uncertain:!t.active||p.jumps>0||p.a!==actor.a||p.b!==actor.b,risk:t.active?0:1};
      }});
    }
  }
  const operators=moves.concat(programs);
  // Only the residue of a lattice origin matters to later growth.
  const grids=options.filter(q=>q.laws?.d==='extent').map(q=>memory.size(actor,q.card)?.size).filter(Boolean);
  const moduli=[0,1].map(j=>[...new Set([j?actor.b:actor.a,...grids.map(t=>t[j])])]);
  const residue=p=>p.origin.flatMap((v,j)=>moduli[j].map(m=>v%m));
  const identify=p=>[p.x,p.y,p.a,p.b,p.d,p.open,p.jumps,...residue(p)].join('/');
  const run=alternatives(start,operators,terminals,{identify,remaining,limit:12000,
    avoid:op=>refused(g,op.command),estimate:uniform,complete:p=>arrive(p)});
  const initial=run.paths[0]?.path;
  const funded=budget&&fundRoute({start,operators,goals:terminals,identify,remaining,
    avoid:op=>refused(g,op.command),complete:arrive},budget,initial);
  const path=funded?.path??initial;
  if(!path?.length)return curious&&!related.length?{issue,explore:true}:undefined;
  return {issue:path[0].command,path,expanded:run.expanded,cut:run.cut,...funded&&{finance:funded.proof},
    ...flags.scopedPrograms&&{checks:drawingChecks(start,path,moves,operators,g,memory,fits,line,budget)},
    arrives:arrive(path.at(-1).edge.state),expected:path[0].edge.state,
    assumptions:path.flatMap(({edge},i)=>edge.inverse?[{at:i,test:'inverse'}]:edge.uncertain?[{at:i,test:'candidate'}]:[])};
}
