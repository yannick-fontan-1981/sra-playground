// Examiner only. Check each frozen worker response, including mistakes,
// against public alternatives and the independently held settlement.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {existsSync} from 'node:fs';
import {digest,read,save} from '../harness.mjs';
import {families} from './measurement-school.mjs';
import {policies,population,vectors} from './measurement-series.mjs';
import {settings,emit,inputs,bundle,trained} from './reading-controls.mjs';
import {input as subsequent,terms} from './measurement-transfer.mjs';
import {quality} from './service-workshop.mjs';
import {rules} from './prior-receipts.mjs';
import {bill} from './service-trials.mjs';
import {respond} from './contrast-school.mjs';
import {guarded} from '../../../src/gsa/knowledge/common/verify-reading.mjs';
import {reuse} from '../../../src/gsa/knowledge/common/evidence-preservation.mjs';

const revision='dc8e2f7c788a80e88a31dc2be35c53d713c946b9';
const seals=['5fc2bc93494748f8a980bed2502509ab6ba339817ad0f20f710663078f0c04c8',
  '6ec6460be9cdcb56f29d9d8132b1bb4d8a362432bb8d5398b4b385eb0e46184b'];
const dir='docs/unified/evidence/U894b-';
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


function checkEpisode(arm,models,j,task,run,delayed,prior){
  const setup=inputs(arm,models,j,task),name=families[j];
  const reader=guarded(setup);
  const a=reader.start();
  const record=run.record.result;
  assert.deepEqual(record,clean(a));
  assert.deepEqual(record,prior.record.result);
  bill(record.cost);
  let decision=record;
  let control=false,decoded=null,correct=null,changed=false;
  if(a.proposal){
    assert.equal(run.bit,emit(arm,name,task,a.proposal));
    const b=reader.check(run.bit);
    assert.deepEqual(run.contrast.result,clean(b));
    bill(b.cost);
    decision=b;
    assert.equal(b.trace.admitted.length,4);
    assert.equal(new Set(b.trace.admitted.map(t=>t.answer)).size,2);
    if(b.proposal){
      control=true;
      changed=!equal(b.proposal,a.proposal);
      assert.equal(run.reply,emit(arm,name,task,b.proposal,true));
      const c=reader.conclude(run.reply);
      assert.deepEqual(run.review.result,clean(c));
      bill(c.cost);
      assert.equal(c.cost.spent.probes,2*setup.width);
      assert.equal(c.cost.spent.investigations,2);
      assert(b.proposal.every(q=>a.proposal.includes(q)));
      // Reconstruct the possible readings with the actual operation
      // for each remaining handover, without calling the learned class.
      const groups=[new Set(),new Set()];
      for(const law of task.memory.maintain){
        const values=row=>row.map(q=>Number(respond(q,law,setup.limits)==='yes'));
        const v=values(a.proposal),w=values(b.proposal);
        for(const d of [false,true])for(const flip of [0,1]){
          const signal=r=>Number(policies[name](d?r.slice().reverse():r))^flip;
          if(signal(v)===run.bit)groups[signal(w)].add(v[a.choice.slot]);
        }
      }
      assert.deepEqual(groups,b.trace.chosen.groups.map(t=>new Set(t)));
      decoded=c.decoded??null;
      if(decoded!=null){
        const q=a.proposal[a.choice.slot];
        const truth=rules('maintain')[task.current.b];
        correct=decoded===Number(respond(q,truth,setup.limits)==='yes');
        assert.equal(groups[run.reply].size,1);
        assert(groups[run.reply].has(decoded));
        const laws=task.memory.maintain.filter(t=>Number(respond(q,t,setup.limits)==='yes')===decoded);
        assert.deepEqual(c.terms.maintain,laws);
      }
      decision=c;
    }else{
      assert.equal(b.cost.spent.probes,setup.width);
      assert(!run.review&&run.reply==null);
    }
  }else{
    assert(!run.contrast&&!run.review&&run.bit==null);
    assert.equal(a.cost.spent.probes,0);
  }
  const left=terms(task,run),truth=rules('maintain')[task.current.b];
  const retained=left.maintain.some(t=>equal(t,truth));
  const row={name,asked:!!a.proposal,control,changed,decoded,correct,retained,
    current:quality(decision,task.current.privileged)};
  for(const k of ['next','opposite']){
    const out=delayed[k].result;
    assert.equal(out.cost.spent.probes,0);
    bill(out.cost);
    assert.deepEqual(out,clean(reuse(subsequent(task,run,k))));
    row[k]=quality(out,task[k].privileged);
  }
  return row;
}

