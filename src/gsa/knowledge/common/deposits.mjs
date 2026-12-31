// The admission ledger is never an observation interface. Only a validated,
// reduced packet of predicates and effects may cross a process boundary.
import {record} from '../atlas/catalogue.mjs';
import {canonical,immutable,plain} from './knowledge.mjs';
import {fitContrasts,abstractTerms,properties,interpret,testTerms,unique,order} from './contrast-terms.mjs';

const assert=(ok,message)=>{if(!ok)throw Error(message)};
const natural=n=>Number.isSafeInteger(n)&&n>=0;
const same=(x,y)=>canonical(x)===canonical(y);
const version=1;
const domains=['enclosed','convex','recessed','distributed'];
const counts=t=>Object.fromEntries([true,false].map(v=>[v,t.filter(r=>r.observed===v).length]));
const span=xs=>[Math.min(...xs),Math.max(...xs)];
const nDistinct=xs=>new Set(xs).size;

export function validateExperience(t){
  plain(t);
  record(t,['domain','facts','before','after','duration','forecast','alternatives','left']);
  properties(t.facts);
  assert(domains.includes(t.domain),'no observed incidence');
  for(const row of [t.before,t.after,...t.alternatives])
    assert(Array.isArray(row)&&row.length===2&&row.every(natural),'unmeasured balance');
  assert([true,false,null].includes(t.forecast)&&t.alternatives.length>0,'missing prior');
  assert(natural(t.duration)&&t.duration>0&&natural(t.left)&&t.left>=t.duration,'invalid window');
  assert(t.before[1]>0&&t.before[0]>0,'no open operation');
  return t;
}
function observed(t){
  if(t.after[0]!==t.before[0]-1||!t.alternatives.some(a=>same(a,t.after)))return null;
  const debit=t.before[1]-t.after[1];
  return debit===0?true:debit===1?false:null;
}
function testimony(samples){
  return samples.map(({t,group,observed})=>({
    group:'occurrence-'+group,kind:observed==null?'unknown':observed?'for':'against',
    before:canonical([t.before,t.facts,t.forecast]),after:canonical([t.after,t.duration]),cost:t.duration
  }));
}
function summarize(samples){
  const positive=samples.filter(t=>t.observed===true),negative=samples.filter(t=>t.observed===false);
  return {
    groups:nDistinct(samples.map(t=>t.group)),
    restored:positive.length,spent:negative.length,
    observedCost:[positive,negative].map(ts=>ts.reduce((s,t)=>s+t.t.duration,0)),
    unmeasured:samples.length-negative.length-positive.length,
    support:nDistinct(positive.map(t=>t.group)),opposition:nDistinct(negative.map(t=>t.group)),
    earliest:Math.min(...samples.map(s=>s.group)),latest:Math.max(...samples.map(s=>s.group))
  };
}

function local(domain,samples,limits){
  const tracked=samples.filter(s=>s.observed!==null);
  const rows=tracked.map(({t,observed,group})=>({facts:t.facts,observed,group}));
  const fit=fitContrasts(rows,limits);
  const evidence=summarize(samples);
  const changed=tracked.filter(t=>t.t.forecast!==null&&t.t.forecast!==t.observed);
  const used=tracked.filter(t=>t.t.forecast===t.observed);
  const independent=evidence.support>=2&&evidence.opposition>=2;
  const status=fit.alternatives.length&&independent?'tested':'candidate';
  const delay=tracked.length?span(tracked.map(t=>t.t.duration)):null;
  return {domain,rows,fit,status,evidence,delay,
    uses:used.length,counterexamples:changed.length,witnesses:testimony(samples)};
}

export function summarizeDeposits(episodes,limits){
  const records=[],ids=new Map(),seen=new Set();
  let rejected=0;
  for(const episode of episodes){
    record(episode,['shape','measurements']);
    // Same structural observation in a different colour counts only once.
    const shape=canonical(episode.shape);
    if(!ids.has(shape))ids.set(shape,ids.size);
    const group=ids.get(shape);
    for(const t of episode.measurements){
      validateExperience(t);
      const id=canonical([group,t.domain,t.facts,t.before,t.after,t.duration]);
      if(seen.has(id)){rejected++;continue}
      seen.add(id);
      records.push({t,group,observed:observed(t)});
    }
  }
  const families=Map.groupBy(records,x=>x.t.domain),localRules=[];
  for(const domain of [...families.keys()].sort())localRules.push(local(domain,families.get(domain),limits));
  const common=abstractTerms(localRules);
  const measured=localRules.filter(t=>t.status==='tested');
  const parent=common.status==='tested'?{...common,
    delay:span(measured.flatMap(t=>t.delay)),evidence:counts(measured.flatMap(t=>t.rows))}:common;
  const profiles=localRules.map(t=>({
    domain:t.domain,status:t.status,delay:t.delay,groups:t.evidence.groups,
    support:t.evidence.support,opposition:t.evidence.opposition,observedCost:t.evidence.observedCost,tests:t.fit.alternatives,
    exceptions:t.fit.exceptions,required:t.fit.required
  }));
  return immutable({version,groups:ids.size,events:records.length,rejected,local:localRules,parent,profiles});
}

