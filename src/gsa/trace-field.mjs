import {orientations} from './visual-axes.mjs';
import {components} from './terrain-panel.mjs';

const counts=values=>{
  const freq=new Map();
  for(const v of values)freq.set(v,(freq.get(v)??0)+1);
  return [...freq].sort((a,b)=>b[1]-a[1]);
};
const rim=[[-1,-1],[0,-1],[1,-1],[-1,0],[1,0],[-1,1],[0,1],[1,1]];
const bounds=(a,x,y)=>x>=a.x&&x<a.x+a.w&&y>=a.y&&y<a.y+a.h;
export const key=(x,y)=>x+1024*y;
export function marker(m,g){
  for(let y=0;y<m.h;y++){
    const x=g[y].indexOf(m.white);
    if(x>=0)return [x,y];
  }
}
function targets(g,rimInk){
  const out=[];
  for(let y=1;y<g.length-1;y++)for(let x=1;x<g[0].length-1;x++){
    if(g[y][x]===rimInk)continue;
    const amount=rim.reduce((n,[i,j])=>n+(g[y+j][x+i]===rimInk),0);
    if(amount>=6)out.push({x,y,ink:amount===8?g[y][x]:undefined});
  }
  return out;
}
export function refresh(m,g){
  let changed=false;
  for(const t of m.marks)if(t.ink==null&&rim.every(([x,y])=>g[y+t.y][x+t.x]===m.outline)){
    t.ink=g[t.y][t.x];changed=true;
  }
  return changed;
}

export function lines(a){
  const {kind,x,y,w,h}=a;
  if(kind==='rect')return [[x,y,x+w,y],[x,y+h,x+w,y+h],[x,y,x,y+h],[x+w,y,x+w,y+h]];
  if(kind==='diamond')return [[x-w,y,x,y-h],[x,y-h,x+w,y],[x+w,y,x,y+h],[x,y+h,x-w,y]];
  if(kind==='slash')return [[x-w,y-w,x+w,y+w],[x-w,y+w,x+w,y-w]];
  const out=[];
  if(w)out.push([x-w,a.row,x+w,a.row]);
  if(h)out.push([a.col,y-h,a.col,y+h]);
  return out;
}
export function pixels(a){
  const out=new Set();
  for(const [x,y,u,v] of lines(a)){
    const n=Math.max(Math.abs(u-x),Math.abs(v-y));
    for(let i=0;i<=n;i++)out.add(key(x+Math.sign(u-x)*i,y+Math.sign(v-y)*i));
  }
  return out;
}
function fit(m,ink,points,field){
  const hits=new Set(points),available=new Set(points);
  const candidates=[];
  function propose(kind,x,y,w,h){
    if(Math.max(w,h)<m.unit*2||kind==='rect'&&(x<w||y<h||x+w>=m.w||y+h>=m.h))return;
    const item=kind==='rect'?{kind,x:x-w,y:y-h,w:w*2,h:h*2,ink}:
      {kind,x,y,w,h,col:x,row:y,ink};
    const mask=pixels(item);
    let overlap=0;
    for(const p of mask)if(hits.has(p))overlap++;
    if(overlap<mask.size*.55)return;
    candidates.push({item,mask,overlap});
  }
  const at=(x,y)=>hits.has(key(x,y))||field.get(key(x,y))===m.white;
  for(let y=m.originY;y<m.h;y+=m.unit)for(let x=m.originX;x<m.w;x+=m.unit){
    if(at(x,y)){
      function radius(i,j){
        let t=0;
        while(t<Math.max(m.w,m.h)&&
          (at(x+i*(t+1),y+j*(t+1))||at(x-i*(t+1),y-j*(t+1))))t++;
        return t;
      }
      const rx=radius(1,0),ry=radius(0,1);
      const r=Math.min(radius(1,1),radius(1,-1));
      if(rx>=m.unit*2||ry>=m.unit*2)
        propose('cross',x,y,rx>=m.unit*2?rx:0,ry>=m.unit*2?ry:0);
      if(r>=m.unit*2)propose('slash',x,y,r,r);
    }
    for(let r=2*m.unit;r<=Math.min(m.w,m.h)/2;r+=m.unit){
      if(x<r||y<r||x+r>=m.w||y+r>=m.h)break;
      if(at(x,y-r)&&at(x,y+r)||at(x-r,y)&&at(x+r,y)){
        propose('diamond',x,y,r,r);propose('rect',x,y,r,r);
      }
    }
  }
  const out=[];
  while(available.size>m.unit){
    let best,score=0;
    for(const a of candidates){
      let n=0;
      for(const p of a.mask)if(available.has(p))n++;
      const value=n-(a.mask.size-a.overlap)*.65;
      if(value>score){best=a;score=value}
    }
    if(!best||score<m.unit*2)return;
    out.push(best.item);
    for(const p of best.mask)available.delete(p);
  }
  return out;
}

