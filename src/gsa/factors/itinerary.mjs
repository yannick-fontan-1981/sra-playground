import {reserveRoute} from './reserved-route.mjs';
import {obligations} from './continuations.mjs';
// Path relations use local vertex indices. An edge may be a movement,
// a click, or a change of one coordinate of a product. The only actions
// returned are projections of edges, not their internal indices.
export function tour({edges,start,goal,required=[],limit=edges.length,budget=80000,propagate=false,exclusive,meter}){
  if(!edges[start]||goal!=null&&!edges[goal]||limit<0)return;
  const all=new Set(required);
  all.delete(start);
  const end=i=>goal==null||goal===i;
  let expanded=0;
  const spend=()=>{
    if(expanded>=budget){if(meter)meter.limited=true;return false}
    expanded++;
    if(meter)meter.expanded++;
    return true;
  };
  // An ordinary directed route does not pay for a coverage search.
  if(!all.size){
    if(end(start))return {path:[],expanded};
    const open=[{i:start,path:[]}],seen=new Set([start]);
    for(const {i,path} of open){
      if(path.length>=limit||!spend())break;
      for(const e of edges[i])if(!seen.has(e.to)){
        const next=path.concat(e);
        if(end(e.to))return {path:next,expanded};
        seen.add(e.to);open.push({i:e.to,path:next});
      }
    }
    return;
  }
  // Full coverage prefers a simple path. In a directed graph, several
  // vertices with no successor cannot all be last. A stranded region
  // remains stranded after additional choices.
  const path=[],n=edges.length,seen=new Set([start]);
  const inward=Array.from({length:n},()=>[]);
  for(let i=0;i<n;i++)for(const e of edges[i])inward[e.to].push(i);
  let cuts=0,eliminations=0,forced=0;
  const coverage=propagate&&goal!=null&&all.size===edges.length-1;
  const audit=coverage&&exclusive?{checks:0,blocked:0,refused:0,forced:0,ranked:0}:undefined;
  function remaining(i){
    const reachable=new Set([i]);
    for(const j of reachable){
      if(j===goal)continue;
      for(const t of edges[j])if(!seen.has(t.to))reachable.add(t.to);
    }
    let leaves=0;
    for(const v of all){
      if(!reachable.has(v))return false;
      if(v===goal||!edges[v].some(t=>!seen.has(t.to))){
        if(++leaves>1||goal!=null&&v!==goal)return false;
      }
    }
    return true;
  }
  function solve(i){
    if(!all.size&&end(i))return true;
    if(i===goal||path.length+all.size>limit||path.length>=limit||!spend())return false;
    if(!remaining(i)){cuts++;return false}
    const need=[...all].filter(v=>inward[v].every(t=>seen.has(t)));
    if(need.length>1)return false;
    let inferred;
    if(coverage){
      inferred=obligations(edges,i,goal,all);
      if(inferred?.impossible){eliminations++;return false}
      if(inferred?.successor!=null)forced++;
    }
    const options=edges[i].filter(e=>!seen.has(e.to)&&(!need.length||e.to===need[0])&&(!inferred||inferred.options.includes(e.to)));
    let ranked=edges;
    // A projection is optional. Once its own allowance is spent the
    // original search continues, without classifying the residual.
    if(audit&&options.length>1&&audit.checks<1024){
      const proof=reserveRoute(edges,i,goal,all);
      if(proof){
        audit.checks++;
        if(proof.impossible){
          audit.blocked++;
          audit.cut??={at:i,...proof.impossible};
          return false;
        }
        audit.refused+=proof.refused;
        if(proof.example)audit.example??={at:i,...proof.example};
        if(proof.refused){
          const refined=obligations(proof.supported,i,goal,all);
          if(refined?.impossible){audit.blocked++;return false}
          const allowed=new Set(refined.options);
          for(let j=options.length-1;j>=0;j--)if(!allowed.has(options[j].to))options.splice(j,1);
          if(options.length===1)audit.forced++;
          if(exclusive.rankRoute)ranked=proof.supported;
        }
      }
    }
    const score=e=>ranked[e.to].filter(t=>!seen.has(t.to)).length;
    if(ranked!==edges&&options.length>1){
      const before=e=>edges[e.to].filter(t=>!seen.has(t.to)).length;
      const cheapest=options.slice().sort((a,b)=>before(a)-before(b))[0];
      if(options.some(e=>score(e)<score(cheapest)))audit.ranked++;
    }
    options.sort((a,b)=>score(a)-score(b));
    for(const e of options){
      const wanted=all.delete(e.to);
      seen.add(e.to);path.push(e);
      if(solve(e.to))return true;
      path.pop();seen.delete(e.to);
      if(wanted)all.add(e.to);
      if(expanded>=budget){if(meter)meter.limited=true;return false}
    }
    return false;
  }
  if(solve(start))return {path,expanded,cuts,...coverage&&{eliminations,forced},...audit&&{exclusive:audit}};
}

// Direction is read from the imbalance of ink on the two sides of a
// shaft. A ring, a symmetric cross, and contradictory branches abstain.
export function bearing(lines){
  const bg=lines[0][0],a=[];
  for(let y=0;y<lines.length;y++)for(let x=0;x<lines[y].length;x++){
    if(lines[y][x]!==bg)a.push([x,y]);
  }
  if(a.length<3)return;
  const sums=[];
  for(let d=0;d<2;d++){
    const positions=a.map(p=>p[d]);
    const lo=Math.min(...positions),hi=Math.max(...positions);
    if(lo===hi||lo===0||hi===lines.length-1)return;
    sums.push(positions.reduce((n,k)=>n+2*k-lo-hi,0));
  }
  if(sums.filter(x=>x).length!==1)return;
  const d=sums[0]?0:1;
  const shaft=a.map(p=>p[1-d]);
  const mid=(Math.max(...shaft)+Math.min(...shaft))/2;
  if(a.filter(p=>p[1-d]===mid).length<Math.max(...a.map(p=>p[d]))-Math.min(...a.map(p=>p[d]))+1)return;
  return sums.map(Math.sign);
}
