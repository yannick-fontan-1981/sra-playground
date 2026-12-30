// Local explanations for an inherited forecast. Select competing
// observable properties using earlier experiments and the PRESENT
// opportunity set. Outcomes of unexecuted gestures have no input slot.
import {fields} from './encounters.mjs';
import {projections} from './encounter-effects.mjs';
import {EffectScope} from './effect-scope.mjs';
import {JointChange} from './unseen-crossings.mjs';
const bit=(p,t)=>p[t.field]==null?undefined:!!(p[t.field]&(1<<t.index));
const names=Object.entries(fields).flatMap(([field,keys])=>
  keys.map((key,index)=>({field,key,index,name:field+'/'+key})));
const readValue=(p,t)=>t.name==='prior'?p.prior:bit(p,t);
const known=x=>typeof x==='boolean';

// A past coincidence must not collapse two readings that NOW differ.
// Complementary readings remain distinguishable if their symmetry
// breaks on any of the planned tests.
export function contrasts(past,present,width=6){
  if(!Number.isSafeInteger(width)||width<2||width>10)throw Error('Invalid scope width');
  const rows=past.concat(present);
  const yes=past.filter(p=>p.outcome).length,no=past.length-yes;
  const distinct=new Set(),ranked=[];
  for(const t of [{name:'prior'},...names]){
    const values=rows.map(p=>readValue(p,t));
    if(!values.includes(true)||!values.includes(false))continue;
    const first=values.find(known);
    const id=values.map(x=>!known(x)?'?':x===first?'1':'0').join('');
    if(distinct.has(id))continue;
    distinct.add(id);
    let positive=0,negative=0,measured=0;
    for(const [i,q]of past.entries()){
      if(!known(values[i]))continue;
      measured++;
      if(values[i]){if(q.outcome)positive++;else negative++}
    }
    // Require full history for a claimed separation of past labels.
    const quality=measured===past.length?Math.abs(positive*no-negative*yes):0;
    const latest=values.slice(past.length);
    const current=latest.includes(true)&&latest.includes(false);
    ranked.push({t,quality,current,measured});
  }
  ranked.sort((a,b)=>Number(b.t.name==='prior')-Number(a.t.name==='prior')||
    b.quality-a.quality||Number(b.current)-Number(a.current)||b.measured-a.measured);
  return ranked.slice(0,width).map(x=>x.t);
}

export function interpretEffects(memory,options,k,{size=6,limit=10,single=false}={}){
  const describe=p=>{
    const score=projections(memory.prior,p,k).mean;
    return {site:p.site,local:p.local,context:p.context,score,prior:score===.5?undefined:score>.5};
  };
  const past=[...memory.records.values()].filter(p=>known(p.outcomes[k])).slice(-limit)
    .map(p=>({...describe(p),outcome:p.outcomes[k]}));
  const queries=options.map(describe);
  const raw=queries.map(t=>t.score);
  if(!past.some(x=>x.outcome)||!past.some(x=>!x.outcome))return {raw,reason:'cold'};
  const tests=contrasts(past,queries,size);
  if(tests.length<2)return {raw,reason:'equivalent'};
  const labels=tests.map(t=>t.name);
  const facts=p=>Object.fromEntries(tests.map(t=>[t.name,readValue(p,t)]));
  const candidates=queries.map(p=>({facts:facts(p),score:p.score}));
  const study=new EffectScope(labels,{single});
  for(const [i,t]of past.entries()){
    const latest=study.witness(facts(t),t.outcome,i);
    if(latest.conflict)return {raw,reason:'conflict'};
  }
  const answers=candidates.map(q=>study.forecast(q.facts));
  const observations=past.map(facts);
  const preliminary=observations.slice(0,Math.ceil(observations.length/2));
  const ending=observations.slice(preliminary.length);
  const changes=new JointChange(labels,preliminary,ending,candidates);
  return {raw,answers,candidates,study,changes,labels};
}

// Prefer an empirically distinct plan only when all surviving laws
// give an answer. No extrapolation through an unmeasured conjunction.
export function estimates(model,{caution=false}={}){
  const {raw,study,changes,candidates}=model;
  if(!study)return raw;
  return candidates.map((t,i)=>{
    const value=study.forecast(t.facts).value;
    if(!known(value))return raw[i];
    const prediction=caution?changes.forecast({...t,prediction:value}):value;
    return known(prediction)?Number(prediction):raw[i];
  });
}
