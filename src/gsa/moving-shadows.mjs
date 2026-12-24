import {extension} from './fan-motion.mjs';
import {bestFirst} from './best-first.ts';
import {pixel,around,sample} from './lit-maze.mjs';

export function roads(m,q){
  m.maps??=new Map();
  if(!m.maps.has(q)){
    const map=new Map([[q,[]]]);
    for(const [p,path] of map)for(const x of around(m,p))
      if(!map.has(x))map.set(x,path.concat(x));
    m.maps.set(q,map);
  }
  return m.maps.get(q);
}
export function crossing(m,q,path){
  let p=pixel(m,q);
  const points=[];
  for(const v of path){
    const x=pixel(m,v),d=(x-p)/m.pitch;
    for(let j=0;j<m.pitch;j++){p+=d;points.push(p)}
    if(v===m.goal)break;
  }
  return points;
}
export function footprint(m,field,p){
  for(let y=0;y<m.pitch;y++)
    for(let x=0;x<m.pitch;x++)if(field[p+m.W*y+x])return true;
  return false;
}
export function calendar(m){
  m.pos=m.start;m.time=0;m.history=[];m.until=0;
  m.forbidden=new Map();m.spans=new Map();m.timeline=new Map([[0,m.first]]);
  m.wait=20;m.extension=extension(m,0);
  return m;
}
export function atTime(m,t){
  return m.timeline.get(t)??(m.cycle?m.timeline.get(t%m.cycle):undefined);
}
export function conflict(m,p,t){
  const seen=atTime(m,t);
  if(m.forbidden.get(t)?.has(p))return true;
  return seen&&footprint(m,seen.danger,p);
}
export function witness(m,t,o){
  const prev=atTime(m,t);
  if(prev&&JSON.stringify(o.poses)!==JSON.stringify(prev.poses)){
    m.cycle=undefined;
    for(const time of m.timeline.keys())if(time>=t)m.timeline.delete(time);
    m.until=t-1;m.spans.clear();
  }
  m.timeline.set(t,o);
  m.until=Math.max(t,m.until);
}
export function period(m){
  if(m.cycle||m.until<8*m.pitch)return;
  const a=Array.from({length:m.until+1},(_,i)=>JSON.stringify(m.timeline.get(i)?.poses));
  for(let n=2*m.pitch;n<=m.until/2;n++){
    if(a[n]!==a[0]||!a.slice(0,n).some(v=>v!==a[0]))continue;
    if(a.slice(n).every((v,i)=>v===a[i%n])){
      m.cycle=n;return;
    }
  }
}
export function recordFilm(m,sequence,credit){
  const film=sequence??[];
  const flash=film.findIndex(r=>r.every(row=>row.every(v=>v===r[0][0])));
  const lost=flash>=0;
  const length=Math.max(0,lost?flash-5:credit?film.length-9:
    film.length-(m.projection.hold?2:1));
  const samples=[];
  for(let i=1;i<=length;i++)samples.push(sample(m,film[i]));
  return {lost,length,samples};
}
export function register(m,v){
  for(const [i,o] of v.samples.entries()){
    const t=m.time+1+i;
    witness(m,t,o);
    if(v.lost&&i+1===v.length){
      if(!m.forbidden.has(t))m.forbidden.set(t,new Set());
      const p=o.pos??m.projection.points[i];
      if(p!=null)m.forbidden.get(t).add(p);
    }
  }
  period(m);
  m.extension=extension(m,m.until);
  if(v.lost){m.time=0;m.pos=m.start;return}
  m.time+=v.length;
  m.pos=m.projection.target;
}

// Check every intermediate pixel against the full footprint. The
// unknown suffix is an experiment. No missing sample is a safe proof.
export function inspectPath(m,t,points){
  let observed=0;
  for(let i=0;i<points.length;i++){
    const z=conflict(m,points[i],t+i+1);
    if(z)return {observed,hit:i+1};
    if(z===false)observed++;
  }
  return {observed,hit:0};
}
export function pulse(m,q,t,to){
  const points=to===q?Array(m.wait).fill(pixel(m,q)):crossing(m,q,[to]);
  const {hit}=inspectPath(m,t,points);
  return hit?undefined:t+points.length;
}
export function anticipation(m,t,points){
  let loss=0;
  for(const [i,p] of points.entries()){
    const time=t+i+1;
    if(time<=m.until)continue;
    const sample=m.extension?.predicted.get(time);
    if(sample&&footprint(m,sample.danger,p))
      loss=Math.max(loss,Math.max(1,3*m.pitch-(time-m.until)));
  }
  return loss;
}
export function route(m,left,start=m.pos,time=m.time){
  const reverse=roads(m,m.goal);
  if(!reverse.has(start))return;
  const path=bestFirst({q:start,t:time},s=>s.t*m.w*m.h+s.q,
    s=>reverse.get(s.q).length,
    s=>s.q===m.goal,s=>{
      const a=[];
      for(const q of [...around(m,s.q),s.q]){
        const t=pulse(m,s.q,s.t,q);
        if(t==null)continue;
        const future=t>m.until?(q===s.q?Array(m.wait).fill(pixel(m,q)):crossing(m,s.q,[q])):[];
        const risk=anticipation(m,s.t,future);
        a.push({pose:{q,t},price:1+risk,step:q});
      }
      return a;
    },Math.min(160,Math.max(left*4,reverse.get(start).length+24)),60000);
  if(!path)return;
  return compress(m,path,start,time);
}
// Minimize decisions over a fixed time schedule. A different path with
// the same endpoints is admissible only if every new exposure is known.
export function compress(m,path,start,time=0){
  const rows=[start,...path],t=[time],ways=[];
  for(let i=0;i<path.length;i++)t.push(t[i]+(rows[i]===path[i]?m.wait:m.pitch));
  ways[path.length]=[];
  for(let i=path.length-1;i>=0;i--){
    const q=rows[i];
    if(path[i]===q){ways[i]=[{hold:true,target:q},...ways[i+1]];continue}
    const tree=roads(m,q);
    for(let j=i+1;j<=path.length&&rows[j]!==rows[j-1];j++){
      const other=tree.get(rows[j]);
      if(other?.length!==j-i)break;
      if(ways[i]&&ways[i].length<=ways[j].length)continue;
      if(other.some((v,k)=>v!==path[i+k])){
        if(t[j]>m.until||other.slice(0,-1).includes(m.goal))continue;
        const points=crossing(m,q,other);
        if(inspectPath(m,t[i],points).observed!==points.length)continue;
      }
      ways[i]=[{target:rows[j],hold:false},...ways[j]];
    }
  }
  return ways[0];
}
