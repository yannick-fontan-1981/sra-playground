import {readBasis,orientations} from './visual-axes.mjs';
import {measureCellPatchFields} from '../logos-engine/v6-cell-patch-observation.ts';
import {range,numberOf} from './law-program.mjs';

export const open='.',own='X',other='O';
export function square(m,i,p){
  const board=m.boards[i];
  return [board.x+p%m.n*m.pitch,board.y+Math.floor(p/m.n)*m.pitch];
}
export function centre(m,i,p){
  const h=m.size>>1;
  return m.point(square(m,i,p).map(t=>t+h));
}
export function hit(m,c){
  if(numberOf(c)!==6)return;
  for(const [i]of m.boards.entries())for(let p=0;p<m.n*m.n;p++){
    const pt=square(m,i,p),[x,y]=m.point(pt),[u,v]=m.point(pt.map(t=>t+m.size-1));
    if(c.data.x>=Math.min(x,u)&&c.data.x<=Math.max(x,u)&&c.data.y>=Math.min(y,v)&&c.data.y<=Math.max(y,v))
      return {i,p};
  }
}
function tile(m,g,i,p){
  const [x,y]=square(m,i,p),s=m.size;
  const a=g.slice(y,y+s).map(t=>t.slice(x,x+s));
  if(a.length!==s||a.some(t=>t.length!==s))return;
  const values=new Set(a.flat());
  if(values.size===1){
    if(values.has(m.floor))return {role:open,available:true};
    if(m.boards[i].locked&&values.has(m.boards[i].rim))return {role:open,available:false};
    return;
  }
  if(values.size!==2||!values.has(m.floor))return;
  const ink=q=>q!==m.floor;
  const h=s>>1;
  const centre=ink(a[h][h]);
  // A cross has an inked intersection and two diagonals. A ring
  // encloses a hole and crosses both cardinal axes away from it.
  const role=centre?own:other;
  if(centre){
    if(!a.slice(0,h).some((r,j)=>ink(r[j])&&ink(r[s-j-1])))return;
  }else if(!ink(a[0][h])||!ink(a[s-1][h])||!ink(a[h][0])||!ink(a[h][s-1]))return;
  return {role,ink:[...values].find(ink)};
}
export function readSeries(m,rows){
  const g=orientations(rows,m.basis).next().value.local;
  const fields=[],active=[],colors=new Map();
  for(const [i]of m.boards.entries()){
    let board='',free=false,locked=false;
    for(let p=0;p<m.n*m.n;p++){
      const spot=tile(m,g,i,p);
      if(!spot)return;
      if(spot.role!==open){
        const last=colors.get(spot.role);
        if(last!=null&&last!==spot.ink)return;
        colors.set(spot.role,spot.ink);
      }else if(spot.available)free=true;
      else locked=true;
      board+=spot.role;
    }
    if(free&&locked)return;
    if(free)active.push(i);
    fields.push(board);
  }
  if(active.length>1||new Set(colors.values()).size<colors.size)return;
  return {fields,index:active[0]??-1,colors};
}
function panels(g,f){
  const {origin:[x,y],size:[s,z],pitch:[p,r],shape:[n,k]}=f.geometry;
  if(s!==z||s<4||p!==r||p<=s||n!==k||n<3||!x||!y)return;
  const colors=f.grid.flat(),common=colors.slice().sort((a,b)=>
    colors.filter(x=>x===b).length-colors.filter(x=>x===a).length)[0];
  const supports=[];
  for(let i=0;i<n*n;i++){
    if(colors[i]!==common)continue;
    const u=x+i%n*p,v=y+Math.floor(i/n)*p;
    const a=new Set(g.slice(v,v+s).flatMap(row=>row.slice(u,u+s)));
    if(a.size===1)supports.push([...a][0]);
  }
  if(!supports.length||new Set(supports).size!==1)return;
  const floor=supports[0],frame=g[y-1][x];
  if(frame===floor||g[y][x-1]!==frame)return;
  const w=(n-1)*p+s;
  // Learn the outer margin of the playable field once. A locked field
  // can have a uniform surround, but its marks remain publicly visible.
  let edge=x;
  while(edge>0&&g[y-1][edge-1]===frame)edge--;
  const border=x-edge,span=w+2*border;
  if(!border||border>p-s||edge+span>g[0].length)return;
  const boards=[];
  for(let j=0;j+span<=g.length;j++)for(let i=0;i+span<=g[0].length;i++){
    const rim=g[j][i];
    if(rim===floor||g[j][i-1]===rim||g[j-1]?.[i]===rim||
      g[j][i+span]===rim||g[j+span-1][i+span-1]!==rim)continue;
    if(!range(span).every(u=>g[j][i+u]===rim&&g[j+span-1][i+u]===rim&&
      g[j+u][i]===rim&&g[j+u][i+span-1]===rim))continue;
    boards.push({x:i+border,y:j+border,rim,locked:i+border!==x||j+border!==y});
  }
  if(!boards.length||boards[0].locked||boards.slice(1).some(t=>!t.locked||t.rim===frame))return;
  return {n,size:s,pitch:p,floor,boards};
}
export function series(rows){
  const basis=readBasis(rows);
  if(!basis?.ticks||basis.reverseX==null)return;
  const {local:g,point}=orientations(rows,basis).next().value;
  for(const f of measureCellPatchFields(g)){
    const b=panels(g,f);
    if(!b)continue;
    const m={...b,point,basis},v=readSeries(m,rows);
    if(!v||v.index!==0)continue;
    if(v.fields.some(t=>!t.includes(open)))continue;
    if(v.fields.some(t=>t.split(open).length-1>10))continue;
    return {...m,opening:v.fields,initial:v};
  }
}
