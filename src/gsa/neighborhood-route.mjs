import {xy,cell,neighbors,signature} from './neighborhood-view.mjs';

const cost=(m,p,q)=>{
  const [x,y]=xy(m,p),[u,v]=xy(m,q);
  return Math.abs(x-u)+Math.abs(y-v);
};
function* subsets(pool,n,offset=0,chosen=[]){
  if(n===0){yield chosen;return}
  for(let i=offset;i<=pool.length-n;i++)yield* subsets(pool,n-1,i+1,[...chosen,pool[i]]);
}
function extendKnown(m,filled,demands){
  const map=new Map([...m.knowledge].map(([k,t])=>[k,t.ink]));
  const reverse=new Map([...map].map(([k,t])=>[t,k]));
  for(const [p,ink] of demands){
    const k=signature(m,filled,p);
    if(map.has(k)&&map.get(k)!==ink||reverse.has(ink)&&reverse.get(ink)!==k)return;
    map.set(k,ink);reverse.set(ink,k);
  }
  return map;
}
function distanceBound(m,start,finish){
  const n=finish.length;
  if(n>14)return Infinity;
  const best=new Map();
  function recur(mask,i){
    if(i===start.length)return 0;
    if(best.has(mask))return best.get(mask);
    let low=Infinity;
    for(let j=0;j<n;j++)if(!(mask&(1<<j)))
      low=Math.min(low,cost(m,start[i],finish[j])+recur(mask|(1<<j),i+1));
    best.set(mask,low);return low;
  }
  return recur(0,0);
}

export function interpretations(m){
  const options=[];
  const {bounds:[w,h],pattern}=m;
  for(const zone of m.zones){
    if(zone.size<pattern.length)continue;
    const ext=[...zone].map(p=>xy(m,p)),x=ext.map(t=>t[0]),y=ext.map(t=>t[1]);
    const l=Math.min(...x),r=Math.max(...x),t=Math.min(...y),b=Math.max(...y);
    const fixed=r-l+1===w&&b-t+1===h;
    for(let i=l;i<=r+1-w;i++)for(let j=t;j<=b+1-h;j++){
      const demands=pattern.map(t=>[cell(m,i+t.i,j+t.j),t.ink]);
      if(!demands.every(([p])=>zone.has(p)))continue;
      const active=demands.map(([p])=>p);
      // The same outer site can contribute to several demands. All
      // constraints refer to the same occupancy variables.
      const outside=new Set();
      for(const p of active)for(const q of neighbors(m,p))if(q!=null&&!zone.has(q))outside.add(q);
      const spare=m.items.size-active.length;
      if(spare>6)continue;
      // An extra body need not have a function. Keep distant, unused
      // pieces in place when a smaller boundary set is sufficient.
      const remote=[...m.filled].filter(p=>!zone.has(p)&&!outside.has(p));
      for(let used=Math.max(0,spare-remote.length);used<=Math.min(spare,outside.size);used++)
      for(const suppliers of subsets([...outside],used)){
        const target=new Set([...active,...suppliers,...remote.slice(0,spare-used)]);
        const palette=extendKnown(m,target,demands);
        if(!palette||!accepts(m,target,palette))continue;
        const moved=[...m.filled].filter(q=>!target.has(q));
        const goals=[...target].filter(q=>!m.filled.has(q));
        const lower=distanceBound(m,moved,goals)+moved.length;
        options.push({target,active,suppliers,zone,palette,lower,offset:[i,j],fixed,demands});
      }
    }
  }
  return options.sort((a,b)=>a.lower-b.lower);
}

function paths(m,p,blocked){
  const result=new Map([[p,[]]]);
  for(const [v,path] of result)for(const [i,q] of neighbors(m,v).entries()){
    if(q==null||blocked.has(q)||result.has(q))continue;
    result.set(q,[...path,{p:v,d:i+1,to:q}]);
  }
  return result;
}
// Identical bodies need no predetermined assignment. Recompute an
// admissible distance lower bound for every remaining matching. A path
// has to avoid actual occupants, including suppliers placed earlier.
export function realize(m,goal,budget){
  const expanded=new Set();
  function solve(filled,left,selected){
    const from=[...filled].filter(p=>!goal.target.has(p));
    const to=[...goal.target].filter(p=>!filled.has(p));
    if(!from.length)return [];
    const key=[...from].sort().join()+'/'+[...to].sort().join()+'/'+left;
    if(expanded.has(key)||expanded.size>5000)return;
    expanded.add(key);
    const options=[];
    for(const p of from){
      const reachable=paths(m,p,filled);
      for(const q of to){
        if(!reachable.has(q))continue;
        const path=reachable.get(q);
        const rest=distanceBound(m,from.filter(t=>t!==p),to.filter(t=>t!==q));
        const approach=p===selected?path:[{select:p},...path];
        const min=approach.length+rest+from.length-1;
        if(min>left)continue;
        const dependents=neighbors(m,q).filter(x=>goal.target.has(x)).length;
        options.push({p,q,min,dependents,approach});
      }
    }
    options.sort((a,b)=>a.min-b.min||b.dependents-a.dependents||a.approach.length-b.approach.length);
    for(const {p,q,approach} of options){
      const next=new Set(filled);
      next.delete(p);next.add(q);
      const suffix=solve(next,left-approach.length,q);
      if(suffix)return [...approach,...suffix];
    }
  }
  return solve(m.filled,budget,m.selected);
}
export function layoutRoute(m,budget){
  const layouts=interpretations(m);
  for(const arrangement of layouts){
    if(arrangement.lower-1>budget)continue;
    const moves=realize(m,arrangement,budget);
    if(moves?.length)return {...arrangement,moves,options:layouts.length};
  }
}

export function accepts(m,filled,palette){
  for(const zone of m.zones){
    const local=[...filled].filter(p=>zone.has(p));
    if(local.length!==m.pattern.length)continue;
    const limits=cells=>{
      const xs=cells.map(p=>xy(m,p)[0]),ys=cells.map(p=>xy(m,p)[1]);
      return [Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)];
    };
    for(const [x,y,r,b] of [limits([...zone]),limits(local)]){
      if(r-x+1!==m.bounds[0]||b-y+1!==m.bounds[1])continue;
      if(m.pattern.every(t=>{
        const p=cell(m,x+t.i,y+t.j);
        return zone.has(p)&&filled.has(p)&&palette.get(signature(m,filled,p))===t.ink;
      }))return true;
    }
  }
  return false;
}
