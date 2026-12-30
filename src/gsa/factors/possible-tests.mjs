// Nominate actions without access to a solution, outcome or other scene.
import {key,taxicab} from './scene.mjs';

export function possibleTests(s,menu,maxPoints=8){
  const choices=[...new Set(menu.filter(d=>Number.isInteger(d)&&d>=1&&d<=5))].map(d=>({d}));
  if(!menu.includes(6)||maxPoints<1)return choices;
  const used=new Set(),seen=new Set(),points=[];
  const pool=s.objects.filter(t=>t.point).map(t=>({t,d:s.w+s.h}));
  while(points.length<maxPoints){
    let best,quality=-Infinity;
    for(const a of pool){
      const t=a.t;
      if(seen.has(key(t.point)))continue;
      const q=2*Number(!used.has(t.kind))+1/t.copies+a.d/(s.w+s.h);
      if(q>quality){quality=q;best=t}
    }
    if(!best)break;
    used.add(best.kind);seen.add(key(best.point));points.push(best.point);
    for(const a of pool)a.d=Math.min(a.d,taxicab(a.t.point,best.point));
  }
  if(!points.length)points.push([Math.floor(s.w/2),Math.floor(s.h/2)]);
  for(const p of points)choices.push({d:6,p});
  return choices;
}
