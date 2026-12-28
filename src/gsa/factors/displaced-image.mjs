// Render one hypothesis about visible transport. Fill departures
// together, then place arrivals together. Omit a hypothesis if its
// footprint is ambiguous, a substrate has no majority, or two bodies
// claim a sample. The pixels are predictions, never observations.
import {frequent} from './effects.mjs';
import {motionModels} from './supports.mjs';
import {summarize} from './scene-order.mjs';
import {key,taxicab} from './scene.mjs';

function background(histogram){
  const value=frequent(histogram);
  if(value==null)return;
  let all=0;
  for(const n of histogram.values())all+=n;
  if(2*histogram.get(value)>all)return value;
}
export function render(s,bodies,next){
  if(bodies.length!==next.length||!next.length)return;
  const rows=s.rows.map(r=>r.slice()),used=new Set();
  let moved=0;
  for(const [i,r]of bodies.entries()){
    if(!taxicab(r.t.p,next[i]))continue;
    const floor=background(r.observation?.floor);
    if(floor==null||r.t.ambiguous)return;
    moved++;
    for(const [x,y]of r.t.mask)rows[y+r.t.y][x+r.t.x]=floor;
  }
  if(!moved)return;
  for(const [i,{t}]of bodies.entries()){
    const dx=next[i][0]-t.p[0],dy=next[i][1]-t.p[1];
    for(const [a,b]of t.mask){
      const x=a+t.x+dx,y=b+t.y+dy;
      if(x<0||y<0||x>=s.w||y>=s.h||used.has(y*s.w+x))return;
      rows[y][x]=t.color;used.add(y*s.w+x);
    }
  }
  return rows;
}
export function forecast(e,s,bodies,options={}){
  if(!bodies.length||bodies.some(t=>!t.observation||!t.confidence))return;
  const models=motionModels(e,s,bodies,options);
  const start=bodies.map(r=>r.t.p);
  const cache=new Map();
  return d=>{
    if(cache.has(d))return cache.get(d);
    cache.set(d,undefined);
    if(!Number.isInteger(d)||d<1||d>4)return;
    const [a,b]=models.map(m=>m.project(start,d));
    if(!a||!b||a.state.some((p,i)=>key(p)!==key(b.state[i])))return;
    const rows=render(s,bodies,a.state);
    if(!rows)return;
    const claim={next:a.state,rows,uncertain:a.uncertain,features:summarize(rows)};
    cache.set(d,claim);
    return claim;
  };
}
