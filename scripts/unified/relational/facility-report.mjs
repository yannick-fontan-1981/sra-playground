// C only. Replay the frozen learner, reconstruct the actual return independently,
// and check that the retained formula is sufficient for the new process.
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {digest,read,save} from '../harness.mjs';
import {arms,bundle,presentations,inherited} from './facility-controls.mjs';
import {source,tests,additional,compact} from './facility-transfer.mjs';
import {laws,apparatus,cohort,opening,applications,failures,receive} from './facility-examples.mjs';
import {respond} from './contrast-school.mjs';
import {bill} from './service-trials.mjs';
import {practice} from '../../../src/gsa/knowledge/common/interpret-services.mjs';

const revision='a829c6f50ee7b1372f65ca61369e73cbbe4bd591';
const seals=["8d32dae901cf9169c08050ada4ba44ff969b207c49d30d0967adfbb2d189e33b","2b956e30dfe9bb74fe7e623b8a54d2da6bb04dba79db27cf4782a07ff82cb004"];
const dir='docs/unified/evidence/U905b-';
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

function reproduce(reader,job,bench,i,settings,history){
  const actual=apparatus(bench,i),input={...opening(job,bench),settings};
  const episode=reader.episode(input,!!history);
  let keep=input.memory.maintain,live=Array(bench.width).fill(true),receipt;
  const events=[];
  for(;;){
    const t=episode.step(receipt),event={result:t,receipt};
    if(history){
      const promised=history[events.length];
      assert.deepEqual(clean(event),clean({result:promised.result,receipt:promised.receipt}));
    }else assert(!t.lesson);
    events.push(event);
    assert(events.length<=4);
    assert.deepEqual(t.terms.maintain,keep);
    assert.deepEqual(t.terms.allocate,input.memory.allocate);
    assert.equal(t.cost.cuts,0);
    assert.equal(t.cost.calls,events.length);
    if(!t.proposal)break;
    const {instrument,sample}=t.proposal;
    receipt=receive(job,actual,live,t.proposal);
    const spec=bench.readers[instrument];
    for(const [r,prior]of live.entries()){
      const printed=spec.consumes.includes(r),own=spec.requires===r;
      const consumes=Math.floor(i/2**(2*Number(printed)+Number(own)))%2;
      assert.equal(receipt.available[r],prior&&!bench.temporary.includes(r)&&!consumes);
    }
    live=receipt.available;
    keep=keep.filter(f=>respond(sample,f,input.limits)===receipt.received);
    assert(keep.length>0);
  }
  const cost=events.at(-1).result.cost;
  bill(cost);
  assert.equal(cost.spent.probes,events.length-1);
  assert.equal(cost.spent.investigations,events.length-1);
  if(history)assert.equal(history.length,events.length);
  const first=events[0].result;
  let missing=0,wrong=0,appliedWrong=0;
  for(const q of first.transfer.rows){
    const truth=actual.readers[q.i].consumes.includes(q.r);
    assert.equal(q.prior,bench.readers[q.i].consumes.includes(q.r));
    if(q.predicted==null)missing++;
    else if(Boolean(q.predicted)!==truth)wrong++;
    if(q.effective!==truth)appliedWrong++;
  }
  return {compact:compact(job,events),first:first.proposal??null,reading:events.map(v=>v.result.proposal??null),
    selected:events.map(v=>v.result.selection),resolution:events.at(-1).result.plan??null,
    fields:first.transfer.rows.length,service:digest(first.transfer.rows.map(q=>q.effective)),missing,wrong,appliedWrong};
}
function review(runs,k,data){
  const rows=runs[k].result;
  assert.equal(rows.length,laws.length);
  const studies=presentations(k);
  assert(studies.every(q=>!tests.includes(q.task)));
  for(const [i,o]of rows.entries()){
    const learner=practice(inherited(k,i,runs),arms[k]);
    assert.equal(o.rows.length,studies.length);
    for(const [j,{bench,task}]of studies.entries())
      reproduce(learner,data[task],bench,i,{},o.rows[j]);
    assert.deepEqual(clean(learner.memory),o.model);
  }
  const metrics=effort(rows.flatMap(v=>v.rows));
  const lessons=rows.flatMap(x=>x.rows.flatMap(ts=>ts.map(t=>t.result.lesson).filter(Boolean)));
  return {metrics,models:distinct(rows,v=>v.model),absent:count(rows,q=>!q.model),
    forms:tally(rows,x=>x.model?.support.map(t=>t.law).join('+')??'unknown'),
    sums:entries(['contradicted','reversal','accepted','unavailable','confounded'],k=>total(lessons,e=>+e[k])),
    refutations:total(rows,x=>x.rows.at(-1).at(-1).result.lesson.refutations)};
}

