// Reconstruct only the records of the disclosed studies. Preserve one
// copy of each repeated observation sequence and decision description.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {existsSync} from 'node:fs';
import {digest,read,save,sum,baseline,game} from './harness.mjs';
import {firstChange} from './continuous-play.mjs';
import {catalog,distribution,policies} from './project-occasions.mjs';
import {commonPlaces} from './access-baseline.mjs';

const distinct=x=>new Set(x).size;
const countBy=xs=>{
  const groups=new Map();
  for(const k of xs)groups.set(k,(groups.get(k)??0)+1);
  return Object.fromEntries([...groups].sort());
};
function audit(t,opening){
  assert.equal(t.opening,opening);
  assert.equal(t.hash,digest(t.steps));
  assert.equal(t.hash,t.proof.hash);
  assert.equal(t.won,t.proof.won);
  assert.equal(t.steps.length,t.proof.count);
  assert.equal(t.steps.length,sum(t.cost));
  assert.equal(t.seed,baseline.find(v=>t.code===v.code).seed);
  assert.deepEqual(t.config.allowed,game.get(t.code).budgets);
  assert.match(t.source,/^[a-f0-9]{40}$/);
  assert(t.counts.branches<=32);
  assert(t.counts.clocks.total.length>=t.steps.length);
  assert(t.counts.clocks.total.length<=t.steps.length+1);
  const meter=t.counts.used,k=t.counts.stints.length;
  assert.equal(k,t.cost.length);
  assert(meter.search<=60000*k&&meter.edges<=300000*k&&meter.walks<=8*k);
  assert(meter.probes<=12*k&&meter.investigations<=4*k&&meter.tests<=12288*k);
  for(const q of t.traces){
    assert.equal(q.id,q.i===1?t.opening:t.steps[q.i-2].after);
    assert.equal(q.seal,digest(q.prior));
    assert.deepEqual(q.after.action,t.steps[q.i-1]);
  }
}

function activity(rows){
  const events=rows.flatMap(t=>t.traces.map(x=>({...x,code:t.code,view:t.view})));
  const trials=events.filter(t=>t.prior.project.intent==='identify');
  const stints=rows.flatMap(r=>r.counts.stints);
  const planned=events.filter(t=>t.prior.response);
  const observed=events.filter(t=>t.after.receipt.observation?.status==='narrowed');
  const exposed=events.filter(t=>t.prior.project.phases?.effect);
  const density=a=>({occurrences:a.length,states:distinct(a.map(x=>x.id)),
    episodes:distinct(a.map(x=>[x.code,x.view,x.episode].join('/'))),games:distinct(a.map(x=>x.code))});
  return {attempts:rows.length,codes:distinct(rows.map(t=>t.code)),episodes:stints.length,
    actions:sum(rows,x=>x.proof.count),opportunities:sum(rows,x=>x.counts.clocks.total.length),
    finished:sum(rows,x=>Number(x.finished)),won:sum(rows,x=>x.won),levels:sum(rows,x=>x.config.allowed.length),
    cpuUs:sum(rows,x=>x.cpuUs),elapsedMs:sum(rows,x=>x.elapsedMs),
    expanded:sum(rows,x=>x.counts.used.search),transitions:sum(rows,x=>x.counts.used.edges),
    maxBranches:Math.max(...rows.map(x=>x.counts.branches)),peaks:sum(rows,x=>x.counts.peaks),
    limits:countBy(stints.flat()),anyLimit:stints.filter(t=>t.length).length,
    stops:countBy(rows.map(t=>t.stop||t.stopped||'unspecified')),
    questions:density(trials),considered:density(planned),learnedOnPath:density(observed),
    judgments:countBy(planned.map(q=>q.prior.response.choice.status)),
    resolved:density(trials.filter(t=>t.after.receipt.left<t.after.receipt.prior)),
    transfers:density(exposed),terms:[...new Set(rows.flatMap(x=>x.terms))].sort(),
    clock:Object.fromEntries(Object.keys(rows[0].counts.clocks).map(k=>
      [k,distribution(rows.flatMap(x=>x.counts.clocks[k]))])),
    memoryKiB:distribution(rows.map(x=>x.peakKiB)),heapBytes:distribution(rows.map(x=>x.heap))};
}

