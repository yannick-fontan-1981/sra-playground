// A sketch of a world is itself an object in a room. Its scale and
// translation can change. A persistent origin and a separate locator
// make drawings comparable, including drawings that omit some rooms.
import {geometricComponents} from '../logos-engine/v6-native-observer.ts';
import {orientations} from './visual-axes.mjs';
import {directions,range} from './law-program.mjs';
const mode=a=>{
  const f=new Map();
  for(const t of a)f.set(t,(f.get(t)??0)+1);
  return [...f].sort((a,b)=>b[1]-a[1])[0]?.[0];
};
export const add=(k,d)=>k.split(',').map((v,i)=>Number(v)+directions[d][i]).join();
export const link=(a,b)=>[a,b].sort().join('/');
export const reverse=d=>[0,2,1,4,3][d];
export const ways=[1,2,3,4];

function locator(m,g){
  const {rim,hi,w}=m;
  for(let r=2;r<=4;r++)for(let y=r;y<hi-r;y++)for(let x=r;x<w-r;x++){
    const ink=g[y-r][x-r];
    if(ink===rim||ink===m.floor||ink===m.panel||
      g[y-r][x+r]!==ink||g[y+r][x-r]!==ink||g[y+r][x+r]!==ink)continue;
    let good=true;
    for(let j=1-r;j<r;j++)if(g[y-r][x+j]!==rim||g[y+r][x+j]!==rim||
      g[y+j][x-r]!==rim||g[y+j][x+r]!==rim){good=false;break}
    if(good)return {x,y,r,ink};
  }
}
function decode(m,g,c,pitch){
  const {ink,r}=c,{rim,hi,w}=m;
  const cells=[],gates=[];
  for(let y=c.y%pitch;y<hi-r;y+=pitch)for(let x=c.x%pitch;x<w-r;x+=pitch){
    if(x<r||y<r)continue;
    let border=0;
    const core=[];
    for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++){
      const a=g[y+i][x+j];
      if(Math.max(Math.abs(i),Math.abs(j))===r){
        if(a===rim||a===ink)border++;
      }else core.push(a);
    }
    if(border<8*r-4)continue;
    const hue=mode(core),count=core.filter(t=>t===hue).length;
    if(hue===rim||hue===m.panel)continue;
    const coded=hue!==m.floor&&count>=core.length-1;
    const origin=g[y][x]===ink;
    cells.push({x,y,hue:coded?hue:null,origin,border});
  }
  const start=cells.find(t=>t.origin);
  if(!start||cells.length<2||cells.filter(t=>t.origin).length!==1)return;
  const address=(x,y)=>[(x-start.x)/pitch,(y-start.y)/pitch].join();
  const pos=address(c.x,c.y);
  for(const t of cells)t.key=address(t.x,t.y);
  const sites=new Map(cells.map(t=>[t.key,t]));
  if(!sites.has(pos))return;
  for(const {x,y,key} of cells)for(const d of [2,4]){
    const other=add(key,d);
    if(!sites.has(other))continue;
    const [dx,dy]=directions[d];
    const i=Math.ceil(pitch/2);
    const stripe=range(2*r-1).map(j=>g[y+i*dy+(j+1-r)*dx][x+i*dx+(j+1-r)*dy]);
    const mark=stripe[0];
    if(mark!==rim&&mark!==m.floor&&stripe.every(a=>a===mark))
      gates.push({a:key,b:other,ink:mark});
  }
  const quality=cells.reduce((a,t)=>a+t.border,0);
  return {pos,sites,gates,pitch,quality,origin:[start.x,start.y],locator:[c.x,c.y]};
}
export function engraving(m,g){
  const c=locator(m,g);
  if(!c)return;
  return [2*c.r+1,2*c.r+2,2*c.r+3].map(p=>decode(m,g,c,p)).filter(Boolean)
    .sort((a,b)=>b.quality-a.quality)[0];
}

function edge(m,g,d){
  const row=d<=2?g[d===1?0:m.hi-1]:g.slice(0,m.hi).map(t=>t[d===3?0:m.w-1]);
  const mid=row.slice(Math.floor(row.length/4),Math.ceil(row.length*3/4));
  const n=mid.filter(t=>t===m.floor).length;
  if(n===mid.length)return 'free';
  if(n===0)return 'wall';
  const colors=mid.filter(t=>t!==m.floor&&t!==m.panel);
  return colors.length?mode(colors):'free';
}
export function readRoom(m,rows){
  const g=orientations(rows,m.basis).next().value.local;
  const store=new Set();
  for(const {x,y,r} of m.boxes)
    for(let j=1-r;j<r;j++)for(let i=1-r;i<r;i++){
      const value=g[y+j][x+i];
      if(value!==m.panel&&value!==m.rim)store.add(value);
    }
  const left=m.dots.reduce((n,[x,y])=>n+Number(g[y][x]===m.light),0);
  const exits=ways.map(d=>edge(m,g,d)),map=engraving(m,g);
  return {left,exits,bag:[...store].sort(),map};
}
export function hall(rows){
  const squares=geometricComponents(rows).filter(({bbox:[x,y,u,v],area,mask})=>
    u-x===v-y&&u-x>=4&&!(u-x&1)&&area===4*(u-x)&&
    mask.every(([i,j])=>!i||!j||i===u-x||j===u-x));
  if(squares.length<3)return;
  for(const {basis,axes,local:g} of orientations(rows)){
    const h=g.length,w=g[0].length;
    const panel=g.at(-1)[0];
    if(!g.at(-1).every(v=>v===panel))continue;
    const boxes=squares.map(t=>{
      let [x,y,u,v]=t.bbox;
      const r=(u-x)/2;
      if(basis.swap)[x,y]=[y,x];
      x+=r;y+=r;
      if(basis.reverseX)x=w-1-x;
      if(basis.reverseY)y=h-1-y;
      return {x,y,r,ink:t.color};
    }).filter(t=>t.y>h*0.75&&g[t.y][t.x]===panel).sort((a,b)=>a.x-b.x);
    if(boxes.length<2||boxes.some(t=>t.ink!==boxes[0].ink||t.y!==boxes[0].y||t.r!==boxes[0].r))continue;
    const {y,r,ink:rim}=boxes[0];
    const dots=[];
    for(let j=y-r;j<=y+r;j++)for(let i=boxes.at(-1).x+r+1;i<w;i++)
      if(g[j][i]!==panel)dots.push([i,j]);
    if(dots.length<6||!dots.every(([x,y])=>g[y][x]===g[dots[0][1]][dots[0][0]]))continue;
    let hi=y-r;
    while(hi&&g[hi-1].every(t=>t===panel))hi--;
    const floor=mode(g.slice(0,hi).flat());
    const m={basis,axes,boxes,rim,dots,hi,w,panel,floor,light:g[dots[0][1]][dots[0][0]]};
    const view=readRoom(m,rows);
    if(view.map?.pos==='0,0'&&view.map.sites.get('0,0')?.hue!=null)return {...m,view};
  }
}
