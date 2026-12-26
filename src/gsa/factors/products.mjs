// A repeated display and its neighbouring samples suggest independent
// factors. An external population can supply obligations to visit if
// its size equals the product and each varied value has the right
// multiplicity. The path uses relative changes, not a named palette.
import {inside,by} from './scene.mjs';
export function readouts(s){
  return s.objects.flatMap(t=>{
    if(!t.rectangular)return [];
    const frame=[...t.neighbors].map(i=>s.all[i]).find(v=>v?.bounded&&inside(t.bbox,v.bbox));
    return frame?[{t,frame}]:[];
  });
}

export function product(parts,displays){
  const sizes=parts.map(t=>t.length),stride=[1];
  for(const n of sizes)stride.push(stride.at(-1)*n);
  const count=stride.at(-1);
  if(count>256)return;
  const edges=Array.from({length:count},(_,i)=>sizes.map((n,j)=>{
    const old=Math.floor(i/stride[j])%n,step=(old+1)%n;
    return {to:i+stride[j]*(step-old),command:{d:6,p:displays[j].p},
      factor:j,box:displays[j].bbox,stable:displays.filter((_,i)=>i!==j).map(t=>t.bbox),ordinal:step};
  }));
  return {edges,start:0,required:edges.map((_,i)=>i),support:count,law:'product'};
}
export function* products(s){
  const outputs=readouts(s);
  for(const group of by(outputs,t=>t.t.shape).values()){
    if(group.length<2||group.length>8)continue;
    const controls=group.map(v=>v.t);
    for(const d of [0,1]){
      if(!controls.every(t=>t.p[1-d]===controls[0].p[1-d]))continue;
      controls.sort((a,b)=>a.p[d]-b.p[d]);
      const gap=Math.min(...controls.slice(1).map((t,i)=>t.p[d]-controls[i].p[d]));
      for(const marks of s.cells.values()){
        if(marks[0].area>=controls[0].area||marks.length<2*controls.length)continue;
        for(const row of by(marks.filter(t=>t.rectangular),t=>t.p[1-d]).values()){
          if(row.length<controls.length*2)continue;
          const palettes=controls.map(v=>row.filter(t=>Math.abs(v.p[d]-t.p[d])*2<gap).sort((a,b)=>a.p[d]-b.p[d]).map(t=>t.color));
          if(!palettes.every((p,i)=>p.length>=2&&new Set(p).size===p.length&&p.includes(controls[i].color)))continue;
          const count=palettes.reduce((n,p)=>p.length*n,1);
          const ink=new Set(palettes.flat());
          const population=[...s.cells.values()].find(cluster=>{
            if(cluster.length!==count||cluster===marks)return false;
            // A sample may be the same ink as its frame. Count every
            // pixel at a common interior location, including this case.
            const h=cluster[0];
            if(Math.min(h.a,h.b)<3)return false;
            const sites=[];
            for(let y=1;y<h.b-1;y++)for(let x=1;x<h.a-1;x++){
              const values=cluster.map(t=>s.rows[t.y+y][t.x+x]);
              if(values.every(v=>ink.has(v))&&new Set(values).size>1)sites.push(values);
            }
            return palettes.every(p=>sites.some(v=>p.every(color=>v.filter(c=>c===color).length*p.length===count)))&&
              new Set(cluster.map((_,j)=>sites.map(v=>v[j]).join())).size===count;
          });
          if(!population)continue;
          const m=product(palettes,controls);
          if(m)yield {...m,domains:palettes.map(q=>q.length),samples:population.length};
        }
      }
    }
  }
}
