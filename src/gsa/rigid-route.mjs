import {ascending} from './load-lattice.mjs';
export function interpretations(m){
  const candidates=[],goods=[...m.material.keys()];
  function match(i,pairs,spare){
    if(i===goods.length){
      const unused=[...m.supports.keys()].filter(k=>![...pairs.values()].includes(k));
      if(m.pivot!=null&&!unused.includes(m.pivot))return;
      for(const pivot of unused)for(const turn of m.turn?[m.turn]:[1,-1]){
        if(m.pivot!=null&&m.pivot!==pivot)continue;
        candidates.push({pairs,pivot,turn,spare});
      }
      return;
    }
    const ink=goods[i],known=m.pairs.get(ink);
    for(const [k,spots] of m.supports){
      if((known!=null&&known!==k)||[...pairs.values()].includes(k)||m.rejected.has(ink+'/'+k))continue;
      const extra=spots.length-m.material.get(ink).length;
      if(extra>=0)match(i+1,new Map([...pairs,[ink,k]]),spare+extra);
    }
  }
  match(0,new Map(),0);
  return candidates.sort((a,b)=>a.spare-b.spare);
}

export function rotation(m,cells,p,turn){
  return cells.map(q=>{
    const dx=(q%m.w)-(p%m.w),dy=Math.floor(q/m.w)-Math.floor(p/m.w);
    const x=p%m.w-turn*dy;
    return x<0||x>=m.w-1?-1:p+turn*(m.w*dx-dy);
  }).sort(ascending);
}
export const fits=(m,blocked,p,cells)=>m.walk.has(p)&&!blocked.has(p)&&
  cells.every(q=>m.walk.has(q)&&!blocked.has(q)&&q!==p);
export const supports=(m,h,ink,cells)=>cells.every(q=>m.inkAt.get(q)===h.pairs.get(ink));
export const occupied=(s,i)=>new Set(s.cargo.flatMap((t,j)=>i===j?[]:t.cells));
export function approach(m,s){
  const blocked=occupied(s,-1),paths=new Map([[s.p,'']]);
  for(const [p,path] of paths)for(let i=0;i<m.delta.length;i++){
    const q=p+m.delta[i];
    if(m.walk.has(q)&&!blocked.has(q)&&!paths.has(q))paths.set(q,path+(i+1));
  }
  return paths;
}
export function available(m,s,p){
  return s.cargo.flatMap((t,i)=>!t.fixed&&t.cells.some(q=>m.delta.includes(q-p))?[i]:[]);
}
const change=(s,i,cells,p,held,fixed=false)=>({p,held,
  cargo:s.cargo.map((t,j)=>i===j?{...t,cells,fixed}:t)});
export function advance(m,h,s,d){
  const i=s.held,step=m.delta[d-1];
  if(i<0){
    if(d===5){
      const adj=available(m,s,s.p);
      if(!adj.length)return;
      return {s:{...s,held:adj[0]},kind:'grasp',id:adj[0]};
    }
    if(!m.walk.has(s.p+step)||occupied(s,-1).has(s.p+step))return;
    return {s:{...s,p:s.p+step},kind:'walk'};
  }
  const {ink,cells}=s.cargo[i];
  if(d===5&&supports(m,h,ink,cells))return {s:change(s,i,cells,s.p,-1,true),kind:'deposit',id:i};
  if(d===5&&m.inkAt.get(s.p)!==h.pivot)return;
  const p=d===5?s.p:s.p+step;
  const next=d===5?rotation(m,cells,p,h.turn):cells.map(q=>q+step);
  if(!fits(m,occupied(s,i),p,next))return;
  return {s:change(s,i,next,p,i),kind:d===5?'pivot':'carry',id:i};
}

// A state contains the pose of the carrier AND the offsets of every
// carried cell. The path to a grasp is included in the same shortest-path
// search as its possible continuations. A nearer grasp can be unusable.
function outcomes(m,h,s,reach,i,limit){
  const blocked=occupied(s,i);
  const t=s.cargo[i],buckets=[],seen=new Map(),delivered=[];
  let waiting=0,low=0;
  const enqueue=(p,cells,path,grip)=>{
    if(path.length>=limit||!fits(m,blocked,p,cells))return;
    const key=p+'/'+cells;
    if(seen.get(key)<=path.length)return;
    seen.set(key,path.length);
    (buckets[path.length]??=[]).push({key,p,cells,path,grip});
    low=Math.min(low,path.length);waiting++;
  };
  if(s.held===i)enqueue(s.p,t.cells,'',null);
  else for(const [p,path] of reach){
    const adj=available(m,s,p);
    if(adj[0]===i&&adj.length===1)enqueue(p,t.cells,path+'5',p);
  }
  while(waiting){
    while(!buckets[low]?.length)low++;
    const {key,p,cells,path,grip}=buckets[low].pop();
    waiting--;
    if(seen.get(key)!==path.length)continue;
    const ready=supports(m,h,t.ink,cells);
    if(ready){
      const state=change(s,i,cells,p,-1,true);
      delivered.push({i,grip,p,cells,state,path:path+'5'});
    }else if(m.inkAt.get(p)===h.pivot){
      enqueue(p,rotation(m,cells,p,h.turn),path+'5',grip);
    }
    for(let j=0;j<m.delta.length;j++){
      const k=m.delta[j];
      enqueue(p+k,cells.map(v=>v+k),path+(j+1),grip);
    }
  }
  return delivered;
}
export const loadKey=s=>s.p+'|'+s.held+'|'+s.cargo.map(t=>(t.fixed?'+':'-')+t.cells).join('|');
function route(m,h,s,budget){
  const seen=new Map();
  let limit=budget+1,expanded=0,best;
  function visit(state,path,jobs){
    const remaining=state.cargo.filter(t=>!t.fixed).length;
    if(!remaining){limit=path.length;best={path,jobs};return}
    const key=loadKey(state);
    if(path.length+2*remaining-Number(state.held>=0)>=limit||seen.get(key)<=path.length||expanded>=2500)return;
    seen.set(key,path.length);expanded++;
    const reach=state.held===-1?approach(m,state):undefined;
    const options=[];
    for(const [i,t] of state.cargo.entries()){
      if(t.fixed||state.held>=0&&i!==state.held)continue;
      options.push(...outcomes(m,h,state,reach,i,limit-path.length));
    }
    options.sort((a,b)=>a.path.length-b.path.length);
    for(const {state:next,path:leg,...job} of options){
      if(path.length+leg.length>=limit)continue;
      if(!path.length&&m.forbidden.has(key+'/'+leg[0]))continue;
      visit(next,path+leg,[...jobs,{...job,cost:leg.length,choices:options.length}]);
    }
  }
  visit(s,'',[]);
  if(best)return {...best,h,expanded,steps:[...best.path].map(Number)};
}
export function deliveryRoute(m,s,budget){
  const fits=interpretations(m);
  for(const h of fits){
    const plan=route(m,h,s,budget);
    if(plan)return {...plan,alternatives:fits.length};
  }
}