function pair(a,b,prev,next){
  const differences=[];
  let lost=0,gained=0,prior=0;
  for(const [i,v] of prev.entries()){
    const w=next[i];
    assert.equal(w.code,v.code);
    assert.equal(w.view,v.view);
    const first=firstChange({...v,decisions:[]},{...w,decisions:[]});
    const delta=w.won-v.won,steps=w.steps.length-v.steps.length;
    const equal=v.hash===w.hash;
    assert.equal(!first,equal);
    assert.equal(v.opening,w.opening);
    const log=v.counts.logical===w.counts.logical;
    const choices=v.choices===w.choices,review=v.review===w.review;
    if(first||!log||!choices||!review)differences.push({code:v.code,view:v.view,
      equal,choices,review,log,delta,steps,first});
    prior+=first?first.at-1:v.steps.length;
    lost+=Math.max(-delta,0);gained+=Math.max(delta,0);
  }
  return {a,b,lost,gained,prior,differences};
}

export function verifyComparison(x){
  const {arms:a,pairs,sequences,observations}=x;
  const first=Object.values(a)[0].records;
  for(const [hash,v]of Object.entries(sequences))assert.equal(digest(v),hash);
  for(const [h,traces] of Object.entries(observations)){
    assert.equal(h,digest(traces));
    for(const t of traces)assert.equal(t.seal,digest(t.prior));
  }
  for(const {metrics:m,records} of Object.values(a)){
    assert.equal(m.won,sum(records,r=>r.won));
    assert.equal(m.actions,sum(records,r=>r.proof.count));
    assert(m.maxBranches<=32);
    assert(m.expanded<=60000*m.episodes);
    assert(m.transitions<=300000*m.episodes);
    assert.equal(m.clock.total.n,m.opportunities);
    assert(m.memoryKiB.max>0);
    assert.equal(records.length,first.length);
    for(const [i,r]of records.entries()){
      const seq=sequences[r.hash];
      assert.equal(r.proof.hash,r.hash);
      assert.equal(r.proof.count,seq.length);
      for(const key of ['code','view','opening'])assert.equal(r[key],first[i][key]);
      for(const t of observations[r.trace]){
        assert.equal(t.id,t.i===1?r.opening:seq[t.i-2].after);
        assert.deepEqual(t.after.action,seq[t.i-1]);
      }
    }
  }
  for(const t of pairs){
    const prior=a[t.a].records,next=a[t.b].records;
    const delta=prior.map((v,i)=>next[i].won-v.won);
    assert.equal(t.gained,sum(delta,v=>Math.max(v,0)));
    assert.equal(t.lost,sum(delta,v=>Math.max(-v,0)));
    const changed=t.differences.filter(v=>!v.equal);
    assert.equal(changed.length,prior.filter((v,i)=>v.hash!==next[i].hash).length);
    for(const d of changed){
      const i=prior.findIndex(v=>v.code===d.code&&v.view===d.view);
      const l=sequences[prior[i].hash],r=sequences[next[i].hash];
      assert.equal(d.delta,delta[i]);
      assert.equal(d.steps,r.length-l.length);
      assert.deepEqual(l.slice(0,d.first.at-1),r.slice(0,d.first.at-1));
      assert.notDeepEqual(l[d.first.at-1],r[d.first.at-1]);
      assert.deepEqual(d.first.old??null,l[d.first.at-1]??null);
      assert.deepEqual(d.first.issued??null,r[d.first.at-1]??null);
    }
  }
  return (p,q)=>pairs.find(t=>t.a===p&&t.b===q);
}

