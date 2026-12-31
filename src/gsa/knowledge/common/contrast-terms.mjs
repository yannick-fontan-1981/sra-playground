// Learn a sufficient empirical description of an observed effect. Independent
// of the effect, image, source order and future query. A positive literal is
// not called necessary simply because a shortest description contains it.
import {canonical,immutable,plain} from './knowledge.mjs';
import {record} from '../atlas/catalogue.mjs';

const key=(a,b)=>a<b?-1:a>b?1:0;
export const order=xs=>xs.slice().sort((a,b)=>key(canonical(a),canonical(b)));
export const unique=xs=>order([...new Map(xs.map(t=>[canonical(t),t])).values()]);
const assert=(ok,s)=>{if(!ok)throw Error(s)};
const hash=v=>canonical(v);
const bool=t=>typeof t==='boolean';
const nat=v=>Number.isSafeInteger(v)&&v>=0;
const symbol=s=>typeof s==='string'&&/^[a-z][a-z-]{0,39}$/.test(s);
const signature=(f)=>Object.keys(f).sort();
export function properties(f){
  plain(f);
  const keys=signature(f);
  record(f,keys);
  assert(keys.length>0&&keys.length<=12&&keys.every(k=>symbol(k)&&(bool(f[k])||f[k]===null)),'unsupported property');
  return keys;
}
export function testTerms(terms,facts){
  let uncertain=false;
  for(const [k,v]of terms){
    const item=Object.hasOwn(facts,k)?facts[k]:null;
    if(item==null)uncertain=true;
    else if(item!==v)return false;
  }
  return uncertain?null:true;
}
export function interpret(sets,facts){
  const answers=new Set(sets.map(terms=>testTerms(terms,facts)));
  return answers.size===1?[...answers][0]:null;
}
const single=(a,b)=>a.length===1&&a[0]===b;
function namedWitness(rows,k){
  for(const a of rows)if(a.observed){
    for(const b of rows)if(!b.observed){
      if(a.facts[k]==null||b.facts[k]==null||a.facts[k]===b.facts[k])continue;
      if(Object.keys(a.facts).every(j=>j===k||
        (a.facts[j]!=null&&a.facts[j]===b.facts[j])))return [a.group,b.group];
    }
  }
  return null;
}
export function fitContrasts(source,{maxWidth=32,maxWork=12000}={}){
  plain(source);
  assert(nat(maxWidth)&&maxWidth>0&&maxWidth<=32&&nat(maxWork)&&maxWork>0,'invalid learning limit');
  const rows=unique(structuredClone(source));
  let features;
  for(const row of rows){
    record(row,['group','facts','observed']);
    assert(nat(row.group)&&bool(row.observed),'unmeasured example');
    const schema=properties(row.facts);
    features??=schema;
    assert(hash(features)===hash(schema),'incompatible projections');
  }
  const cost={examined:0,checks:0,width:0,received:source.length,independent:new Set(rows.map(r=>r.group)).size};
  const result={cost,alternatives:[],required:[],exceptions:[],unsupported:[],singular:[]};
  const stop=reason=>immutable({...result,reason});
  if(!rows.length)return stop('empty-observations');
  const buckets=Map.groupBy(rows,t=>hash(t.facts));
  const clear=[];
  for(const cases of buckets.values()){
    if(cases.some(t=>t.observed!==cases[0].observed)){
      result.exceptions.push(cases[0].facts);
    }else clear.push(...cases);
  }
  result.exceptions=order(result.exceptions);
  const pos=clear.filter(t=>t.observed);
  const neg=clear.filter(t=>!t.observed);
  if(!pos.length||!neg.length)return stop('no-resolved-contrast');
  // A missing feature cannot support a universal statement. Each row
  // contributes once, irrespective of the number of ways to derive it.
  const common=features.filter(k=>pos[0].facts[k]!=null&&pos.every(t=>t.facts[k]===pos[0].facts[k]))
    .map(k=>[k,pos[0].facts[k]]);
  const conflicts=unique(neg.map(r=>common.flatMap(([k,v],i)=>
    r.facts[k]!=null&&r.facts[k]!==v?[i]:[])));
  cost.checks+=features.length*clear.length;
  result.singular=unique(conflicts.flatMap(s=>s.length===1?[common[s[0]]]:[]));
  const witnesses=common.map(([k,v],i)=>({
    term:[k,v],separating:conflicts.some(t=>single(t,i)),pair:namedWitness(clear,k)
  }));
  result.witnesses=witnesses;
  // Include ambiguous positive returns when challenging necessity.
  const allPos=rows.filter(t=>t.observed);
  result.required=witnesses.filter(({term:[k,v],pair})=>pair&&allPos.every(p=>p.facts[k]===v)).map(t=>t.term);
  result.unsupported=common.filter(([k])=>!result.required.some(([a])=>a===k));
  if(conflicts.some(t=>!t.length))return stop('no-sound-conjunction');
  // Exact minimum separating sets. A tie is a version space, never a
  // lexicographic choice of a convenient explanatory condition.
  const max=2**common.length;
  let width=Infinity;
  const best=[];
  for(let mask=1;mask<max;mask++){
    const selected=common.filter((_,i)=>mask&(1<<i));
    if(selected.length>width)continue;
    cost.examined++;
    cost.checks+=conflicts.length*common.length;
    if(cost.checks>maxWork)return stop('learning-work-limit');
    if(!conflicts.every(t=>t.some(i=>mask&(1<<i))))continue;
    if(width>selected.length){width=selected.length;best.length=0}
    best.push(selected);
    if(best.length>maxWidth)return stop('learning-version-limit');
    cost.width=Math.max(cost.width,best.length);
  }
  result.alternatives=unique(best);
  result.unambiguous=result.alternatives.length===1;
  result.essential=common.filter(t=>best.length&&best.every(s=>s.some(u=>hash(t)===hash(u))));
  return stop(best.length?'separated':'insufficient');
}

