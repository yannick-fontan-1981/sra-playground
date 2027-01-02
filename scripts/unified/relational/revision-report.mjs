// Examiner C only. Rebuild the paired decisions, verify the evidence
// behind each proposed intervention, then check each restart.
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {digest,read,save} from '../harness.mjs';
import {families} from './measurement-school.mjs';
import {population} from './measurement-series.mjs';
import {open,scenario,observe} from './reconsider-controls.mjs';
import {arms,returnBit,bundle} from './revision-controls.mjs';
import {last,retained,controls} from './revision-transfer.mjs';
import {future} from './reconsider-transfer.mjs';
import {trained} from './reading-controls.mjs';
import {feedback} from './measurement-plans.mjs';
import {quality} from './service-workshop.mjs';
import {bill} from './service-trials.mjs';
import {respond} from './contrast-school.mjs';
import {reconsider} from '../../../src/gsa/knowledge/common/revise-authority.mjs';
import {reuse} from '../../../src/gsa/knowledge/common/evidence-preservation.mjs';

const revision='d43d2b4d574c2cd4bcb5e41d9c101dcdb2f1cc19';
const seals=['4d99c61bac71a98a100564c7787d9799001ce7ca032d4a13babe51482c92ba5b','801ed97e7ee2d394a07e6dd6b60ebb2596d9823923fca201b857399c51b02647'];
const dir='docs/unified/evidence/U899b-';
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
const pathOf=row=>[row.record,row.changed,...(row.rounds??[]).map(t=>t.review)].filter(Boolean);
function episode(arm,task,j,row,models){
  const name=families[j];
  const input=open(arm,models,j,task),reader=reconsider(input),a=reader.start();
  assert.deepEqual(clean(a),row.record.result);
  bill(a.cost);
  if(!a.proposal){
    assert.deepEqual(Object.keys(row),['record']);
    return {entered:false,reason:a.reason};
  }
  const bit=feedback('informed',name,task,a.proposal),s=scenario(arm,task);
  for(const h of a.history){
    const votes=task.memory.maintain.map(law=>respond(h.sample,law,input.limits)==='yes');
    assert.deepEqual(h.forecast,votes);
  }
  assert.equal(row.bit,bit);
  const situation={...s,update:{limits:input.limits,width:input.width}};
  const altered=observe(situation,name,a.proposal)!==bit;
  const b=reader.change(bit,s.update);
  assert.deepEqual(row.changed.result,clean(b));
  bill(b.cost);
  const before=b.trace.accepted;
  assert(before?.maintain.length&&before.maintain.length<task.memory.maintain.length);
  const map=b.trace.prior.map;
  assert.equal(new Set(map).size,task.memory.maintain.length);
  const assigned=b.trace.prior.order.map(i=>task.memory.maintain[i]);
  const mismatches=[];
  for(const t of b.trace.bank??[]){
    const expected=assigned.map(law=>respond(t.sample,law,s.update.limits)==='yes');
    if(!equal(t.forecast,expected))mismatches.push(t.id);
  }
  if(!arm.settings.unbound)assert.deepEqual(mismatches,[]);
  let c=b;
  const plans=[],qualifications=[];
  for(const {reply,review}of row.rounds){
    assert(c.proposal&&c.proposal.length===arm.width);
    assert.equal(reply,returnBit(arm,name,task,c.proposal));
    const r=c.trace;
    if(r.selection){
      const t=r.bank??b.trace.bank;
      const entry=t.find(row=>row.id===r.selection.id);
      assert.deepEqual(entry.sample,c.proposal[c.choice.slot]);
      const firm=['yes','no'].includes(c.provisional);
      assert.equal(firm,r.selection.cause==='unidentified-premise');
      plans.push({id:entry.id,used:entry.used,firm});
    }else{
      // A calibration must predict the same value for every live law.
      const signal=r.reading.requested;
      const values=c.terms.maintain.map(rule=>observe({rule,update:s.update},name,c.proposal));
      assert(values.length&&values.every(t=>t===signal));
      qualifications.push({signal,alternatives:r.reading.offers.length,
        load:r.reading.offers[0].loads,remaining:r.reading.slots});
    }
    c=reader.receive(reply);
    bill(c.cost);
    assert.deepEqual(clean(c),review.result);
  }
  assert(!c.proposal&&c.cost.calls===row.rounds.length+2);
  assert.equal(c.cost.spent.probes,input.width+arm.width*row.rounds.length);
  assert.equal(c.cost.spent.investigations,1+row.rounds.length);
  const memory=retained(task,row);
  const stale=!memory.maintain.some(v=>equal(v,s.rule));
  const old=!before.maintain.some(v=>equal(v,s.rule));
  assert.equal(altered,old);
  const outcome=quality(c,s.truth);
  return {entered:true,outcome,stale,old,plans,qualifications,misplaced:mismatches.length,
    remapped:map.some((t,i)=>t!==i),reason:c.reason??null,
    paid:c.cost.spent,claims:memory.maintain.length,
    identified:!stale&&memory.maintain.length===1};
}
function delayed(task,arm,row,at,receipts){
  const memory=retained(task,row,at);
  return receipts.map((r,i)=>{
    const {truth,sample,limits}=future(task,arm,!!i);
    const v=reuse({memory,sample,limits});
    assert.deepEqual(clean(v),r.result);
    bill(v.cost);
    return quality(v,truth);
  });
}
function describe(rows){
  const active=rows.filter(t=>t.entered);
  const plans=active.flatMap(t=>t.plans),calibration=active.flatMap(t=>t.qualifications);
  return {all:rows.length,activated:active.length,
    absent:tally(rows.filter(t=>!t.entered),t=>t.reason),
    plans:plans.length,novel:count(plans,t=>!t.used),optional:count(plans,t=>t.firm),
    calibrations:calibration.length,alternative:count(calibration,t=>t.alternatives>1),
    misplaced:count(active,t=>!!t.misplaced),remapped:count(active,t=>t.remapped),
    firstInvalid:count(active,t=>t.old),stale:count(active,t=>t.stale),
    identified:count(active,t=>t.identified),claims:tally(active,t=>t.claims),
    outcomes:tally(active,t=>t.outcome),reasons:tally(active,t=>t.reason),
    future:tally(rows.flatMap(t=>t.future),t=>t),
    later:tally(active.flatMap(t=>t.future),t=>t)};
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
  assert.deepEqual(Object.keys(resumed.runs),names.concat(Object.keys(controls)));
  const runs={},tables={};
  for(const [k,r]of Object.entries(resumed.runs)){
    const {name,at}=controls[k]??{name:k};
    const arm=arms[name],x=steps.runs[name].result,lines=r.result;
    assert.equal(x.length,countPer);assert.equal(lines.length,countPer);
    const items=x.map((row,i)=>{
      const j=Math.floor(i/data.length),task=data[i%data.length];
      const results=tables[name]?.[i]??episode(arm,task,j,row,models);
      assert.equal(lines[i].length,2);
      const y=delayed(task,arm,row,at,lines[i]);
      return {i,name:families[j],...results,future:y};
    });
    tables[k]=items;
    const metrics=effort(x.map(pathOf));
    const next=effort(lines.flat().map(t=>[t]));
    runs[k]={...describe(items),metrics,next,by:entries(families,n=>describe(items.filter(t=>t.name===n)))};
  }
  const base=steps.runs.study.result;
  const result=(k,i)=>steps.runs[controls[k]?.name??k].result[i];
  const queries=t=>pathOf(t).map(t=>t.result.proposal).filter(Boolean);
  for(const [i,a]of base.entries()){
    for(const k of names){
      const t=result(k,i);
      assert.deepEqual(a.record.result,t.record.result);
      assert.equal(a.bit,t.bit);
    }
    if(!a.changed)continue;
    for(const suffix of ['','Shift']){
      const ref=result('study'+suffix,i);
      for(const k of ['direct','checked','stable','reversed']){
        const other=result(k+suffix,i);
        assert.deepEqual(queries(ref),queries(other));
        assert(equal(last(ref).result.plan,last(other).result.plan));
      }
      const withheld=result('withdrawn'+suffix,i).changed.result;
      assert.equal(withheld.cost.peak,ref.changed.result.cost.peak);
      for(const key of ['search','walks','tests','edges'])
        assert.equal(withheld.cost.spent[key],ref.changed.result.cost.spent[key]);
    }
    const targets=['questioned','questionedReverse','questionedMute','questionedSilent','myopic','myopicReverse','rawReverse'];
    for(const k of targets)assert.deepEqual(result(k,i).changed.result.proposal,result('questioned',i).changed.result.proposal);
  }
  const pairs=entries(['study','studyShift','questioned','questionedReverse'],ref=>entries(Object.keys(runs),k=>{
    const before=tables[k],after=tables[ref];
    const delta=(a,b)=>({gain:count(a,(t,i)=>t==='solved'&&b[i]!=='solved'),
      loss:count(a,(t,i)=>t!=='solved'&&b[i]==='solved')});
    return {immediate:delta(after.map(t=>t.outcome),before.map(t=>t.outcome)),
      future:delta(after.flatMap(t=>t.future),before.flatMap(t=>t.future)),
      changed:count(after,(_,i)=>!equal(queries(result(k,i)),queries(result(ref,i)))),
      changedSecond:count(after,(_,i)=>!equal(queries(result(k,i))[2],queries(result(ref,i))[2]))};
  }));
  const distinctInputs=distinct(data,t=>[t.memory,t.current.sample]);
  const paths=Object.values(steps.runs).reduce((a,x)=>a+x.result.length,0);
  const restored=Object.values(resumed.runs).reduce((a,x)=>a+x.result.length*2,0);
  const applications=distinct(data,t=>[t.memory,t.opposite.sample]);
  const later=distinct(data.flatMap(t=>[true,false].map(v=>[t.memory,future(t,arms.study,v).sample])),t=>t);
  return clean({revision,seals,seed:seal,manifest:b.manifest.seal,runs,pairs,tables,
    cases:{lines:countPer,distinctInputs,applications,later,arms:names.length,paths,restored}});
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const r=audit(),file=dir+'report.json.gz';
  if(process.argv.includes('--write')){assert(!existsSync(file));save(file,r)}
  assert.deepEqual(r,read(file));
  console.table(Object.entries(r.runs).map(([k,t])=>({k,tests:t.plans,correct:t.outcomes.solved??0,
    error:t.outcomes.error??0,laws:t.identified,restored:t.future.solved??0,
    errors:t.future.error??0,stale:t.stale,peak:t.metrics.peak,cuts:t.metrics.cuts})));
  console.log(digest(r),r.cases);
}
