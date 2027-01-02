// Look for two views of a collection. A row of individual tokens
// next to an outlined specification can carry a count or a property.
// Its reading is provisional until compared to the field itself.
import {by} from '../../factors/scene.mjs';

const along=(t,k)=>t.bbox[k+2]-t.bbox[k]+1;
const cmp=(a,b)=>a-b;
export const bag=inks=>inks.toSorted(cmp).join('/');

function rim(t){
  return t.a>2&&t.b>2&&t.area===2*(t.a+t.b-2)&&
    t.mask.every(([i,j])=>!i||!j||i+1===t.a||j+1===t.b);
}
const separate=(a,b)=>a.r<b.x||a.x>b.r||a.s<b.y||a.y>b.s;

function pattern(scene,box,k,row,g){
  const j=1-k;
  const narrow=along(row[0],k);
  const width=along(box,k)-2,breadth=along(box,j)-2;
  if(width<=narrow||!g.spend('inspected',width*breadth+row.length*3))return;
  const order=row.toSorted((a,b)=>a.bbox[k]-b.bbox[k]);
  const stride=order[1].bbox[k]-order[0].bbox[k];
  if(stride<=narrow||order.some((u,i)=>u.bbox[k]!==order[0].bbox[k]+stride*i))return;
  const series=[];
  for(let a=0;a<width;a++){
    const inks=new Set();
    for(let b=0;b<breadth;b++){
      const x=box.x+1+(k?b:a),y=box.y+1+(k?a:b);
      inks.add(scene.rows[y][x]);
    }
    if(inks.size!==1)return;
    const ink=inks.values().next().value;
    if(series.at(-1)?.ink===ink)series.at(-1).length++;
    else series.push({ink,length:1});
  }
  const current=order.map(t=>t.color);
  if(series.length===1)return {current,target:{uniform:series[0].ink}};
  // A mark has the same unit as one entry of the register. Reject
  // competing readings instead of identifying the paper by its hue.
  const valid=[];
  for(const paper of new Set(series.map(t=>t.ink))){
    const marks=series.filter(t=>t.ink!==paper);
    if(!current.includes(paper)&&marks.every(t=>t.length===narrow)&&marks.length<=current.length)
      valid.push(marks.map(t=>t.ink));
  }
  if(valid.length===1)return {current,target:{exact:valid[0]}};
}

export function registers(scene,g){
  const offers=[];
  if(!g.spend('inspected',scene.objects.length*2))return [];
  for(const box of scene.objects){
    if(box.rectangular||box.a<3||box.b<3||box.area!==2*(box.a+box.b-2))continue;
    if(!g.spend('inspected',box.area)||!rim(box))continue;
    for(const k of [0,1]){
      if(!g.spend('links',scene.objects.length*2))return [];
      const j=1-k;
      const aligned=scene.objects.filter(t=>t.rectangular&&separate(t,box)&&
        t.bbox[j]===box.bbox[j]+1&&t.bbox[j+2]+1===box.bbox[j+2]);
      for(const items of by(aligned,t=>t.shape).values()){
        if(items.length<2)continue;
        const parsed=pattern(scene,box,k,items,g);
        if(parsed)offers.push({...parsed,box:box.bbox,k,unit:along(items[0],k)});
      }
    }
  }
  return offers;
}
export function confirmRegister(scene,r,values,g){
  if(!g.spend('comparisons',scene.objects.length*2+values.length*4))return;
  const {box,k,unit}=r,j=1-k;
  const panel=scene.objects.find(t=>t.bbox.every((v,i)=>v===box[i]));
  if(!panel)return;
  const line=scene.objects.filter(t=>t.rectangular&&separate(t,panel)&&
    t.bbox[j]===box[j]+1&&t.bbox[j+2]+1===box[j+2]&&along(t,k)===unit);
  return bag(line.map(t=>t.color))===bag(values);
}

export function difference(target,values){
  if(target.uniform!=null)return values.filter(v=>v!==target.uniform).length;
  const due=target.exact.slice();
  let excess=0;
  for(const v of values){
    const k=due.indexOf(v);
    if(k<0)excess++;
    else due.splice(k,1);
  }
  return excess+due.length;
}
