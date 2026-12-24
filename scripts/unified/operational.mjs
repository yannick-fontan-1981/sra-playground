// Preserve identity, timing and examples. Neither an invocation nor the
// coincidence of a credit is labelled a successful removal experiment.
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { checked } from './campaign.mjs';
import { digest,evidence,read,save,sum } from './harness.mjs';

const phases=['routed','beforeArbitration','priorReview','review','checkedAfter'];
const questions=['triggered','bound','issued','deferred'];
const empty=keys=>Object.fromEntries(keys.map(k=>[k,0]));
function slot(keys){return {counts:empty(keys),first:{},games:new Set()}}
function observe(record,stage,code,link,n){
  assert(record&&Number.isSafeInteger(n)&&n>0);
  record.counts[stage]+=n;
  record.games.add(code);
  record.first[stage]??=link;
}
const seal=r=>({...r,games:[...r.games].sort()});
export function compareUse(oldIds,newIds){
  const a=new Set(oldIds),b=new Set(newIds);
  return {then:a.size,now:b.size,retained:[...a].filter(k=>b.has(k)).sort(),
    newlySeen:[...b].filter(k=>!a.has(k)).sort(),notSeenNow:[...a].filter(k=>!b.has(k)).sort()};
}
const recordFor=(r,i)=>({code:r.code,step:i+1,level:r.steps[i].level,audit:r.audit});
export function operational(label){
  const audit=read(evidence+'U00-03.json');
  const panel=checked(label,true);
  const {metrics,rows}=panel;
  const calls=new Map(audit.ledger.map(c=>[c.id,slot(phases)]));
  const concerns=new Map(audit.coherence.map(c=>[c.id.split('/')[1],slot(questions)]));
  const operations=new Map();
  for(const r of rows){
    for(const [i,d]of r.decisions.entries()){
      if(!d.calls)continue;
      const point=recordFor(r,i);
      for(const phase of phases){
        for(const [id,n]of Object.entries(d[phase==='routed'?'calls':phase]??{}))
          observe(calls.get(id),phase,r.code,point,n);
      }
      for(const phase of questions)for(const id of d[phase]??[])
        observe(concerns.get(id),phase,r.code,point,1);
    }
    if(metrics.algebra.measured){
      const recomputed={};
      for(const stage of ['decision','review'])for(const [name,n]of Object.entries(r.stages[stage])){
        const q=operations.get(name)??slot(['decision','review']);
        operations.set(name,q);
        observe(q,stage,r.code,{code:r.code,receipt:r.receipt},n);
        recomputed[name]=(recomputed[name]??0)+n;
      }
      assert.deepEqual(recomputed,r.algebra);
    }
  }
  const contracts=audit.ledger.map(({id,name,key,aliases,historical,group,contract,proof,verdict})=>{
    const r=calls.get(id);
    const c=r.counts;
    for(const phase of phases)assert.equal(c[phase],metrics.capacities.stages[phase][id]??0);
    assert(c.beforeArbitration<=c.routed);
    const reachedBefore=c.routed>0||c.priorReview>0;
    const any=reachedBefore||c.review>0||c.checkedAfter>0;
    const previously=!!(historical.routed||historical.before||historical.feedback||historical.forecastOrReview);
    return {id,name,key,aliases,group,contract,proof,verdict,historical,previously,
      timing:reachedBefore?'pre-action':any?'return-only':'unobserved',...seal(r)};
  });
  const coherence=audit.coherence.map(t=>{
    const id=t.id.split('/')[1];
    const r=concerns.get(id);
    for(const phase of questions)assert.equal(r.counts[phase],metrics.coherences.agenda[phase][id]??0);
    return {id:t.id,historical:t,...seal(r)};
  });
  const algebra=audit.algebra.map(({name,exports,historical})=>{
    const prefix=name+'/';
    const seen=[...operations.keys()].filter(k=>k.startsWith(prefix)).sort();
    const functions=seen.map(key=>{
      const r=operations.get(key);
      assert.equal(r.counts.decision+r.counts.review,metrics.algebra.calls[key]);
      return {key,exported:exports.includes(key.slice(prefix.length)),...seal(r)};
    });
    return {name,exports,historical,functions};
  });
  const functions=algebra.flatMap(x=>x.functions);
  const current=contracts.filter(c=>c.timing!=='unobserved');
  const usage=compareUse(contracts.filter(c=>c.previously).map(c=>c.id),current.map(c=>c.id));
  const publicAPI=algebra.flatMap(m=>m.exports.map(k=>m.name+'/'+k));
  const oldOperations=algebra.flatMap(m=>m.historical.operations);
  const functionUse=compareUse(oldOperations,functions.map(f=>f.key));
  const apiUse=compareUse(oldOperations.filter(f=>publicAPI.includes(f)),functions.filter(f=>f.exported).map(f=>f.key));
  const summary={historical:'AN228c',total:contracts.length,usage,preAction:current.filter(c=>c.timing==='pre-action').length,
    returnOnly:current.filter(c=>c.timing==='return-only').length,unobserved:contracts.length-current.length,
    methodsDistinct:new Set(current.map(c=>c.key)).size,coherences:coherence.length,
    modules:algebra.length,active:algebra.filter(m=>m.functions.length).length,
    publicEntries:publicAPI.length,functionUse,apiUse,
    onDecision:functions.filter(f=>f.counts.decision>0).length,
    onReturn:functions.filter(f=>f.counts.review>0).length,
    calls:sum(functions,f=>f.counts.decision+f.counts.review)};
  assert.deepEqual([summary.usage.then,summary.usage.now,summary.preAction],
    [audit.summary.historicalIds,metrics.capacities.all,metrics.capacities.before]);
  assert.equal(summary.active,metrics.algebra.modules);
  assert.equal(functionUse.now,metrics.algebra.operations);
  assert.equal(functions.length,operations.size);
  return {label,sources:panel.sources,fingerprint:panel.fingerprint,
    audit:digest(rows.map(r=>r.audit)),summary,contracts,coherence,algebra};
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const [label,flag]=process.argv.slice(2);
  const out=operational(label);
  const path=evidence+label+'-operations.json';
  if(flag==='--write')save(path,out);
  assert.deepEqual(read(path),out);
  const s=out.summary;
  console.log(label,s.usage.then,s.usage.now,s.usage.newlySeen,s.usage.notSeenNow,s.preAction,s.returnOnly,
    s.methodsDistinct,s.active,s.functionUse.now,s.apiUse.then,s.apiUse.now,s.onDecision,s.onReturn);
}
