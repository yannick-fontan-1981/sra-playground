// C examiner, separate from the questioner and the decision process.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {arms,population} from './contrast-school.mjs';
import {requests} from './contrast-targets.mjs';
import {verifyQuestioning} from './contrast-reuse.mjs';
import {build,bill,samples} from './service-trials.mjs';
import {expected,quality} from './service-workshop.mjs';
import {digest,read,save} from '../harness.mjs';

const revision='7fa2d0cf1f7da91346eddf05ed6c85eb4fa0aef0';
const seal=['ad8edc76ef48481c505450f0d0a1f221da2c6eb6303d063c6177c2d6145a162f',
  'db469a425ddb1ed8db45be91aeaa37ba1c040ba0b7a79308ad32a151efcea425'];
const dir='docs/unified/evidence/U885b-';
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

const unique=(a,f)=>new Set(a.map(t=>digest(f(t)))).size;
const choices=rows=>rows.map(v=>v.result.proposal).filter(Boolean);
const score=rows=>tally(rows,v=>v.outcome);
export function envelope(t,memory){
  assert.equal(memory.allocate.length,1);
  const options=memory.maintain.map(p=>expected(t.sample,t.origins,memory.allocate[0],p));
  assert(options.length);
  const valid=options[0].valid.filter(v=>options.every(o=>o.valid.includes(v)));
  const state=valid.length?'yes':options.every(o=>o.state==='no')?'no':'unknown';
  const c=options[0].condition,condition=options.every(o=>o.condition===c)?c:'unknown';
  return {state,condition,valid};
}
export function audit(a=read(dir+'inquiry.json.gz'),b=read(dir+'transfer.json.gz')){
  assert.deepEqual([digest(a),digest(b)],seal);
  assert.equal(a.revision,revision);
  assert.equal(b.revision,revision);
  assert.equal(b.predecessor,digest(a));
  assert.deepEqual(b.manifest,build().manifest);
  const memory=verifyQuestioning(a),workbook=requests(),source=population(),names=Object.keys(arms);
  assert.equal(b.sessions.length,workbook.length);
  const earlier=read('docs/unified/evidence/U883b-repeat.json.gz');
  assert.equal(digest(earlier),'b4b697c9214e8acbf72642e4d98dba41945438a8a68e0550d3819025f9cdbd42');
  const traces=workbook.map((t,i)=>{
    const q=a.sessions[i].arms,s=b.sessions[i];
    assert.equal(digest(samples(t)),s.batch);
    assert.deepEqual(Object.keys(s.replies).sort(),names.toSorted());
    const cycle=k=>q[k].result;
    for(const k of ['plain','reverse'])assert.deepEqual(choices(cycle(k)),choices(cycle('discover')));
    for(const k of names){
      const r=s.replies[k];
      assert.equal(r.terms,digest(memory[i][k]));
      assert.equal(r.result.loaded.result.ready,true);
      assert.equal(r.result.decisions.length,t.length);
    }
    return t.map((v,j)=>{
      const replies={};
      for(const k of names){
        const record=s.replies[k].result.decisions[j],r=record.result;
        bill(r.cost);
        assert.equal(r.cost.calls,1);
        const truth=envelope(v,memory[i][k]);
        if(k==='prior'&&!v.newDomain)assert.deepEqual(truth,v.truth);
        const outcome=quality(r,truth),real=quality(r,v.privileged);
        assert.notEqual(outcome,'error');
        assert.notEqual(real,'error');
        if(outcome==='solved')assert.equal(real,'solved');
        replies[k]={record,truth,outcome,real};
      }
      if(!v.newDomain)assert.deepEqual(replies.prior.record.result,earlier.results[i].rich.result[j].result);
      for(const k of ['plain','reverse'])assert.deepEqual(replies[k].record.result,replies.discover.record.result);
      return {v,i,j,replies};
    });
  }).flat();
  const totals={};
  for(const k of names){
    const answered=traces.map(r=>r.replies[k]);
    const cycles=a.sessions.map(v=>v.arms[k].result);
    const all=cycles.flat();
    const inquiry=effort(cycles.map(t=>t.at(-1)));
    // Monetary and branch counters are cumulative, CPU and time per call.
    const {ms,p95,cpuMicros}=effort(all);
    const taken=cycles.flatMap(choices);
    const old=traces.filter(r=>!r.v.newDomain).map(r=>r.replies[k]);
    const expanded=traces.filter(r=>r.v.newDomain).map(r=>r.replies[k]);
    const changed=count(traces,({replies:r})=>digest(select(r.prior.record.result))!==digest(select(r[k].record.result)));
    totals[k]={inquiry:{...inquiry,ms,p95,cpuMicros,proposed:taken.length,distinct:unique(taken,t=>t),
      calls:all.length,modelSizes:tally(memory,m=>m[k].maintain.length),
      issued:tally(cycles,t=>choices(t).length),investigated:count(cycles,t=>t.length>1),
      alternatives:sum(all,t=>t.result.trail?.cases.length??0)},
      transfer:effort(answered.map(v=>v.record)),old:score(old),extended:score(expanded),changed,
      solved:count(answered,t=>t.outcome==='solved'),
      noLoss:count(traces,({replies:r})=>level(r[k].real)<level(r.prior.real))===0};
    assert(totals[k].noLoss);
  }
  const gains=traces.filter(({replies:r})=>r.discover.real==='solved'&&r.prior.real!=='solved');
  const describe=({v,i,j,replies:r})=>({i,j,label:v.label,prior:r.prior.outcome,
    state:r.discover.record.result.state,old:r.prior.truth.state,now:r.discover.truth.state,
    condition:v.privileged.condition,action:r.discover.record.result.plan??null});
  const expanded=traces.filter(v=>v.v.newDomain);
  return {revision,seal,arms:names,totals,rows:traces.length,
    uniqueNewInputs:unique(expanded,v=>v.v.sample),uniqueNewBefore:unique(expanded,v=>[v.v.sample,memory[v.i].prior]),
    uniqueNewAfter:unique(expanded,v=>[v.v.sample,memory[v.i].discover]),
    inquirySources:unique(source,v=>v.memory),
    gains:gains.map(describe),byPrior:tally(gains,t=>t.replies.prior.outcome),
    withheld:tally(traces.filter(t=>t.replies.discover.record.result.state==='unknown'),t=>t.v.label),
    claim:'C only. Old settings and their counterfactual extensions. No new native admission.'};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const data=audit(),path=dir+'acquisition.json.gz';
  const clean=JSON.parse(JSON.stringify(data));
  if(process.argv.includes('--write'))save(path,clean);
  assert.deepEqual(clean,read(path));
  console.log(data.revision,data.rows,digest(clean));
  console.table(Object.entries(data.totals).map(([name,v])=>({name,n:v.inquiry.proposed,
    old:v.old.solved,added:v.extended.solved??0,unknown:v.extended.abstain??0,
    excess:v.extended.unresolved??0,changed:v.changed,cuts:v.inquiry.cuts,peak:v.inquiry.max})));
}
