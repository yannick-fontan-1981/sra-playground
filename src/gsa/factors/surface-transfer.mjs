// An appearance can change while a mode of traversal survives. Compare
// what was uncovered by actual motion to what is still visible from a
// potential approach. This is evidence for a trial, never a measured path.
import {unit} from './scene.mjs';

export const surfaceMeasures='missing tested estimated reachable proposed needed single issued crossed stopped displaced unresolved suppressed';
export const surfaceCounts=()=>Object.fromEntries(surfaceMeasures.split(' ').map(k=>[k,0]));

// Compare along the projected movement. Require a connected part of
// the support from the entrance at least halfway across, or agreement
// in a strict majority of positions including the middle. No division
// by a fixed sprite size and no absolute palette or direction.
export function overlap(lines,basis,d){
  const n=lines.length;
  if(n!==basis.length||!n||!unit[d]||!d)return;
  const [x,y]=unit[d];
  let matched=0,core=0,span=0;
  const a=Math.floor((n-1)/2),b=Math.floor(n/2);
  for(let across=0;across<n;across++){
    let run=0;
    for(let step=0;step<n;step++){
      const u=x?x>0?step:n-1-step:across;
      const v=y?y>0?step:n-1-step:across;
      if(lines[v][u]!==basis[v][u])continue;
      matched++;
      if(across>=a&&across<=b&&step>=a&&step<=b)core++;
      if(run===step)run++;
    }
    if(across>=a&&across<=b)span+=run;
  }
  const width=b-a+1;
  const middle=core*2>width**2;
  const approach=span*2>=n*width;
  const mass=matched*2>n*n&&middle;
  if(!approach&&!mass)return;
  return {approach,mass,middle,matched,total:n*n};
}
export function proposedSupport(view,tracker,settings={}){
  const sources=new Map(),cache=new Map();
  for(const t of view.m.cells){
    if(t===view.actor||!tracker.revealed.has(t.code))continue;
    sources.set(t.code,t.lines);
  }
  return (tile,d)=>{
    if(tracker.classes.get(tile.code)?.stopped>0)return;
    const key=tile.code+'|'+d;
    if(cache.has(key))return cache.get(key);
    let best;
    if(settings.unrestrictedSurface)best={unrestricted:true};
    else for(const support of sources.values()){
      const q=overlap(tile.lines,support,d);
      if(q&&(!best||q.matched>best.matched))best=q;
    }
    cache.set(key,best);
    return best;
  };
}
export function fallback(attempt,view,tracker,options,counts,allowed,left){
  counts.missing++;
  if(left<=1)return;
  const infer=proposedSupport(view,tracker,options);
  const possible=(t,d,remaining)=>{
    if(remaining<2||!allowed.some(k=>unit[k]&&unit[k][0]===-unit[d][0]&&unit[k][1]===-unit[d][1]))return;
    return infer(t,d);
  };
  counts.tested++;
  const result=attempt(possible);
  counts.estimated+=result.stats.expanded;
  const plans=result.plans.filter(t=>t.path.some(p=>p.edge.trial));
  counts.reachable+=+!!plans.length;
  return {...result,plans};
}
export function anticipate(plan,counts){
  const dependencies=plan.path.flatMap((x,i)=>x.edge.trial?[{after:i,evidence:x.edge.trial}]:[]);
  if(!dependencies.length)return;
  counts.proposed++;
  counts.needed+=dependencies.length;
  counts.single+=+(dependencies.length===1);
  return {first:dependencies[0],count:dependencies.length};
}
export function examineSurface(counts,expected,actual,response,credit){
  if(!expected||expected.proof?.surface?.first?.after!==0)return;
  if(expected.command.d!==actual){counts.suppressed++;return}
  counts.issued++;
  counts[credit?'displaced':response?.kind==='moves'?'crossed':response?.kind==='stays'?'stopped':'unresolved']++;
}
