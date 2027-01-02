// A family of repeated full tiles can mark the *complement* of a useful
// surface. Recover the quotient of its translations instead of assuming
// that the pitch of a tile or an axis of the image is a possible step.
import {key,at} from '../../factors/scene.mjs';
import {coordinates,intervals} from './affine-frames.mjs';

export function partition(points,basis,g){
  const classes=[],seen=new Set();
  if(!g.spend('links',points.length))return;
  for(const p of points){
    if(!g.spend('comparisons',classes.length*2))return;
    if(seen.has(key(p)))return;
    seen.add(key(p));
    const row=classes.find(c=>coordinates(c.origin,basis,p));
    if(row)row.points.push(p);
    else classes.push({origin:p,points:[p]});
  }
  return classes;
}

function covers(marks,size,g){
  const [w,h]=size;
  const xs=marks.map(p=>p[0]),ys=marks.map(p=>p[1]);
  const x=Math.min(...xs),y=Math.min(...ys);
  const limits=[Math.max(...xs),Math.max(...ys)];
  const n=1+(limits[0]-x)/w,m=1+(limits[1]-y)/h;
  if(!Number.isInteger(n)||!Number.isInteger(m)||n<2||m<2||n*m>256||n*m<=marks.length)return [];
  if(!g.spend('constraints',n*m+4*marks.length))return [];
  if(marks.some(p=>(p[0]-x)%w||(p[1]-y)%h))return [];
  const strides=intervals(marks,g);
  const cells=Array.from({length:n*m},(_,i)=>[x+(i%n)*w,y+Math.floor(i/n)*h]);
  const filled=new Set(marks.map(key)),seen=new Set(),result=[];
  for(const [j,u]of strides.entries())for(const v of strides.slice(0,j)){
    const basis=[v.v,u.v],[[a,b],[c,d]]=basis;
    const volume=Math.abs(a*d-b*c)/(w*h);
    if(!Number.isSafeInteger(volume)||volume<2||volume>cells.length/2)continue;
    if(!g.spend('inspected',2*marks.length+2))return [];
    if(!marks.every(p=>coordinates(marks[0],basis,p)))continue;
    const classes=partition(cells,basis,g);
    if(!classes)return [];
    const reference=classes.find(k=>filled.has(key(k.origin)));
    if(!reference||reference.points.length!==filled.size)continue;
    for(const other of classes){
      if(other===reference||other.points.length<3)continue;
      const id=key(other.origin);
      if(seen.has(id))continue;
      if(!g.spend('links',other.points.length*4,1))return [];
      const active=new Set(other.points.map(key));
      if(!basis.every(v=>other.points.some(p=>active.has(key(at(p,v))))))continue;
      seen.add(id);
      result.push({basis,sites:other.points,units:volume,extent:[x,y,...limits],
        reference:reference.points,size,physical:[[w,0],[0,h]]});
    }
  }
  return result;
}

export function grounds(scene,g){
  const results=[];
  if(!g.spend('inspected',scene.kinds.size))return [];
  for(const rows of scene.kinds.values()){
    const {a,b,color,rectangular}=rows[0];
    if(!rectangular||a<2||b<2||rows.length<4||rows.length>256)continue;
    if(!g.spend('inspected',rows.length))return [];
    const out=covers(rows.map(t=>t.p),[a,b],g);
    for(const item of out)results.push({...item,marker:color});
  }
  return g.stats.cuts.length?[]:results;
}
