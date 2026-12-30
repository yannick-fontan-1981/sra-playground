// Two distinct intellectual operations: distinguish a role among the
// available choices and distinguish an occasion among experienced uses.
// A different unplayed choice is not an outcome-labelled counterexample.
import {tokens,criterionLimits,minimalTerms} from './effect-criteria.mjs';

export const profileLimits=Object.freeze({vocabulary:2048,profiles:192});
export const worldAxes=['local','trend','balance'];
export function situation(measured){
  const values=new Set();
  for(const f of worldAxes)for(const t of measured[f])values.add(f+'/'+t);
  return values;
}
const combined=(event,context)=>context?new Set([...event,...context]):event;
const same=(a,b)=>a.size===b.size&&[...a].every(f=>b.has(f));

// Produce columns of mutually equivalent readings on the past only.
// Keep the distinct meanings: they can diverge in a new observation.
// Negation means a detection is absent, not that an object is absent.
export function profileRules(positive,comparisons,{negative=true,group=true}={}){
  const aliases=[],rules=[],log={cut:false,refinements:0,ambiguous:false,
    samples:comparisons.length,positives:positive.length,features:0,classes:0};
  const result={aliases,rules,log};
  const cut=()=>{log.cut=true;return result};
  if(!positive.length||!comparisons.length)return result;
  const common=[...positive[0]].filter(k=>positive.every(s=>s.has(k)));
  const never=new Set(),some=new Set();
  if(negative){
    for(const sample of positive)for(const key of sample)some.add(key);
    for(const sample of comparisons)for(const key of sample){
      if(!some.has(key))never.add(key);
      if(common.length+never.size>profileLimits.vocabulary)return cut();
    }
  }
  if(common.length>profileLimits.vocabulary)return cut();
  log.features=common.length+never.size;
  const profiles=new Map(),contrasts=comparisons.map(()=>[]);
  function column(key,value){
    const absent=[];
    for(const [i,s] of comparisons.entries())if(s.has(key)!==value)absent.push(i);
    if(!absent.length)return;
    const name=group?absent.join(','):aliases.length;
    if(!profiles.has(name)){
      if(aliases.length>=profileLimits.profiles){log.cut=true;return}
      profiles.set(name,aliases.length);
      for(const i of absent)contrasts[i].push(aliases.length);
      aliases.push([]);log.classes++;
    }
    aliases[profiles.get(name)].push({key,value});
  }
  for(const key of common){column(key,true);if(log.cut)return result}
  for(const key of never){column(key,false);if(log.cut)return result}
  contrasts.sort((a,b)=>a.length-b.length);
  if(!contrasts[0].length){log.ambiguous=true;return result}
  minimalTerms(contrasts,criterionLimits.literals,rules,log,true);
  return result;
}
export function response(model,event,context){
  if(!model?.rules.length||model.log.cut||!event)return;
  const seen=new Map();
  function read(i){
    if(seen.has(i))return seen.get(i);
    let positive=0;
    const members=model.aliases[i];
    for(const {key,value} of members){
      if((event.has(key)||!!context?.has(key))===value)positive++;
    }
    const val=positive/members.length;
    seen.set(i,val);
    return val;
  }
  let best=0,worst=1,support=0;
  for(const rule of model.rules){
    const truth=Math.min(...rule.map(read));
    best=Math.max(best,truth);worst=Math.min(worst,truth);
    support+=truth;
  }
  return {possible:best>0,unanimous:worst===1,support:support/model.rules.length};
}

export function contexts(episode){
  // Each action is represented by a description. The historical command
  // itself, its location and its sequence number are never features.
  const end=episode.at(-1);
  const positive=tokens(end.desc),seen=new Set(),alternatives=[];
  for(const [i,d] of end.choices.entries()){
    if(i===end.index)continue;
    const f=tokens(d);
    if(same(f,positive))continue;
    const k=JSON.stringify([...f].sort());
    if(!seen.has(k)){alternatives.push(f);seen.add(k)}
  }
  return {positive,alternatives};
}

export function actionRoles(episodes,options){
  const rows=episodes.slice(-criterionLimits.episodes).map(contexts);
  return profileRules(rows.map(t=>t.positive),rows.flatMap(t=>t.alternatives),options);
}

// A timing question can use state facts already true at the start,
// require a new fact, or ask explicitly which difference separated
// the start and the successful occasion. These are distinct claims.
export function changes(current,start){
  return new Set([...current].filter(k=>!start.has(k)));
}
export function preparation(episodes){
  const rows=episodes.slice(-criterionLimits.episodes);
  return profileRules(rows.map(t=>situation(t.at(-1).measured)),
    rows.map(t=>situation((t.origin??t[0]).measured)),{negative:false});
}
export function progress(model,start,now){
  const before=response(model,start),after=response(model,now);
  return !!(before&&after&&after.support>before.support);
}

export function timing(episodes,opts={}){
  const {state=true,lag=false}=opts;
  const positives=[],ordinary=[];
  for(const episode of episodes.slice(-criterionLimits.episodes)){
    const n=episode.length,origin=state&&opts.relative&&situation((episode.origin??episode[0]).measured);
    for(let i=Math.max(0,n-1-criterionLimits.episodeUses);i<n;i++){
      const row=episode[i];
      const before=lag?episode[Math.floor(i/2)]:row;
      const measure=state?situation(before.measured):undefined;
      const f=combined(tokens(row.desc),origin?changes(measure,origin):measure);
      if(i+1===n)positives.push(f);
      else ordinary.push(f);
    }
  }
  return profileRules(positives,ordinary,opts);
}

// Agreement is recomputed on present options. A past equivalence of
// readings is never treated as an invariant of the new situation.
export function decisions(role,time,choices,world){
  const scores=[];
  for(const [i,choice] of choices.entries()){
    const r=response(role,choice);
    if(!r?.possible)continue;
    const t=time?response(time,choice,world):{possible:true,unanimous:true,support:1};
    if(!t?.possible)continue;
    scores.push({i,role:r.support,time:t.support,all:r.unanimous&&t.unanimous});
  }
  const unique=a=>a.length===1?a[0].i:undefined;
  return {possible:unique(scores),certain:unique(scores.filter(t=>t.all)),
    majority:unique(scores.filter(t=>t.role>.5&&t.time>.5)),
    supported:scores.length,complete:scores.filter(t=>t.all).length};
}
