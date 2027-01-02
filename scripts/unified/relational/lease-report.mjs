// Examiner C only. Rebuild the paired decisions, verify the evidence
// behind each proposed intervention, then check each restart.
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {digest,read,save} from '../harness.mjs';
import {population} from './measurement-series.mjs';
import {arms,first,contexts,observe,bundle} from './lease-controls.mjs';
import {memoryAt,extra} from './lease-transfer.mjs';
import {future} from './reconsider-transfer.mjs';
import {expected,quality} from './service-workshop.mjs';
import {bill} from './service-trials.mjs';
import {rules} from './prior-receipts.mjs';
import {respond} from './contrast-school.mjs';
import {student} from '../../../src/gsa/knowledge/common/leased-observations.mjs';
import {reuse} from '../../../src/gsa/knowledge/common/evidence-preservation.mjs';

const revision='6f2d19df043256f03c88c6aedd5296b4f7725868';
const seals=["8e2dd7ce4e9b5a91770e5e5862e71cb73193be258c8ddb2e26d6ff9da27e1aa8","9dd685aa8d212cda7641556524b966e7031efdbca2231b3e307fb29e9fffefb5"];
const dir='docs/unified/evidence/U903b-';
const entries=(keys,f)=>Object.fromEntries(keys.map(k=>[k,f(k)]));
const count=(a,p)=>a.filter(p).length;
const total=(a,f)=>a.reduce((s,x)=>s+f(x),0);
const distinct=(a,f)=>new Set(a.map(x=>digest(f(x)))).size;
const clean=v=>JSON.parse(JSON.stringify(v));
const equal=(a,b)=>digest(a??null)===digest(b??null);
function effort(episodes){
  const bills=episodes.map(e=>e.at(-1).result.cost),calls=episodes.flat();
  bills.forEach(bill);
  return {cuts:total(bills,t=>t.cuts),spent:entries(Object.keys(bills[0].spent),k=>total(bills,c=>c.spent[k])),
    peak:Math.max(...bills.map(t=>t.peak)),calls:calls.length,ms:total(calls,t=>t.ms),
    cpuMicros:total(calls,t=>t.cpu),p95:calls.map(t=>t.ms).sort((a,b)=>a-b)[Math.ceil(calls.length*.95)-1]};
}



