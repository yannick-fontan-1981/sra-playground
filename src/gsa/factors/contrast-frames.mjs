// Work on two binary factors, not four unrelated slots. Changing their
// order or coding preserves the incidence of the square. The fourth
// reading is never consulted, not even during a change of coordinates.
import {transfer,rankMeasurements,elementary} from './variations/analogy.mjs';
export const frames=['original','exchanged','inverted','square','signed','scales','together'];
export const fields=['pairs','covered','first','answers','novel','available','newFirst','changed','gain','loss','added','newAdded'];
export const frameCounts=()=>Object.fromEntries(frames.flatMap(k=>fields.map(x=>[k+x,0])));
export function frameMap(mask,swap){
  return [0,1,2,3].map(i=>(swap?((i&1)<<1)+(i>>1):i)^mask);
}
function add(pool,value,groups){
  let entry=pool.get(value);
  if(!entry)pool.set(value,entry={value,groups:[]});
  entry.groups.push(...groups);
}
function settle(pool,values,cell,maximum){
  const answers=[...pool.values()];
  const first=rankMeasurements(answers,values,cell,{maximum})[0]?.value??elementary(values,cell).simple;
  return {options:[...pool.keys()].sort((a,b)=>a-b),first};
}
export function expandFrames(index,size,values,cell,maximum=Infinity,sizes=[2,3,4,5,6,7,8]){
  if(!sizes.includes(size))throw Error('The original scale must be included');
  if(!Number.isInteger(cell)||cell<0||cell>3)throw Error('Missing cell');
  const buckets=Object.fromEntries(frames.map(k=>[k,new Map()]));
  const seen=[0,1,2,3].filter(i=>i!==cell).map(k=>values[k]);
  const views=[];
  for(const mask of [0,1,2,3])for(const swap of [false,true])for(const sign of [1,-1]){
    const coordinates=frameMap(mask,swap),missing=coordinates.indexOf(cell);
    const data=coordinates.map(k=>k===cell?null:sign*values[k]);
    const targets=['together'];
    if(sign===1&&!mask&&!swap)targets.push('scales');
    const local=['signed'];
    if(sign===1){
      local.push('square');
      if(!swap)local.push('inverted');
      if(!mask)local.push('exchanged');
      if(!mask&&!swap)local.push('original');
    }
    views.push({targets,local,data,missing,sign});
  }
  for(const scale of new Set(sizes)){
    const table=index(scale);
    for(const {targets,local,data,missing,sign}of views){
      const answers=transfer(table,data,missing,sign===1?{maximum}:{minimum:-maximum,maximum:0});
      const include=scale===size?targets.concat(local):targets;
      for(const row of answers){
        const value=sign*row.value||0;
        for(const target of include)add(buckets[target],value,row.groups);
      }
    }
  }
  const outcomes=Object.fromEntries(frames.map(k=>[k,settle(buckets[k],values,cell,maximum)]));
  return {seen,outcomes};
}
export function gradeFrames(stats,prepared,actual,count=1){
  if(!prepared||!Number.isSafeInteger(actual))return;
  const {outcomes,seen}=prepared;
  const novel=!seen.includes(actual),initial=outcomes.original,correct=initial.first===actual;
  for(const k of frames){
    const p=outcomes[k],covered=p.options.includes(actual),first=p.first===actual;
    const extra=covered&&!initial.options.includes(actual);
    const row=[1,covered,first,p.options.length,novel,novel&&covered,novel&&first,
      initial.first!==p.first,!correct&&first,correct&&!first,extra,novel&&extra];
    fields.forEach((field,i)=>{if(row[i])stats[k+field]+=Number(row[i])*count});
  }
}
export const describeFrames=t=>frames.map(k=>({frame:k,...Object.fromEntries(fields.map(x=>[x,t[k+x]]))}));
