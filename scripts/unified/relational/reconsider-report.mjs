// Examiner C only. Rebuild the paired decisions, verify the evidence
// behind each proposed intervention, then check each restart.
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {digest,read,save} from '../harness.mjs';
import {families} from './measurement-school.mjs';
import {population} from './measurement-series.mjs';
import {arms,open,scenario,observe,bundle} from './reconsider-controls.mjs';
import {retention,future} from './reconsider-transfer.mjs';
import {trained} from './reading-controls.mjs';
import {feedback} from './measurement-plans.mjs';
import {quality} from './service-workshop.mjs';
import {bill} from './service-trials.mjs';
import {respond} from './contrast-school.mjs';
import {rethink} from '../../../src/gsa/knowledge/common/resume-inquiry.mjs';
import {reuse} from '../../../src/gsa/knowledge/common/evidence-preservation.mjs';

const revision='e0163c141f6c1d97ca9b05761e42561686b2cb88';
const seals=['4b35e6e91e49032afb2091f3e23d0785a07580244639f7fd95ff9be0ca9d740e','8de878ec3e01d119947ad57e8e7fd7a5f898edeb07657601ce743e8ccdf6ee7a'];
const dir='docs/unified/evidence/U897b-';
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



function episode(arm,task,j,row,models){
  const name=families[j];
  const input=open(arm,models,j,task),reader=rethink(input),a=reader.start();
  assert.deepEqual(clean(a),row.record.result);
  bill(a.cost);
  if(!a.proposal){
    assert(!row.changed);
    return {entered:false,reason:a.reason};
  }
  const bit=feedback('informed',name,task,a.proposal),s=scenario(arm,task);
  for(const h of a.history){
    const votes=task.memory.maintain.map(law=>respond(h.sample,law,input.limits)==='yes');
    assert.deepEqual(h.forecast,votes);
  }
  assert.equal(row.bit,bit);
  const b=reader.change(bit,s.update);
  assert.deepEqual(row.changed.result,clean(b));
  bill(b.cost);
  const selected=b.trace?.recovery?.matched;
  let result=b;
  if(b.proposal){
    if(selected){
      const probe=b.proposal[b.choice.slot];
      const votes=b.terms.maintain.map(law=>respond(probe,law,s.update.limits)==='yes');
      assert.deepEqual(votes,selected.forecast);
      const necessary=b.trace.demand;
      assert(necessary.some(t=>t!==necessary[0]));
      for(const [i,v]of necessary.entries())
        assert.equal(v===necessary[0],votes[i]===votes[0]);
    }
    const reply=observe(s,name,b.proposal);
    assert.equal(row.reply,reply);
    result=reader.receive(reply);
    assert.deepEqual(row.review.result,clean(result));
    bill(result.cost);
  }else assert(!row.review);
  assert.equal(result.cost.calls,2+Number(!!b.proposal));
  assert.equal(result.cost.spent.probes,input.width+(b.proposal?s.update.width:0));
  const memory=retention(task,row);
  const futureCompatible=memory.maintain.some(v=>equal(v,s.rule));
  const outcome=quality(result,s.truth);
  if(!arm.change||arm.notice)assert(futureCompatible&&outcome!=='error');
  return {entered:true,outcome,claims:memory.maintain.length,
    stale:!futureCompatible,second:!!b.proposal,scope:b.trace?.continuous,
    settled:!b.proposal&&outcome==='solved',demand:b.trace?.demand,
    reused:!!selected,unselected:!!selected&&!selected.formerChoice,
    inverted:selected?.inverted??false,reason:result.reason??null,
    atCost:b.cost.spent};
}
function delayed(task,arm,row,at,receipts){
  const memory=retention(task,row,at);
  return receipts.map((r,i)=>{
    const {truth,sample,limits}=future(task,arm,!!i);
    const v=reuse({memory,sample,limits});
    assert.deepEqual(clean(v),r.result);
    bill(v.cost);
    const effect=quality(v,truth);
    if(!arm.change||arm.notice)assert.notEqual(effect,'error');
    return effect;
  });
}
const tally=(rows,fn)=>Object.fromEntries([...Map.groupBy(rows,fn)].map(([k,q])=>[k,q.length]));
function describe(rows){
  const activated=rows.filter(t=>t.entered);
  return {all:rows.length,activated:activated.length,
    settled:count(activated,t=>t.settled),second:count(activated,t=>t.second),
    reused:count(activated,t=>t.reused),unselected:count(activated,t=>t.unselected),
    stale:count(activated,t=>t.stale),outcomes:tally(activated,t=>t.outcome),
    future:tally(rows.flatMap(t=>t.future),t=>t)};
}
export function audit(steps=read(dir+'controls.json.gz'),resumed=read(dir+'transfer.json.gz')){
  const {models,seal}=trained(),data=population(),b=bundle();
  assert.equal(steps.input,seal);
  assert.equal(resumed.input,digest(steps));
  assert.deepEqual([digest(steps),digest(resumed)],seals);
  for(const t of [steps,resumed]){
    assert.equal(t.revision,revision);
    assert.deepEqual(t.manifest,b.manifest);
  }
  const countPer=families.length*data.length;
  const names=Object.keys(arms);
  assert.deepEqual(Object.keys(steps.runs),names);
  assert.deepEqual(Object.keys(resumed.runs),names.concat('cold','first'));
  const runs={},tables={};
  for(const [k,r]of Object.entries(resumed.runs)){
    const arm=arms[k]??arms.projected,x=(steps.runs[k]??steps.runs.projected).result,lines=r.result;
    assert.equal(x.length,countPer);assert.equal(lines.length,countPer);
    const items=x.map((row,i)=>{
      const j=Math.floor(i/data.length),task=data[i%data.length];
      const results=episode(arm,task,j,row,models);
      assert.equal(lines[i].length,2);
      const y=delayed(task,arm,row,k,lines[i]);
      return {i,name:families[j],...results,future:y};
    });
    tables[k]=items;
    const metrics=effort(x.map(t=>[t.record,t.changed,t.review].filter(Boolean)));
    const next=effort(lines.flat().map(t=>[t]));
    runs[k]={...describe(items),metrics,next,by:entries(families,n=>describe(items.filter(t=>t.name===n)))};
  }
  const base=steps.runs.projected.result;
  for(const [i,a]of base.entries()){
    for(const k of ['retained','none','withdrew','forgot','checked','fresh','noLink','missing','unchanged','announced','reopened','concealed']){
      const t=steps.runs[k].result[i];
      assert(equal(a.record.result.proposal,t.record.result.proposal));
      assert.equal(a.bit,t.bit);
    }
    if(!a.review)continue;
    const b=steps.runs.withdrew.result[i].changed.result;
    assert.deepEqual(a.changed.result.choice,b.trace.withheld);
    assert.equal(a.changed.result.cost.peak,b.cost.peak);
    for(const k of ['search','walks','tests','edges'])assert.equal(a.changed.result.cost.spent[k],b.cost.spent[k]);
  }
  const pairs=entries(Object.keys(runs),k=>{
    const before=tables[k],after=tables.projected;
    const delta=(a,b)=>({gain:count(a,(t,i)=>t==='solved'&&b[i]!=='solved'),
      loss:count(a,(t,i)=>t!=='solved'&&b[i]==='solved')});
    return {immediate:delta(after.map(t=>t.outcome),before.map(t=>t.outcome)),
      future:delta(after.flatMap(t=>t.future),before.flatMap(t=>t.future)),
      changed:count(after,(_,i)=>!equal(base[i].changed?.result.proposal,
        (steps.runs[k]??steps.runs.projected).result[i].changed?.result.proposal))};
  });
  const distinctInputs=distinct(data,t=>[t.memory,t.current.sample]);
  const paths=Object.values(steps.runs).reduce((a,x)=>a+x.result.length,0);
  const restored=Object.values(resumed.runs).reduce((a,x)=>a+x.result.length*2,0);
  const applications=distinct(data,t=>[t.memory,t.opposite.sample]);
  const later=distinct(data.flatMap(t=>[true,false].map(v=>[t.memory,future(t,arms.projected,v).sample])),t=>t);
  return clean({revision,seals,seed:seal,manifest:b.manifest.seal,runs,pairs,tables,
    cases:{lines:countPer,distinctInputs,applications,later,arms:names.length,paths,restored}});
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const r=audit(),file=dir+'report.json.gz';
  if(process.argv.includes('--write')){assert(!existsSync(file));save(file,r)}
  assert.deepEqual(r,read(file));
  console.table(Object.entries(r.runs).map(([k,t])=>({k,settled:t.settled,second:t.second,
    right:t.outcomes.solved??0,error:t.outcomes.error??0,restored:t.future.solved??0,
    errors:t.future.error??0,stale:t.stale,peak:t.metrics.peak,cuts:t.metrics.cuts})));
  console.log(digest(r),r.cases);
}
