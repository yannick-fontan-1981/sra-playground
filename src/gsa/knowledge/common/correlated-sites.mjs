// Candidate roles based on reuse of a pair of pigments in two different
// topological relations. Assess the visible marking independently from
// the effect later induced for an inscription.
import {by,contains,inside,unit,key} from '../../factors/scene.mjs';

const local=(s,regions)=>s.objects.filter(t=>regions.every(r=>!contains(r,t.p)));
export const middle=({x,y,a,b})=>[x+(a-1)/2,y+(b-1)/2];

function directed(u,v){
  if(u.shape!==v.shape||u.color===v.color)return;
  const x=Math.min(u.x,v.x),y=Math.min(u.y,v.y);
  const a=Math.max(u.r,v.r)-x+1,b=Math.max(u.s,v.s)-y+1;
  if(a*b!==u.area+v.area)return;
  const d=unit.findIndex(([dx,dy])=>dx*u.a===u.x-v.x&&dy*u.b===u.y-v.y);
  if(d>0)return {x,y,a,b,d};
}
function mouths(objects,o){
  // One open side gives the difference between a destination and a
  // fully enclosed token. Merely sharing an ink is insufficient.
  const candidates=[];
  for(const surround of objects){
    if(surround.rectangular)continue;
    for(const i of surround.neighbors){
      const core=o.get(i);
      if(!core?.rectangular||core.area+surround.area!==surround.a*surround.b||
        core.x<surround.x||core.y<surround.y||core.r>surround.r||core.s>surround.s)continue;
      const open=core.bbox.filter((v,j)=>v===surround.bbox[j]);
      if(open.length===1)candidates.push({surround,core});
    }
  }
  return candidates;
}
export function bearing(objects,g){
  if(!g.spend('links',objects.length*3+objects.reduce((s,t)=>s+t.neighbors.size,0)))return;
  const o=new Map(objects.map(v=>[v.i,v]));
  const goals=mouths(objects,o);
  const matches=[];
  if(!g.spend('comparisons',goals.length*objects.length))return;
  for(const {surround,core}of goals){
    for(const front of objects){
      if(!front.rectangular||front.color!==surround.color)continue;
      for(const i of front.neighbors){
        const tail=o.get(i);
        if(!tail||tail.i===core.i||tail.color!==core.color)continue;
        const body=directed(front,tail);
        if(body&&body.a<=core.a&&body.b<=core.b)
          matches.push({body,front:front.color,tail:tail.color,destination:core.bbox});
      }
    }
  }
  if(matches.length===1&&g.spend('formed',1,1))return matches[0];
}
export function matches(s,role,p){
  const [dx,dy]=unit[p.d];
  for(let j=0;j<p.b;j++)for(let i=0;i<p.a;i++){
    const lead=dx*(2*i+1-p.a)+dy*(2*j+1-p.b)>0;
    if(s.rows[p.y+j]?.[p.x+i]!== (lead?role.front:role.tail))return false;
  }
  return true;
}
function targets(objects,inks,g){
  const dots=objects.filter(o=>inks.has(o.color)&&o.rectangular);
  const seats=new Map();
  for(const group of by(dots,v=>v.kind).values()){
    if(group.length<4)continue;
    if(!g.spend('links',group.length**2*2))return;
    const support=new Set(group.map(o=>key([o.x,o.y])));
    for(const u of group)for(const v of group){
      if(u.r>=v.x||u.s>=v.y)continue;
      const a=v.r-u.x+1,b=v.s-u.y+1;
      if(!support.has(key([u.x,v.y]))||!support.has(key([v.x,u.y])))continue;
      const center=[(u.x+v.r)/2,(u.y+v.s)/2];
      const address=u.color+'/'+key(center);
      const item=seats.get(address)??{center,ink:u.color,layers:0,a,b};
      item.layers++;
      if(item.a*item.b>a*b)Object.assign(item,{a,b});
      seats.set(address,item);
    }
  }
  return [...seats.values()];
}
function locks(objects,inks,g){
  const locks=[];
  for(const rim of objects){
    if(!inks.has(rim.color)||rim.rectangular)continue;
    if(!g.spend('links',objects.length*2))return;
    const tag=objects.find(t=>t.rectangular&&inside(t.bbox,rim.bbox)&&t.area+rim.area===rim.a*rim.b);
    if(!tag)continue;
    const gates=objects.filter(o=>o.rectangular&&o.color===tag.color&&o!==tag);
    if(gates.length)locks.push({ink:rim.color,rim:rim.bbox,tag:tag.color,core:tag.p,
      gates:gates.map(t=>t.bbox)});
  }
  return locks;
}
export function sites(s,display,g){
  if(!g.spend('inspected',s.objects.length*(display.masks.length+1)))return;
  const objects=local(s,display.masks);
  const role=bearing(objects,g);
  if(!role)return;
  const inks=new Set(display.signs.flatMap(t=>t.inks));
  const seats=targets(objects,inks,g),barriers=locks(objects,inks,g);
  if(!seats||!barriers||barriers.length>24||!g.spend('constraints',s.all.length))return;
  const exterior=s.all.reduce((a,b)=>a.area>=b.area?a:b);
  return {role,seats,barriers,voidInk:exterior.color};
}
