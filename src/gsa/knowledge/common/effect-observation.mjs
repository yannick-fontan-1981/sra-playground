// Public component correspondences only. A unique surviving pattern is
// evidence of positional continuity. It does not prove object identity.
import {contains,vector,move,unit,at} from '../../factors/scene.mjs';

export const coincide=(p,q)=>p&&q&&p[0]===q[0]&&p[1]===q[1];
export function parallel(d,v){
  if(!move(d))return false;
  const [a,b]=unit[d];
  return a*v[0]+b*v[1]>0&&a*v[1]===b*v[0];
}
export function feature(t){
  return {at:t.p,box:t.bbox,point:t.point,area:t.area,kind:t.kind,
    copies:t.copies,equivalents:t.comparable};
}
export function relocate(t,s,g){
  if(!g.spend('links'))return;
  const same=s.kinds.get(t.kind);
  if(t.copies!==1||same?.length!==1)return null;
  const other=same[0];
  return {to:other.p,point:other.point,delta:vector(t.at,other.p)};
}
export function footprint(s,box,g){
  const [x,y,r,b]=box;
  if(x<0||y<0||r>=s.w||b>=s.h)return null;
  if(!g.spend('inspected',(r-x+1)*(b-y+1)))return;
  const unique=new Set();
  for(let j=y;j<=b;j++)for(let i=x;i<=r;i++)unique.add(s.rows[j][i]);
  return {tones:[...unique],uniform:unique.size===1};
}
export function translate([x,y,r,b],d,n=1){
  return [...at([x,y],d,n),...at([r,b],d,n)];
}
export function aperture(parts){
  return [Math.min(...parts.map(t=>t.box[0])),Math.min(...parts.map(t=>t.box[1])),
    Math.max(...parts.map(t=>t.box[2])),Math.max(...parts.map(t=>t.box[3]))];
}
// A control may land on a detail enclosed in a frame. A distinct
// enclosing contour is a transferable hypothesis only while unique.
export function contour(scene,p,g){
  if(!g.spend('inspected',scene.objects.length))return;
  let best;
  for(const t of scene.objects){
    if(!contains(t.bbox,p)||!t.bounded||t.area<2)continue;
    if(!best||t.area>best.area)best=t;
  }
  return best&&feature(best);
}