export function summarize(pack,set,definitions,comparators=null){
  const cases=catalog(set);
  if(['native','extended'].includes(set))assert.deepEqual([...new Set(cases.map(v=>v.code))].sort(),commonPlaces);
  const sources={},observations={},sequences={},arms={},pairs=[];
  let previous;
  const checked=new Map();
  for(const [key,data]of Object.entries(definitions)){
    const {root,arm=key}=data;
    assert(Object.hasOwn(policies,arm));
    const rows=cases.map(({code,view},i)=>{
      const t=read(join(root,arm,code+'-'+view+'.json.gz'));
      assert.equal(t.code,code);assert.equal(t.view,view);assert.equal(t.config.key,arm);
      audit(t,previous?.[i].opening??t.opening);
      sources[key]??=t.source;
      assert.equal(t.source,sources[key]);
      return t;
    });
    for(const [k,earlier]of checked)
      if(comparators||[['T0','T1'],['T0','T3'],['T0','T4'],['T1','T2'],['T1','T3'],['T3','T4'],['T4','T5']]
          .some(([a,b])=>a===k&&b===key)||k==='T4'||k==='T3'&&key==='noTransfer')
        pairs.push(pair(k,key,earlier,rows));
    if((comparators??['T0','T1','T3','T4']).includes(key))checked.set(key,rows);
    previous=rows;
    const records=rows.map(r=>{
      const {config,counts,traces,steps,...entry}=r;
      const trace=digest(traces);
      observations[trace]??=traces;
      sequences[entry.hash]??=steps;
      const {clocks,...effort}=counts;
      return {...entry,trace,effort,times:Object.fromEntries(
        Object.entries(clocks).map(([k,a])=>[k,distribution(a)]))};
    });
    arms[key]={arm,configuration:policies[arm],settings:rows[0].config.optionsHash,
      metrics:activity(rows),records};
  }
  const passive=pairs.find(x=>x.a==='T1'&&x.b==='T2');
  if(passive)assert.deepEqual(passive.differences,[]);
  return {pack,set,sources,arms,pairs,observations,sequences,
    scope:'Disclosed development with public transformations. Repeated cases are not independent.'};
}
const reference=['T0','T1','T2'];
export const compareSets={
  native:[...reference,'T3','T4','T5','noSchedule','noTransfer','noBundle','noRecovery','U648'],
  views:[...reference,'T3','T4','T5','noSchedule','noTransfer','noBundle','noRecovery','U648'],
  extended:[...reference,'T3','T4','T5','noSchedule','noTransfer']
};
export function combineRuns(set,root,prior){
  const definitions=Object.fromEntries(compareSets[set].map(x=>[x,{
    root:reference.includes(x)&&set!=='native'?prior:root}]));
  const result=summarize('intervention',set,definitions);
  if(set==='native'){
    const sources=read('docs/unified/evidence/U646d-roles.json.gz').arms;
    for(const [source,arm]of [['initial','T0'],['selective','T1']]){
      const original=sources.find(t=>t.key===source).rows;
      for(const t of result.arms[arm].records)assert.equal(t.hash,original.find(r=>r.code===t.code).hash);
    }
    for(const key of reference)for(const t of result.arms[key].records){
      const base=read(join(prior,key,t.code+'-native.json.gz'));
      assert.equal(t.hash,base.hash);
      assert.equal(t.choices,base.choices);
      assert.equal(t.effort.logical,base.counts.logical);
    }
  }
  return result;
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [root,prior,set,output]=process.argv.slice(2);
  assert(Object.hasOwn(compareSets,set)&&output&&!existsSync(output));
  const a=combineRuns(set,root,prior);
  for(const [k,r]of Object.entries(a.arms)){
    const m=r.metrics;
    console.log(k,m.won,m.levels,m.actions,m.maxBranches,m.learnedOnPath.occurrences,m.transfers.occurrences);
  }
  save(output,a);
}
