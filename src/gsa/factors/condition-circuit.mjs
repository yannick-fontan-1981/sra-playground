// Assemble a second way back from two independently admissible moves.
// Each edge is checked in its own state. Do not infer commutativity
// from the command names or from the final position of one actor.
import {rectangle} from './return-rectangle.mjs';
import {opposite} from './geometry.mjs';
import {identify,transition,wins} from './processes.mjs';
import {encoded} from './collections.mjs';

export const circuitCounts=()=>({combined:0,viable:0,offered:0,preferred:0,started:0});
export function exposed(g,s){
  const all=s.agents.concat(s.mirrors,s.crates,s.threats);
  return all.some(p=>g.barrier[p])||s.covered?.length;
}
export function adjacent(g,s,d,next){
  const p=s.agents[s.turn];
  return g.step[d][p]===next.agents[s.turn]&&s.turn===next.turn&&
    ['crates','threats','mirrors','bridges'].every(k=>encoded(s[k])===encoded(next[k]))&&
    s.agents.every((v,i)=>i===s.turn||next.agents[i]===v);
}
export function circuits(g,s,rules,routes,remaining,stats,{limit=24,span=7}={}){
  if(exposed(g,s)||remaining<5)return [];
  const advance=(state,d)=>{
    const watch={},next=transition(g,state,d,rules,watch);
    if(next&&!watch.risk&&!wins(g,next)&&!exposed(g,next)&&adjacent(g,state,d,next))return next;
  };
  const segments=routes.filter(a=>a.length<span&&a.every(t=>t.command===a[0].command))
    .map(a=>a.map(t=>t.command));
  const out=[];
  let attempts=0;
  // Short experiments are admitted first. Both orders may matter.
  for(let n=2;n<=span&&2*n+1<=remaining;n++)for(const left of segments)for(const right of segments){
    if(left.length+right.length!==n||left[0]===right[0]||left[0]===opposite(right[0]))continue;
    if(attempts++>=limit)return out;
    stats.combined++;
    const q=rectangle({start:s,left,right,advance,reverse:opposite,key:identify,remaining,reserve:1});
    if(!q)continue;
    stats.viable++;
    const path=q.path.map(({state,command})=>({command,edge:{state}}));
    out.push({path,outward:q.outward});
  }
  return out;
}
export function uniqueCircuits(routes,read){
  const result=[],seen=new Set();
  for(const q of routes){
    const input=q.path.map(t=>read(t.edge.state));
    const id=encoded(input);
    if(seen.has(id)||input.every(v=>encoded(v)===encoded(input.at(-1))))continue;
    seen.add(id);
    result.push({...q,input,cost:q.path.length,circuit:true});
  }
  return result;
}
