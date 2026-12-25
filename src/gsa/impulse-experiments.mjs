import {xy,centre,dirs,readClocks} from './fitted-bodies.mjs';
import {board} from './terrain-panel.mjs';
import {hit,voluntary,project} from './impulse-dynamics.mjs';
import {distance} from './impulse-access.mjs';

export function positions(m,s,ids){
  return ids.flatMap(i=>m.parts[i].mask.map(v=>s.p[i]+v)).sort((a,b)=>a-b);
}
export function sight(m,g){
  const drivers=[],loads=[],pumps=[];
  const passive=m.loads.map(i=>m.parts[i].ink);
  for(let q=0;q<m.tiles.length;q++)if(m.tiles[q]){
    const [x,y]=xy(m,q);
    const patch=g.slice(y,y+m.pitch).flatMap(r=>r.slice(x,x+m.pitch));
    if(patch.includes(m.ring))drivers.push(q);
    if(passive.includes(patch[0]))loads.push(q);
    if(patch.includes(m.base)||patch.includes(m.charge))pumps.push(q);
  }
  return {drivers,loads,pumps};
}
export function badge(m,g,s){
  return m.drivers.filter(i=>{
    const [x,y]=centre(m,m.parts[i],s.p[i]);
    return g[y]?.[x]===m.lit;
  });
}
function trackStroke(m,s,i,film){
  const a=m.parts[i];
  let result=0;
  for(const r of film){
    const g=board(m,r);
    let n=0;
    for(;n<Math.max(m.w,m.h);n++){
      const q=s.p[i]+m.delta[a.d]*(n+1);
      if(!a.space[q])break;
      const [x,y]=xy(m,q);
      if(!g.slice(y,y+a.period).every(row=>row.slice(x,x+a.period).every(c=>c===m.charge)))break;
    }
    result=Math.max(result,n);
  }
  return result;
}

// Select a contact from which a second, currently unreachable compartment
// can be illuminated. No presumed speed or flight length enters this step.
function across(m,s){
  const trials=[];
  for(const i of m.drivers)for(const j of m.drivers)if(j!==i){
    const a=m.parts[i],b=m.parts[j],p=s.p[i];
    for(const d of dirs){
      const v=m.delta[d];
      let q=p,n=0;
      while(a.space[q+v]===1&&hit(m,s,i,q+v)===-1){q+=v;n++}
      if(hit(m,s,i,q+v)!==j)continue;
      for(let t=s.p[j]+v;b.space[t];t+=v){
        if(b.zone[t]&&b.zone[t]!==b.zone[s.p[j]]&&b.goals.some(g=>b.zone[t]===b.zone[g])){
          trials.push({i,j,d,n});break;
        }
      }
    }
  }
  return trials.sort((a,b)=>a.n-b.n)[0];
}
export function experiment(m){
  const {s}=m;
  if(!m.reach){
    const t=across(m,s);
    if(!t)return;
    if(m.initial||t.i!==s.focus)return {op:5+t.i,why:'assign',...t};
    return {op:t.d,why:t.n?'approach':'measure',...t};
  }
  if(m.pumps.length&&(!m.stroke||m.pumps.some(i=>!m.parts[i].d))){
    const candidates=[];
    for(const op of dirs){
      const z=voluntary(m,s,op);
      if(z?.manual!=='stride')continue;
      const p=z.s.p[s.focus];
      const dist=Math.min(...m.pumps.map(i=>distance(m,p,s.p[i])));
      candidates.push({op,z,why:'clock',dist});
    }
    return candidates.sort((a,b)=>a.dist-b.dist)[0];
  }
}

export function measure(m,trial,v,next){
  const {why,j,d,z}=trial;
  if(why==='assign'){
    const [x,y]=centre(m,m.parts[trial.i],m.s.p[trial.i]);
    const observed=v.g[y][x];
    if(observed===m.dim)[m.lit,m.dim]=[m.dim,m.lit];
    m.initial=false;
  }
  if(why==='measure'){
    const u=m.s.p[j],delta=m.delta[d];
    for(let k=1;k<=Math.max(m.w,m.h);k++){
      const p=project(m,m.s,j,d,k);
      if(p==null)break;
      const t={...m.s,p:m.s.p.with(j,p)};
      if(v.drivers.join()!==positions(m,t,m.drivers).join())continue;
      if(p-u!==k*delta||!m.parts[j].space[p+delta]||m.parts[j].space[p-delta]!==1)return;
      m.reach=k;
      return t;
    }
    return;
  }
  if(why==='clock'){
    if(m.charge==null){
      const {pitch}=m;
      const [x,y]=xy(m,z.s.p[m.pumps[0]]);
      m.charge=v.g.slice(y,y+pitch).flatMap(r=>r.slice(x,x+pitch)).find(c=>c!==m.base);
    }
    const clocks=readClocks(m,v.g,z.s);
    for(const [r,i] of m.pumps.entries()){
      const a=m.parts[i];
      if(clocks[r]?.d)a.d=clocks[r].d;
      if(clocks[r]?.tick===0&&a.d&&!m.stroke){
        const n=trackStroke(m,z.s,i,next.film??[]);
        if(n)m.stroke=n;
      }
    }
  }
  return z?.s;
}
