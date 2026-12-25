import {geometricComponents} from '../logos-engine/v6-native-observer.ts';
import {orientations} from './visual-axes.mjs';
import {range} from './law-program.mjs';

const order=(a,b)=>a-b;
const hist=values=>{
  const h=new Map();
  for(const c of values)h.set(c,(h.get(c)??0)+1);
  return [...h].sort((a,b)=>b[1]-a[1]);
};
export const sorted=a=>[...a].sort(order);
export const point=(m,q)=>[q%m.w,Math.floor(q/m.w)];
export const components=g=>geometricComponents(g).map(({bbox:[x,y,u,v],area,color,rectangular})=>
  ({x,y,w:u-x+1,h:v-y+1,area,ink:color,rectangular,cx:(x+u+1)>>1,cy:(y+v+1)>>1}));
export const board=(m,g)=>orientations(g,m.basis).next().value.local;
export function square(m,g,q){
  const [x,y]=point(m,q);
  const i=x*2,j=y*2;
  return [g[j][i],g[j][i+1],g[j+1][i],g[j+1][i+1]];
}
export function dashboard(m,g,cs=components(g)){
  const keys=[];
  for(const t of cs)if(t.x>m.split+1&&t.y>0&&t.ink!==m.panel&&t.ink!==m.seam){
    const {w,h,area:n,ink}=t;
    const kind=w>h*2&&!t.rectangular&&n===w*2+(h-2)*(w-h-1)?'bar':
      w===h&&w>=5&&!t.rectangular&&n>=w*h*.7?'step':
      w===h&&w>=5&&t.rectangular?'box':
      w===3*h&&t.rectangular&&h>=3?'latch':undefined;
    if(kind)keys.push({...t,kind,id:t.cx+'/'+t.cy,key:m.point([t.cx,t.cy])});
  }
  // A four-quadrant selector is one compound control.
  for(const t of cs)if(t.x>m.split+1&&t.area===4&&t.w===2&&t.h===2){
    const set=cs.filter(q=>q.w===2&&q.h===2&&(q.x===t.x||q.x===t.x+2)&&(q.y===t.y||q.y===t.y+2));
    if(set.length===4&&new Set(set.map(q=>q.ink)).size===4)
      keys.push({...t,kind:'dial',id:t.cx+'/'+t.cy,key:m.point([t.cx,t.cy])});
  }
  return keys;
}
export function orientation(rows,prior={}){
  for(const {local:g,basis,axes,point:map} of orientations(rows)){
    const H=g.length,W=g[0].length,edge=g.at(-1),seam=edge[0];
    if(!edge.every(c=>c===seam))continue;
    const cs=components(g);
    const dots=cs.filter(t=>t.ink===seam&&t.w===2&&t.h===2&&t.x>W/3&&t.x<W*.8);
    const split=hist(dots.map(t=>t.x))[0]?.[0];
    if(split==null||split%2)continue;
    const ticks=dots.filter(t=>t.x===split);
    if(ticks.length<6||ticks.some((t,i)=>i&&(t.y-ticks[0].y)%4))continue;
    const top=ticks[0].y,end=Math.min(H-1,ticks.at(-1).y+4);
    const field=hist(g.slice(top,end).map(r=>r[0]))[0][0],panel=hist(g.slice(top,end).map(r=>r.at(-1)))[0][0];
    if(new Set([field,panel,seam]).size!==3)continue;
    const clear=t=>t.ink!==panel&&t.ink!==field&&t.ink!==seam&&t.y>=top;
    const tokens=cs.filter(t=>clear(t)&&t.w===2&&t.h===2&&t.x%2===0&&t.y%2===0);
    const m={basis,axes,point:map,H,W,w:W/2,h:Math.floor((H-1)/2),top,field,panel,seam,split};
    const buttons=dashboard(m,g,cs);
    if(buttons.length<2||!buttons.some(t=>t.kind==='bar'))continue;
    const hints=tokens.map(t=>({...t,at:t.y/2*m.w+t.x/2}));
    const pair=prior.actor!=null?[hints.find(t=>t.ink===prior.actor),hints.find(t=>t.ink===prior.exit)]:
      hints.filter(t=>t.x<split&&t.ink!==seam).sort((a,b)=>b.y-a.y);
    if(pair.length!==2||!pair[0]||!pair[1]||pair[0].ink===pair[1].ink)continue;
    const [a,b]=pair;
    const surround=hist([a,b].flatMap(t=>[-1,1,m.w,-m.w].flatMap(d=>{
      const u=t.at+d;
      if(u<0||u>=m.w*m.h)return [];
      return square(m,g,u).filter(c=>![field,panel,seam,a.ink,b.ink].includes(c));
    })));
    const floor=prior.floor??surround[0]?.[0];
    if(floor==null||!cs.some(t=>t.ink===floor&&t.area>=8&&t.x<split))continue;
    // A support overlapping the dashed divider can lead back into the
    // panel. The strip is not a world boundary.
    const reach=range(m.h).map(()=>split);
    for(const t of cs)if(t.ink===floor&&t.x<split&&t.x+t.w>split)
      for(let y=t.y;y<t.y+t.h;y+=2)reach[y/2]=t.x+t.w;
    if(reach[b.y/2]<b.x+2)continue;
    const world=range(m.w*m.h).filter(q=>{const [x,y]=point(m,q);return y*2>=top&&y*2<end&&x*2<reach[y]});
    return {...m,actor:a.ink,exit:b.ink,floor,world,cs,initial:g,start:a.at,target:b.at,buttons};
  }
}
const signature=tones=>[...new Set(tones)].sort(order).join('/');
export function landscape(m,g){
  const walk=new Set(),codes=new Map(),hints=[],colored=[];
  let actor;
  const excluded=[m.panel,m.field,m.seam];
  for(const q of m.world){
    const patch=square(m,g,q),[a,b,c,d]=patch;
    if(patch.every(t=>t===m.actor))actor=q;
    if(patch.some(t=>excluded.includes(t)))continue;
    walk.add(q);
    if(patch.every(t=>t===a))continue;
    if(a===d&&b===c){codes.set(q,signature(patch));continue}
    if(patch.includes(m.floor))hints.push(q);
    colored.push(q);
  }
  return {actor,walk,codes,hints,colored};
}
