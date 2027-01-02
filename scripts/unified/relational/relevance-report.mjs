// Pure post-measurement examiner. Schedules are never shown to a reader.
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {digest,read,save} from '../harness.mjs';
import {tests} from './facility-transfer.mjs';
import {cohort,opening,applications,laws} from './facility-examples.mjs';
import {quality} from './service-workshop.mjs';
import {bill} from './service-trials.mjs';
import {arms} from './relevance-controls.mjs';
import {receipts,histories,dir,checkPrefix} from './relevance-replay.mjs';
import {messages} from './relevance-transfer.mjs';
import {finalRequests} from './relevance-examples.mjs';
import {reuse} from '../../../src/gsa/knowledge/common/evidence-preservation.mjs';

const total=(a,f)=>a.reduce((s,x)=>s+f(x),0);
const by=(keys,f)=>Object.fromEntries(keys.map(k=>[k,f(k)]));
const count=(a,f)=>a.filter(f).length;
const clean=t=>JSON.parse(JSON.stringify(t));
const wins=x=>x==='solved';
const charged=bills=>by(Object.keys(bills[0]),k=>total(bills,q=>q[k]));

function restart(record,rows,jobs,bank){
  const {index,unique,uncached,width}=messages(rows,jobs);
  assert.equal(width,record.width);
  assert.equal(digest(index),record.index);
  assert.equal(digest(unique),record.unique);
  const answers=record.requests.result,replicas=record.replicated.result;
  assert.equal(answers.length,unique.length);
  assert.equal(replicas.length,uncached.length);
  for(const [i,t]of unique.entries()){
    const q=reuse(t);
    assert.deepEqual(answers[i].result,clean(q));
    bill(q.cost);
    assert.equal(q.cost.cuts,0);
    assert.equal(q.cost.spent.probes,0);
  }
  for(const [i,n]of uncached.entries()){
    assert.equal(replicas[i].id,n);
    assert.deepEqual(replicas[i].result,answers[n].result);
  }
  const ledger=answers.concat(replicas).map(t=>t.result.cost.spent);
  const outcomes=rows.map((row,i)=>bank[i%tests.length].map((q,j)=>
    quality(answers[index[width*i+j]].result,q.truth)));
  const weighted=charged(index.map(id=>answers[id].result.cost.spent));
  return {outcomes,actual:charged(ledger),weighted,unique:unique.length,
    repeated:uncached.length,presentations:index.length};
}

// Two of these external policies use both directions exactly once per context.
// This counterbalancing compares a match and a reversal at identical prices.
export function contrasts(left,right){
  assert.equal(left.length,right.length);
  const c={win:0,loss:0,both:0,neither:0,errors:0};
  for(const [i,x]of left.entries()){
    const y=right[i];
    if(x==='error')c.errors++;
    if(wins(x)&&wins(y))c.both++;
    else if(wins(x))c.win++;
    else if(wins(y))c.loss++;
    else c.neither++;
  }
  return c;
}

export function quantify(rows,next,same){
  const present=rows.map(t=>t.result),checks=rows.flatMap(v=>v.checks);
  const f=(j)=>next.map((a,i)=>a[typeof j==='function'?j(i):j]);
  const selections={forward:f(0),backward:f(1),independent:f(2),
    stable:f(i=>same[i%same.length]),change:f(i=>1-same[i%same.length])};
  const solved=by(Object.keys(selections),k=>count(selections[k],wins));
  const totals={solved:count(present,t=>wins(t.outcome)),wrong:count(present,t=>t.outcome==='error'),
    queries:total(rows,t=>t.queries.length),identified:count(rows,t=>t.memory.maintain.length===1),
    charged:charged(present.map(t=>t.spent)),peak:Math.max(...present.map(t=>t.peak)),
    decisions:checks.length,known:total(checks,x=>x.known),
    considered:total(checks,x=>x.considered),quiet:count(checks,x=>x.release),
    stopped:count(checks,x=>x.stop),after:count(next.flat(),wins),errors:count(next.flat(),x=>x==='error'),solvedBy:solved};
  return {totals,selections};
}

export function balanced(a,b){
  // A and B are each invoked once per episode in BOTH comparison schedules.
  // Neither a future result nor the future question is passed to them.
  const best=a.backward.concat(b.forward),other=b.backward.concat(a.forward);
  return {matched:count(best,wins),inverted:count(other,wins),...contrasts(best,other)};
}

