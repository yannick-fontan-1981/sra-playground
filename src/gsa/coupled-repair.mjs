import {unmet} from './inset-constraints.mjs';

import {togglePlan} from './factors/interventions.mjs';
export {togglePlan};

export const affectedBy=(t,form)=>form==='self'?[t.index]:
  form==='neighbours'?t.within.filter(i=>i!==t.index):t.within;
export function scope(m,i){
  const t=m.tiles[i];
  if(t.reference)return [];
  if(m.effects.has(i))return m.effects.get(i);
  const forms=m.forms.get(t.sign);
  return affectedBy(t,forms?.[0]??'joint');
}
const following=(m,v)=>m.successor.get(v)??m.domain[(m.domain.indexOf(v)+1)%m.domain.length];
export function forecast(m,values,i){
  const z=values.slice();
  for(const j of scope(m,i))z[j]=following(m,values[j]);
  return z;
}
export function reconcile(m,before,i,after){
  const t=m.tiles[i],ids=before.flatMap((v,j)=>v!==after[j]?[j]:[]);
  if(t.reference&&!ids.length)return;
  const key=t.sign;
  const old=m.forms.get(key)??['joint','self','neighbours'];
  const fits=old.filter(form=>affectedBy(t,form).join()===ids.join());
  if(fits.length)m.forms.set(key,fits);
  m.effects.set(i,ids);
  for(const j of ids)m.successor.set(before[j],after[j]);
}
export function repairs(m,values){
  const wrong=unmet(m,values);
  if(!wrong.length)return {path:[]};
  const grouped=m.tiles.some(t=>t.marks.length||m.effects.get(t.index)?.length>1);
  if(!grouped){
    const jobs=[];
    for(const i of wrong){
      const t=m.tiles[i];
      if(!scope(m,i).includes(i))return;
      let v=values[i],cost=0;
      while(!t.allowed.includes(v)&&cost<m.domain.length){cost++;v=following(m,v)}
      if(!t.allowed.includes(v))return;
      jobs.push({i,cost});
    }
    // Obtain evidence for the longest unobserved prefix while repairing it.
    const path=jobs.sort((a,b)=>b.cost-a.cost).flatMap(t=>Array(t.cost).fill(t.i));
    return {path,independent:true};
  }
  if(m.domain.length!==2)return;
  const masks=m.tiles.map(t=>scope(m,t.index));
  const rhs=m.tiles.map((t,i)=>t.allowed.length===1?Number(t.allowed[0]!==values[i]):null);
  const plan=togglePlan(masks,rhs);
  if(!plan)return;
  // Test a non-clipped stencil first when possible. Avoid substituting a
  // cheaper fictional unit action for a button with a compound effect.
  const info=i=>{
    const t=m.tiles[i];
    return ((m.forms.get(t.sign)?.length??3)>1&&t.marks.length?2:1)*masks[i].length;
  };
  plan.path.sort((a,b)=>info(b)-info(a)||b-a);
  return plan;
}
