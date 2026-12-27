// Keep a token separate from a frame in the same ink. First join
// diagonal neighbours, then consider gaps up to the scale of a stroke.
import {by,inside,contains,taxicab} from './scene.mjs';
import {reduce,lattice} from './figures.mjs';
import {form,orient} from './orbits.mjs';

function blocks(s,parts){
  const open=new Set(parts);
  const groups=[];
  while(open.size){
    const seed=open.values().next().value,items=[seed];open.delete(seed);
    for(const u of items)for(const [x,y] of u.mask)for(const i of [-1,1])for(const j of [-1,1]){
      const v=s.label([x+u.x+i,y+u.y+j]);
      if(open.delete(v))items.push(v);
    }
    groups.push({...lattice(items),items});
  }
  return groups;
}
function close(a,b){
  const [x,y,r,d]=a.bbox,[u,v,k,l]=b.bbox;
  const dx=Math.max(u-r,x-k),dy=Math.max(v-d,y-l);
  return Math.min(dx,dy)<=0&&Math.max(dx,dy)<=1+Math.min(a.scale,b.scale);
}
export function componentWords(s,area=[0,0,s.w-1,s.h-1],ignore=[]){
  const [x,y,r,b]=area;
  const freq=new Map();
  for(let j=y;j<=b;j++)for(let i=x;i<=r;i++){
    const v=s.rows[j][i];freq.set(v,1+(freq.get(v)??0));
  }
  const base=[...freq].sort((a,b)=>b[1]-a[1])[0][0];
  const list=s.objects.filter(t=>t.color!==base&&t.x>=x&&t.y>=y&&t.r<=r&&t.s<=b&&
    !ignore.some(box=>contains(box,[t.x,t.y])&&contains(box,[t.r,t.s])));
  const out=[];
  for(const group of by(list,t=>t.color).values()){
    const pieces=blocks(s,group);
    const free=new Set(pieces.filter(u=>!pieces.some(v=>inside(v.bbox,u.bbox))));
    const seen=new Set();
    for(const t of pieces){
      if(seen.has(t))continue;
      const block=[t];seen.add(t);
      if(free.has(t))for(const u of block)for(const v of free){
        if(seen.has(v)||!close(u,v))continue;
        block.push(v);seen.add(v);
      }
      const a=reduce(block.flatMap(t=>t.items));if(!a)continue;
      const ink={...a,tokens:a.tokens.map(x=>+(x>=0))};
      const images=[0,3,5,6].map(d=>form(orient(ink,d)));
      out.push({...a,ink:t.items[0].color,form:images[0],orbit:images.sort()[0]});
    }
  }
  return out;
}

export function meters(s,peripheral=true,minimumScale=2){
  const groups=[];
  for(const axis of [0,1]){
    const d=axis^1;
    const rects=s.objects.filter(t=>t.rectangular&&(!peripheral||t.margin<t.scale)&&t.scale>=minimumScale);
    for(const line of by(rects,u=>u.a+'x'+u.b+'@'+u.p[d]).values()){
      if(line.length<3)continue;
      const order=line.sort((a,b)=>a.p[axis]-b.p[axis]);
      const deltas=order.slice(1).map((t,i)=>t.p[axis]-order[i].p[axis]);
      if(new Set(deltas).size>1)continue;
      groups.push({axis,order,area:order.map(t=>t.bbox)});
    }
  }
  return groups.sort((a,b)=>b.order.length-a.order.length);
}
// Keep a partly obscured figure that extends past an indicator. Only
// pieces lying entirely inside a mark are assigned to the scale.
export function figuresOn(s,area){
  const objects=componentWords(s,undefined,[...area,...meters(s).flatMap(m=>m.order.map(t=>t.bbox))]);
  const items=objects.filter(u=>!objects.some(v=>u!==v&&inside(v.bbox,u.bbox)));
  const emphasis=items.filter(v=>objects.some(u=>u!==v&&inside(v.bbox,u.bbox)&&
    taxicab(u.p,v.p)<=Math.max(v.scale,u.scale)));
  return {items,emphasis};
}
