// A read-only index over versioned declarative knowledge. Identity and
// provenance belong to the examiner. Only a typed, anonymized calculation
// contract crosses back into an active decision.
import {record} from '../atlas/catalogue.mjs';
import {canonical,immutable,plain,functions} from './knowledge.mjs';

const origins=['historical','declared','observed','induced','composed','mixed'];
const categories=['experience','model','principle','metacognition'];
const admissions=['candidate','tested','admitted','suspended','archived'];
const kinds=['specializes','instance','performs','composes','analogous','restricts',
  'contradicts','derived','replaces'];
const proofLinks=new Set(['specializes','derived','instance','replaces','composes']);
const valid=(cond,msg)=>{if(!cond)throw Error(msg)};
const word=x=>typeof x==='string'&&x.length>0&&x.length<=256;
const array=(xs,test)=>Array.isArray(xs)&&xs.every(test);
const labels=xs=>array(xs,word)&&new Set(xs).size===xs.length;
const nat=x=>Number.isSafeInteger(x)&&x>=0;
const ref=(name,revision)=>canonical([name,revision]);
const identity=c=>ref(c.key,c.revision);
const keyOrder=(a,b)=>a<b?-1:a>b?1:0;
const sorted=xs=>xs.slice().sort((a,b)=>keyOrder(canonical(a),canonical(b)));
const equal=(a,b)=>canonical(a)===canonical(b);
const fact=t=>Array.isArray(t)&&t.length===3&&word(t[0])&&word(t[1])&&
  (typeof t[2]==='boolean'||word(t[2])||Number.isSafeInteger(t[2]));
const unique=xs=>[...new Map(xs.map(t=>[canonical(t),t])).values()];
const mapObject=o=>record(o,[],Object.keys(o));

export function validateCard(c){
  plain(c);
  record(c,['key','revision','category','functions','status','origin','roles','links','conditions',
    'invariants','effect','forecast','sideEffects','resources','time','holds','release','failures',
    'operation','evidence','scope','revisionRule']);
  valid(word(c.key)&&nat(c.revision)&&c.revision>0,'invalid identity');
  valid(categories.includes(c.category)&&origins.includes(c.origin)&&admissions.includes(c.status),
    'invalid admission');
  valid(labels(c.functions)&&c.functions.length&&c.functions.every(f=>functions.includes(f)),'invalid functions');
  mapObject(c.roles);
  valid(labels(Object.keys(c.roles))&&Object.keys(c.roles).length&&array(Object.values(c.roles),word),'roles');
  valid([c.effect,c.forecast,c.time,c.release,c.revisionRule].every(word),'unbounded contract');
  for(const field of [c.invariants,c.sideEffects,c.resources,c.holds,c.failures])
    valid(labels(field),'missing property');
  record(c.conditions,['necessary','sufficient','supposed','unknown','exclude']);
  for(const facts of Object.values(c.conditions))
    valid(array(facts,t=>fact(t)&&Object.hasOwn(c.roles,t[0])),'non-local condition');
  record(c.scope,['verified','assumed','open','exceptions']);
  valid(Object.values(c.scope).every(labels),'unbounded scope');
  record(c.operation,['effect','input','output','form','limit','interrupt','terms']);
  const m=c.operation;
  valid(m.effect===c.effect&&labels(m.input)&&labels(m.output)&&labels(m.terms)&&
    nat(m.limit)&&m.limit<=32&&word(m.interrupt)&&['constraint','transformation','project','proposed-command',
    'prediction','description'].includes(m.form),'invalid method');
  for(const e of c.evidence){
    record(e,['group','kind','before','after','cost']);
    valid(['for','against','unknown'].includes(e.kind)&&word(e.group)&&word(e.before)&&word(e.after)
      &&nat(e.cost),'untyped testimony');
  }
  for(const link of c.links){
    record(link,['kind','key','revision','roles']);
    valid(kinds.includes(link.kind)&&word(link.key)&&nat(link.revision)&&link.revision>0,'untyped link');
    mapObject(link.roles);valid(labels(Object.values(link.roles)),'invalid role binding');
  }
  return c;
}

export function applies(card,values){
  const unknown=[],failed=[];
  const check=(t,exclude)=>{
    const [r,k,v]=t;
    const actual=Object.hasOwn(values,r)&&Object.hasOwn(values[r],k)?values[r][k]:null;
    if(actual==null)unknown.push(t);
    else if((actual===v)===exclude)failed.push(t);
  };
  for(const t of card.conditions.necessary)check(t,false);
  for(const t of card.conditions.exclude)check(t,true);
  return {status:failed.length?'false':unknown.length?'unknown':'true',unknown,failed};
}

