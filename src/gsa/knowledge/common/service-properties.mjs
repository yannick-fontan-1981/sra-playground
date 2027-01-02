// The assertion concerns one property, never another method. Terms can
// be requested in either direction through the common affinity reader.
import {coherent,domains} from './service-domains.mjs';
import {immutable} from './knowledge.mjs';
import {query} from './affinity-inquiry.mjs';
import {generation} from './generation.mjs';

const specification={
  allocate:{
    unit:'selected-offer',subject:'open-obligations',result:'feasible-selections',
    heading:['incidences','requirements','allowance'],claims:['budget','all-requirements'],
    duration:'until charge, incidence or obligation changes',
    clash:'double-spend',risk:'spurious-affordability',expiry:'new-allocation'
  },
  maintain:{
    unit:'discrete-tick',subject:'required-service',result:'supported-at-required-times',
    heading:['observed-bearers','window'],claims:['ordered-readings','explicit-ignorance'],
    duration:'until coverage, identity, authorization or horizon changes',
    clash:'unsupported-substitution',risk:'premature-release',expiry:'new-observation'
  }
};
const portTypes={
  incidences:['contributions','individual incidences'],requirements:['bounds','requested quantities'],
  allowance:['remaining','admissible offers'],origins:['classes','evidence origins'],
  'observed-bearers':['series','bearers per tick'],'window':['interval','ticks'],
  'initial-role':['identity','original bearer'],authorization:['arcs','permitted delegations'],
  'feasible-selections':['plans','bounded assignments'],
  'supported-at-required-times':['truth','service guaranteed over compatible readings']
};
// Unit, community of reference and meaning are part of the identity.
// The six fields consumed by connects() are never replaced by a JS type.
export function port(kind,subject,meaning,select='whole',phase='current'){
  if(!Object.hasOwn(portTypes,kind)||!subject||!meaning)throw Error('Missing role description');
  const [type,unit]=portTypes[kind];
  return {kind,type,unit,space:subject+'@'+unit,meaning,phase,select};
}
export function request(name,terms){
  if(!coherent(name,terms))throw Error('Unbound obligation');
  const b=specification[name];
  return port(b.result,b.subject,Object.keys(domains[name].axes).map(k=>k+'='+terms[k]).join('/'));
}
const fact=(hint,condition,guarantee,defeater,contrast,uses=[],converter=null)=>
  ({hint,condition,guarantee,defeater,contrast,uses,converter});
const variants={
  count:{
    occurrences:fact('multiple marks per offer','incidences-measured','all units preserved','duplicate record',
      'one offer twice on one need',[],'offers if each pair has at most one incidence'),
    offers:fact('per-offer report','individual-offers-bound','one credit per offer and need','split offer',
      'repeat one incidence on the same offer',[],'origins under injective attribution'),
    origins:fact('common antecedent','complete-provenance','one credit per origin and need','aliases unresolved',
      'two offers from one event',['origins'],'offers under injective attribution')
  },
  quota:{
    exact:fact('target saturation','upper-bound-binding','no excess','excess tolerated','an unavoidable surplus'),
    minimum:fact('floor','no-upper-demand','all floors met','penalty for excess','one unit above the floor')
  },
  distribution:{
    joint:fact('synchronous output','all-components-effective','all side effects charged','omitted component',
      'one offer contributing to two needs'),
    directed:fact('selectable recipient','one-destination-available','at most one need per selected offer',
      'obligatory joint effect','a needed pair with a single shared offer')
  },
  sharing:{
    free:fact('shareable basis','cross-use-permitted','reuse across needs allowed','exclusive license',
      'one origin supporting two conclusions'),
    single:fact('independence requirement','complete-provenance','no origin spent on distinct needs',
      'same origin disguised','one origin via two offers',['origins'])
  },
  interval:{
    use:fact('deadline','use-known','availability at use','hidden final time','an internal interruption'),
    continuous:fact('unbroken duty','full-clock','coverage at every tick','unobserved intermediate service',
      'an internal interruption'),
    bounded:fact('temporary tolerance','bounded-gap','covered endpoints and bounded interruption',
      'excess delay','one missed tick versus two')
  },
  identity:{
    any:fact('fungible suppliers','substitution-allowed','identity immaterial','personal signature',
      'a successful substitution'),
    initial:fact('explicit assignment','original-anchored','original required at served ticks',
      'renamed carrier','same function, different person',['initial-role'])
  },
  strength:{
    single:fact('independent sufficiency','one-suffices','single provider suffices','joint signature',
      'one occupant left'),
    joint:fact('collaboration','two-required','at least two distinct active bearers',
      'two signs for one participant','one participant carrying two labels')
  },
  handover:{
    open:fact('transfer without condition','no-handover-duty','identity can change subject to other guards',
      'restricted transition','two disjoint sets'),
    overlap:fact('shared custody','shared-member-required','continuous witness at consecutive services',
      'shared appearance only','handover without a common member'),
    delegated:fact('authorization','directed-authority-known','overlap or a permitted transfer',
      'reversed permission','swap transfer direction',['authorization'])
  }
};