const win=x=>x.outcome==='solved';
const spent=rows=>entries(Object.keys(rows[0].spent),k=>total(rows,x=>x.spent[k]));
function overview(rows){
  return {n:rows.length,solved:count(rows,win),outcomes:tally(rows,x=>x.outcome),
    identified:count(rows,x=>x.left===1),fields:total(rows,x=>x.fields),
    unknown:total(rows,x=>x.missing),wrong:total(rows,x=>x.bad),
    failed:total(rows,x=>x.appliedWrong),known:total(rows,x=>x.known),
    mistakes:total(rows,x=>x.wrong),changed:total(rows,x=>x.changed),
    peak:Math.max(...rows.map(t=>t.peak)),spent:spent(rows),lookup:total(rows,x=>x.lookup)};
}
export function compare(live,alternative){
  assert.equal(live.length,alternative.length);
  const groups={n:live.length,first:0,instrument:0,question:0,sequence:0,finalPlan:0,won:0,lost:0,
    wonAtEqualCount:0,wonAtLowerCount:0,wonAtHigherCount:0,more:0,fewer:0,
    sameStartCost:0,sameForecast:0};
  const example={};
  for(const [index,a]of live.entries()){
    const b=alternative[index];
    assert.equal(a.key,b.key);
    const first=a.firstQuery!==b.firstQuery;
    const change=(v,w)=>{groups[v]+=+w};
    const before=(a.trials[0]??[])[0],after=(b.trials[0]??[])[0];
    const diff=a.trials.length-b.trials.length;
    const benefit=win(a)&&!win(b),lost=!win(a)&&win(b);
    change('first',first);change('instrument',before!==after);change('question',a.sample!==b.sample);
    change('sequence',a.series!==b.series);change('finalPlan',a.resolution!==b.resolution);
    change('won',benefit);change('lost',lost);
    change('sameForecast',a.fields===b.fields&&a.appliedWrong===b.appliedWrong&&a.service===b.service);
    change('sameStartCost',equal(a.first,b.first));
    change('wonAtEqualCount',benefit&&!diff);change('wonAtLowerCount',benefit&&diff<0);
    change('wonAtHigherCount',benefit&&diff>0);change('more',diff>0);change('fewer',diff<0);
    const event=benefit?'benefit':lost?'loss':first?'first':undefined;
    if(event&&!example[event]){
      const view=v=>({trials:v.trials,remaining:v.left,outcome:v.outcome,spent:v.spent,wrong:v.wrong});
      example[event]={case:a.key,learned:view(a),other:view(b)};
    }
  }
  return {...groups,example};
}
function rowsFor(k,trained,stored,data,set){
  const supplied=stored.runs[k].result;
  assert.equal(supplied.length,laws.length);
  const rows=[],revisits=[];
  for(const i of laws){
    const {model,controls}=source(trained.runs,k,i);
    const reader=practice(model,controls);
    const item=supplied[i];
    assert.equal(digest(model),item.model);
    const settings=k==='inactive'?{noEffect:true}:{};
    function use(bench,index,t,checked,kind){
      const e=reproduce(reader,data[t],bench,i,settings);
      assert.deepEqual(e.compact,checked);
      return {...checked,key:[i,index,t].join('/'),kind,rule:i,fields:e.fields,
        bad:e.wrong,missing:e.missing,appliedWrong:e.appliedWrong,service:e.service,
        firstQuery:digest(e.first),sample:digest(e.first?.sample??null),
        series:digest(e.reading),resolution:digest(e.resolution)};
    }
    assert.equal(item.rows.length,tests.length*set.length);
    let j=0;
    for(const [idx,{bench}]of set.entries())for(const t of tests)
      rows.push(use(bench,idx,t,item.rows[j++],idx>=48?'new':'pair'));
    assert.equal(item.revisits.length,i===3?failures().length*data.length:0);
    j=0;
    if(i===3)for(const [idx,{bench,actual}]of failures().entries()){
      assert.deepEqual(apparatus(bench,i),actual);
      for(let t=0;t<data.length;t++)revisits.push(use(bench,idx,t,item.revisits[j++],'exposed'));
    }
    assert.equal(digest(reader.memory),item.model);
  }
  return {rows,revisits};
}
export function audit(){
  const trained=read(dir+'controls.json.gz'),stored=read(dir+'transfer.json.gz');
  const b=bundle(),data=cohort(),set=applications();
  for(const [idx,file]of [trained,stored].entries()){
    assert.equal(file.revision,revision);
    assert.deepEqual(file.manifest,b.manifest);
    assert.equal(digest(file),seals[idx]);
  }
  assert.equal(trained.data,digest(data));
  assert.equal(stored.input,seals[0]);
  assert.deepEqual(tests,stored.tests);
  assert.equal(stored.applications,digest(set));
  assert.deepEqual(Object.keys(trained.runs),Object.keys(arms));
  const training=entries(Object.keys(arms),k=>review(trained.runs,k,data));
  const names=[...Object.keys(arms),...additional];
  assert.deepEqual(Object.keys(stored.runs),names);
  const armsReport={},pairs={};
  let base;
  for(const k of names){
    const {rows,revisits}=rowsFor(k,trained,stored,data,set);
    const groups={all:rows,pair:rows.filter(t=>t.kind==='pair'),extra:rows.filter(t=>t.kind==='new'),revisits};
    if(k==='live')base=groups;
    armsReport[k]={performance:stored.runs[k].performance,
      ...entries(Object.keys(groups),n=>overview(groups[n])),
      rules:entries(laws,i=>overview(rows.filter(t=>t.rule===i)))};
    pairs[k]=entries(Object.keys(groups),n=>compare(base[n],groups[n]));
  }
  const counts={calibration:total(Object.values(trained.runs),r=>total(r.result,v=>v.rows.length)),
    arms:names.length,queries:base.all.length,revisits:base.revisits.length,
    episodes:names.length*(base.all.length+base.revisits.length),
    distinctTasks:distinct(tests,i=>[data[i].task.memory,data[i].task.next.sample]),
    distinctBenches:distinct(set,t=>t.bench),distinctInputPairs:distinct(
      set.flatMap(x=>tests.map(t=>opening(data[t],x.bench))),x=>x)};
  return clean({revision,seals,manifest:b.manifest.seal,training,arms:armsReport,pairs,counts});
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const report=audit(),file=dir+'report.json.gz';
  if(process.argv.includes('--write')){assert(!existsSync(file));save(file,report)}
  assert.deepEqual(read(file),report);
  console.table(Object.entries(report.arms).map(([k,x])=>({k,
    solved:x.all.solved,exposed:x.revisits.solved,errors:x.all.outcomes.error??0,unknown:x.all.unknown,
    first:report.pairs[k].all.first,won:report.pairs[k].all.won,lost:report.pairs[k].all.lost,
    tests:x.all.spent.probes,bad:x.all.wrong,peak:x.all.peak})));
  console.log(digest(report),report.counts);
}