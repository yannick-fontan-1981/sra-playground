// Predict visible change on the first use and on a repetition separately.
// The original observation may be indistinguishable from a refused edit.
// No outcome of an unexecuted repetition is recorded.
const id=JSON.stringify;

function features(site,word,op,channel,pooled){
  const all=[['constant',0,0]];
  if(pooled)return all;
  const parts=[['support',site],['channel',channel],['input',word]];
  // Single components of a word share their encoding with a scalar
  // value. A component absent in a shorter word gets no example.
  for(const [i,x]of word.entries())parts.push(['part-'+i,x]);
  all.push(['command',op,1]);
  for(const [name,key]of parts){
    all.push([name,key,1],[name+'+command',[key,op],2]);
  }
  all.push(['support+input',[site,word],2],['exact',[site,word,op],3]);
  return all;
}

function contrasts(){
  const tables=new Map();
  function add(keys,changed){
    const refuted=[];
    for(const [name,arg]of keys){
      if(!tables.has(name))tables.set(name,{values:new Map(),conflict:false});
      const t=tables.get(name),k=id(arg);
      let entry=t.values.get(k);
      if(!entry)t.values.set(k,entry={effect:changed,count:0,conflict:false});
      if(changed!==entry.effect){
        if(!t.conflict)refuted.push(name);
        t.conflict=entry.conflict=true;
      }
      entry.count++;
    }
    return refuted;
  }
  // Prefer the weakest partition still explaining every measurement.
  // At equal specificity do not break disagreement by insertion order.
  function predict(keys){
    let rank=Infinity,basis=[],effect;
    for(const [name,arg,depth]of keys){
      const t=tables.get(name);
      if(!t||t.conflict||depth>rank)continue;
      const sample=t.values.get(id(arg));
      if(!sample)continue;
      if(depth<rank){basis=[];rank=depth;effect=sample.effect}
      if(sample.effect!==effect)effect=null;
      basis.push({name,n:sample.count});
    }
    return {expected:effect==null?null:effect?'effect':'quiet',basis};
  }
  return {predict,add};
}

export const timingStudies=['contrast','pooled','watchDelay','withoutLocal'];
export function adaptiveResponse(mode){
  if(!timingStudies.includes(mode))throw TypeError('Unknown latency study');
  const observations=[contrasts(),contrasts()],immediate=new Set(),blocked=new Map();
  // Only provisional exclusions are borrowed. A witnessed double
  // refusal at a site survives contrary evidence at a different site.
  let last,provisional=0,edges=0;
  const same=(site,k)=>last?.site===site&&last.k===k;
  function prepare(site,word,op,channel,cost,store){
    const parts=mode==='pooled'?1:10+2*word.length;
    const tests=store?3:2;
    if(cost&&(!cost.test(tests)||!cost.assess(0,parts*(store?3:2)+word.length+
        (store&&provisional?blocked.size+edges:0))))return;
    const k=id([word,op]),streak=Number(same(site,k)),candidate=id([site,op]);
    const keys=features(site,word,op,channel,mode==='pooled');
    const now=observations[streak].predict(keys);
    const after=streak?now:observations[1].predict(keys);
    const grounded=immediate.has(candidate);
    const abbreviate=!streak&&mode!=='watchDelay'&&after.expected==='quiet'&&
      (grounded||mode==='withoutLocal');
    const recent=now.expected==='effect'?streak+1:now.expected==='quiet'&&!streak?2:null;
    return {k,keys,candidate,view:{mode,seen:streak,recent,...now,after,grounded,abbreviate,
      phase:streak?'repeat':now.expected==='quiet'?'possible-delay':'unsettled'}};
  }
  function next(site,word,op,channel,cost){
    return prepare(site,word,op,channel,cost,false)?.view;
  }
  function settle(site,word,op,channel,changed,cost){
    const predicted=prepare(site,word,op,channel,cost,true);
    if(!predicted)return;
    const {k,keys,candidate,view}=predicted,steps=view.seen+1;
    const refuted=observations[view.seen].add(keys,changed);
    const reply={steps,prior:view.recent,refuted};
    last=undefined;
    if(changed){
      if(blocked.get(site)?.get(k)==='borrowed')provisional--;
      if(blocked.get(site)?.delete(k))edges--;
      if(steps===1)immediate.add(candidate);
      else{
        immediate.delete(candidate);
        // A successful repeat is a counterexample to reusing refusal.
        // Reopen unverified edges, without asserting that any will work.
        if(provisional){
          reply.reopened=provisional;
          for(const entries of blocked.values())for(const [key,tag]of entries)
            if(tag==='borrowed')entries.delete(key);
          edges-=provisional;provisional=0;
        }
      }
      return {...reply,state:steps>1?'delayed':'immediate'};
    }
    if(!view.seen&&!view.abbreviate){
      last={site,k};
      return {...reply,state:'unresolved'};
    }
    if(!blocked.has(site))blocked.set(site,new Map());
    const entries=blocked.get(site);
    if(!entries.has(k)){
      edges++;
      if(!view.seen)provisional++;
      entries.set(k,view.seen?'measured':'borrowed');
    }
    return {...reply,state:'suspended',basis:entries.get(k)};
  }
  function restriction(site){
    const set=blocked.get(site);
    if(set?.size)return (word,op)=>set.has(id([word,op]));
  }
  return {next,settle,restriction,interrupt(){last=undefined}};
}