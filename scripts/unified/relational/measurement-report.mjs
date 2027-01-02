// Reconstruction outside the C worker. A fit, a sensory separation,
// a legitimate posterior and a correct independent answer are different
// claims. Validate the entire chain, including erroneous conclusions.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {existsSync} from 'node:fs';
import {digest,read,save} from '../harness.mjs';
import {auditModels,families} from './measurement-school.mjs';
import {policies,population,vectors} from './measurement-series.mjs';
import {settings,issue,feedback,width} from './measurement-plans.mjs';
import {input as subsequent,terms} from './measurement-transfer.mjs';
import {quality} from './service-workshop.mjs';
import {rules} from './prior-receipts.mjs';
import {bill} from './service-trials.mjs';
import {respond} from './contrast-school.mjs';
import {session} from '../../../src/gsa/knowledge/common/service-session.mjs';
import {generation} from '../../../src/gsa/knowledge/common/generation.mjs';
import {predictReport} from '../../../src/gsa/knowledge/common/recover-measurements.mjs';
import {planReceipt,reuse} from '../../../src/gsa/knowledge/common/evidence-preservation.mjs';

const revision='2b0e5f42f4c9f7bc7b9dc309f05384f4658606af';
const seal=['b3edf9015cb26f4cea10c6b26788bbbe8733b6dff9be55ef10655d87db94aa1b',
  '0f548ac0b4398596dbe8791d1ecb0cc905902ab2468415ff7c89116105626abe',
  '2f72b71b0165efec6c21adf35282a8085c443cd42ede12bdbfa1efbae4126153'];
const dir='docs/unified/evidence/U892b-';
const entries=(keys,f)=>Object.fromEntries(keys.map(k=>[k,f(k)]));
const count=(a,p)=>a.filter(p).length;
const total=(a,f)=>a.reduce((s,x)=>s+f(x),0);
const distinct=(a,f)=>new Set(a.map(x=>digest(f(x)))).size;
const clean=v=>JSON.parse(JSON.stringify(v));
const equal=(a,b)=>digest(a??null)===digest(b??null);
function effort(episodes){
  const bills=episodes.map(e=>e.at(-1).result.cost),calls=episodes.flat();
  assert(bills.every(t=>t.cuts===0&&t.peak<=32));
  return {spent:entries(Object.keys(bills[0].spent),k=>total(bills,c=>c.spent[k])),
    peak:Math.max(...bills.map(t=>t.peak)),calls:calls.length,ms:total(calls,t=>t.ms),
    cpuMicros:total(calls,t=>t.cpu),p95:calls.map(t=>t.ms).sort((a,b)=>a-b)[Math.ceil(calls.length*.95)-1]};
}

const seen=(f,t)=>Number(f(t));
function interventions(models){
  const controls=[];
  for(const values of vectors(width-1))for(let slot=0;slot<width;slot++){
    const pair=[0,1].map(b=>values.toSpliced(slot,0,b));
    const preserved=families.filter((name,j)=>models.standard[j]&&
      seen(policies[name],pair[0])!==seen(policies[name],pair[1]));
    controls.push({slot,values,preserved});
  }
  const tested=entries(families,k=>{
    const f=policies[k],samples=vectors(width);
    return entries(Object.keys(models),m=>{
      const rule=models[m][families.indexOf(k)];
      const labels=samples.map(v=>session().call(c=>predictReport(rule,v,generation(c,'audit'))));
      return {rule,read:count(labels,t=>t!=null),correct:count(samples,(t,i)=>labels[i]===seen(f,t))};
    });
  });
  const best=Math.max(...controls.map(c=>c.preserved.length));
  return {tested,comparisons:controls.length,best,winners:controls.filter(c=>c.preserved.length===best)};
}

function checkEpisode(arm,models,j,task,run,delayed){
  const setup=issue(arm,models,j,task),name=families[j];
  const reader=planReceipt(setup,setup.model,setup.settings);
  const a=reader.start();
  const record=run.record.result;
  assert.deepEqual(record,clean(a));
  bill(record.cost);
  let decision=record,license,impact;
  if(a.proposal){
    const bit=feedback(arm,name,task,a.proposal);
    assert.equal(run.bit,bit);
    decision=run.review.result;
    assert.deepEqual(decision,clean(reader.receive(bit)));
    bill(decision.cost);
    assert.equal(decision.cost.spent.probes,width);
    assert.equal(decision.cost.spent.investigations,1);
    const actualLaw=rules('maintain')[task.current.b];
    const answers=a.proposal.map(q=>Number(respond(q,actualLaw,setup.limits)==='yes'));
    const {pattern,slot}=a.choice;
    assert.equal(pattern.filter(x=>x==null).length,1);
    for(const [i,v]of pattern.entries())if(i!==slot){
      assert.equal(v,answers[i]);
      assert(task.memory.maintain.every(law=>Number(respond(a.proposal[i],law,setup.limits)==='yes')===v));
    }
    impact=seen(policies[name],answers.toSpliced(slot,1,0))!==seen(policies[name],answers.toSpliced(slot,1,1));
    license=decision.decoded==null?null:decision.decoded===answers[slot];
    if(arm==='informed'){
      assert(impact&&license);
      assert.equal(decision.acquisition,'consistent');
      assert.deepEqual(decision.terms.maintain,task.memory.maintain.filter(law=>
        Number(respond(a.proposal[slot],law,setup.limits)==='yes')===answers[slot]));
    }
  }else{
    assert(!run.review&&run.bit==null);
    assert.equal(record.cost.spent.probes,0);
  }
  const left=terms(task,run);
  const trueLaw=rules('maintain')[task.current.b];
  const retained=left.maintain.some(t=>equal(t,trueLaw));
  const row={j,name,active:!!a.proposal,acquired:left.maintain.length<task.memory.maintain.length,
    retained,impact,license,current:quality(decision,task.current.privileged)};
  for(const dir of ['next','opposite']){
    const b=delayed[dir].result;
    bill(b.cost);
    assert.equal(b.cost.spent.probes,0);
    assert.deepEqual(b,clean(reuse(subsequent(task,run,dir))));
    row[dir]=quality(b,task[dir].privileged);
  }
  return row;
}

