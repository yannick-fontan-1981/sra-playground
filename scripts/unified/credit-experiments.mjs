// Oversample the moments before level credit, and earlier moments in
// the same trajectories. The chooser never learns how a view was sampled.
import {pathToFileURL} from 'node:url';
import {collect,candidates} from './order-experiments.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
const same=(t,z)=>t.action===z.action&&t.point?.x===z.point?.x&&t.point?.y===z.point?.y;
export function positions(examples,howMany=2){
  const list=[];
  let start=0,count=0;
  for(const [i,t]of examples.entries()){
    if(!t.credit)continue;
    const first=i-1;
    if(first>=start){
      if(first>start)list.push(Math.floor((first+start)/2));
      list.push(first);
    }
    start=i+1;
    if(++count===howMany)break;
  }
  return list;
}
export function options(view,menu,b,next,available){
  const attempts=candidates(view,menu,b);
  if(available.includes(b.action))attempts.push(b);
  if(menu.includes(6)&&available.includes(6)){
    const before=scan(view),after=scan(next);
    const known=new Set(before.objects.map(t=>t.signature));
    const newObjects=after.objects.filter(t=>!known.has(t.signature));
    for(const t of newObjects.slice().sort((a,b)=>b.area-a.area||a.i-b.i).slice(0,3))
      attempts.push({action:6,point:{x:t.point[0],y:t.point[1]}});
    attempts.push(...candidates(next,available,b).filter(t=>t.action===6));
  }
  return attempts.filter((t,i)=>available.includes(t.action)&&!attempts.slice(0,i).some(x=>same(t,x))&&
    (!t.point||view[t.point.y]?.[t.point.x]!=null&&next[t.point.y]?.[t.point.x]!=null));
}
export const design={name:'earlier-and-credit',positions,options};
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [input,dir,output,part,count]=process.argv.slice(2);
  await collect(input,dir,output,part,count,design);
}