const tally=(rows,fn)=>Object.fromEntries([...Map.groupBy(rows,fn)].map(([k,q])=>[k,q.length]));
function reference(task){
  const actual=rules('maintain')[task.current.b],placement=rules('allocate')[task.current.a];
  const truth=expected(task.next.sample,task.next.origins,placement,actual);
  return {actual,truth,later:[false,true].map(reverse=>future(task,{},reverse))};
}
function episode(arm,task,ref,{bench,actual=bench},steps){
  const input=first(task,bench,arm),s=student(input);
  let keep=task.memory.maintain,live=Array(bench.width).fill(true),feedback;
  const plans=[],consultations=[];
  for(const [i,turn]of steps.entries()){
    assert.deepEqual(turn.receipt,feedback);
    const t=s.step(feedback);
    assert.deepEqual(clean(t),turn.result);
    assert.deepEqual(t.live,live);
    assert.deepEqual(t.terms.maintain,keep);
    assert.deepEqual(t.terms.allocate,task.memory.allocate);
    bill(t.cost);
    assert.equal(t.cost.calls,i+1);
    if(t.trace?.selection)consultations.push(t.trace.selection.selected);
    assert.equal(!!t.proposal,i+1!==steps.length);
    if(!t.proposal)continue;
    const {instrument,sample}=t.proposal;
    feedback=observe(task,actual,live,t.proposal);
    keep=keep.filter(v=>respond(sample,v,input.limits)===feedback.received);
    assert(keep.length>0&&keep.some(v=>equal(v,ref.actual)));
    live=feedback.available;
    plans.push({instrument,reading:sample.authority.length,left:keep.length,
      observed:live,forecast:t.decision.surviving,
      wrong:!equal(live,t.decision.surviving),received:feedback.received});
  }
  const final=steps.at(-1).result;
  const {spent}=final.cost;
  assert.equal(spent.probes,plans.length);
  assert.equal(spent.investigations,plans.length);
  return {plans,consultations,claims:keep.length,reason:final.reason,
    outcome:quality(final,ref.truth),paid:spent};
}
function delayed(ref,memory,turns,cache){
  assert.equal(turns.length,2);
  assert(memory.maintain.some(t=>equal(t,ref.actual)));
  return turns.map(({result},j)=>{
    const {truth,sample,limits}=ref.later[j];
    const request={sample,limits,memory},key=digest(request);
    if(!cache.has(key))cache.set(key,clean(reuse(request)));
    assert.deepEqual(result,cache.get(key));
    bill(result.cost);
    return quality(result,truth);
  });
}
function describe(lines){
  const plans=lines.flatMap(t=>t.plans),seen=lines.flatMap(t=>t.consultations);
  return {presentations:lines.length,outcomes:tally(lines,t=>t.outcome),
    reasons:tally(lines,t=>t.reason),identified:count(lines,t=>t.stored===1),
    consulted:seen.length,selected:tally(seen,s=>s.join('+')||'none'),
    plans:plans.length,incorrectForecasts:count(plans,t=>t.wrong),
    probes:tally(lines,t=>t.plans.length),future:tally(lines.flatMap(t=>t.future),q=>q)};
}
const queries=x=>x.map(t=>t.result.proposal).filter(Boolean);
function comparison(active,other){
  const delta=(a,b)=>({gain:count(a,(v,i)=>v==='solved'&&b[i]!=='solved'),
    loss:count(a,(v,i)=>v!=='solved'&&b[i]==='solved')});
  function pairs(a,b){
    return {cases:a.length,immediate:delta(a.map(t=>t.outcome),b.map(t=>t.outcome)),
      future:delta(a.flatMap(t=>t.future),b.flatMap(t=>t.future)),
      learned:delta(a.map(t=>t.stored===1?'solved':''),b.map(t=>t.stored===1?'solved':'')),
      changedFirst:count(a,(v,i)=>!equal(v.plans[0]?.instrument,b[i].plans[0]?.instrument)||
        !equal(v.plans[0]?.reading,b[i].plans[0]?.reading))};
  }
  const by=(v,t)=>Math.sign(v.plans.length-t.plans.length);
  const subset=f=>pairs(active.filter((t,i)=>f(t,other[i])),other.filter((t,i)=>f(active[i],t)));
  return {...pairs(active,other),fewer:subset((v,t)=>by(v,t)<0),more:subset((v,t)=>by(v,t)>0),
    sameNumber:subset((v,t)=>!by(v,t)),
    sameImmediate:subset((v,t)=>!by(v,t)&&v.outcome==='solved'&&t.outcome==='solved')};
}
export function audit(steps=read(dir+'controls.json.gz'),resumed=read(dir+'transfer.json.gz')){
  const data=population(),b=bundle(),conditions=contexts();
  assert.equal(steps.cohort,digest(data));
  assert.deepEqual(steps.conditions,conditions);
  assert.equal(resumed.input,digest(steps));
  assert.deepEqual([digest(steps),digest(resumed)],seals);
  for(const t of [steps,resumed]){
    assert.equal(t.revision,revision);
    assert.deepEqual(t.manifest,b.manifest);
  }
  const refs=data.map(reference),cache=new Map();
  const amount=conditions.length*data.length,names=Object.keys(arms);
  assert.deepEqual(Object.keys(steps.runs),names);
  assert.deepEqual(Object.keys(resumed.runs),names.concat(Object.keys(extra)));
  const runs={},tables={},kinds=[...new Set(conditions.map(t=>t.kind))];
  for(const [k,r]of Object.entries(resumed.runs)){
    const mode=extra[k]?'active':k;
    const training=steps.runs[mode],x=training.result,lines=r.result;
    assert.equal(x.length,amount);assert.equal(lines.length,amount);
    const items=x.map((row,i)=>{
      const j=Math.floor(i/data.length),a=i%data.length,t=data[a];
      const measured=tables[mode]?.[i]??episode(arms[mode],t,refs[a],conditions[j],row);
      const mem=memoryAt(row,t,extra[k]);
      return {i,j,a,kind:conditions[j].kind,...measured,stored:mem.maintain.length,
        future:delayed(refs[a],mem,lines[i],cache)};
    });
    tables[k]=items;
    const metrics=effort(x),next=effort(lines.flat().map(t=>[t]));
    runs[k]={...describe(items),metrics,next,bytes:[training.performance.peak,r.performance.peak],
      by:entries(kinds,n=>describe(items.filter(t=>t.kind===n)))};
  }
  for(const [i,a]of steps.runs.active.result.entries()){
    for(const k of ['direct','reverse','reordered']){
      const t=steps.runs[k].result[i];
      assert.deepEqual(queries(a),queries(t));
      assert.deepEqual(a.at(-1).result.terms,t.at(-1).result.terms);
      assert.deepEqual(a.at(-1).result.plan,t.at(-1).result.plan);
      assert.deepEqual(tables.active[i].future,tables[k][i].future);
    }
    const t=steps.runs.disabled.result[i];
    assert.deepEqual(t[0].result.cost,a[0].result.cost);
  }
  const pairs=entries(Object.keys(runs),k=>entries(kinds,n=>comparison(
    tables.active.filter(v=>v.kind===n),tables[k].filter(v=>v.kind===n))));
  const cases={lines:amount,inputs:distinct(data,t=>[t.memory,t.next.sample]),
    applications:distinct(refs.flatMap(t=>t.later),t=>[t.sample,t.limits]),
    restoredInputs:cache.size,arms:names.length,paths:amount*names.length,
    restored:amount*2*Object.keys(runs).length};
  return clean({revision,seals,manifest:b.manifest.seal,runs,pairs,tables,cases});
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const r=audit(),file=dir+'report.json.gz';
  if(process.argv.includes('--write')){assert(!existsSync(file));save(file,r)}
  assert.deepEqual(r,read(file));
  console.table(Object.entries(r.runs).map(([k,t])=>({k,tests:t.plans,correct:t.outcomes.solved??0,
    error:t.outcomes.error??0,laws:t.identified,restored:t.future.solved??0,
    errors:t.future.error??0,peak:t.metrics.peak,cuts:t.metrics.cuts})));
  console.log(digest(r),r.cases);
}