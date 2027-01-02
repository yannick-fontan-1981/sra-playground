// Recalculate the questions, their actual receipts and the answers
// from the surviving laws, independently of the authority to choose.
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {digest,read,save} from '../harness.mjs';
import {bundle,transact} from './facility-controls.mjs';
import {applications,laws,cohort} from './facility-examples.mjs';
import {tests,source,compact} from './facility-transfer.mjs';
import {bundle as followup} from './lease-controls.mjs';
import {memoryAt} from './lease-transfer.mjs';
import {quality} from './service-workshop.mjs';
import {follow} from './aftermath-examples.mjs';
import {treatments,seals,load} from './aftermath-controls.mjs';
import {messages,extra} from './aftermath-transfer.mjs';
import {bill} from './service-trials.mjs';
import {reuse} from '../../../src/gsa/knowledge/common/evidence-preservation.mjs';
import {practice} from '../../../src/gsa/knowledge/common/interpret-services.mjs';

const revision='5d51fb5b5c8de690c1a6e2293190227f4f72029d';
const raw=["120a5c8e45bc6468a0e74e0ab91d18bbd6022e098ac7460dac9e4f189a24eaf8","486ec212e56c4cb347864629a62f8a5a428af06d8857272cec44ff2213bc8794"];
const dir='docs/unified/evidence/U907b-';
const total=(a,f)=>a.reduce((s,x)=>s+f(x),0);
const by=(keys,f)=>Object.fromEntries(keys.map(k=>[k,f(k)]));
const count=(a,f)=>a.filter(f).length;
const clean=t=>JSON.parse(JSON.stringify(t));
const wins=x=>x==='solved';
const charged=bills=>by(Object.keys(bills[0]),k=>total(bills,q=>q[k]));

async function replay(tables,trained,frozen,jobs){
  const set=applications();
  assert.equal(tables.bench,digest(set));
  assert.equal(trained.data,digest(jobs));
  assert.deepEqual(tables.seals,seals);
  assert.deepEqual(tables.manifest,bundle().manifest);
  assert.deepEqual(tables.tests,tests);
  assert.deepEqual(Object.keys(tables.runs),Object.keys(treatments));
  const established={informed:'inactive',protected:'withheld',both:'live'};
  for(const [k,[name,settings]]of Object.entries(treatments)){
    const rows=tables.runs[k].result;
    assert.equal(rows.length,set.length*laws.length*tests.length);
    let index=0;
    for(const i of laws){
      const {model,controls}=source(trained.runs,name,i),pupil=practice(model,controls);
      let j=0;
      for(const {bench}of set)for(const t of tests){
        const job=jobs[t];
        let session;
        const local={send(input){
          if(!session)session=pupil.episode(input);
          const result=input.sample?session.step():session.step(input);
          return {result};
        }};
        const events=await transact(local,job,bench,i,settings);
        const result=compact(job,events);
        if(established[k])assert.deepEqual(result,frozen.runs[established[k]].result[i].rows[j]);
        assert.deepEqual(rows[index],{result,memory:memoryAt(events,job.task),
          first:memoryAt(events,job.task,'after-one'),
          earliest:events.findIndex(e=>e.result.state!=='unknown'),
          queries:events.slice(0,-1).map(e=>digest(e.result.proposal))});
        index++;j++;
      }
      assert.deepEqual(pupil.memory,model);
    }
  }
}

