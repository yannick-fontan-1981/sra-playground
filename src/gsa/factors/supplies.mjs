// Test a relation between the material that is being depleted and the
// material at an intervention. The gauge itself is not a supply site.
import {at,key,unit,contains,move} from './scene.mjs';
export function overlaps(t,reading){
  const {first,d,capacity}=reading;
  for(let j=0;j<capacity;j++)if(contains(t.bbox,at(first,d,j)))return true;
  return false;
}
export function potential(s,reading,g){
  const points=new Map();
  if(!reading)return points;
  const current=key(g.center),r=g.rate;
  for(const t of s.objects){
    if(t.scale>Math.max(g.w,g.h,r)||g.parts.includes(t)||overlaps(t,reading))continue;
    const p=at(g.center,t.p.map((v,j)=>Math.round((v-g.center[j])/r)),r);
    const x=p[0]-Math.floor((g.w-1)/2),y=p[1]-Math.floor((g.h-1)/2);
    const id=key(p);
    if(id===current||t.x<x||t.y<y||t.r>=x+g.w||t.s>=y+g.h)continue;
    const site=points.get(id)??{p,same:false,spent:false,parts:[]};
    site.same||=t.color===reading.before;
    site.spent||=t.color===reading.after;
    site.parts.push(t);
    points.set(id,site);
  }
  return points;
}
export function opportunities(s,reading,groups){
  const sites=groups.map(g=>potential(s,reading,g));
  return c=>{
    let touched=[];
    if(c.p){
      touched=s.objects.filter(t=>contains(t.bbox,c.p)&&!overlaps(t,reading))
        .map(t=>({same:t.color===reading.before,spent:t.color===reading.after,parts:[t]}));
    }else if(move(c.d)){
      const d=unit[c.d];
      for(const [i,g] of groups.entries()){
        const t=sites[i].get(key(at(g.center,d,g.rate*g.sign[+!!d[1]])));
        if(t)touched.push(t);
      }
    }
    return {contact:touched.length>0,same:touched.some(x=>x.same),
      spent:touched.some(x=>x.spent),single:touched.length===1};
  };
}
