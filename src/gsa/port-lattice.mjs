import {orientations} from './visual-axes.mjs';

const order=(a,b)=>a-b;
const count=values=>{
  const h=new Map();
  for(const c of values)h.set(c,(h.get(c)??0)+1);
  return [...h].sort((a,b)=>b[1]-a[1]);
};
function clusters(m,keys){
  const left=new Set(keys),out=[];
  for(const p of left){
    const g=[p];left.delete(p);
    for(const q of g)for(const d of [-1,1,-m.w,m.w]){
      if(d===-1&&q%m.w===0||d===1&&q%m.w===m.w-1)continue;
      if(left.delete(q+d))g.push(q+d);
    }
    out.push(g.sort(order));
  }
  return out;
}
export function body(x,y,cells,seen=true){
  const ports=cells.filter(t=>t[2]==='port');
  const handle=cells.find(t=>t[2]==='handle');
  return {x,y,cells,ports,handle,seen,w:1+Math.max(...cells.map(t=>t[0])),h:1+Math.max(...cells.map(t=>t[1]))};
}
// The local shape control and the global operate command both advance
// a reversible sequence. Only traverse forms that have been observed.
export function learnedForm(p,reading){
  const prior=p.morph?.forms??[p];
  const forms=prior.concat([reading]);
  return {...reading,morph:{forms,index:forms.length-1,increment:reading.handle?1:-1,closed:!reading.handle}};
}
export function nextForm(p){
  if(!p.morph)return;
  const {forms,index,increment,closed}=p.morph;
  const i=index+increment;
  if(!forms[i])return;
  const next=i===0?1:closed&&i===forms.length-1?-1:increment;
  return {...forms[i],x:p.x,y:p.y,morph:{forms,index:i,increment:next,closed}};
}
export const at=(m,p,[x,y])=>p.x+x+(p.y+y)*m.w;
export const pixels=(m,p)=>p.cells.map(q=>at(m,p,q));
export const occupied=(m,parts)=>[...new Set(parts.flatMap(p=>pixels(m,p)))].sort(order);
export const portKey=(m,p)=>p.ports.map(q=>at(m,p,q)).sort(order);
export function articulate(m,v,keys){
  const inks=count(keys.map(q=>v.get(q)));
  const x=Math.min(...keys.map(q=>q%m.w)),y=Math.min(...keys.map(q=>Math.floor(q/m.w)));
  const seen=inks.some(([c])=>c===m.marker);
  const main=inks.find(([c])=>c!==m.marker)?.[0];
  const cells=keys.map(q=>[q%m.w-x,Math.floor(q/m.w)-y,
    !seen?'unknown':v.get(q)===m.marker?'port':v.get(q)===main?'solid':'handle']);
  const piece=body(x,y,cells,seen);
  piece.ink=main;
  return piece;
}
export function inked(m,rows){
  const g=orientations(rows,m.basis).next().value.local,v=new Map();
  const {w,h,pitch,ox,oy}=m;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const color=g[oy+y*pitch][ox+x*pitch];
    if(color!==m.air)v.set(y*w+x,color);
  }
  return v;
}
export const pointAt=(m,q)=>m.point([m.ox+(q%m.w)*m.pitch+(m.pitch>>1),
  m.oy+Math.floor(q/m.w)*m.pitch+(m.pitch>>1)]);
export function address(m,{x,y}){
  if(m.basis.swap)[x,y]=[y,x];
  if(m.basis.reverseX)x=m.W-1-x;
  if(m.basis.reverseY)y=m.H-1-y;
  return Math.floor((x-m.ox)/m.pitch)+Math.floor((y-m.oy)/m.pitch)*m.w;
}
const gcd=(a,b)=>b?gcd(b,a%b):a;
// A marginal gauge fixes the vertical axis, leaving a reflection
// ambiguous. A quarter-turn identifies both its sign and the fixed
// corner. Re-express the entire history in the corrected coordinates.
export function exchangeSide(m,rows,parts){
  const basis={...m.basis,reverseX:!m.basis.reverseX};
  const {point,axes}=orientations(rows,basis).next().value;
  const exchange=p=>({...body(m.w-p.x-p.w,p.y,p.cells.map(([x,y,c])=>[p.w-1-x,y,c]),p.seen),ink:p.ink,
    ...(p.morph?{morph:{...p.morph,forms:p.morph.forms.map(exchange)}}:{})});
  for(const item of m.history)item.parts=item.parts.map(exchange);
  Object.assign(m,{basis,point,axes,parts:parts.map(exchange)});
  m.v=inked(m,rows);
}
export function interfaces(rows,prior={}){
  for(const {local:g,basis,axes,point} of orientations(rows)){
    if(prior.reverseX!=null&&basis.reverseX!==prior.reverseX)continue;
    const W=g[0].length,H=g.length,air=g[0][0];
    const x0=g[0].findIndex(c=>c!==air),x1=g[0].findLastIndex(c=>c!==air);
    if(x0<1||x0+x1!==W-1||x1-x0<W/4||g[0].slice(x0,x1+1).some(c=>c!==g[0][x0]))continue;
    const bar=g[0][x0];
    let pitch=0,bx,by,filled=0;
    for(let y=1;y<H;y++)for(let x=0;x<W;){
      const a=x,c=g[y][x++];
      while(x<W&&g[y][x]===c)x++;
      if(c!==air){pitch=gcd(x-a,pitch);bx??=a;by??=y;filled+=x-a}
    }
    if(pitch<2||pitch>W/6||filled%(pitch*pitch))continue;
    const ox=bx%pitch,oy=by%pitch,w=Math.floor((W-ox)/pitch),h=Math.floor((H-oy)/pitch);
    const m={basis,axes,point,air,bar,W,H,ox,oy,pitch,w,h};
    const v=inked(m,rows);
    if(v.size*pitch*pitch!==filled)continue;
    const groups=clusters(m,v.keys());
    if(groups.length<2||groups.length>9||groups.some(t=>t.length<3))continue;
    const hidden=groups.some(g=>g.every(q=>v.get(q)===bar));
    const terms=count(v.values()).filter(([c,n])=>c!==bar&&n>=2&&
      groups.some(g=>g.filter(q=>v.get(q)===c).length>=2)&&
      clusters(m,[...v.keys()].filter(q=>v.get(q)===c)).every(g=>g.length===1));
    m.marker=terms.find(([c])=>c===prior.marker)?.[0]??terms[0]?.[0];
    if(m.marker==null)continue;
    const parts=groups.map(g=>articulate(m,v,g));
    if(parts.some(p=>p.seen&&(p.ports.length<2||p.cells.filter(t=>t[2]==='handle').length>1)))continue;
    if(!hidden&&parts.some(p=>!p.seen)||hidden&&parts.filter(p=>p.seen).length!==1)continue;
    const active=parts.findIndex(p=>hidden?p.seen:p.ink===prior.selector);
    return {...m,parts,active,hidden,selector:prior.selector,spin:prior.spin??1,v,history:[]};
  }
}
