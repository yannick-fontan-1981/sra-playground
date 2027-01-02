// No use by the isolated learner. Rebuild the instructional and target
// populations, audit every decision and expose the paired differences.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {read,digest,save} from '../harness.mjs';
import {build,group,bill,policies,samples} from './service-trials.mjs';
import {rules,syllabus} from './prior-receipts.mjs';
import {tasks,quality} from './service-workshop.mjs';

const revision='f4f48a1705b830a68a7cc76db9a2d95a264d01b8';
const expectedDigests=['cc23c0a59121337f3b1676f7b55186466b1660a67aed36bc9022dacfa73c386e',
  'b4b697c9214e8acbf72642e4d98dba41945438a8a68e0550d3819025f9cdbd42'];
const dir='docs/unified/evidence/U883b-';
const select=r=>[r.state,r.plan??null,r.warrant??null];
const tally=(rows,key)=>Object.fromEntries(Array.from(Map.groupBy(rows,key),([k,vs])=>[k,vs.length]));
const sum=(rows,f)=>rows.reduce((s,v)=>s+f(v),0);
const percentile=(rows,f)=>rows.map(f).sort((a,b)=>a-b)[Math.ceil(rows.length*.95)-1];
const count=(rows,f)=>rows.filter(f).length;
const level=(v)=>v==='solved'?2:v==='error'?0:1;
function effort(entries){
  const spent=Object.fromEntries(Object.keys(entries[0].result.cost.spent).map(k=>
    [k,sum(entries,r=>r.result.cost.spent[k])]));
  return {spent,max:Math.max(...entries.map(t=>t.result.cost.peak)),
    cuts:count(entries,t=>t.result.cost.cuts>0),ms:sum(entries,t=>t.ms),
    p95:percentile(entries,t=>t.ms),cpuMicros:sum(entries,t=>t.cpu)};
}
const solution=(t,n)=>t[n].result;
function profileCoverage(groups){
  const usage=new Map();
  function row(id){
    if(!usage.has(id))usage.set(id,{id,retained:0,published:0,queried:0,executed:0,
      favorable:0,necessary:0,origins:new Set()});
    return usage.get(id);
  }
  const id=v=>Object.entries(v).map(q=>q.join('=')).join('/');
  for(const {law,rows} of groups){
    for(const m of [...law.allocate,...law.maintain])row(id(m)).retained++;
    for(const t of rows){
      const r=solution(t,'rich');
      for(const name of r.trace.learned.map(m=>m.id)){
        const v=row(name);
        if(r.trace.published.some(p=>p.id===name))v.published++;
        if(r.trace.queried.some(p=>p.producer===name))v.queried++;
        if(!r.calls?.some(p=>p.calculation===name))continue;
        v.executed++;
        v.origins.add(digest(t.sample));
        // Membership of a winning chain is not a marginal effect.
        if(t.verdict.rich==='solved'&&t.verdict.inherited==='unresolved'){
          v.favorable++;
          // The substituted input is the only subject of this control.
          if(name.startsWith('interval=')&&t.verdict.noSubstitution==='unresolved')v.necessary++;
        }
      }
    }
  }
  return [...usage.values()].map(v=>({...v,origins:v.origins.size}));
}
export function audit(a=read(dir+'learning.json.gz'),b=read(dir+'repeat.json.gz')){
  assert.deepEqual([digest(a),digest(b)],expectedDigests);
  assert.equal(a.revision,revision);
  assert.equal(b.revision,a.revision);
  assert.equal(b.predecessor,digest(a));
  assert.deepEqual(a.manifest,b.manifest);
  assert.deepEqual(build().manifest,b.manifest);
  const {examples}=syllabus(),quantity=rules('allocate'),timeline=rules('maintain');
  const names=Object.keys(policies);
  const batches=group(tasks());
  assert.equal(batches.length,a.sessions.length);
  assert.equal(batches.length,b.results.length);
  let reordered=0;
  const groups=batches.map((test,i)=>{
    const [v]=test,source=a.sessions[i],arms=b.results[i];
    const prior=examples(v.a,v.b),requests=samples(test);
    assert.equal(digest(prior),source.prior);
    assert.equal(digest(requests),source.batch);
    const law={allocate:[quantity[v.a]],maintain:v.clocks.map(k=>timeline[k])};
    for(const record of [source.result.first,source.result.reverse]){
      assert.equal(record.result.state,'consistent');
      assert.deepEqual(record.result.memory,law);
      bill(record.result.cost);
      assert.equal(record.result.cost.calls,prior.length);
    }
    assert.deepEqual(Object.keys(arms).sort(),names.toSorted());
    for(const name of names)assert.equal(arms[name].result.length,test.length);
    const rows=test.map((v,j)=>{
      const replies=Object.fromEntries(names.map(k=>[k,arms[k].result[j]]));
      const verdict={};
      for(const k of names){
        const r=solution(replies,k);
        bill(r.cost);
        assert.equal(r.cost.calls,1);
        verdict[k]=quality(r,v.truth);
        if(r.plan)assert.equal(r.state,'yes');
      }
      const result=solution(replies,'rich');
      // Initial questioning follows the reverse syllabus check. An
      // unordered listing of learned domains can differ, but the order
      // of all operational decisions, traces and costs must agree.
      const first=structuredClone(source.result.records[j].result);
      if(digest(first.trace.learned)!==digest(result.trace.learned)){
        reordered++;
        first.trace.learned.reverse();
      }
      assert.deepEqual(first,result);
      for(const k of ['local','reverse']){
        assert.deepEqual(select(result),select(solution(replies,k)));
        assert.deepEqual(result.trace.order,solution(replies,k).trace.order);
      }
      return {...v,verdict,...replies};
    });
    return {law,rows};
  });
  const rows=groups.flatMap(t=>t.rows),profiles=profileCoverage(groups);
  const unique=new Map();
  for(const {law,rows}of groups)for(const t of rows){
    const key=digest([law,t.sample]);
    if(unique.has(key)){
      const prev=unique.get(key);
      assert.deepEqual(prev.truth,t.truth);
      for(const k of names)assert.deepEqual(solution(prev,k),solution(t,k));
    }else unique.set(key,t);
  }
  const distinct=[...unique.values()];
  const totals={};
  for(const k of names){
    const rank=t=>level(t.verdict[k]);
    totals[k]={
      quality:tally(rows,t=>t.verdict[k]),
      distinct:tally(distinct,t=>t.verdict[k]),
      afterBootP95:percentile(groups.map(v=>v.rows[0][k]),e=>e.ms),
      warmP95:percentile(groups.flatMap(v=>v.rows.slice(1).map(t=>t[k])),e=>e.ms),
      unresolved:tally(rows.filter(t=>t.verdict[k]==='unresolved'),t=>solution(t,k).reason),
      state:tally(rows,t=>solution(t,k).state),
      richBetter:count(rows,t=>level(t.verdict.rich)>rank(t)),
      richWorse:count(rows,t=>level(t.verdict.rich)<rank(t)),
      changed:count(rows,t=>digest(select(solution(t,k)))!==digest(select(solution(t,'rich')))),
      order:count(rows,t=>digest(solution(t,k).trace.order)!==digest(solution(t,'rich').trace.order)),
      costs:effort(rows.map(t=>t[k])),
      bootMs:sum(b.results,r=>r[k].performance.bootMs),
      peakBytes:Math.max(...b.results.map(r=>r[k].performance.peak))
    };
  }
  const point=(t)=>({a:t.a,b:t.b,condition:t.label,input:digest(t.sample),truth:t.truth.state,
    results:Object.fromEntries(names.map(k=>{
      const r=solution(t,k);
      return [k,{quality:t.verdict[k],state:r.state,warrant:r.warrant,reason:r.reason,plan:r.plan,
        steps:r.trace.order,peak:r.cost.peak,edges:r.cost.spent.edges}];
    }))});
  const hub=v=>solution(v,'rich').trace;
  const learned=profiles.filter(v=>v.retained>0);
  return {revision,seal:b.manifest.seal,archives:expectedDigests,contexts:batches.length,
    examples:sum(a.sessions,v=>v.result.first.result.events.length),
    lesson:effort(a.sessions.map(t=>t.result.first)),
    rows:rows.length,reordered,distinct:unique.size,
    distinctContexts:new Set(groups.map(v=>digest(v.law))).size,
    distinctGains:count(distinct,t=>t.verdict.rich==='solved'&&t.verdict.inherited==='unresolved'),
    distinctInputsWithGain:new Set(distinct.filter(t=>t.verdict.rich==='solved'&&t.verdict.inherited==='unresolved').map(t=>digest(t.sample))).size,
    uniqueRequests:new Set(rows.map(t=>digest(t.sample))).size,
    truth:tally(rows,t=>t.truth.state),latent:tally(rows,t=>t.privileged.state),
    perInput:tally(rows,t=>t.label),totals,profiles,reach:{
      retained:learned.length,
      published:count(learned,t=>t.published),queried:count(learned,t=>t.queried),
      executed:count(learned,t=>t.executed),favorable:count(learned,t=>t.favorable),
      substitution:count(learned,t=>t.necessary)},
    consulted:{
      linked:count(rows,t=>hub(t).reverse?.some(v=>v.state==='supported'&&v.consumer==='eligible')),
      data:tally(rows,t=>hub(t).availability??'undecided'),
      providers:tally(rows,t=>hub(t).order.find(v=>['trace','cardinality','partial'].includes(v))??'unused'),
      origins:tally(rows,t=>hub(t).order.find(v=>['ledger','closure'].includes(v))??'unused'),
      perMeaning:tally(rows,t=>hub(t).learned.find(x=>x.key==='maintain')?.why??'unbound'),
      competitors:count(rows,t=>hub(t).requests?.some(([,n,m])=>n>1&&m>1))},
    gains:rows.filter(t=>t.verdict.rich==='solved'&&t.verdict.inherited==='unresolved').map(point),
    unsafe:tally(rows.filter(t=>t.verdict.replace==='error'),t=>t.verdict.rich),
    withheld:tally(rows.filter(t=>t.verdict.rich==='abstain'),t=>t.label),
    switches:rows.filter(t=>t.label==='chain'||t.label==='hidden').map(point),
    claim:'controlled library in C, not a native result'};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const data=audit(),path=dir+'findings.json.gz';
  const clean=JSON.parse(JSON.stringify(data));
  if(process.argv.includes('--write'))save(path,clean);
  assert.deepEqual(clean,read(path));
  console.log(data.revision,data.rows,digest(clean));
  console.table(Object.entries(data.totals).map(([name,v])=>({name,...v.quality,
    changed:v.changed,loss:v.richWorse,peak:v.costs.max,edges:v.costs.spent.edges})));
}