function portable(study,include){
  const profiles=include==='ancestor'?[]:study.profiles.filter(x=>x.status==='tested')
    .map(({status,...t})=>t);
  const p=study.parent;
  const ancestor=include==='specific'||p.status!=='tested'?null:{
    tests:p.alternatives,delay:p.delay,groups:p.episodes,support:p.evidence.true,opposition:p.evidence.false,
    observedCost:[0,1].map(i=>study.profiles.filter(r=>r.status==='tested').reduce((s,t)=>s+t.observedCost[i],0)),
    contexts:p.distinct,refinements:p.exceptions,refutations:p.counts.counter
  };
  return {version,profiles,ancestor};
}
export function isolate(study,include='all'){
  assert(['specific','ancestor','all'].includes(include),'unrecognized projection');
  return validatePacket(structuredClone(portable(study,include)));
}
const pair=t=>Array.isArray(t)&&t.length===2&&typeof t[1]==='boolean'&&
  typeof t[0]==='string'&&/^[a-z][a-z-]{0,39}$/.test(t[0]);
function clause(xs){
  return Array.isArray(xs)&&xs.length<=12&&xs.every(pair)&&nDistinct(xs.map(t=>t[0]))===xs.length;
}
export function validatePacket(input){
  plain(input);record(input,['version','profiles','ancestor']);
  assert(input.version===version&&Array.isArray(input.profiles),'unrecognized acquisition');
  const {profiles,ancestor}=input;
  assert(nDistinct(profiles.map(t=>t.domain))===profiles.length,'duplicate deposit');
  for(const t of [...profiles,...ancestor?[ancestor]:[]]){
    const common=['tests','delay','groups','support','opposition','observedCost'];
    assert(Array.isArray(t.observedCost)&&t.observedCost.length===2&&t.observedCost.every(natural),'invalid testimony cost');
    if(t===ancestor){
      record(t,[...common,'contexts','refinements','refutations'],['declared']);
      if(t.declared!==undefined)assert(t.declared===true&&!profiles.length,'isolated manual comparator only');
      assert(natural(t.contexts)&&(t.declared?t.contexts===0:t.contexts>=2)&&clause(t.refinements)&&natural(t.refutations),'single source');
    }else{
      record(t,[...common,'domain','exceptions','required']);
      assert(domains.includes(t.domain)&&clause(t.required),'unrecognized context');
      assert(Array.isArray(t.exceptions),'missing exceptions');
      t.exceptions.forEach(properties);
    }
    assert(Array.isArray(t.tests)&&t.tests.length>0&&t.tests.length<=32&&
      t.tests.every(s=>clause(s)&&s.length>0),'invalid estimated effect');
    const evidence=[t.groups,t.support,t.opposition];
    assert(t.declared?[...evidence,...t.observedCost,t.refutations].every(n=>n===0):
      evidence.every(n=>natural(n)&&n>=2),'uncorroborated event');
    assert(Array.isArray(t.delay)&&t.delay.length===2&&t.delay.every(n=>natural(n)&&n>0)&&
      t.delay[1]>=t.delay[0],'unbounded duration');
  }
  return immutable(structuredClone(input));
}

export const emptyPacket=()=>immutable({version,profiles:[],ancestor:null});
export function deduce({tests,exceptions=[]},facts){
  if(exceptions.some(ex=>Object.entries(ex).every(([k,v])=>facts[k]===v)))return null;
  return interpret(tests,facts);
}
export function retainRule(t,ancestor){
  // Preserve the specialization. Restrict its extrapolation only where
  // the wider evidence identifies a new source of false sufficiency.
  if(!ancestor?.refinements?.length)return t;
  const tests=t.tests.map(clause=>unique([...clause,...ancestor.refinements]));
  if(tests.some(s=>nDistinct(s.map(([k])=>k))!==s.length))return t;
  return {...t,tests};
}
export function replayDeposits(study,packet){
  const outcomes=[];
  for(const family of study.local){
    const current=packet.profiles.find(t=>t.domain===family.domain);
    const candidate=current?retainRule(current,packet.ancestor):packet.ancestor;
    const validation={domain:family.domain,estimated:0,abstentions:0,errors:0,necessaryAgainst:0};
    for(const t of family.rows){
      const x=candidate?deduce(candidate,t.facts):null;
      if(x==null){validation.abstentions++;continue}
      if(t.observed!==x)validation.errors++;
      if(t.observed&&current&&testTerms(current.required,t.facts)===false)validation.necessaryAgainst++;
      validation.estimated++;
    }
    outcomes.push(validation);
  }
  return order(outcomes);
}