function restart(k,record,rows,jobs,bank){
  const {index,unique,uncached,width}=messages(rows,extra[k],jobs);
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
const width=applications().length;
const key=i=>[Math.floor(i/(tests.length*width)),Math.floor(i/tests.length)%width,tests[i%tests.length]].join('/');
function totals(rows,future,questions){
  const tests=rows.map(t=>t.result),all=future.flat();
  return {solved:count(tests,t=>wins(t.outcome)),wrong:count(tests,t=>t.outcome==='error'),
    identified:count(rows,t=>t.memory.maintain.length===1),peak:Math.max(...tests.map(t=>t.peak)),
    forecast:total(tests,x=>x.lookup),charged:charged(tests.map(t=>t.spent)),
    laterProbes:total(rows,q=>q.earliest<0?0:q.queries.length-q.earliest),
    after:count(all,wins),errors:count(all,y=>y==='error'),each:by(questions,k=>{
      const j=questions.indexOf(k);
      return count(future,t=>wins(t[j]));
    })};
}

export function compare(a,b,primary,alternative,keys){
  const n=a.length;
  assert.equal(b.length,n);
  const t={first:0,sequence:0,differentMemory:0,equalPrice:0,laterWon:0,laterLost:0,won:0,lost:0,
    equal:0,more:0,less:0,changedLater:0,wonOnlyLater:0,wonLaterAtSameProbes:0,
    wonLaterAtFewerProbes:0,wonLaterAtMoreProbes:0,wonLaterAfterSolution:0,
    redundant:0,notEnough:0};
  const examples={};
  for(const [i,x]of primary.entries()){
    const y=alternative[i],m=a[i],u=b[i];
    const diff=m.queries.length-u.queries.length;
    const gain=count(x.map((p,j)=>wins(p)&&!wins(y[j])),Boolean);
    const loss=count(y.map((p,j)=>wins(p)&&!wins(x[j])),Boolean);
    const same=m.result.outcome===u.result.outcome;
    if(m.queries[0]!==u.queries[0])t.first++;
    if(m.queries.join('/')!==u.queries.join('/'))t.sequence++;
    if(digest(m.memory)!==digest(u.memory))t.differentMemory++;
    if(digest(m.result.first)===digest(u.result.first))t.equalPrice++;
    if(wins(m.result.outcome)&&!wins(u.result.outcome))t.won++;
    if(!wins(m.result.outcome)&&wins(u.result.outcome))t.lost++;
    t[diff===0?'equal':diff>0?'more':'less']++;
    t.laterWon+=gain;
    t.laterLost+=loss;
    if(gain||loss)t.changedLater++;
    if(same&&wins(m.result.outcome))t.wonOnlyLater+=gain;
    if(diff===0)t.wonLaterAtSameProbes+=gain;
    else if(diff<0)t.wonLaterAtFewerProbes+=gain;
    else{
      t.wonLaterAtMoreProbes+=gain;
      if(m.earliest>=0&&m.queries.length>m.earliest)t.wonLaterAfterSolution+=gain;
      if(!gain&&!loss&&same)t.redundant++;
    }
    if(!x.every(wins)&&m.memory.maintain.length>1)t.notEnough++;
    const label=loss?'loss':gain?(diff===0?'equal':diff<0?'fewer':'added'):
      same&&diff>0?'inconclusive':null;
    if(label&&!examples[label]){
      const view=(entry,after)=>({current:entry.result.outcome,trials:entry.result.trials,
        sufficient:entry.earliest,remaining:entry.memory.maintain.map(q=>q.handover),
        spent:entry.result.spent,after:by(keys,k=>after[keys.indexOf(k)])});
      examples[label]={point:key(i),main:view(m,x),other:view(u,y)};
    }
  }
  return {...t,examples};
}
function interaction(r){
  const arms=['both','neither','protected','informed'];
  const difference=f=>arms.reduce((n,k,i)=>n+(i<2?1:-1)*f(r[k]),0);
  return {present:difference(t=>t.solved),after:difference(t=>t.after),
    probes:difference(t=>t.charged.probes),identified:difference(t=>t.identified),
    queries:by(Object.keys(r.both.each),k=>difference(t=>t.each[k]))};
}

export async function audit(){
  const [first,second]=['controls','transfer'].map((k,i)=>{
    const q=read(dir+k+'.json.gz');
    assert.equal(q.revision,revision);
    assert.equal(digest(q),raw[i]);
    return q;
  });
  assert.equal(second.input,raw[0]);
  assert.deepEqual(second.manifest,followup().manifest);
  const data=cohort(),bank=tests.map(t=>follow(data[t].task));
  const keys=bank[0].map(q=>q.key);
  const {trained,frozen}=load();
  await replay(first,trained,frozen,data);
  const shared=first.runs.both.result;
  const clipped=by(Object.keys(extra),k=>shared.map((x,i)=>({...x,
    memory:k==='first'?x.first:data[tests[i%tests.length]].task.memory})));
  const rows=k=>clipped[k]??first.runs[k].result;
  const all=[...Object.keys(treatments),...Object.keys(extra)];
  assert.deepEqual(Object.keys(second.runs),all);
  const arms={},answers={};
  for(const k of all){
    const {outcomes,...cost}=restart(k,second.runs[k],rows(k),data,bank);
    answers[k]=outcomes;
    const q=totals(rows(k),outcomes,keys);
    arms[k]={...q,reuse:cost,preparation:extra[k]?'both':k};
  }
  const pairs=by(all,k=>compare(rows('both'),rows(k),answers.both,answers[k],keys));
  const simple=compare(rows('informed'),rows('neither'),answers.informed,answers.neither,keys);
  const asked=rows('both').length;
  const sizes={questions:keys.length,contexts:tests.length,
    observations:asked*Object.keys(treatments).length,demands:asked*keys.length,
    weighted:total(Object.values(arms),t=>t.reuse.presentations),
    uniqueByArm:total(Object.values(arms),t=>t.reuse.unique),
    repeated:total(Object.values(arms),t=>t.reuse.repeated)};
  return {revision,raw,sizes,arms,pairs,simple,interaction:interaction(arms)};
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const r=await audit(),file=dir+'report.json.gz';
  if(process.argv.includes('--write')){assert(!existsSync(file));save(file,r)}
  assert.deepEqual(read(file),r);
  console.table(Object.entries(r.arms).map(([k,q])=>({k,solved:q.solved,
    probes:q.charged.probes,later:q.laterProbes,unique:q.identified,after:q.after,errors:q.errors,
    won:r.pairs[k].laterWon,lost:r.pairs[k].laterLost,equal:r.pairs[k].wonLaterAtSameProbes})));
  console.log(digest(r),r.sizes,r.interaction);
}