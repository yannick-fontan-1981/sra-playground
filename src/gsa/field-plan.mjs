import { bestFirst } from './best-first.ts';
import { fieldKey, filled } from './coupling.mjs';

// Reverse relaxation. A pure push into a cell needs a free stance behind
// the previous cell. Coupled displacements may bypass that condition.
const unreachable=65535;
function distances(g,stances) {
  const {walls,w,h}=g;
  const offsets=[-w,w,-1,1];
  return Array.from({length:w*h},(_,start)=>{
    const q=[start],d=new Uint16Array(w*h).fill(unreachable);
    if(walls[start])return d;
    d[start]=0;
    for(let i=0;i<q.length;i++)for(const v of offsets){
      const n=q[i]+v;
      if(walls[n]||stances&&walls[n+v]||d[n]!==unreachable)continue;
      d[n]=d[q[i]]+1;
      q.push(n);
    }
    return d;
  });
}

// Match distinct destinations to objects, preserving the option to change
// state on the way. These penalties rank candidates, never award credit.
function assignment(m) {
  const {g,law,vectors}=m,{goals,walls}=g;
  const walk=distances(g,false),push=distances(g,true),axes=vectors.slice(0,4);
  const to={};
  for(const [c,r] of Object.entries(law)){
    to[c]=goals.flatMap(({k,c:t},i)=>
      t===Number(c)||t===r.effect||t===r.dark||t===r.pair?[{k,i,t}]:[]);
  }
  return s=>{
    let best=Infinity;
    const {p,c,a}=s;
    const access=[];
    function match(i,used,sum,near) {
      if(sum>=best)return;
      if(i===p.length){
        best=Math.min(best,sum===0?0:sum+Math.max(0,near-1)*0.65);
        return;
      }
      const pos=p[i],r=law[c[i]];
      for(const {k,t,i:j} of to[c[i]]){
        if(used&(1<<j))continue;
        const same=c[i]===t,placed=pos===k;
        const fit=same&&placed;
        let dist=r.push?push[k][pos]:walk[k][pos];
        if(dist===unreachable){
          if(!r.sync)continue;
          dist=walk[k][pos]+6;
        }
        const change=same?0:r.pair!=null?2:r.anchor||r.repel?0.1:0.6;
        const score=fit?0:dist+1.2+change;
        if(sum+score>=best)continue;
        let next=near;
        if(!fit){
          if(!same&&r.effect===t){
            access[i]??=vectors.some((_,d)=>m.lit(a,pos,d,p));
            if(access[i])next=0;
          }
          if(!placed){
            if(r.push){
              for(const v of axes)if(!walls[pos+v]&&!walls[pos-v]&&push[k][pos+v]<dist){
                next=Math.min(next,walk[a][pos-v]+1);
              }
            }else next=Math.min(next,walk[a][pos]);
          }else next=Math.min(next,walk[a][pos]/3);
        }
        match(i+1,used|1<<j,sum+score,next);
      }
    }
    match(0,0,0,19);
    return best;
  };
}

export function schedule(m,s,depth,options={}) {
  const {limit=90000,weight=3.5,turns=1,forbidden,controls}=options;
  const {g}=m;
  // Exact matching is exponential. Decline an open or oversized problem.
  if(!s.p.length||s.p.length!==g.goals.length||s.p.length>10)return;
  const cost=assignment(m);
  let expanded=0,forecasts=0,accepted=0;
  function rank({pose,spare}){
    if(spare&&spare.remaining--<=0)return;
    const estimate=cost(pose);
    if(!Number.isFinite(estimate))return;
    accepted++;
    return weight*estimate;
  }
  function expand({pose}) {
    const result=[],spare={remaining:turns};
    expanded++;
    const banned=forbidden?.get(fieldKey(pose));
    for(let t=0;t<5+m.vectors.length;t++){
      if(banned?.has(t)||controls&&!controls.has(t))continue;
      const next=m.step(pose,t);
      forecasts++;
      if(!next)continue;
      // Reserve a bounded number of anticipatory rotations with no
      // immediate effect. Keep all rotations that test a different effect.
      const silent=t>=5&&next.p.every((p,i)=>p===pose.p[i]&&next.c[i]===pose.c[i]);
      result.push({pose:{pose:next,spare:silent?spare:undefined},step:t,price:1});
    }
    return result;
  }
  const actions=bestFirst({pose:s},x=>fieldKey(x.pose),rank,x=>filled(g,x.pose),expand,depth,limit);
  const stats={expanded,forecasts,accepted,weight,turns,limit};
  if(!actions)return {stats};
  const frames=[];
  let x=s;
  for(const t of actions){
    x=m.step(x,t);
    frames.push(x);
  }
  if(!filled(g,x))throw Error('The projected endpoint changed during replay');
  return {stats,actions,frames};
}
