// Compare two replies to interventions from one common predecessor.
// Scores contain no coordinates, absolute directions or colour values.
// All lengths use the same units in both replies. Do not compare
// scenes of different sizes without an independently verified map.
import {scan} from './scene.mjs';

export const names=[
  ['palette','concentration','dominant','regions','cohesion','largest','contacts',
    'perimeter','turns','reflection','rotation','axis','rim','enclosed','branching'],
  ['entities','singles','pairs','types','repeated','replicas','squares','solids',
    'frames','inner','surrounded','variety','matches','novelForm','contacted'],
  ['nearest','sameMaterial','distinctMaterial','sameShape','singletons','aligned',
    'parallel','matchingAxis','exceptionAxis','crossContact','likeContact','anchorContact']
];
const sum=(list,f)=>list.reduce((a,v)=>a+Number(f(v)),0);
const count=(items,f)=>sum(items,t=>!!f(t));
const dot=(a,b)=>a===b?0:1;
function field(s){
  const {h,w,rows,all}=s;
  let border=0,corners=0,vertical=0,horizontal=0,rotation=0;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const row=rows[y],v=row[x],left=x&&dot(v,row[x-1]),above=y&&dot(v,rows[y-1][x]);
    border+=left+above;
    if(x&&y){
      const a=dot(row[x-1],rows[y-1][x-1]),b=dot(rows[y-1][x],rows[y-1][x-1]);
      if((above||a)&&(left||b))corners++;
    }
    vertical+=dot(v,row[w-1-x]);
    horizontal+=dot(v,rows[h-1-y][x]);
    rotation+=dot(v,rows[h-1-y][w-1-x]);
  }
  const sizes=[...s.inks.values()].map(group=>sum(group,t=>t.area));
  return [sizes.length,sum(sizes,t=>t*t),Math.max(...sizes),all.length,
    sum(all,t=>t.area**2),Math.max(...all.map(t=>t.area)),sum(all,t=>t.neighbors.size),
    border,corners,Math.min(vertical,horizontal),rotation,Math.max(vertical,horizontal),
    count(all,t=>!t.margin),count(all,t=>t.margin>0),count(all,t=>t.neighbors.size>2)];
}
function composition(s){
  const {objects:a}=s;
  return [a.length,count(a,t=>t.count===1),count(a,t=>t.count===2),s.kinds.size,
    count(a,t=>t.repeats>1),count(a,t=>t.copies>1),count(a,t=>t.a===t.b),
    count(a,t=>t.rectangular),count(a,t=>t.margin===0),count(a,t=>t.container),
    count(a,t=>t.encloses.length),count(a,t=>t.repeats>t.copies),
    sum(a,t=>t.comparable),count(a,t=>t.repeats===1&&t.count>1),
    count(a,t=>t.neighbors.size>1)];
}
function proximity(s){
  const a=s.objects;
  if(a.length>160)return names[2].map(()=>null);
  const axes=[0,0,0,0],contacts=[0,0,0],costs=[0,0,0,0,0];
  for(const t of a){
    // Twice the centres avoids a rounding bias under reflection.
    const x=t.x+t.r,y=t.y+t.s,seq=t.count===1;
    const nearest=costs.map(()=>Infinity);
    for(const u of a)if(u!==t){
      const dx=Math.abs(x-u.x-u.r),dy=Math.abs(y-u.y-u.s);
      const same=u.color===t.color,shape=u.shape===t.shape,unique=seq&&u.count===1;
      const r=dx+dy;
      if(!dx||!dy){axes[0]++;if(same)axes[1]++;if(shape)axes[2]++;if(unique)axes[3]++}
      if(u.neighbors.has(t.i)){
        contacts[0]++;if(shape)contacts[1]++;if(unique)contacts[2]++;
      }
      nearest[0]=Math.min(nearest[0],r);
      const k=same?1:2;
      nearest[k]=Math.min(nearest[k],r);
      if(shape)nearest[3]=Math.min(nearest[3],r);
      if(unique)nearest[4]=Math.min(nearest[4],r);
    }
    for(let i=0;i<nearest.length;i++)if(Number.isFinite(nearest[i]))costs[i]+=nearest[i];
  }
  return [...costs,...axes,...contacts];
}
export const describeReply=s=>[field(s),composition(s),proximity(s)];
export const summarize=rows=>describeReply(scan(rows));
export function contrast(a,b,fields=names){
  const masks=fields.map(()=>0);
  for(const [g,terms]of fields.entries()){
    for(let j=0;j<terms.length;j++){
      const x=a[g][j],y=b[g][j];
      if(x!=null&&y!=null&&x>y)masks[g]|=1<<j;
    }
  }
  return masks;
}