function summarize(rows){
  return {...entries(['current','next','opposite'],k=>entries(['solved','unresolved','error'],
    d=>count(rows,v=>v[k]===d))),...entries(['asked','control','changed','correct'],k=>count(rows,t=>t[k])),
    lost:count(rows,t=>!t.retained)};
}

export function audit(b=read(dir+'controls.json.gz'),c=read(dir+'transfer.json.gz')){
  const {models,seal}=trained();
  assert.deepEqual([digest(b),digest(c)],seals);
  assert(b.revision===revision&&c.revision===revision);
  assert.deepEqual(b.manifest,bundle().manifest);
  assert.deepEqual(b.manifest,c.manifest);
  assert.equal(b.input,seal);
  assert.equal(c.input,seals[0]);
  const baseline=read('docs/unified/evidence/U892b-plans.json.gz');
  assert.equal(digest(baseline),'0f548ac0b4398596dbe8791d1ecb0cc905902ab2468415ff7c89116105626abe');
  const data=population(),n=data.length,runs={},tables={};
  for(const arm of Object.keys(settings)){
    const x=b.runs[arm].result,y=c.runs[arm].result;
    const earlier=baseline.runs[arm==='direct'?'flat':'informed'].result;
    assert.equal(x.length,families.length*n);
    assert.equal(y.length,x.length);
    const rows=x.map((packet,i)=>checkEpisode(arm,models,Math.floor(i/n),data[i%n],packet,y[i],earlier[i]));
    tables[arm]=rows;
    runs[arm]={...summarize(rows),by:entries(families,k=>summarize(rows.filter(t=>t.name===k))),
      cost:effort(x.map(t=>[t.record,t.contrast,t.review].filter(Boolean))),
      second:effort(y.map(t=>[t.next])),other:effort(y.map(t=>[t.opposite]))};
  }
  const ref=b.runs.reversed.result;
  for(const k of ['uniform','mirror','repeat','disconnected','forget']){
    for(const [i,t]of b.runs[k].result.entries()){
      if(!t.contrast)continue;
      const a=t.contrast.result,v=ref[i].contrast.result;
      assert.equal(t.bit,ref[i].bit);
      assert.deepEqual(a.trace.candidates,v.trace.candidates);
      assert.deepEqual(a.trace.selected,v.trace.selected);
      for(const key of ['search','walks','edges','tests'])assert.equal(a.cost.spent[key],v.cost.spent[key]);
      if(k!=='disconnected')assert.deepEqual(a.cost,v.cost);
    }
  }
  const examples=entries(families,name=>{
    const i=tables.reversed.findIndex(t=>t.name===name&&t.control);
    if(i<0)return null;
    const {record,bit,contrast,reply,review}=ref[i];
    return {i,first:record.result.choice.pattern,bit,candidates:contrast.result.trace.candidates.length,
      control:contrast.result.trace.chosen.layout,groups:contrast.result.trace.chosen.groups,
      reply,decoded:review.result.decoded,before:data[i%n].memory.maintain.map(t=>t.handover),
      after:review.result.terms.maintain.map(t=>t.handover),next:tables.reversed[i].next};
  });
  const pairs=entries(Object.keys(runs),k=>{
    const t=tables[k],base=tables.reversed;
    return {changed:count(b.runs[k].result,(a,i)=>!equal(a.contrast?.result.proposal,ref[i].contrast?.result.proposal)),
      wins:count(base,(a,i)=>a.next==='solved'&&t[i].next!=='solved'),
      losses:count(base,(a,i)=>a.next!=='solved'&&t[i].next==='solved')};
  });
  return clean({revision,seals,training:seal,runs,pairs,examples,
    cases:{lines:ref.length,first:distinct(data,t=>[t.current.sample,t.memory]),
      next:distinct(data,t=>[t.next.sample,t.memory]),arms:Object.keys(runs).length}});
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const r=audit(),file=dir+'report.json.gz';
  if(process.argv.includes('--write')){assert(!existsSync(file));save(file,r)}
  assert.deepEqual(r,read(file));
  console.log(digest(r),r.cases);
  console.table(Object.entries(r.runs).map(([k,t])=>({k,solved:t.next.solved,errors:t.next.error,
    lost:t.lost,opposite:t.opposite.solved,probes:t.cost.spent.probes,peak:t.cost.peak})));
}
