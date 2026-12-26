// Test semantic reassignment with and without a stable dictionary.
// No policy meets the latent mapping, target sizes or generating seed.
import assert from 'node:assert/strict';
import {make,census} from './inventory-scenes.mjs';

export const conditions=['literal','stable','inconsistent'];
// Neither the old uniform shift nor any other circular enumeration
// can explain these relabelings. Retain maps with some fixed points.
function alternatives(n){
  const out=[];
  function visit(prefix){
    if(prefix.length===n){
      const differences=new Set(prefix.map((v,i)=>(v+n-i)%n));
      if(differences.size>1)out.push(prefix);
      return;
    }
    for(let i=0;i<n;i++)if(!prefix.includes(i))visit([...prefix,i]);
  }
  visit([]);
  return out;
}
export function designs(seed){
  const t=make(seed),choices=alternatives(t.capacity.length);
  let z=seed^0x7f4a7c15;
  const pick=()=>{
    z^=z<<13;z^=z>>>17;z^=z<<5;
    return choices[(z>>>0)%choices.length];
  };
  const tasks=[{t,condition:'literal',...census(t,'cyclic')}];
  for(const condition of conditions.slice(1)){
    let found;
    for(let k=0;k<512&&!found;k++){
      const label=pick();
      const assignment=t.controls.map(()=>condition==='stable'?label:pick());
      if(condition==='inconsistent'){
        const observed=t.capacity.map(()=>new Set());
        for(const [i,parts] of t.controls.entries())
          for(const sign of parts[t.channel])observed[sign].add(assignment[i][sign]);
        // A difference on a never-occurring sign does not count.
        if(!observed.some(s=>s.size>1))continue;
      }
      const scene={...t,assignment};
      const r=census(scene,'cyclic');
      if(r.distance>=2&&r.distance<=5)found={t:scene,condition,...r};
    }
    if(!found)return;
    tasks.push(found);
  }
  return tasks;
}