// Necessary in the measured examples is weaker than sufficient. In
// particular, unification need not preserve every local discriminator.
export function abstractTerms(children){
  const claims=children.filter(c=>c.status==='tested'&&c.fit.alternatives.length);
  if(claims.length<2)return {status:'candidate',common:[],exceptions:[],evidence:[]};
  const ids=new Set(claims.map(t=>t.domain));
  assert(ids.size===claims.length,'duplicate structural context');
  const shared=unique(claims.flatMap(c=>c.fit.essential)).filter(term=>
    claims.every(c=>c.fit.essential.some(t=>hash(t)===hash(term))));
  const evidence=claims.flatMap(c=>c.rows);
  const after=evidence.filter(t=>t.observed);
  // A discriminator supported in just one context is a conjectural
  // refinement only where the other contexts never contradict it.
  const exceptions=unique(claims.flatMap(c=>c.fit.required))
    .filter(([k,v])=>!shared.some(t=>t[0]===k)&&after.every(t=>t.facts[k]===v)
      &&evidence.some(t=>!t.observed&&testTerms(shared,t.facts)===true&&t.facts[k]===!v));
  const common=shared.filter(([k,v])=>after.every(t=>t.facts[k]===v));
  const valid=common.length>0;
  const retained=valid?unique([...common,...exceptions]):[];
  const counts=evidence.reduce((r,t)=>{
    const test=testTerms(retained,t.facts);
    if(test===true)t.observed?r.met++:r.counter++;
    else if(test===false)t.observed?r.missed++:r.failed++;
    else r.unknown++;
    return r;
  },{met:0,counter:0,missed:0,failed:0,unknown:0});
  return immutable({status:valid?'tested':'candidate',common,exceptions,counts,
    alternatives:valid?[retained]:[],dropped:unique(claims.flatMap(c=>c.fit.essential))
      .filter(([k])=>!retained.some(t=>t[0]===k)),
    distinct:claims.length,episodes:new Set(evidence.map(t=>t.group)).size});
}
