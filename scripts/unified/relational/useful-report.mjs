// Report separately what the original authorization, the public task
// and the retained terms support. Outcomes are paired at equal inputs.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {review,isolated,courses} from './useful-retention.mjs';
import {verify,settings} from './useful-missions.mjs';
import {cases} from './conditional-stocks.mjs';
import {population} from './contrast-school.mjs';
import {digest,read,save} from '../harness.mjs';

const revision='45ace69e645b8e28ceb2036e2d23b6d2cf90f74f';
const seal=['2bf1b3b222d1c02cb9badddfb0040c369f4f991d0635c0126f64ecd5057c2828',
  'e4f35550dcbdc24cdb8f7698ce4987493a1d2f5037e8b4e14b80c04b3182258f'];
const dir='docs/unified/evidence/U887b-';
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

const unique=(a,f)=>new Set(a.map(t=>digest(f(t)))).size;

const response=r=>r.at(-1).result;
function summarize(items){
  const history=items.flatMap(t=>t.records);
  const {ms,p95,cpuMicros}=effort(history);
  return {n:items.length,actual:tally(items,t=>t.actual),supported:tally(items,t=>t.proof),
    calls:history.length,cost:{...effort(items.map(t=>t.records.at(-1))),ms,p95,cpuMicros},
    solved:count(items,t=>t.proof==='solved'),probes:sum(items,t=>t.issued.length),
    asked:count(items,t=>t.issued.length>0),distinct:unique(items,t=>[t.memory,t.spec.sample]),
    widths:tally(items,t=>t.memory.maintain.length)};
}
function versus(items,base,challenger){
  const equal=items.filter(t=>t[base].proof===t[challenger].proof);
  const changes=items.filter(t=>!equal.includes(t));
  const a=changes.filter(t=>level(t[base].proof)<level(t[challenger].proof));
  const b=changes.filter(t=>level(t[base].proof)>level(t[challenger].proof));
  return {base,challenger,gains:a.length,losses:b.length,tied:equal.length,
    gainSolved:count(items,t=>t[base].proof!=='solved'&&t[challenger].proof==='solved'),
    loseSolved:count(items,t=>t[base].proof==='solved'&&t[challenger].proof!=='solved')};
}
export function audit(a=read(dir+'decision.json.gz'),b=read(dir+'retention.json.gz')){
  assert.deepEqual([digest(a),digest(b)],seal);
  assert.equal(a.revision,revision);
  assert.equal(b.revision,revision);
  assert.equal(b.predecessor,seal[0]);
  assert.deepEqual(b.manifest,a.manifest);
  const tests=cases(),prior=population(),tasks=review(a);
  const situations=[];
  for(const [i,rows]of tests.entries())for(const [j,spec]of rows.entries()){
    const comparison={i,j,spec};
    for(const [name,control]of Object.entries(settings)){
      const records=a.trials[i].runs[name].result[j];
      comparison[name]={records,spec,...verify(spec,prior[i].memory,records,control)};
    }
    for(const n of ['plain','reverse']){
      const answers=k=>comparison[k].records.map(({result:v})=>[v.proposal,v.state,v.plan,v.memory]);
      assert.deepEqual(answers(n),answers('purpose'));
    }
    situations.push(comparison);
  }
  const names=Object.keys(settings);
  const stat=(items,arms)=>Object.fromEntries(arms.map(k=>[k,summarize(items.map(t=>t[k]))]));
  // Publicly identical inputs can yield different true answers to a probe.
  // Pair rows using the initial terms, request AND environment law.
  const uniqueInputs=rows=>{
    const canonical=new Map();
    for(const t of rows){
      const key=digest([prior[t.i].memory,t.spec.sample,t.spec.b]);
      const v=canonical.get(key);
      if(v)for(const n of names){
        assert.equal(v[n].proof,t[n].proof);
        assert.equal(v[n].actual,t[n].actual);
        assert.deepEqual(v[n].memory,t[n].memory);
      }
      else canonical.set(key,t);
    }
    return [...canonical.values()];
  };
  const paired=stat(situations,names);
  const minimal=uniqueInputs(situations);
  const once=Object.fromEntries(names.map(n=>[n,count(minimal,t=>t[n].proof==='solved')]));
  const rank=names.map(n=>versus(situations,n,'purpose'));
  const renew=new Map(),older=[];
  assert.equal(tasks.length,b.episodes.length);
  for(const [e,{i,j,arm,direction,test,memory}]of tasks.entries()){
    const record=b.episodes[e];
    assert.equal(record.source,digest(memory));
    assert.equal(record.input,digest(test.sample));
    const v=verify(test,memory,record.result,isolated);
    assert.deepEqual(memory,v.memory);
    const item={spec:test,records:record.result,...v};
    const id=[i,j,direction].join('/');
    if(!renew.has(id))renew.set(id,{id,i,j,direction,spec:test});
    assert(!renew.get(id)[arm]);
    renew.get(id)[arm]=item;
    if(v.proof==='solved'&&arm==='purpose')older.push({id,pass:response(record.result).state});
  }
  const rows=[...renew.values()];
  const later=stat(rows,courses);
  const balance=courses.map(n=>versus(rows,n,'purpose'));
  const stock=situations.filter(t=>t.spec.part);
  const sub=Object.fromEntries([...Map.groupBy(stock,t=>t.spec.label)].map(([label,v])=>[label,{
    n:v.length,queries:sum(v,t=>t.purpose.issued.length),supplies:tally(v,t=>response(t.purpose.records).reason)
  }]));
  const records=situations.filter(t=>t.purpose.issued.length).map(t=>{
    const trace=t.purpose.records[0].result.trace.inquiry;
    const first=k=>t[k].records[0].result.proposal;
    return {i:t.i,j:t.j,part:t.spec.part??(t.spec.newDomain?'expanded':'prior'),label:t.spec.label,
      options:trace.cases.map(q=>[q.relevant,q.gain]),excluded:trace.excluded,
      selection:first('purpose'),baseline:first('unfocused'),retained:t.purpose.memory.maintain.length};
  });
  const report={revision,seal,paired,rank,later,balance,distinctTrials:minimal.length,once,older,sub,records,stock:stat(stock,courses),
    sources:unique(situations,t=>prior[t.i].memory),requests:unique(situations,t=>t.spec.sample),
    after:unique(rows,t=>t.spec.sample),credits:unique(rows.filter(t=>t.purpose.proof==='solved'),t=>[t.purpose.memory,t.spec.sample]),
    lawContexts:unique(rows,t=>prior[t.i].memory),different:count(records,t=>digest(t.selection)!==digest(t.baseline)),
    repeat:{same:count(situations,t=>t.purpose.issued.length===1&&t.purpose.memory.maintain.length>1),
      recorded:tally(rows.filter(t=>t.purpose.proof==='solved'),t=>t.direction?'forward':'reverse')},
    boundaries:'C only, dependent settings, explicitly taught criterion and premise types'};
  return report;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const t=audit(),path=dir+'relevance.json.gz';
  const clean=JSON.parse(JSON.stringify(t));
  if(process.argv.includes('--write'))save(path,clean);
  assert.deepEqual(clean,read(path));
  console.log(t.revision,digest(t),t.requests,t.credits);
  console.table(Object.entries(t.paired).map(([arm,v])=>({arm,n:v.solved,probes:v.probes,
    peak:v.cost.max,cuts:v.cost.cuts,after:t.later[arm]?.solved??null})));
}
