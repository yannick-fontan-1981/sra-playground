import {orientations} from './visual-axes.mjs';
import {components} from './terrain-panel.mjs';
import {range} from './law-program.mjs';

const mode=a=>{
  const h=new Map();
  for(const v of a)h.set(v,(h.get(v)??0)+1);
  return [...h].sort((a,b)=>b[1]-a[1])[0]?.[0];
};
const within=(a,x,y)=>x>=a.x&&y>=a.y&&x<a.x+a.w&&y<a.y+a.h;
const cover=(r,t)=>t.x>=r.x&&t.y>=r.y&&t.x+t.w<=r.x+r.w&&t.y+t.h<=r.y+r.h;
const square=(x,y,n)=>({x,y,w:n,h:n});
export const corners=(g,x,y,n)=>[g[y]?.[x],g[y]?.[x+n-1],g[y+n-1]?.[x],g[y+n-1]?.[x+n-1]];
export const xyCells=(x,y,w,h=w)=>range(h).flatMap(j=>range(w).map(i=>[x+i,y+j]));
export function register(m,g){
  return m.pads.reduce((code,[x,y],i)=>code|(g[y][x]===m.charge?1<<i:0),0);
}
export const countGauge=(m,g)=>g.filter(r=>r.at(-1)===m.charge).length;
function controls(g,cs){
  const panels=cs.filter(q=>q.w===q.h&&q.w>=5&&!q.rectangular);
  for(const pad of panels){
    const boxes=cs.filter(q=>q.w===q.h&&q.rectangular&&cover(pad,q));
    const n=Math.sqrt(boxes.length);
    if(n<2||!Number.isInteger(n)||n*n>20||boxes.some(t=>t.w!==boxes[0].w))continue;
    const xs=[...new Set(boxes.map(t=>t.cx))].sort((a,b)=>a-b);
    const ys=[...new Set(boxes.map(t=>t.cy))].sort((a,b)=>a-b);
    if(xs.length!==n||ys.length!==n)continue;
    const pads=ys.flatMap(y=>xs.map(x=>[x,y]));
    const refs=panels.filter(t=>t.ink===pad.ink&&t.w<pad.w&&t.area===4*(t.w-1));
    if(!refs.length)continue;
    const cards=[];
    for(const r of refs){
      const start=r.w-2,step=(start+1)/n,side=step-1;
      if(!Number.isInteger(step)||side<1)continue;
      const field=mode(xyCells(r.x+1,r.y+1,start).map(([x,y])=>g[y][x]));
      const cells=range(n*n).map(i=>g[r.y+1+Math.floor(i/n)*step][r.x+1+i%n*step]);
      const inks=[...new Set(cells.filter(c=>c!==field))];
      if(inks.length!==1)continue;
      const mask=cells.reduce((code,c,i)=>code|(c!==field?1<<i:0),0);
      cards.push({r,ink:inks[0],field,mask});
    }
    if(cards.length&&cards.every(a=>a.field===cards[0].field))
      return {cards,pad,pads,quantum:xs[1]-xs[0],floor:cards[0].field};
  }
}
function faces(m,g,x,y,n){
  const front=m.front,back=m.back;
  const row=g[y];
  if(row[x]!==front&&row[x]!==back)return;
  if(within(m.exit,x,y))return;
  const d=row[x]===front?(row[x+n-1]===front?1:3):(row[x+n-1]===back?2:4);
  for(let i=0;i<n;i++)for(let j=0;j<n;j++){
    const on=d===1?2*i<n:d===2?2*i>=n:d===3?2*j<n:2*j>=n;
    if(g[y+i]?.[x+j]!==(on?front:back))return;
  }
  return {x,y,n,d};
}
export function actor(m,g){
  for(const n of [m.unit,m.unit/2]){
    for(let y=0;y<=m.h-n;y++)for(let x=0;x<=m.w-n;x++){
      if(g[y][x]!==m.front&&g[y][x]!==m.back||within(m.exit,x,y))continue;
      const a=faces(m,g,x,y,n);
      if(a)return a;
    }
  }
}
function exit(m,g,cs){
  for(const t of cs)if(t.rectangular&&t.w===t.h&&t.w>=2&&t.w%2===0&&
      t.ink!==m.floor&&t.ink!==m.void&&!m.cards.some(c=>cover(c.r,t))&&!cover(m.pad,t)){
    const r=cs.find(q=>q.ink!==m.floor&&q.ink!==m.void&&q.ink!==t.ink&&cover(q,t)&&
      !q.rectangular&&q.area===3*t.w+2&&q.w+q.h===2*t.w+3);
    if(!r)continue;
    Object.assign(m,{exit:r,goal:square(t.x,t.y,t.w),front:r.ink,back:t.ink,unit:t.w});
    const a=actor(m,g);
    if(a)return a;
  }
}
function station(m,g,card){
  const stops=[],gates=[],n=m.unit;
  for(let y=0;y<=m.h-n;y++)for(let x=0;x<=m.w-n;x++)if(
    g[y][x]===card.ink&&corners(g,x,y,n).every(c=>c===card.ink)&&
    !m.cards.some(c=>within(c.r,x,y))){
    const z=square(x,y,n),v=g[y+1][x+1];
    if(g[y][x+1]===card.ink){
      if(v===card.ink||!xyCells(x,y,n).every(([i,j])=>g[j][i]===
        (i===x||j===y||i===x+n-1||j===y+n-1?card.ink:v)))continue;
      const seal=[];
      for(let j=0;j<m.h;j++)for(let i=0;i<m.w;i++)
        if(g[j][i]===v&&!within(z,i,j)&&!m.cards.some(c=>within(c.r,i,j)))seal.push([i,j]);
      if(seal.length)gates.push({...z,pin:v,seal});
    }else stops.push({...z,inner:v});
  }
  return {stops,gates};
}
export function preview(m,g,n,a){
  return m.stops.findIndex(t=>{
    const visible=corners(g,t.x-1,t.y-1,t.w+2).filter((c,i)=>!a||
      !within(square(a.x,a.y,n),t.x+(i%2?t.w:-1),t.y+(i>1?t.h:-1)));
    return t.n===n&&visible.length>=2&&visible.every(c=>c===t.glow);
  });
}
function read({basis,local:g,axes,point},prior){
  const charge=g[0].at(-1);
  if(!g.every(row=>row.at(-1)===charge&&row.at(-2)===charge))return;
  const cs=components(g),p=controls(g,cs);
  if(!p||p.pad.y+p.pad.h!==g.length)return;
  const last=cs.find(t=>t.ink===charge&&t.h===g.length&&t.x+t.w===g[0].length);
  if(!last||last.w>p.quantum)return;
  const m={...p,basis,axes,point,charge,w:last.x,h:p.pad.y,void:mode(g.flat()),
    initial:g,stops:[],gates:[],items:[],cards:p.cards};
  const a=exit(m,g,cs);
  if(!a)return;
  for(const t of cs)if(t.ink===charge&&t.rectangular&&t.w===t.h&&t.w===m.unit/2&&t.y<m.h)
    m.items.push(t);
  for(const c of m.cards){
    const {stops,gates}=station(m,g,c);
    c.effect=gates.length?'fire':stops.length?'jump':'resize';
    if(prior.get(c.mask)?.effect&&prior.get(c.mask).effect!==c.effect)return;
    m.stops.push(...stops);m.gates.push(...gates);
  }
  if(new Set(m.cards.map(c=>c.effect)).size!==m.cards.length)return;
  m.resize=m.cards.find(c=>c.effect==='resize')?.ink;
  for(const z of m.stops){
    z.n=z.inner===m.resize?m.unit/2:m.unit;
    z.glow=z.n<m.unit?m.resize:m.cards.find(c=>c.effect==='jump').ink;
  }
  const target=preview(m,g,m.unit);
  if(m.stops.length&&target<0)return;
  m.s={...a,open:0,target,taken:0,mask:0};
  return m;
}
export function patternBoard(rows,prior=new Map()){
  for(const v of orientations(rows)){
    const m=read(v,prior);
    if(m)return m;
  }
}
