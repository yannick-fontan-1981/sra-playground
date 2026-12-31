// A finite set of obligations may share suppliers only at an equivalent
// opportunity. The opportunity is a physical relation or a measurement
// made while the same event is visible. A cover is a candidate. Every
// application still has to recheck its own constraints and actual return.
export function jointProvision(brain,demands,reason){
  if(!demands.length||demands.length>64||demands[0].slot==null||
      demands.some(x=>x.slot!==demands[0].slot||!x.providers?.length))return;
  const alternatives=demands.map(x=>[...new Set(x.providers)]);
  if(new Set(alternatives.flat()).size>12)return;
  const path=brain.infer('samePlacement',new Set(['simultaneous','sameOpportunity']),
    {alternatives},reason);
  return path?.length&&alternatives.every(row=>row.some(x=>path.includes(x)))?path:undefined;
}

// A single reading can leave different hypotheses observationally
// equivalent. Preserve the correlations WITHIN each realization. A pair
// of outcomes must differ somewhere in the readings that will survive
// the operation. Partial or contradictory samples never prove separation.
const encoded=items=>JSON.stringify(items);
const observed=x=>typeof x==='boolean'||Number.isSafeInteger(x);
export function compositeReading(brain,worlds,distinctions,capacity,options={}){
  const width=worlds[0]?.[0]?.length;
  if(!width||width>12||worlds.length>16||!distinctions.length||
      !worlds.every(g=>g.length&&g.every(r=>r.length===width)))return {status:'unbound'};
  const different=[],seen=new Set();
  let comparisons=0,missing=0;
  for(const {i,j} of distinctions){
    if(!worlds[i]||!worlds[j])return {status:'unbound'};
    for(const left of worlds[i])for(const right of worlds[j]){
      if(capacity.tests<1)return {status:'limited',comparisons};
      capacity.tests--;comparisons++;
      if(left[0]===right[0])missing++;
      const providers=[];
      for(let k=0;k<width;k++){
        if(options.exclude?.includes(k)||!observed(left[k])||!observed(right[k]))continue;
        if(left[k]!==right[k])providers.push(k);
      }
      if(!providers.length)return {status:'indistinguishable',comparisons,missing};
      const key=providers.join(',');
      if(!seen.has(key)){seen.add(key);different.push({slot:0,providers})}
      if(different.length>64)return {status:'limited',comparisons,missing};
    }
  }
  const evidence={comparisons,missing,requirements:different.map(x=>x.providers)};
  if(!missing)return {...evidence,status:'already distinguished'};
  const chosen=jointProvision(brain,different,'discriminate-on-one-return');
  if(!chosen||options.single&&chosen.length!==1)return {...evidence,status:'no cover'};
  if(worlds.some(rows=>rows.some(r=>chosen.some(k=>!observed(r[k])))))
    return {...evidence,status:'unmeasurable'};
  const readings=worlds.map(rows=>[...new Set(rows.map(r=>encoded(chosen.map(k=>r[k]))))]);
  if(distinctions.some(({i,j})=>readings[i].some(x=>readings[j].includes(x))))return {...evidence,status:'invalid'};
  return {...evidence,status:'distinguished',chosen,readings};
}
export function readComposite(fields,position,cells){
  const result=[];
  for(const f of fields){
    if(f.kind==='position')result.push(position);
    else if(f.kind==='trace'){
      const v=cells?.[f.at]?.center;
      if(!Number.isSafeInteger(v))return;
      result.push(v===f.mark);
    }else return;
  }
  if(result.length&&result.every(observed))return encoded(result);
}
