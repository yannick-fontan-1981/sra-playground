import {geometricComponents} from '../logos-engine/v6-native-observer.ts';
import {orientations} from './visual-axes.mjs';
import {range} from './law-program.mjs';

const sort=(a,b)=>a-b;
const gcd=(a,b)=>b?gcd(b,a%b):a;
const histogram=a=>[...new Set(a)].map(ink=>[ink,a.filter(v=>v===ink).length]).sort((a,b)=>b[1]-a[1]);
export function readPursuit(m,rows){
  const grid=orientations(rows,m.basis).next().value.local;
  const blocks=[],prey=[];
  let p,grip=-1;
  for(const q of m.cells){
    const [x,y]=m.center[q],v=grid[y][x];
    if(v===m.floor)continue;
    if(v===m.actor){
      if(p!=null)return;
      p=q;
    }else if(v===m.stone)blocks.push(q);
    else if(m.resources.has(v))prey.push({p:q,ink:v});
    else if(grid[y-m.radius][x-m.radius]!==m.floor&&grip===-1){
      grip=q;blocks.push(q);
    }else return;
  }
  if(p==null||blocks.length!==m.count)return;
  return {p,blocks,prey,grip};
}
export function arena(rows){
  for(const {basis,local:grid,axes} of orientations(rows)){
    const w=grid[0].length;
    const parts=geometricComponents(grid);
    const figures=parts.filter(t=>t.rectangular&&t.area>1&&t.bbox[2]-t.bbox[0]===t.bbox[3]-t.bbox[1]);
    const side=histogram(figures.map(t=>t.bbox[2]-t.bbox[0]+1))[0]?.[0];
    if(!side||!(side%2))continue;
    const tiles=figures.filter(t=>t.area===side*side);
    const colors=histogram(tiles.map(t=>t.color));
    if(colors.length<3||colors[0][1]<=colors[1][1])continue;
    const stone=colors[0][0];
    const unit=tiles.map(t=>t.bbox).flatMap(([x,y])=>[Math.abs(x-tiles[0].bbox[0]),Math.abs(y-tiles[0].bbox[1])]).reduce(gcd);
    if(!(unit%2)||unit<=side)continue;
    const radius=(unit-1)/2;
    const markers=parts.filter(t=>t.rectangular&&t.bbox[2]-t.bbox[0]+1===side&&t.area<side*side&&
      t.bbox[1]>Math.max(...tiles.map(t=>t.bbox[3]))&&t.bbox[1]>grid.length-unit);
    const identity=colors.slice(1).filter(([c,n])=>n===1&&markers.some(t=>t.color===c));
    if(identity.length!==1)continue;
    const actor=identity[0][0],resources=new Set(colors.map(t=>t[0]).filter(c=>c!==actor&&c!==stone));
    const floor=grid[tiles[0].bbox[1]-1]?.[tiles[0].bbox[0]];
    if(floor==null||tiles.some(t=>grid[t.bbox[1]-1]?.[t.bbox[0]]!==floor))continue;
    const zero=tiles[0].bbox.slice(0,2).map(v=>(v+Math.floor(side/2))%unit);
    const width=Math.ceil((w-zero[0])/unit);
    const cells=[],center=[];
    const bottom=Math.min(...markers.map(t=>t.bbox[1]));
    for(let y=zero[1];y+radius<bottom;y+=unit)for(let x=zero[0];x+radius<w;x+=unit){
      if(x<radius||y<radius||grid[y-radius][x-radius]!==floor)continue;
      const p=(y-zero[1])/unit*width+(x-zero[0])/unit;
      cells.push(p);center[p]=[x,y];
    }
    if(cells.length<=tiles.length)continue;
    const delta=[0,-width,width,-1,1];
    const adj=[],dist=[],metric=[];
    for(const p of cells)adj[p]=delta.map(d=>center[p+d]&&
      Math.abs(center[p+d][0]-center[p][0])<=unit?p+d:-1);
    for(const p of cells){
      const seen=new Set([p]),cost=dist[p]=[],l1=metric[p]=[];
      cost[p]=0;
      for(const v of seen)for(const q of adj[v])if(q>=0&&!seen.has(q)){
        cost[q]=cost[v]+1;seen.add(q);
      }
      for(const q of cells)l1[q]=(Math.abs(center[p][0]-center[q][0])+Math.abs(center[p][1]-center[q][1]))/unit;
    }
    const m={basis,axes,width,radius,actor,stone,resources,center,cells,delta,adj,dist,metric,floor,count:colors[0][1]};
    const s=readPursuit(m,rows);
    if(!s||s.prey.length!==tiles.length-s.blocks.length-1||s.prey.some(t=>dist[t.p][s.p]==null))continue;
    s.blocks.sort(sort);
    return {...m,state:s};
  }
}
