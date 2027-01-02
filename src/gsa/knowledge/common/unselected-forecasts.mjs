// Lab C. A proposal that was not executed is not an observation.
// Reuse only its forecast on models that still exist, in the same
// domain, under a change of representation proved to preserve the law.
import {align} from './witness-continuity.mjs';
import {generation} from './generation.mjs';
import {partition} from './relevant-partitions.mjs';

const fields=['handover','identity','interval','strength'];
const canonical=row=>row.map(v=>Number(v!==row[0])).join('');
const equal=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
const range=n=>Array.from({length:n},(_,i)=>i);
const key=a=>fields.map(k=>a[k]).join('/');
function projection(prior,next,g){
  const a=prior.maintain,b=next.maintain;
  if(!a?.length||!b?.length||!g.spend('inspected',(a.length+b.length)*fields.length)||
    !g.spend('comparisons',a.length*b.length))return;
  const ids=a.map(key),image=b.map(t=>ids.indexOf(key(t)));
  if(new Set(ids).size!==a.length||new Set(image).size!==b.length||image.includes(-1))return;
  return image;
}

// Permuting a live participant and extending an audience with inactive
// participants preserve every term in this vocabulary. Removing a live
// participant or a required permission has no such guarantee.
export function relocate(sample,limits,g){
  const {frames,original,authority}=sample,n=limits.people;
  if(!Number.isSafeInteger(n)||n<1||n>16||typeof limits.links!=='boolean'||
    authority.length>Number(limits.links)||frames.length!==2||
    !g.spend('inspected',frames.length*(frames[0].length+1)+2*authority.length))return;
  const kept=range(frames[0].length).filter(i=>frames.some(t=>t[i])||
    authority.some(t=>t.includes(i))||i===original);
  if(kept.length>n)return;
  if(!g.spend('formed',n*frames.length+authority.length*2+kept.length))return;
  const image=new Map(kept.map((id,j)=>[id,n-1-j]));
  return {original:image.get(original),
    frames:frames.map(t=>range(n).map(i=>i>=n-kept.length?t[kept[n-1-i]]:0)),
    authority:authority.map(pair=>pair.map(i=>image.get(i)))};
}

export function recover({history,prior,memory,demand,limits,scope},cost,opts={}){
  const g=generation(cost,'reconsider-unselected-forecast');
  const trace={work:g.stats,rejected:[],considered:[]};
  const refuse=reason=>({trace,reason});
  const map=projection(prior,memory,g);
  if(!map||map.length!==demand.length||!demand.every(v=>typeof v==='boolean'))return refuse('unidentified-projection');
  if(demand.every(t=>t===demand[0]))return refuse('settled');
  trace.projection=map;
  const desired={core:canonical(demand),scope,traits:{participants:limits.people}};
  const candidates=[];
  for(const [id,old]of history.entries()){
    if(opts.chosen&&!old.used||opts.empty)continue;
    if(!g.spend('constraints',map.length+4))return refuse('capacity');
    if(old.forecast.length!==prior.maintain.length||
      !old.forecast.every(x=>typeof x==='boolean'))return refuse('invalid-forecast');
    const forecast=map.map(i=>old.forecast[i]);
    const descriptor={core:canonical(forecast),scope:old.scope,
      traits:{participants:old.sample.frames[0].length}};
    const adapted=relocate(old.sample,limits,g);
    if(!adapted){trace.rejected.push({id,lack:'inadmissible-instance'});continue}
    const q={id,used:old.used,forecast,descriptor};
    trace.considered.push(q);candidates.push({...q,sample:adapted});
  }
  if(!candidates.length)return refuse('no-available-witness');
  const descriptors=candidates.map(q=>q.descriptor);
  const licenses=opts.rigid?[]:['participants'];
  const comparison=align(descriptors,[desired],licenses,g,{full:true});
  trace.comparison=comparison;
  if(comparison.lack)return refuse(comparison.lack);
  // Alternatives that separate exactly the same live pairs are
  // interchangeable for this need. Require the actual predictions
  // (including polarity) to hold if recomputation is requested.
  const usable=comparison.retained.map(t=>candidates[t.from]);
  if(!g.spend('comparisons',usable.length*map.length))return refuse('capacity');
  const best=usable.reduce((p,q)=>p.sample.authority.length<=q.sample.authority.length?p:q);
  if(opts.confirm){
    const check=partition(memory,best.sample,cost);
    if(!check||!equal(check,best.forecast))return refuse('lost-effect');
  }
  trace.matched={id:best.id,formerChoice:best.used,forecast:best.forecast,
    inverted:best.forecast[0]!==demand[0]};
  return {trace,proposal:best.sample};
}