export function focusPoint(a,reverse=false){
  if(a.kind!=='rect')return [a.x,a.y];
  return [a.x+(reverse?Math.floor:Math.ceil)(a.w/2),a.y+Math.ceil(a.h/2)];
}
function study({basis,axes,local},prior){
  const gauge=local.at(-1)[0];
  if(!local.at(-1).every(c=>c===gauge))return;
  const g=local.slice(0,-1),h=g.length,w=g[0].length;
  const hist=counts(g.flat()),floor=hist[0][0];
  if(gauge===floor||prior.floor!=null&&prior.floor!==floor)return;
  const unique=hist.filter(([,n])=>n===1);
  if(unique.length!==1)return;
  const white=unique[0][0];
  const cs=components(g);
  const squares=cs.filter(t=>t.w===t.h&&t.w>=3&&!t.rectangular&&t.ink!==floor);
  const glyphs=squares.filter(t=>t.w===3&&t.area===8);
  if(glyphs.length<2)return;
  const outline=counts(glyphs.map(t=>t.ink))[0][0];
  const marks=targets(g,outline);
  if(marks.length<2||marks.some(t=>t.ink===floor))return;
  const unit=glyphs[0].w;
  const blocks=[],sources=[];
  for(const t of squares)if(t.w>unit&&t.ink!==outline&&t.area>=4*(t.w-1)){
    const inner=g.slice(t.y+1,t.y+t.h-1).flatMap(row=>row.slice(t.x+1,t.x+t.w-1));
    if(g[t.cy][t.cx]===floor&&inner.includes(t.ink))blocks.push(t);
    else if(t.area===4*(t.w-1)&&inner.every(c=>c===inner[0])&&inner[0]!==floor)
      sources.push({...t,colour:g[t.cy][t.cx]});
  }
  for(const t of cs)if((!t.x||t.x+t.w===w)&&t.w<t.h&&
      sources.some(u=>u.ink===t.ink&&u.h===t.h)){
    const x=t.x===0?0:w-1;
    sources.push({...t,colour:g[t.cy][x]});
  }
  const m={axes,basis,w,h,white,outline,unit,marks,blocks,sources,floor,reverse:prior.reverse};
  const cursor=marker(m,g);
  if(!cursor)return;
  m.originX=cursor[0]%unit;m.originY=cursor[1]%unit;
  const byInk=new Map(),field=new Map();
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const v=g[y][x];
    if(v===floor||v===outline||blocks.some(t=>bounds(t,x,y))||sources.some(t=>bounds(t,x,y)))continue;
    if(marks.some(t=>t.x===x&&t.y===y&&t.ink!=null))continue;
    field.set(key(x,y),v);
    if(v===white)continue;
    if(!byInk.has(v))byInk.set(v,[]);
    byInk.get(v).push(key(x,y));
  }
  const parts=[];
  for(const [c,a] of byInk)if(a.length>unit*2){
    const items=fit(m,c,a,field);
    if(!items)return;
    parts.push(...items);
  }
  if(!parts.length||parts.length>marks.length)return;
  const focus=parts.findIndex(a=>focusPoint(a).join()===cursor.join());
  if(focus<0)return;
  m.s={parts,focus};
  return m;
}
export function traceField(rows,prior={}){
  for(const v of orientations(rows,prior.basis)){
    const m=study(v,prior);
    if(m)return m;
  }
}
