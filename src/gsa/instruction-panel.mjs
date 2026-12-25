// A device can show several programs at once. Bind each vertical group
// of alternating strokes to the frame above it, not to its nearest icon.
import {orientations} from './visual-axes.mjs';
import {components} from './terrain-panel.mjs';
import {range} from './law-program.mjs';

const area=t=>t.w*t.h;
const inside=(b,t)=>t.x>=b.x&&t.y>=b.y&&t.x+t.w<=b.x+b.w&&t.y+t.h<=b.y+b.h;
export const cut=(g,b)=>g.slice(b.y,b.y+b.h).map(r=>r.slice(b.x,b.x+b.w));
const freqs=a=>[...a.reduce((h,t)=>h.set(t,(h.get(t)??0)+1),new Map())].sort((a,b)=>b[1]-a[1]);
function columns(g,cs,b,stop){
  const strokes=cs.filter(t=>t.rectangular&&t.area===3&&inside({...b,y:b.y+b.h,h:stop-b.y-b.h},t));
  const bank=strokes.filter(t=>t.w>t.h&&t.cy===b.y+b.h+1).sort((a,b)=>a.x-b.x).map(first=>{
    const a=[];
    for(let y=first.cy;y<stop;y+=first.w){
      const t=strokes.find(t=>t.cx===first.cx&&t.cy===y&&t.w===(a.length%2?1:first.w));
      if(!t)break;
      a.push([t.cx,y]);
    }
    return a;
  });
  if(bank.length>=2&&bank[0].length>=2&&bank.every((a,i)=>a.length===bank[0].length&&
      (!i||a[0][0]-bank[i-1][0][0]===bank[1][0][0]-bank[0][0][0])))return bank;
}
export function words(m,g,bank=m.bank){
  return bank.map(column=>column.map(([x,y])=>g[y][x]===m.on?'1':g[y][x]===m.off?'0':'?').join(''));
}
export function focused(m,g,bank=m.bank){
  return bank.findIndex(a=>a.every(([x,y])=>g[y][x-2]===m.focus&&g[y][x+2]===m.focus));
}
export function shape(n,d,i,j){
  // A missing bar in the middle of one edge defines an orientation.
  for(let k=0;k<d;k++)[i,j]=[j,n-1-i];
  return !(j<n/4&&i>=n/4&&i<n*3/4);
}
export function figure(g,t){
  if(t.w!==t.h||t.w%4||t.area*8!==7*area(t))return;
  for(let d=0;d<4;d++){
    const p=cut(g,t);
    if(p.every((r,j)=>r.every((v,i)=>shape(t.w,d,i,j)===(v===t.ink))))
      return {x:t.x,y:t.y,n:t.w,d,ink:t.ink};
  }
}
function receiver(g,t){
  const n=Math.min(t.w,t.h)*4/5,k=n/4;
  if(!Number.isInteger(k)||Math.max(t.w,t.h)!==n+2*k||t.area!==n*n)return;
  for(const d of t.w<t.h?[1,3]:[0,2]){
    const x=t.x+(d===1?0:k),y=t.y+(d===2?0:k);
    if(cut(g,t).every((r,b)=>r.every((v,a)=>{
      const i=t.x+a-x,j=t.y+b-y;
      return (v===t.ink)===(i<0||i>=n||j<0||j>=n||!shape(n,d,i,j));
    })))return {x,y,n,d,ink:t.ink};
  }
}
function landscape(g,cs,rim){
  const x=rim.x+1,y=rim.y+1,w=rim.w-2;
  if(rim.w<12||rim.h<12)return;
  let end=y;
  while(end<rim.y+rim.h&&g[end][x-1]===rim.ink&&g[end][x+w]===rim.ink&&
        !g[end].slice(x,x+w).every(v=>v===rim.ink))end++;
  const h=end-y,field={x,y,w,h};
  if(h<8||!g[end]?.slice(x,x+w).every(v=>v===rim.ink))return;
  const items=cs.filter(t=>inside(field,t));
  const goal=items.map(t=>receiver(g,t)).find(Boolean);
  const s=items.map(t=>figure(g,t)).find(t=>t&&(t.x!==goal?.x||t.y!==goal?.y));
  if(!s||!goal)return;
  const tiles=items.filter(t=>t.rectangular&&t.w===t.h&&t.w>1);
  const pitch=freqs(tiles.map(t=>t.w))[0]?.[0];
  if(!pitch||w%pitch||h%pitch||[s,goal].some(t=>(t.x-x)%pitch||(t.y-y)%pitch||t.n%pitch))return;
  const cell=(i,j)=>({x:x+i*pitch,y:y+j*pitch,w:pitch,h:pitch});
  const grid=range(w/pitch*h/pitch).map(a=>{
    const i=a%(w/pitch),j=Math.floor(a/(w/pitch)),b=cell(i,j);
    return {...b,odd:(i+j)%2,p:cut(g,b)};
  });
  const ground=[0,1].map(k=>freqs(grid.filter(t=>t.odd===k)
    .flatMap(t=>t.p.flat().filter(v=>v!==s.ink&&v!==goal.ink)))[0]?.[0]);
  if(ground.some(v=>v==null)||ground[0]===ground[1])return;
  const blocks=[],pads=[],marks=[];
  const under=g.map(r=>r.slice());
  for(const t of grid){
    const a=t.p.flat(),a0=t.p[0][0],a1=t.p[0][1],floor=ground[t.odd];
    if(inside({...s,w:s.n,h:s.n},t)){
      for(let j=0;j<pitch;j++)under[t.y+j].fill(floor,t.x,t.x+pitch);
      continue;
    }
    if(a0!==a1&&[a0,a1].includes(floor)&&t.p.every((r,j)=>r.every((v,i)=>v===((i+j)%2?a1:a0))))
      pads.push({x:t.x,y:t.y});
    const colors=a.filter(v=>!ground.includes(v)&&v!==goal.ink&&v!==s.ink);
    if(colors.length>a.length/2&&new Set(colors).size===1)blocks.push({x:t.x,y:t.y});
    else if(new Set(colors).size>=2)marks.push({x:t.x,y:t.y,colors:[...new Set(colors)]});
  }
  // Opposed emitters are a reason to inspect the clock with a stationary
  // experiment. Their presence alone says nothing about its period.
  const beams=[];
  for(const a of marks)for(const b of marks)if(a.x+pitch<b.x&&a.y===b.y&&a.colors.every(c=>b.colors.includes(c)))
    beams.push({x:a.x+pitch,y:a.y,w:b.x-a.x-pitch,h:pitch,inks:a.colors});
  for(const {x,y} of marks)blocks.push({x,y,emitter:true});
  return {field,s,goal,blocks,pads,beams,ground,pitch,under};
}
function buttons(g,rim,run){
  const a=[];
  for(let x=0;x+run.w<=run.x;x++){
    const y=run.y,w=run.w,v=g[y][x];
    if(v===rim.ink||v===g[0][0])continue;
    if(!range(w).every(i=>g[y][x+i]===v&&g[y+w-1][x+i]===v&&g[y+i][x]===v&&g[y+i][x+w-1]===v))continue;
    if(g[y+1][x+1]===v)continue;
    a.push([x+(w>>1),run.cy]);
  }
  return a;
}
export function instructionPanel(rows){
  for(const {local:g,basis,point} of orientations(rows)){
    const W=g[0].length,H=g.length;
    if(!g.slice(0,Math.ceil(H/6)).some(r=>freqs(r)[0][1]>W*.7&&freqs(r)[0][0]!==g[0][0]))continue;
    const cs=components(g);
    const run=cs.find(t=>t.cx>W/2&&t.y>H*.66&&t.w===t.h&&t.w>=5&&!t.rectangular&&t.area>.7*area(t)&&
      cs.some(q=>q.ink===t.ink&&q.h===1&&q.w>W*.7&&q.y<H/6));
    if(!run)continue;
    const rim=cs.find(t=>t.y<H/4&&t.x<run.cx&&t.x+t.w>run.cx&&t.y+t.h===run.y&&t.w>run.w*2);
    if(!rim)continue;
    const world=landscape(g,cs,rim);
    if(!world)continue;
    const {field}=world;
    const bank=columns(g,cs,field,run.y);
    if(!bank)continue;
    const on=g[0][0];
    const options=buttons(g,rim,run);
    const panel=cs.find(t=>t.x+t.w<=rim.x&&t.y===rim.y&&t.y+t.h===field.y+field.h&&t.w>=field.w);
    const examples=panel&&columns(g,cs,panel,run.y);
    if(!!options.length!==!!examples||examples&&examples[0].length!==bank[0].length)continue;
    const inks=new Set(bank.concat(examples??[]).flat().map(([x,y])=>g[y][x]));
    inks.delete(on);
    if(inks.size!==1)continue;
    const m={...world,basis,point,bank,on,off:[...inks][0],focus:run.ink,launch:[run.cx,run.cy],
      panel,examples,options,book:new Map()};
    m.words=words(m,g);
    return m;
  }
}