// Public identities at the final reader, excluding any source address or truth.
export function diversity(a,data,scores){
  const one=k=>{
    const {index,unique,width}=messages(a.runs[k].result,data);
    assert.equal(width,3);
    return {ids:unique.map(digest),index};
  };
  const A=one('first'),B=one('second'),lookup=new Map();
  const n=A.index.length/3;
  for(let i=0;i<n;i++)for(const j of [0,1]){
    const q=j?A:B,r=j?B:A,z=i*3+j;
    const id=q.ids[q.index[z]]+'/'+r.ids[r.index[z]];
    const k=j?'backward':'forward';
    const value=contrasts([scores[j?'first':'second'][k][i]],[scores[j?'second':'first'][k][i]]);
    if(!lookup.has(id))lookup.set(id,{repeats:0,contexts:new Set(),value});
    const row=lookup.get(id);
    assert.deepEqual(value,row.value);
    row.repeats++;row.contexts.add(i%tests.length);
  }
  const ordered=Array.from(lookup,([id,{repeats,contexts,value}])=>({id,repeats,contexts:[...contexts],value}));
  const solve=k=>total(ordered,row=>row.value[k]);
  return {distinct:ordered.length,win:solve('win'),loss:solve('loss'),both:solve('both'),
    neither:solve('neither'),ordered};
}

export function audit(){
  const {s,a,t,revision,raw}=receipts(),data=cohort();
  histories(s,data);
  const prior=read('docs/unified/evidence/U907b-controls.json.gz');
  const bank=tests.map(i=>finalRequests(data[i].task));
  const same=tests.map((i,j)=>{
    const job=opening(data[i],{}),now=reuse(job).permission;
    const later=bank[j].map(({sample,limits})=>reuse({sample,limits,memory:job.memory}).permission);
    assert.deepEqual(later,[[true,false,true],[true,false,false],[true,true,true]]);
    const k=later.findIndex(p=>digest(p)===digest(now));
    assert(k===0||k===1);return k;
  });
  const historiesByName=by(Object.keys(s.studies),k=>{
    const r=s.studies[k],{logs,memory}=r.result;
    return {memory,ms:r.performance.ms,steps:logs.length,learned:total(logs,x=>x.result.learned),
      peak:Math.max(...logs.map(x=>x.result.cost.peak)),charged:charged(logs.map(x=>x.result.cost.spent))};
  });
  const names=Object.keys(arms),totals={},scores={},values={};
  const n=applications().length*tests.length*laws.length;
  for(const k of names){
    const r=a.runs[k],rows=r.result,v=t.runs[k];
    assert.equal(rows.length,n);
    for(const [i,row]of rows.entries())checkPrefix(row,prior.runs.both.result[i],prior.runs.stop.result[i]);
    const {outcomes,...ledger}=restart(v,rows,data,bank);
    const q=quantify(rows,outcomes,same);
    totals[k]={...q.totals,ledger,ms:r.performance.ms,cpu:r.performance.cpu,
      nextMs:v.requests.performance.ms+v.replicated.performance.ms};
    scores[k]=q.selections;values[k]=outcomes.flat();
  }
  const pairs=by(names,k=>({
    vsCold:contrasts(values[k],values.cold),vsStop:contrasts(values[k],values.stop),
    newFirst:count(a.runs[k].result,(t,i)=>t.queries[0]!==a.runs.cold.result[i].queries[0]),
    vsFull:by(Object.keys(scores[k]),j=>contrasts(scores[k][j],scores.cold[j])),
    vsEarly:by(Object.keys(scores[k]),j=>contrasts(scores[k][j],scores.stop[j]))
  }));
  const match=balanced(scores.first,scores.second);
  const trials=Object.values(totals);
  const counts={contexts:tests.length,episodes:n,applications:n*names.length,
    questions:bank[0].length,weighted:total(trials,q=>q.ledger.presentations),
    differentWithinArms:total(trials,q=>q.ledger.unique),
    uncached:total(trials,q=>q.ledger.repeated),pairedQueries:totals.first.queries+totals.second.queries};
  const pairsByInput=diversity(a,data,scores);
  return {pairsByInput,revision,raw,histories:historiesByName,counts,same,totals,pairs,match};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const {pairsByInput,...r}=audit(),file=dir+'report.json.gz',detail=dir+'contrasts.json.gz';
  if(process.argv.includes('--contrasts')){assert(!existsSync(detail));save(detail,pairsByInput)}
  assert.deepEqual(read(detail),pairsByInput);
  const {ordered,...size}=pairsByInput;console.log(JSON.stringify(size));
  if(process.argv.includes('--write')){assert(!existsSync(file));save(file,r)}
  assert.deepEqual(read(file),r);
  console.table(Object.entries(r.totals).map(([k,q])=>({
    k,q:q.queries,reserved:q.charged.probes,known:q.known,stopped:q.stopped,peak:q.peak,
    after:q.after,...q.solvedBy,errors:q.errors
  })));
  console.log(JSON.stringify([digest(r),r.counts,r.match]));
}
