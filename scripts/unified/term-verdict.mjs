import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {read,save,digest} from './harness.mjs';
import {frozenBatch} from './open-batches.mjs';
import {asset as previous} from './indexed-verdict.mjs';
import {sameTrajectory} from './expression-verdict.mjs';
import {authority} from './historical-verdict.mjs';
import {reportCost} from './reconstruct.mjs';
import {outcomes} from './surface-attribution.mjs';
import {policies,names} from './term-study.mjs';

export const source='1eda523f274930783308c10005c3364314ec9058';
export const asset='docs/unified/evidence/U814b-native.json.gz';

const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const opposite=d=>d%2===0?d-1:d+1;
const key=(width,kind,d,from)=>JSON.stringify([width,kind,d,from]);
// Independently reconstruct which transitions were available before a
// forecast. The history in the trace is never an input to the model.
export function ledger(){
  let past=new Map(),local=new Map();
  function inspect(f,d){
    const refs=[];
    for(const [i,y]of f.predictions.entries()){
      if(y==null)continue;
      const x=f.before[i];
      const a=key(f.width,f.kind,d,x),b=key(f.width,f.kind,opposite(d),y);
      const support=(map,k,v)=>map.get(k)?.value===v?map.get(k):undefined;
      const forward=support(local,a,y)??support(past,a,y);
      const inverse=support(local,b,x)??support(past,b,x);
      const found=forward??inverse;
      assert(found,'unmeasured substitution');
      refs.push({component:i,at:found.at,inverse:!forward,prior:!local.has(forward?a:b)});
    }
    assert.equal(refs.some(x=>x.inverse),f.inverse);
    assert.equal(refs.some(x=>x.prior),f.prior);
    assert.equal(refs.length!==f.predictions.length,f.partial);
    return refs;
  }
  function add(f,d,r,at){
    if(!r.learned)return;
    assert(!r.terminal&&r.actual?.length===f.before.length);
    const {width,kind}=f;
    if(r.learned.status==='replacement'){
      for(const map of [local,past])for(const [k,v]of map)if(v.kind===kind&&v.width===width)map.delete(k);
    }
    let added=0;
    for(const [i,v]of r.actual.entries()){
      const k=key(width,kind,d,f.before[i]);
      if((local.get(k)??past.get(k))?.value!==v)added++;
      local.set(k,{value:v,kind,width,at});
    }
    assert.equal(r.learned.added,added);
  }
  function close(forget){
    past=forget?new Map():new Map([...past,...local]);
    local=new Map();
  }
  return {inspect,add,close};
}
const sum=(a,f)=>a.reduce((n,t)=>n+Number(f(t)),0);
export function terms(result,options){
  const history=ledger(),rows=[];
  for(const [i,e]of result.events.entries()){
    const {proof:p,review:r}=e;
    const a=p.attempts.find(t=>t.terms)?.terms;
    if(!a){if(r?.credit)history.close(options.forget);continue}
    const {spent}=reportCost(e);
    assert(!options.disabled);
    assert(p.inputs.includes('expression'));
    const need=p.requests.find(t=>t.rel==='expression'&&t.end===a.kind);
    assert(need?.effect==='complete'&&need.premise&&need.roots.length);
    assert(a.effort.expanded<=spent.search&&a.effort.edges<=spent.edges);
    const test=a.tested?.at(-1);
    if(test?.resumed){
      assert(a.effort.rechecked>0&&a.trace&&a.kind==='revise-correspondence');
      assert(!options.cacheOnly&&!options.rebuild&&!options.discardCheck);
    }
    if(test?.cached)assert(options.cacheOnly);
    if(options.literal)assert(!a.tested?.some(t=>t.width!==1));
    if(options.oneHop)assert(!a.tested?.some(t=>t.length>1));
    const row={index:i+1,scope:p.scope,at:p.at+1,kind:a.kind,width:a.width,
      effort:a.effort,tested:a.tested,active:a.holder,open:a.open?.length,
      steps:p.project?.steps.length,lack:p.lack,edits:a.edits,revised:test?.resumed,cached:test?.cached,
      proposed:p.project?.constraint?.startsWith('term-')??false};
    rows.push(row);
    if(!r){
      assert(!p.command&&p.lack);
      if(row.proposed&&options.noRight)assert.equal(p.lack,'choice-right-withheld');
      continue;
    }
    if(!row.proposed){if(r.credit)history.close(options.forget);continue}
    assert(!options.noRight&&a.goal?.length);
    assert.equal(p.project.basis[0].id,need.id);
    assert.deepEqual(p.project.basis[0].unresolved,a.goal);
    const f=p.forecasts.find(t=>t.change==='move-focus'||t.predictions&&t.width);
    const response=r.reads.find(t=>t.relation==='expression');
    assert(f&&response);
    row.d=p.command.d;row.choices=p.decision.rows.length;
    row.change=f.change;row.status=response.status;
    row.credit=r.credit;row.revision=response.revision;row.added=response.learned?.added;
    if(f.change==='move-focus'){
      if(response.status==='confirmed')assert.equal(response.position,f.position);
    }else{
      const refs=history.inspect(f,row.d);
      assert(refs.every(t=>t.at<row.index));
      if(options.noInverse)assert(!f.inverse);
      if(options.noLearning)assert(!refs.length&&!response.learned);
      if(options.forget)assert(!f.prior);
      if(f.partial)assert(spent.probes);
      if(r.credit)assert(!response.actual&&response.terminal);
      else{
        if(response.status==='confirmed'){
          assert(f.change!=='credit'&&response.changed?.length);
          assert(f.predictions.every((t,j)=>t==null||t===response.actual[j]));
        }
        history.add(f,row.d,response,row.index);
      }
      Object.assign(row,{refs,partial:f.partial,inverse:f.inverse,prior:f.prior});
    }
    if(r.credit)history.close(options.forget);
  }
  return rows;
}
export function summarize(rows){
  const n=test=>rows.filter(test).length;
  return {opportunities:rows.length,issued:n(t=>t.d),multiple:n(t=>t.choices>1),
    moves:n(t=>t.change==='move-focus'),probes:n(t=>t.partial),predicted:n(t=>t.partial===false),
    exact:n(t=>t.partial===false&&!t.credit&&t.status==='confirmed'),
    prior:n(t=>t.prior),inverse:n(t=>t.inverse),paired:n(t=>t.kind==='revise-correspondence'&&t.d),
    credits:n(t=>t.credit),announced:n(t=>t.credit&&t.change==='credit'),
    contrary:n(t=>t.status==='contradicted'),unmeasured:n(t=>t.status==='unmeasured'),
    added:sum(rows,t=>t.added??0),retained:n(t=>t.revised),cached:n(t=>t.cached),
    expanded:sum(rows,t=>t.effort.expanded),edges:sum(rows,t=>t.effort.edges),
    cuts:n(t=>t.effort.cut)};
}
export function results(batch){
  const report=outcomes(batch,{source,names,policies,previous,control:'prior'});
  const h=read('docs/unified/evidence/U722b-intact.json.gz').run.records;
  const ablations=read(authority);
  const trials={},usage={};
  for(const {arm,result:r}of batch.items){
    const rows=terms(r,policies[arm].terms);
    if(!rows.length)continue;
    const historical=sameTrajectory(r.steps,h.find(t=>t.code===r.code).steps);
    const removed={};
    for(const [j,t]of ablations.study.plan.entries())if(t.code===r.code&&t.relation){
      const other=ablations.rows[j].r;
      assert(other.seed===r.seed&&other.opening===r.opening);
      removed[t.relation]={levels:other.won,cost:other.steps.length,...sameTrajectory(r.steps,other.steps)};
    }
    (trials[arm]??={})[r.code]={rows,historical,removed};
  }
  for(const arm of names)usage[arm]=summarize(Object.values(trials[arm]??{}).flatMap(t=>t.rows));
  return JSON.parse(JSON.stringify({...report,trials,usage}));
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [out=asset,root]=process.argv.slice(2);
  if(root)assert(!existsSync(out));
  const batch=root?{...frozenBatch(root,names),linkage:read(root+'/linked.json.gz')}:read(out);
  const report=results(batch);
  if(root)save(out,{...batch,report});
  assert.equal(digest(read(out).report),digest(report));
  for(const [arm,{all:q}]of Object.entries(report.data))
    console.log(arm,q.complete,q.won,q.steps,q.maxBranches,q.spent.edges,Object.keys(report.differences[arm]));
  console.log(report.total,JSON.stringify(report.usage.model));
}