function verifyLinks(items,byKey){
  const visited=new Set(),active=new Set(),depth=new Map(),dependents=new Map();
  function visit(c){
    const id=identity(c);
    valid(!active.has(id),'circular justification');
    if(visited.has(id))return;
    active.add(id);
    let height=0;
    const guards=new Map();
    for(const t of c.conditions.necessary){
      const key=canonical(t.slice(0,2));
      valid(!guards.has(key)||guards.get(key)===t[2],'conflicting conditions');
      valid(!c.conditions.exclude.some(a=>equal(a,t)),'excluded premise');
      guards.set(key,t[2]);
    }
    for(const l of c.links){
      const pid=identity(l),p=byKey.get(pid);
      valid(!!p,'missing parent or revision');
      valid(id!==pid,'self-reference');
      if(l.kind==='replaces')valid(c.key===p.key&&c.revision>p.revision,'invalid revision');
      for(const [a,b]of Object.entries(l.roles)){
        valid(Object.hasOwn(p.roles,a)&&Object.hasOwn(c.roles,b),'unknown role');
        if(l.kind==='specializes')valid(p.roles[a]===c.roles[b],'invalid projection');
      }
      if(proofLinks.has(l.kind)){
        visit(p);
        if(!dependents.has(pid))dependents.set(pid,new Set());
        dependents.get(pid).add(id);
      }
      if(l.kind!=='specializes')continue;
      valid(Object.keys(p.roles).every(a=>Object.hasOwn(l.roles,a)),'incomplete role projection');
      valid(p.invariants.every(x=>c.invariants.includes(x)),'invariant not inherited');
      // Syntactic implication of projected guards, no statistical override.
      for(const kind of ['necessary','exclude'])for(const [r,k,v]of p.conditions[kind]){
        valid(c.conditions[kind].some(t=>equal(t,[l.roles[r],k,v])),'unproved inherited condition');
      }
      height=Math.max(height,depth.get(pid)+1);
    }
    active.delete(id);visited.add(id);depth.set(id,height);
  }
  items.forEach(visit);
  return {depth,dependents};
}

const shape=c=>canonical([c.category,c.effect,sorted(Object.values(c.roles)),c.operation,
  c.conditions,c.invariants.slice().sort()]);
function lineageKeys(c,byKey,seen=new Set()){
  const id=identity(c);
  if(seen.has(id))return seen;
  seen.add(id);
  for(const p of c.links)if(p.kind==='specializes')lineageKeys(byKey.get(identity(p)),byKey,seen);
  return seen;
}
export function buildLineage(source){
  const items=immutable(structuredClone(source.map(validateCard)));
  const byKey=new Map(items.map(t=>[identity(t),t]));
  valid(byKey.size===items.length,'duplicate identity and revision');
  const {depth,dependents}=verifyLinks(items,byKey);
  const parents=new Map(items.map(t=>[identity(t),lineageKeys(t,byKey)]));
  // An effect can be reached directly or through a strict ancestor.
  // Analogies do not inherit capabilities. The flat control joins on
  // the declared output type instead of following the parent graph.
  const index=new Map();
  for(const c of items){
    const effects=new Set([...parents.get(identity(c))].map(i=>byKey.get(i).effect));
    for(const effect of effects){
      if(!index.has(effect))index.set(effect,[]);
      index.get(effect).push(c);
    }
  }
  function inspect(card){
    const id=identity(card),ids=parents.get(id);
    valid(!!ids,'unknown card');
    const groups=new Set([...ids].flatMap(i=>byKey.get(i).evidence.map(t=>t.group)));
    return {depth:depth.get(id),parents:ids.size-1,groups:groups.size,
      dependents:sorted([...(dependents.get(id)??[])])};
  }
  function request({effect,roles,values},options={}){
    plain({effect,roles,values});
    valid(labels(roles)&&word(effect),'invalid need');
    const {flat=false,limit=32,admit=false}=options;
    valid(nat(limit)&&limit<=32,'invalid query limit');
    const pool=flat?items:index.get(effect)??[];
    const eligible=pool.filter(c=>(!flat||c.effect===effect||c.operation.output.includes(effect))&&
      Object.values(c.roles).every(t=>roles.includes(t)));
    const applicable=[],misses=[],trace=[];
    const ordered=eligible.slice().sort((a,b)=>keyOrder(shape(a),shape(b)));
    if(ordered.length>limit)return {reason:'candidate-capacity',offers:[],misses,trace,
      examined:pool.length,eligible:ordered.length};
    for(const c of ordered){
      const a=applies(c,values);
      const ancestors=[...parents.get(identity(c))].map(i=>byKey.get(i));
      const active=(flat?[c]:ancestors).every(x=>x.status==='admitted'||admit&&x.status==='tested');
      const status=!active?'unavailable':a.status;
      const receipt={node:identity(c),status,missing:a.unknown,rejected:a.failed,
        ancestry:flat?[]:ancestors.slice(1).map(identity)};
      trace.push(receipt);
      if(status!=='true'){misses.push(receipt);continue}
      applicable.push(c.operation);
    }
    const offers=sorted(unique(applicable));
    return {offers,misses,trace,examined:pool.length,eligible:ordered.length,
      ...!offers.length&&{reason:misses.some(t=>t.status==='unknown')?'unknown-guard':'no-applicable-operation'}};
  }
  return Object.freeze({request,inspect,size:items.length});
}
