// Development trajectories only. Score a public proxy against the plan's
// own test. Never call a feature measured after the gesture a forecast.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {admitted} from './observed-repertoire.mjs';
import {digest,read,save} from './harness.mjs';
import {local,subset} from './condition-admissions.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {transition} from '../../src/gsa/factors/changes.mjs';
import {opKey} from '../../src/gsa/factors/effects.mjs';
import {CommitmentEffects,contractBounds} from '../../src/gsa/factors/commitment-effects.mjs';
import {commitment} from './revision-scope.mjs';

const add=(m,k)=>m[k]=(m[k]??0)+1;
const score=()=>({answers:0,right:0,flagged:0,refused:0,falseAlarm:0,missed:0,held:0});
function assess(q,y,x){
  if(typeof x!=='boolean')return;
  q.answers++;q.right+=+(x===y);
  q[!x?y?'falseAlarm':'refused':y?'held':'missed']++;
  q.flagged+=+!x;
}
const known=x=>typeof x==='boolean';
const clocks=a=>{
  const values=a.slice().sort((a,b)=>a-b);
  return {calls:values.length,p95:values[Math.ceil(values.length*.95)-1]??0,max:values.at(-1)??0};
};
export function grade(log){
  const all={seen:0,requests:0,verified:0,owned:0,held:0,refuted:0,excluded:0,maxAttempts:0};
  const per={},states={},proxies={},outcomes={},methods={};
  const record=(key,value,truth)=>assess(methods[key]??=score(),truth,value);
  for(const r of log){
    all.seen++;add(states,r.state);
    if(r.request)all.requests++;
    if(!r.checked)continue;
    all.verified++;
    if(r.request)add(outcomes,r.outcome);
    if(!r.scope||!known(r.truth)){all.excluded++;continue}
    all.owned++;all[r.truth?'held':'refuted']++;
    const is=r.truth;
    const t=per[r.outcome]??=score();
    assess(t,is,r.focus);
    record('chosen',r.focus,is);record('changed',r.changed,is);
    record('always',true,is);
    if(r.request)record('requested',r.focus,is);
    if(r.outcome==='unexplained'||r.outcome==='alias'){
      record('unresolved',r.focus,is);
      assess(proxies[r.name]??=score(),is,r.focus);
    }
    if(known(r.old)){
      record('oldForecast',r.old,is);record('oldAlways',true,is);
    }
    all.maxAttempts=Math.max(all.maxAttempts,r.before.attempts,r.after.attempts);
    for(const [name,k] of [['predicted','before'],['recognized','after']]){
      const b=r[k];
      if(!known(b.value))continue;
      record(name,b.value,is);record(name+'Always',true,is);
      record(name+'Last',b.last,is);record(name+'Majority',b.majority,is);
      if(name==='recognized'){
        record(name+'Chosen',r.focus,is);
        record(name+'Changed',r.changed,is);
      }
    }
  }
  assert.equal(all.owned,all.held+all.refuted);
  assert.equal(all.verified,all.owned+all.excluded);
  return {all,states,methods,outcomes,per,proxies};
}

export function analyze(sequence,decisions,measure=()=>{}){
  const monitor=new CommitmentEffects(),events=[];
  let basis,scene;
  assert.equal(sequence.length,decisions.length);
  for(const [i,x] of sequence.entries()){
    const d=decisions[i],q=d.modeling?.question;
    if(typeof x.action!=='number'){
      assert(['reset','undo'].includes(x.action));
      events.push({state:'host'});monitor.breakHistory();scene=undefined;continue;
    }
    const h=q.hypotheses,p=q.effectRequest;
    const {c,rows,read:map,key}=local(x,q.referenceFrame);
    if(key!==basis){basis=key;scene=undefined;monitor.breakHistory()}
    const s=scene??scan(rows);
    const plan={relation:q.relation,inference:q.inference,study:h.some(t=>t.relation==='predictedChange')};
    const begin=performance.now();
    const probe=monitor.begin(plan,h,s,c,i);
    measure('before',performance.now()-begin);
    const r={state:probe.status,request:p.contrast,outcome:p.status,name:p.effect,
      scope:probe.key,old:p.forecast,before:probe.predicted,selected:probe.recognizer?.selected};
    events.push(r);
    // Only the examiner now opens the response.
    const receipt=d.modelReceipt,a=receipt.effectAnswer;
    assert(a.issued&&opKey(c)===p.input&&p.chosen===p.input);
    if(x.credit||!a.measured){
      assert.equal(!!a.credit,x.credit);
      monitor.end(plan,h);scene=undefined;r.state=x.credit?'credit':'unavailable';continue;
    }
    scene=scan(map(sequence[i+1].view));
    const reading=transition(s,c,scene,i).public;
    assert.equal(reading.facts[p.effect],a.actual);
    const start=performance.now();
    const answer=monitor.end(plan,h,receipt.observed,scene,reading);
    measure('after',performance.now()-start);
    assert.equal(answer.status,commitment(d).state);
    Object.assign(r,{state:answer.status,focus:a.actual,changed:x.changed,checked:true,
      truth:answer.status==='held'?true:answer.status==='refuted'?false:undefined,after:answer.recognized});
  }
  return events;
}
export function run(folder,captures,part){
  const source=read('docs/unified/evidence/U596e-admissions.json.gz');
  const {manifest,rows}=admitted(folder);
  assert.equal(manifest.source,source.manifest.source);
  const data=[],costs={before:[],after:[]};
  for(const code of subset(part)){
    const {receipt:r,sha256}=read(join(folder,code+'.json.gz'));
    const cache=read(join(captures,code+'.json.gz'));
    const row=rows.find(t=>t.code===code);
    assert.equal(row.receipt,sha256);assert.equal(digest(r),sha256);
    assert.equal(cache.hash,row.hash);assert.equal(digest(cache.examples),cache.digest);
    const base=source.data.find(t=>t.code===code);
    assert.equal(base.hash,row.hash);assert.equal(r.code,code);
    for(const [i,t]of r.steps.entries()){
      const e=cache.examples[i];
      assert.equal(t.action,e.action);assert.deepEqual(t.point??null,e.point??null);
    }
    const log=analyze(cache.examples,r.unified.decisions,(k,v)=>costs[k].push(v));
    const measures=grade(log);
    assert.equal(measures.all.seen,base.paid);
    assert.equal(measures.all.verified,base.counters.observed);
    assert.equal(measures.all.requests,base.counters.requested);
    data.push({code,hash:row.hash,input:cache.digest,log});
  }
  return {part,source:source.manifest.source,bounds:contractBounds,data,
    summary:grade(data.flatMap(t=>t.log)),before:clocks(costs.before),after:clocks(costs.after)};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [folder,captures,part,target]=process.argv.slice(2);
  const r=run(folder,captures,part);
  if(target)save(target,r);
  console.log(JSON.stringify(r.summary.all),JSON.stringify(r.before),JSON.stringify(r.after));
}