export function dimensions(name,axis){
  if(!Object.hasOwn(domains,name)||!Object.hasOwn(domains[name].axes,axis))throw Error('Unknown dimension');
  const entries=domains[name].axes[axis].map(v=>[v,variants[axis][v].guarantee]);
  return Object.fromEntries(entries);
}

// In the inherited control all calculators remain present. Only the
// parent effect and base dependencies can be recognized. A consumer
// with a stronger obligation must obtain its guarantee independently.
export function profile(name,terms,{inherited=false}={}){
  const target=request(name,terms),b=specification[name];
  const axes=Object.keys(domains[name].axes);
  const details=axes.map(k=>({axis:k,choice:terms[k],...variants[k][terms[k]]}));
  const used=inherited?[]:details;
  const id=target.meaning;
  const effect=inherited?port(b.result,b.subject,'unspecialized'):target;
  const inputs=[...new Set([...b.heading,...used.flatMap(t=>t.uses)])];
  const requires=inputs.map(k=>port(k,b.subject,'bound'));
  const assumptions=[...new Set([...domains[name].requires,...used.map(t=>t.condition)])];
  const exceptions=[...new Set([b.clash,domains[name].exception,...used.map(t=>t.defeater)])];
  return immutable({id,domain:name,terms:{...terms},effect,requires,assumptions,exceptions,
    authority:'calculation',unit:b.unit,subject:b.subject,horizon:b.duration,
    invariant:domains[name].requires,order:'all premises before use, recheck before release',
    inherits:{roles:b.heading,guarantees:b.claims,guards:domains[name].requires},
    precise:used,adds:inputs.filter(v=>!b.heading.includes(v)),
    invalidates:[b.expiry,...exceptions],hints:used.map(v=>v.hint),
    protects:[...b.claims,...used.map(t=>t.guarantee)],threatens:[b.risk],
    conversion:used.flatMap(t=>t.converter?[t.converter]:[]),
    substitutes:'same subject, unit, scope, phase and meaning after verified conversion',
    complementary:requires,excludes:exceptions,contrast:used.map(v=>v.contrast),
    price:{unit:'shared operations',basis:'input size, possible bindings and inspected continuations',
      ceiling:32,refusal:'unknown-on-cut'}});
}

const slot=p=>p.kind+'@'+p.space;
export function indexServices(entries,cost){
  const make=generation(cost,'service-index');
  const list=new Map(),forward=new Map(),reverse=new Map(),risks=new Map();
  function link(map,key,row){
    if(!map.has(key))map.set(key,[]);
    map.get(key).push(row);
  }
  if(!make.spend('inspected',1+entries.length))return {work:make.stats};
  for(const r of entries){
    if(!make.spend('links',5+r.assumptions.length+r.requires.length+r.exceptions.length))
      return {work:make.stats};
    if(!r.id||list.has(r.id)||!r.effect.kind||!r.effect.space)throw Error('Invalid claim identity');
    list.set(r.id,r);
    link(forward,slot(r.effect),r);
    for(const k of new Set(r.requires.map(slot)))link(reverse,k,r);
    for(const ex of r.exceptions)link(risks,ex,r);
  }
  for(const m of [forward,reverse,risks])for(const set of m.values())Object.freeze(set);
  const index={claim:id=>list.get(id),inspect:id=>list.get(id),size:list.size,
    uses:q=>reverse.get(slot(q))??[],candidates:q=>forward.get(slot(q))??[],
    concerns:t=>risks.get(t)??[]};
  return {index:Object.freeze(index),work:make.stats};
}

// Hints are diagnostic only. An unknown, expired or merely likely
// premise cannot license a derived link.
export function seek(index,entry,cost){
  const r=query(index,entry,cost);
  const supported=r.complete?r.offers.filter(t=>t.state==='supported'):[];
  return {...r,supported};
}
