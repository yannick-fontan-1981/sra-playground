// An intervention series separates rival explanations of a remote
// change. The sample unit is one relation over an entire episode, not
// a frame. Direct interventions on the output are excluded.
import {by,scan,contains,taxicab} from './scene.mjs';

const functions={
  constant:()=>false,
  some:n=>n>0,
  once:n=>n===1,
  odd:n=>n%2===1,
  all:(n,k)=>n===k
};
export const quantifiers=Object.keys(functions);
export function applies(op,n,k){
  if(typeof op==='string')return functions[op](n,k);
  // An activation may require an interval, a complement or a class of
  // counts. Counts are over occupied sites, irrespective of identity.
  const {min=0,max=k,allowed,negated=false}=op;
  return (min<=n&&n<=max&&(!allowed||allowed.includes(n)))!==negated;
}
export function compatible(n,k,response){
  return quantifiers.filter(op=>n.every((x,i)=>applies(op,x,k)===response[i]));
}
function present(t,rows){
  let count=0;
  for(const [u,v] of t.mask)count+=Number(rows[t.y+v]?.[t.x+u]===t.color);
  return count*2>=t.mask.length;
}
export function programs(sequence){
  if(sequence.length<3||!sequence.some(t=>t.c===6))return [];
  const base=scan(sequence[0].r);
  const body=base.objects.filter(t=>t.area>=2&&t.scale*3<=Math.min(base.w,base.h));
  const events=sequence.slice(1);
  const paths=body.map(t=>{
    const absent=events.map(x=>!present(t,x.r));
    const first=absent.indexOf(true);
    if(first<0)return;
    const v=sequence[first];
    const direct=v.c===6&&v.p&&contains(t.bbox,v.p);
    return {t,absent,first,direct:!!direct};
  }).filter(Boolean);
  const results=[];
  for(const [kind,a] of by(paths,t=>t.t.kind)){
    if(a.length<2||a.length!==body.filter(t=>t.kind===kind).length||!a.every(t=>t.direct))continue;
    if(new Set(a.map(t=>t.first)).size!==a.length)continue;
    const occupancy=events.map((v,i)=>a.filter(t=>t.absent[i]).length);
    const changes=new Set(a.map(t=>t.first));
    for(const x of paths){
      if(x.t.kind===kind||x.t.color!==a[0].t.color||!changes.has(x.first)||x.direct)continue;
      const merged=a.filter(t=>t.first===x.first);
      if(merged.some(t=>taxicab(t.t.p,x.t.p)<2*Math.max(t.t.scale,x.t.scale)))continue;
      const laws=compatible(occupancy,a.length,x.absent);
      if(!laws.length)continue;
      results.push({links:a.length,attempts:a.map(t=>sequence[t.first].i),change:sequence[x.first].i,
        source:a.map(t=>t.t.bbox),output:x.t.bbox,occupancy,response:x.absent,laws});
    }
  }
  return results;
}
export function summarize(sources){
  const weights=quantifiers.map(h=>sources.filter(samples=>samples.some(x=>x.laws.includes(h))).length);
  return {op:'cohort',weights};
}
export function validCohort(v){
  return Object.keys(v).length===2&&Array.isArray(v.weights)&&v.weights.length===quantifiers.length&&
    v.weights.every(x=>Number.isSafeInteger(x)&&x>=0&&x<=1000);
}
export class Connections{
  constructor(memory){
    this.support=memory.find(t=>t.op==='cohort')?.weights;
    this.samples=[];
  }
  relation(){return this.candidates()[0]}
  candidates(){
    // A passive surface is the minimum-change prediction. Contradictory
    // local observations take precedence over a transfer.
    const fit=quantifiers.map((op,j)=>{
      let errors=0,hits=0;
      for(const {k,before,after,shift} of this.samples){
        const response=applies(op,before,k)!==applies(op,after,k);
        if(response!==shift)errors++;
        else if(response)hits++;
      }
      return {op,errors,hits,sources:this.support?.[j]??0};
    });
    return fit.sort((a,b)=>a.errors-b.errors||b.hits-a.hits||b.sources-a.sources);
  }
  see(k,before,after,shift){
    if(before===after||k<1)return;
    this.samples.push({k,before,after,shift});
  }
}
