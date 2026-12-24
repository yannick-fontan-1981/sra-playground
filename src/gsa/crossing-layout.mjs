// Locate two perpendicular families of terminal lamps, a regular field
// of empty squares and an independent compact sample in the palette.
import {geometricComponents} from '../logos-engine/v6-native-observer.ts';
import {orientations} from './visual-axes.mjs';
import {range} from './law-program.mjs';

export const repeated=(n,f)=>range(n).map(f);
export const local=(m,r)=>orientations(r,m.basis).next().value.local;
function sample(m,g){
  const palette=new Set(m.palettes[0]),points=[];
  for(let y=m.y.at(-1)+m.r+2;y<g.length;y++)for(let x=m.x.at(-1)+m.r+2;x<g[y].length;x++)
    if(palette.has(g[y][x]))points.push([x,y]);
  if(!points.length)return;
  const x=Math.min(...points.map(t=>t[0])),y=Math.min(...points.map(t=>t[1]));
  const w=Math.max(...points.map(t=>t[0]))-x+1,h=Math.max(...points.map(t=>t[1]))-y+1;
  if(points.length!==w*h||w%m.w||h%m.h)return;
  const sx=w/m.w,sy=h/m.h;
  const target=repeated(m.h,i=>repeated(m.w,j=>g[y+sy*i][x+sx*j]));
  if(points.some(([a,b])=>g[b][a]!==target[Math.floor((b-y)/sy)][Math.floor((a-x)/sx)]))return;
  return target;
}
const ordered=a=>[...new Set(a)].sort((a,b)=>a-b);
function monotone(a,side){
  const step=a[1]-a[0];
  return step>=side&&step<=side+2&&a.every((v,i)=>v===a[0]+i*step);
}
function alignment(g,slots,blank,floor){
  const side=slots[0].size,r=side>>1,k=r-1;
  const x=ordered(slots.map(t=>t.x)),y=ordered(slots.map(t=>t.y));
  const h=y.length,w=x.length;
  if(w<2||h<2||w*h!==slots.length||!monotone(x,side)||!monotone(y,side))return;
  const span=2*k+2;
  const lines=[...y.map(v=>({v,row:true})),...x.map(v=>({v,row:false}))];
  const controls=[],palettes=[],ends=[],borders=[];
  let selected=-1,lamp;
  for(const [id,{v,row}] of lines.entries()){
    const at=u=>row?[u,v]:[v,u],value=([a,b])=>g[b]?.[a];
    const axis=row?x:y;
    const cells=[],colors=[];
    for(let c=axis[0]-r-k-2;c>=k;c-=span){
      const ink=value(at(c));
      if(ink==null||ink===floor||ink===blank)break;
      const [a,b]=at(c);
      if(!g.slice(b-k,b+k+1).every(t=>t.slice(a-k,a+k+1).every(s=>s===ink)))break;
      if(colors.includes(ink))break;
      cells.unshift([a,b]);colors.unshift(ink);
    }
    if(colors.length<2||palettes.length&&
      (colors.length!==palettes[0].length||colors.some(t=>!palettes[0].includes(t))))return;
    const coord=at(axis[0]-r-k-2-(k+1));
    if(value(coord)!==floor){
      if(selected>=0)return;
      selected=id;
    }
    const end=at(axis.at(-1)+r+k+2);
    lamp??=value(end);
    if(value(end)!==lamp||lamp==null||lamp===floor||lamp===blank||colors.includes(lamp))return;
    ends.push(end);borders.push(coord);
    controls.push(cells);palettes.push(colors);
  }
  return {x,y,r,k,h,w,side,floor,blank,controls,palettes,selected,ends,borders,lamp};
}
export function crossings(rows){
  const groups=new Map();
  for(const {area,bbox:[x,y,u,v],color} of geometricComponents(rows)){
    if(u-x!==v-y||u-x<4||(u-x)%2||area<(u-x+1)**2-1)continue;
    const key=color+'/'+(u-x);
    if(!groups.has(key))groups.set(key,[]);
    groups.get(key).push({x:(x+u)/2,y:(y+v)/2,size:u-x+1,color});
  }
  for(const cells of groups.values()){
    if(cells.length<4)continue;
    for(const {local:g,point,basis,axes} of orientations(rows)){
      const floor=g[0][0],blank=cells[0].color;
      if(floor===blank||!g[0].every(t=>t===floor)||!g.at(-1).every(t=>t===blank))continue;
      const slots=cells.map(({x,y,size})=>{
        if(basis.swap)[x,y]=[y,x];
        if(basis.reverseX)x=g[0].length-1-x;
        if(basis.reverseY)y=g.length-1-y;
        return {x,y,size};
      });
      const m=alignment(g,slots,blank,floor);
      if(!m)continue;
      const target=sample(m,g);
      if(target)return {...m,point,basis,axes,target};
    }
  }
}
