// Bind simultaneous obligations to disjoint sets of possible causes.
// The same matching operation applies to perceptual correspondences
// and to the constituents of an observed or hypothetical product.
import { modelsOf } from '../sic/algebra/finite.ts';

export function assignments(options,available,limit=40000) {
  if(!Number.isSafeInteger(available)||available<0||options.length>64)
    throw RangeError('Invalid assignment domain');
  if(!options.length||options.some(row=>!row.length))return {status:'complete',work:0,bindings:[]};
  const domains={},rules=[];
  for(const [i,choices]of options.entries()){
    for(const choice of choices){
      if(!choice.length||new Set(choice).size!==choice.length||
        choice.some(v=>!Number.isSafeInteger(v)||v<0||v>=available))
        throw RangeError('Invalid resource');
    }
    const a='r'+i;
    domains[a]=choices.map((_,k)=>k);
    const cells=new Set(choices.flat());
    for(let j=0;j<i;j++){
      if(!options[j].some(s=>s.some(p=>cells.has(p))))continue;
      const b='r'+j;
      rules.push({id:a+'/'+b,scope:[a,b],accepts:q=>
        !choices[q[a]].some(p=>options[j][q[b]].includes(p))});
    }
  }
  const r=modelsOf(domains,rules,limit);
  if(r.status!=='complete')return {status:r.status,work:r.work};
  const bindings=[];
  for(const model of r.models){
    const binding=options.map((row,i)=>row[model['r'+i]]);
    if(binding.reduce((n,g)=>n+g.length,0)===available)bindings.push(binding);
  }
  return {status:r.status,work:r.work,bindings};
}

export function correspond(scores,threshold){
  if(!scores.length||scores.some(row=>row.length!==scores.length))return;
  const options=scores.map(row=>row.flatMap((score,i)=>score>=threshold?[[i]]:[]));
  const result=assignments(options,options.length);
  if(!result.bindings?.length)return;
  const sorted=result.bindings.map(rows=>{
    const mapping=rows.flat();
    return {mapping,score:mapping.reduce((s,k,i)=>s+scores[i][k],0)};
  }).sort((a,b)=>b.score-a.score);
  if(sorted.length>1&&sorted[0].score-sorted[1].score<1e-9)return;
  return {...sorted[0],alternatives:sorted.length,work:result.work};
}

// Infer how many inputs must participate before trying to route them.
// Identity is the simpler explanation when a requested label is present.
// Otherwise the competing causes are a transformation or a joint effect.
// Coordinates, commands, palettes and the interpretation of a label are
// outside this operation. Evidence may disprove a proposed combination.
export function explainDemands(supply,demand,evidence=()=>0,limit=80000){
  const hits=t=>supply.flatMap((v,i)=>v===t?[i]:[]);
  const requests=[...Map.groupBy(demand.map((label,i)=>({label,i})),z=>z.label)]
    .map(([label,items])=>({label,receivers:items.map(q=>q.i),sources:hits(label)}))
    .sort((a,b)=>Number(!!b.sources.length)-Number(!!a.sources.length));
  if(!requests.length||requests.length>64||supply.length>64)return;
  const missing=requests.filter(r=>!r.sources.length).length;
  const surplus=supply.length-requests.length;
  if(surplus<0||surplus>missing)return;
  const reserved=new Set(requests.flatMap(q=>q.sources.length===1?q.sources:[]));
  const rest=supply.map((_,i)=>i).filter(i=>!reserved.has(i));
  const preferred=[];
  const choices=requests.map(({label,sources},iRequest)=>{
    if(sources.length){
      preferred[iRequest]=sources.map(i=>[i]);
      return preferred[iRequest];
    }
    const eligible=[];
    const supported=[];
    function offer(set){
      const vote=evidence(set.map(i=>supply[i]),label);
      if(vote>=0)eligible.push(set);
      if(vote>0)supported.push(set);
    }
    if(surplus<missing)for(const i of rest)offer([i]);
    if(surplus)for(const i of rest)for(const j of rest){
      if(i<=j||supply[i]===supply[j])continue;
      offer([i,j]);
    }
    preferred[iRequest]=supported.length?supported:eligible;
    return eligible;
  });
  // Prefer a known transformation only if a complete assignment exists.
  // A local explanation may block another obligation globally.
  let r=assignments(preferred,supply.length,limit),work=r.work;
  if(r.bindings&&!r.bindings.length&&preferred.some((v,i)=>v!==choices[i])){
    r=assignments(choices,supply.length,limit-work);
    work+=r.work;
  }
  if(!r.bindings?.length)return;
  const properties={sources:supply.length,classes:requests.length,receivers:demand.length,
    missing,surplus,duplicate:demand.length-requests.length,
    possible:r.bindings.length,work};
  return {requests,bindings:r.bindings,properties};
}
