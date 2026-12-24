// A capped chromatic stripe and a narrower stripe on a partition give
// a local vertical. Two square controls flanking one partition provide
// an independent scale. No palette, side of the screen or chamber count
// is required.
import {geometricComponents} from '../logos-engine/v6-native-observer.ts';
import {orientations} from './visual-axes.mjs';

const equal=(line,ink)=>line.every(v=>v===ink);
const rects=r=>geometricComponents(r).filter(c=>c.rectangular).map(({bbox:[x,y,x2,y2],color})=>
  ({x,y,w:x2+1-x,h:y2+1-y,color,end:y2+1}));
const mean=({x,w})=>x+Math.floor(w/2);
const on=(t,x,y)=>x>=t.l&&x<t.r&&y<=t.bottom&&y>t.top;
const bank=(t,x)=>x>=t.l&&x<t.r;
function mobiles(boxes,r,n){
  const tagged=[];
  for(const a of boxes){
    if(a.w!==3*a.h||a.y<2*a.h||a.end>=r.length)continue;
    const tag=boxes.find(t=>t!==a&&t.color===a.color&&t.w===n&&t.h===a.h);
    if(!tag)continue;
    const cap=r[a.y-1][a.x],body=r[a.end][a.x];
    if(cap===body||cap===a.color||!equal(r[a.y-1].slice(a.x,a.x+a.w),cap)||
        !equal(r[a.end].slice(a.x,a.x+a.w),body))continue;
    if(r[a.y-2*a.h][mean(a)]!==cap||r[a.y-2*a.h][a.x]===cap)continue;
    tagged.push({a,tag,cap,body});
  }
  return tagged;
}
function make(local,basis,point,boxes,pairs,paint,n){
  const r=local,w=r[0].length;
  const tags=mobiles(boxes,r,n);
  if(!tags.length)return;
  const material=tags[0].body,wall=r[pairs[0].end-1][pairs[0].x+n];
  // At the shoulder of a cap the space outside its stem is exposed.
  const mark=tags[0].a;
  const air=r[mark.y-2*mark.h][mark.x];
  if(new Set([wall,material,air,paint]).size!==4||tags.some(t=>t.body!==material))return;
  const inside=new Set([paint,material,air]);
  const tanks=[],valves=[];
  function room(x,floor){
    let l=x,right=x+1;
    while(l>0&&inside.has(r[floor-1][l-1]))l--;
    while(right<w&&inside.has(r[floor-1][right]))right++;
    if(right-l<2*n)return;
    const cx=Math.floor((l+right)/2);
    const prev=tanks.find(t=>t.l===l&&t.r===right&&
      !r.slice(Math.min(floor,t.bottom),Math.max(floor,t.bottom)).some(row=>row[cx]===wall));
    if(prev){prev.bottom=Math.max(prev.bottom,floor);return prev}
    const t={l,r:right,cx,bottom:floor,id:tanks.length};
    tanks.push(t);
    return t;
  }
  for(const {x,end} of pairs){
    if(!equal(r[end-1].slice(x+n,x+2*n),wall))return;
    const a=room(x,end),b=room(x+2*n,end);
    if(!a||!b||a===b)return;
    valves.push({a:a.id,b:b.id,x:x+n,bottom:end,
      left:point([x+Math.floor(n/2),end-1-Math.floor(n/2)]),
      right:point([x+2*n+Math.floor(n/2),end-1-Math.floor(n/2)])});
  }
  const gates=[];
  for(const c of boxes){
    if(c.w!==n||c.h<2*n||c.h%n||[wall,air,material,paint].includes(c.color))continue;
    if(r[c.y-1]?.[mean(c)]!==wall||r[c.end]?.[mean(c)]!==wall)continue;
    const p=tanks.filter(t=>bank(t,c.x-1)&&t.bottom>=c.end).sort((a,b)=>a.bottom-b.bottom)[0];
    const q=tanks.filter(t=>bank(t,c.x+n)&&t.bottom>=c.end).sort((a,b)=>a.bottom-b.bottom)[0];
    if(!p||!q||p===q)continue;
    const required=[p,q].map(t=>(t.bottom-c.end)/n);
    if(!required.every(Number.isInteger))return;
    gates.push({...c,a:p.id,b:q.id,required,point:point([mean(c),c.y+Math.floor(c.h/2)])});
  }
  const screenInk=new Set([...r[0],...r.at(-1),...r.map(t=>t[0]),...r.map(t=>t.at(-1))]);
  const wallColors=new Set([wall,...tags.map(t=>t.tag.color),...gates.map(g=>g.color)]);
  for(const t of tanks){
    const sides=[t.l-1,t.r].filter(x=>r[t.bottom-1]?.[x]===wall);
    t.top=0;
    for(const x of sides){
      let y=t.bottom;
      while(y>0&&wallColors.has(r[y-1][x]))y--;
      t.top=Math.max(y,t.top);
    }
    let roof=-1;
    for(let y=t.bottom-1;y>=0;y--){
      const slice=r[y].slice(t.l,t.r),c=slice[0];
      if(equal(slice,c)&&(c===wall||screenInk.has(c)&&!inside.has(c)&&!wallColors.has(c))){
        roof=y+1;break;
      }
    }
    t.top=Math.max(t.top,roof);
    t.cap=Math.floor((t.bottom-t.top)/n);
    t.loadedCap=roof<0?t.cap:Math.min(t.cap,Math.floor((t.bottom-roof-3*mark.h)/n));
    if(t.cap<1)return;
  }
  const labels=tags.map(({a,tag})=>({ink:a.color,width:a.w,height:a.h,tag,
    sides:tanks.filter(t=>(t.r===tag.x||t.l===tag.x+n)&&on(t,t.cx,tag.end)&&
      (t.bottom-tag.end)%n===0).map(t=>({id:t.id,height:(t.bottom-tag.end)/n}))
      .filter(v=>v.height<=tanks[v.id].loadedCap)}));
  if(labels.some(t=>!t.sides.length))return;
  const m={basis,point,n,material,air,wall,paint,labels,tanks,gates,valves};
  const state=measure(m,r,boxes);
  if(!state||state.h.some((h,i)=>tanks[i].cap<h)||state.owners.includes(-1))return;
  return {...m,state};
}
export function readVessels(rows){
  const sizes=rects(rows).filter(t=>t.w===t.h&&t.w>1);
  if(!sizes.some(x=>sizes.some(y=>x!==y&&x.w===y.w&&x.color===y.color&&
    (x.x===y.x&&y.y-x.y===2*x.w||x.y===y.y&&y.x-x.x===2*x.w))))return;
  for(const {local,basis,point} of orientations(rows)){
    const boxes=rects(local);
    const squares=boxes.filter(c=>c.w===c.h&&c.w>1);
    for(const paint of new Set(squares.map(c=>c.color))){
      const group=squares.filter(c=>c.color===paint),n=group[0].w;
      if(group.length%2||!group.every(c=>c.w===n))continue;
      const pairs=[];
      const pool=new Set(group);
      for(const a of group){
        if(!pool.has(a))continue;
        const b=group.find(b=>a.y===b.y&&b.x-a.x===2*n&&pool.has(b));
        if(!b)break;
        pool.delete(a);pool.delete(b);
        pairs.push(a);
      }
      if(pool.size)continue;
      const m=make(local,basis,point,boxes,pairs,paint,n);
      if(m)return m;
    }
  }
}

function measure(m,r,boxes=rects(r)){
  const h=m.tanks.map(t=>{
    let y=t.bottom;
    while(y>t.top){
      const row=r[y-1].slice(t.l,t.r).filter(x=>x!==m.paint);
      if(!row.length||row.filter(v=>v===m.material).length*2<=row.length)break;
      y--;
    }
    const qty=(t.bottom-y)/m.n;
    return Number.isInteger(qty)?qty:undefined;
  });
  if(h.includes(undefined))return;
  const owners=m.labels.map(label=>{
    const b=boxes.find(c=>c.color===label.ink&&c.w===label.width&&c.h===label.height);
    if(!b)return -1;
    return m.tanks.findIndex(t=>bank(t,mean(b))&&b.end===t.bottom-m.n*h[t.id]);
  });
  const signals=m.gates.map(g=>r[g.y][mean(g)]!==g.color);
  return {h,owners,signals};
}
export function observeVessels(m,rows){
  const {local}=orientations(rows,m.basis).next().value;
  return measure(m,local);
}
