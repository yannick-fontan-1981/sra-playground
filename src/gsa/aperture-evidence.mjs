import {viewOf,bodies} from './aperture-view.mjs';
import {Q,free} from './ballistic-links.mjs';
import {execute} from './ballistic-controls.mjs';

const ordered=a=>a.sort((p,q)=>p[0]-q[0]||p[1]-q[1]);
export const positions=(s,pose=s.bodies[0])=>[
  [Math.floor(pose.x/Q),Math.round(pose.y/Q)],...ordered(s.bodies.flatMap((b,i)=>
    i&&free(s,i)?[[Math.floor(b.x/Q),Math.floor(b.y/Q)]]:[]))];
export function projected(m,s,op){
  const path=[];
  const result=execute(m,s,op,(t,b)=>path.push(positions(t,b)));
  const v=result.s;
  return {...result,path,retained:positions(v),switches:[v.slot,v.endpoint,v.holding>0],
    services:[v.pressed,v.open]};
}
export function observed(m,rows){
  const g=viewOf(m,rows),{player,loads}=bodies(m,g);
  if(!player)return;
  const endpoint=[-1,-1];
  for(const [i,p] of m.panels.entries()){
    for(const [j,b] of m.buttons.entries()){
      let count=0;
      for(let t=p.a;t<p.b;t++)if((p.row?g[p.k][t]:g[t][p.k])===b.ink)count++;
      if(count>p.span/2)endpoint[j]=i;
    }
  }
  const light=m.indicators.map(([x,y])=>g[y][x]===m.signal);
  const gates=m.doors.map(t=>g[t.y][t.x]===m.signal||g[t.bottom-1][t.b-1]===m.signal);
  return {g,retained:[[player.x,player.y],...ordered(loads)],switches:[player.slot,endpoint,player.holding],
    services:[light,gates]};
}
export function filmEvidence(m,sequence,result){
  if(!result.path.length||!sequence?.length)return;
  const prefix=result.event==='place'?5:0;
  const material=sequence.slice(prefix,prefix+result.path.length);
  if(material.length<result.path.length)return;
  const sampled=[];
  for(const grid of material){
    const {player,loads}=bodies(m,viewOf(m,grid));
    if(!player)return;
    sampled.push([[player.x,player.y],...ordered(loads)]);
  }
  return sampled;
}
// An opening can reveal a second material in the same volume.
// Learn this from the opened view, never from a future observation.
export function underlying(m,v){
  let updated=false;
  for(const [j,door] of m.doors.entries()){
    if(!v.services[1][j])continue;
    let dots=0;
    for(let y=door.y;y<door.bottom;y++)for(let x=door.x;x<door.b;x++)
      if(v.g[y][x]===m.dot)dots++;
    if(dots<=1)continue;
    for(let y=door.y;y<door.bottom;y++)for(let x=door.x;x<door.b;x++){
      if(!m.solid[y*m.w+x])updated=true;
      m.solid[y*m.w+x]=1;
    }
  }
  return updated;
}
