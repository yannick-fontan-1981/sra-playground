// A demand is a spatial conjunction. A neutral quadrant preserves prior
// information. Do not collect a colour until its required place is known.
export const sameMask=(a,b)=>a.every((v,i)=>v===b[i]);
export const overlay=(neutral,old,layer)=>layer.map((v,i)=>v===neutral?old[i]:v);
export function recipes(m,source){
  const out=[];
  for(const [goal,d] of m.targets.entries()){
    if(sameMask(source,d.mask)){out.push({goal,need:[]});continue}
    const seen=new Set();
    function complete(mask,taken){
      if(sameMask(mask,d.mask)){
        const key=taken.slice().sort((a,b)=>a-b).join();
        if(!seen.has(key))out.push({goal,need:taken});
        seen.add(key);
        return;
      }
      const slot=d.mask.findIndex((v,i)=>mask[i]!==v);
      for(const [j,p] of m.paints.entries()){
        if(taken.includes(j)||p.mask[slot]!==d.mask[slot])continue;
        if(p.mask.some((v,i)=>v!==m.white&&v!==d.mask[i]))continue;
        complete(overlay(m.white,mask,p.mask),[...taken,j]);
      }
    }
    complete(source,[]);
  }
  return out;
}
export function allocations(m){
  const options=m.s.masks.map(mask=>recipes(m,mask)),all=[];
  function visit(a){
    if(a.length===m.groups.length){all.push(a);return}
    for(const choice of options[a.length])if(!a.some(q=>
      q.goal===choice.goal||q.need.some(i=>choice.need.includes(i))))visit([...a,choice]);
  }
  visit([]);
  return all;
}
