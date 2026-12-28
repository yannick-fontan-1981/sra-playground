// Runtime widening over finite, typed choices. Supply one dimension
// per invariant that can be independently relaxed. Only visited tuples
// are materialised. Removing the incumbent is never a source of evidence.
import {encoded} from './collections.mjs';

export function* substitutions(axes,{depth=axes.length}={}){
  const active=axes.filter(a=>a.values.length);
  const seen=new Set();
  for(const {key} of active){
    if(seen.has(key))throw Error('Duplicate dimension');
    seen.add(key);
  }
  function* tuples(start,remaining,patch){
    if(!remaining){yield patch;return}
    for(let i=start;i<=active.length-remaining;i++){
      const {key,values}=active[i];
      for(const v of values)yield* tuples(i+1,remaining-1,{...patch,[key]:v});
    }
  }
  for(let n=1;n<=Math.min(active.length,depth);n++)yield* tuples(0,n,{});
}

export function* variations(seeds,alternatives,options={}){
  const identify=options.identify??encoded;
  const seen=new Set(seeds.map(identify));
  // Interleave explanations of identical complexity. One prolific
  // hypothesis cannot spend the entire budget on its own descendants.
  const iterators=seeds.map(seed=>substitutions(alternatives(seed),options));
  const live=new Set(seeds.keys());
  while(live.size)for(const i of live){
    const step=iterators[i].next();
    if(step.done){live.delete(i);continue}
    // Count raw tuples before filtering. Repeated values, collisions
    // under a quotient, or inadmissible candidates also cost work.
    if(options.charge&&!options.charge())return;
    const patch=step.value,model={...seeds[i],...patch},id=identify(model);
    if(seen.has(id))continue;
    seen.add(id);
    yield {model,patch,origin:i};
  }
}

export function reviewModels({seeds,alternatives,initial,history,transition,compare,
  admissible=()=>true,depth=2,limit=64,work=1024,keep=8,identify,generate=4*limit}){
  if(![limit,work,keep,depth,generate].every(n=>Number.isSafeInteger(n)&&n>0))throw Error('Invalid review budget');
  const stats={generated:0,tried:0,tested:0,refuted:0,unknown:0,excluded:0,cut:false};
  const accepted=[];
  function charge(){
    if(stats.generated>=generate||stats.tried>=limit||accepted.length>=keep){
      stats.cut=true;
      return false;
    }
    stats.generated++;
    return true;
  }
  for(const {model,patch,origin} of variations(seeds,alternatives,{depth,identify,charge})){
    stats.tried++;
    if(!admissible(model)){stats.excluded++;continue}
    let state=initial(model),observed=0,refuted=false;
    for(const event of history){
      if(stats.tested>=work){stats.cut=true;break}
      stats.tested++;
      const next=transition(state,event.input,model);
      const judgement=next==null?undefined:compare(next,event,model);
      if(judgement===false){stats.refuted++;refuted=true;break}
      if(next==null){stats.unknown++;refuted=true;break}
      if(judgement===true)observed++;
      state=next;
    }
    if(stats.cut)break;
    if(!refuted)accepted.push({model,state,patch,origin,observed});
  }
  return {accepted,stats};
}

// Find the first actual disagreement between two complete projections.
// Silent or censored returns must stay distinct from an observed refusal.
export function divergence(a,b,inputs,step,read,equals=Object.is){
  for(let k=0;k<inputs.length;k++){
    const d=inputs[k];
    a=step(a,d);b=step(b,d);
    if(a==null||b==null)return {unknown:true,index:k};
    const u=read(a),v=read(b);
    if(u==null||v==null)return {unknown:true,index:k};
    if(!equals(u,v))return {index:k,first:u,second:v};
  }
  return {same:true};
}
