// Additional finite tests of equality with integer semantics. The
// statements for sums and phase concern exact integer arithmetic. Refuse
// large parameters instead of relying on a rounded result.
import {derive} from './finite-relations.mjs';
import {separatingInputs} from './separating-inputs.mjs';
import {indices,sameEncoding,distinct} from './collections.mjs';

const small=x=>Number.isSafeInteger(x)&&Math.abs(x)<=100000;
const bounded=t=>t==null||typeof t==='boolean'||small(t)||
  Array.isArray(t)&&t.length<=64&&t.every(bounded)||typeof t==='object'&&!Array.isArray(t)&&Object.values(t).every(bounded);
const atWidth=n=>Array(n).fill(0);
const gcd=(a,b)=>b?gcd(b,a%b):a;

function translations(laws){
  const widths=distinct(laws.flatMap(t=>t.changes.length?[t.changes[0].length]:[]));
  if(laws.some(t=>t.changes.some(d=>d.length!==t.changes[0].length||!d.every(small))))return;
  const inputs=[[],[0],...widths.map(atWidth)];
  for(const {changes,lower,upper}of laws){
    const n=changes[0]?.length;
    if(!n)continue;
    const bounds=indices(n).map(i=>{
      let offset=0,lo=-Infinity,hi=Infinity;
      for(const delta of changes){
        offset+=delta[i];
        if(lower?.[i]!=null)lo=Math.max(lo,lower[i]-offset);
        if(upper?.[i]!=null)hi=Math.min(hi,upper[i]-offset);
      }
      return {lo,hi};
    });
    if(bounds.some(t=>t.lo>t.hi))continue;
    // Each nonempty acceptance set is an integer box. On that box
    // the output is the initial vector plus a constant. Inspect all
    // end points and their immediate neighbours on a feasible slice.
    const start=bounds.map(t=>Math.min(t.hi,Math.max(t.lo,0)));
    inputs.push(start);
    for(const [i,{lo,hi}]of bounds.entries())for(const v of [lo-1,lo,hi,hi+1])
      if(Number.isFinite(v))inputs.push(start.with(i,v));
  }
  return {kind:'box',inputs};
}
function periods(laws){
  const widths=distinct(laws.map(t=>t.period.length));
  if(laws.some(t=>t.step.length!==t.period.length||!t.period.every(r=>small(r)&&r>=1)||
    !t.step.every(small)||!small(t.elapsed??1)))return;
  const inputs=widths.map(atWidth);
  if(widths.length===1)for(const i of indices(widths[0])){
    const [a,b]=laws.map(t=>t.bounce?Math.max(1,2*(t.period[i]-1)):t.period[i]);
    const n=a*b/gcd(a,b);
    if(n+inputs.length>8192)return;
    for(let j=0;j<n;j++)inputs.push(atWidth(widths[0]).with(i,j));
  }
  return {kind:'period',inputs};
}
function reorder(laws){
  const swaps=laws.flatMap(t=>t.swaps);
  if(swaps.some(t=>t.length!==2||!t.every(i=>small(i)&&i>=0&&i<64)))return;
  // Domain determined by the largest address. All later coordinates
  // are copied. Distinct symbols identify the permutation.
  const widths=laws.map(t=>Math.max(-1,...t.swaps.flat())+1);
  return {kind:'permutation',inputs:distinct(widths).map(indices)};
}
function assignments(laws){
  if(laws.some(t=>t.prices.some(row=>row.length!==t.prices[0].length||row.some(v=>v!=null&&!small(v)))))return;
  const n=Math.max(...laws.map(t=>t.prices.length)),m=Math.max(...laws.map(t=>t.prices[0]?.length??0));
  // Only multiplicities matter. Beyond the largest capacity both
  // outputs are impossible, except where a demand itself is undefined.
  if(m>10||n>16)return;
  const inputs=[];
  function visit(v,first){
    if(inputs.length>8192)return;
    inputs.push(v);
    if(v.length>=Math.max(1,m))return;
    for(let i=first;i<n;i++)visit(v.concat(i),i);
  }
  visit([],0);
  if(inputs.length>8192)return;
  return {kind:'multiset',inputs};
}
export function readoutBasis(f,laws){
  if(laws.length!==2)return;
  const original=separatingInputs(f,laws);
  if(original)return original;
  if(!bounded(laws))return;
  if(f==='balance')return translations(laws);
  if(f==='phase')return periods(laws);
  if(f==='exchange')return reorder(laws);
  if(f==='cover')return assignments(laws);
}
export function readout(f,laws){
  const basis=readoutBasis(f,laws);
  if(!basis)return {status:'unknown'};
  let domain,example,measured=0;
  for(const values of basis.inputs){
    const [a,b]=laws.map(t=>derive(f,values,t));
    if(a!=null&&b!=null){
      measured++;
      if(!sameEncoding(a,b))example??={values,a,b};
    }else if(a||b)domain??={values,a:a??null,b:b??null};
  }
  const status=example?'different':domain?'domain':measured?'equal':'unreadable';
  return {status,kind:basis.kind,n:basis.inputs.length,measured,example,domain};
}