function summarize(rows){
  return {...entries(['current','next','opposite'],k=>entries(['solved','unresolved','error'],
    d=>count(rows,v=>v[k]===d))),...entries(['active','impact','license','acquired'],k=>count(rows,t=>t[k])),
    lost:count(rows,t=>!t.retained)};
}

function compared(source,target,ref,alt){
  const rows=[];
  for(const [i,v]of source.entries()){
    const q=target[i];
    const first=ref[i].record.result.proposal,second=alt[i].record.result.proposal;
    if(!equal(first,second)||v.next!==q.next||v.current!==q.current||v.opposite!==q.opposite){
      const delta=k=>Number(v[k]==='solved')-Number(q[k]==='solved');
      rows.push({i,name:v.name,modified:!equal(first,second),now:delta('current'),
        next:delta('next'),opposite:delta('opposite')});
    }
  }
  const contrast=k=>({wins:count(rows,t=>t[k]>0),losses:count(rows,t=>t[k]<0)});
  return {changed:count(rows,t=>t.modified),...entries(['now','next','opposite'],contrast),first:rows[0]??null};
}

export function audit(a=read(dir+'school.json.gz'),b=read(dir+'plans.json.gz'),c=read(dir+'transfer.json.gz')){
  assert.deepEqual([a,b,c].map(t=>digest(t)),seal);
  assert([a,b,c].every(t=>t.revision===revision));
  assert.deepEqual(a.manifest,b.manifest);
  assert.deepEqual(b.manifest,c.manifest);
  assert.equal(b.input,seal[0]);
  assert.equal(c.input,seal[1]);
  const models=auditModels(a),reduction=interventions(models),data=population();
  const training=entries(Object.keys(a.trials),k=>effort(a.trials[k].result.map(v=>[v])));
  const {length:n}=data,index=Array.from({length:families.length*n},(_,i)=>i);
  const tables={},runs={};
  for(const arm of Object.keys(settings)){
    const x=b.runs[arm].result,y=c.runs[arm].result;
    assert.equal(x.length,index.length);
    assert.equal(y.length,index.length);
    const rows=index.map(i=>checkEpisode(arm,models,Math.floor(i/n),data[i%n],x[i],y[i]));
    tables[arm]=rows;
    runs[arm]={...summarize(rows),by:entries(families,k=>summarize(rows.filter(t=>t.name===k))),
      cost:effort(x.map(r=>[r.record,r.review].filter(Boolean))),
      second:effort(y.map(t=>[t.next])),other:effort(y.map(t=>[t.opposite]))};
  }
  const active=b.runs.informed.result;
  for(const i of index){
    const a=active[i].record.result;
    if(!a.proposal)continue;
    for(const k of ['fixed','opposite','unlinked']){
      const r=b.runs[k].result[i].record.result;
      assert.deepEqual(a.trace,r.trace);
      assert.equal(a.cost.peak,r.cost.peak);
      for(const key of ['search','walks','edges','tests'])
        assert.equal(a.cost.spent[key],r.cost.spent[key]);
      if(k!=='unlinked')assert.deepEqual(a.cost,r.cost);
    }
  }
  const pairs=entries(Object.keys(runs),arm=>compared(tables.informed,tables[arm],active,b.runs[arm].result));
  const examples=entries(families,k=>{
    const i=tables.informed.findIndex(t=>t.name===k&&t.active);
    if(i<0)return null;
    const {record,review,bit}=active[i],sample=data[i%n];
    return {i,pattern:record.result.choice.pattern,predictions:record.result.choice.predictions,bit,
      permission:record.result.trace.analysis.permission,decoded:review.result.decoded,
      before:sample.memory.maintain.map(v=>v.handover),after:review.result.terms.maintain.map(v=>v.handover),
      conclusion:c.runs.informed.result[i].next.result.state};
  });
  const cases={current:distinct(data,t=>t.current.sample),prior:distinct(data,t=>t.memory),
    currentPairs:distinct(data,t=>[t.current.sample,t.memory]),
    future:distinct(data,t=>t.next.sample),futurePairs:distinct(data,t=>[t.next.sample,t.memory]),
    requests:index.length,settings:Object.keys(settings).length};
  assert.equal(runs.informed.lost,0);
  return clean({revision,seal,cases,training,reduction,runs,pairs,examples,
    note:'Designed C regimes, anonymous algebra of outputs, correlated observations. No native activation.'});
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const result=audit(),file=dir+'report.json.gz';
  if(process.argv.includes('--write')){assert(!existsSync(file));save(file,result)}
  assert.deepEqual(result,read(file));
  console.log(digest(result),result.cases,result.reduction.best);
  console.table(Object.entries(result.runs).map(([arm,t])=>({arm,now:t.current.solved,retained:t.next.solved,
    errors:t.next.error,opposite:t.opposite.solved,lost:t.lost,probes:t.cost.spent.probes,
    edges:t.cost.spent.edges,peak:t.cost.peak})));
}
