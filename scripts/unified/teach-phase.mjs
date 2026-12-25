// The inputs are public views of the teachers' gestures. A later
// unambiguous reading can serve as a witness, never as a predictor.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {mentors,recordAt,decode} from './distill-records.mjs';
import {evidence,save,read,digest} from './harness.mjs';
import {scan,move} from '../../src/gsa/factors/scene.mjs';
import {identify} from '../../src/gsa/factors/marks.mjs';
import {axis,cutCosts} from '../../src/gsa/factors/tiling.mjs';
import {phaseSignals,phaseCues,checkPhase,separate} from '../../src/gsa/factors/phase.mjs';
import {balanced,induce} from '../../src/gsa/factors/induction.mjs';

function resolve(stream,l){
  const rows=[];
  for(const [j,{i,s,d}]of stream.entries())for(let k=0;k<2;k++){
    const future=stream.slice(j).filter(t=>t.d===d&&t.end[k].margin>0);
    if(future.length<2)continue;
    const expectation=future[0].end[k].offset;
    if(future.some(t=>t.end[k].offset!==expectation))continue;
    const present=axis(s,k,d);
    const offsets=cutCosts(s,k,d).flatMap((p,x)=>p===present.penalty?[x]:[]);
    rows.push({l,i,d,k,present,offsets,expectation,masks:phaseSignals(s,k,d),
      future:future.slice(0,2).map(t=>t.i)});
  }
  return rows;
}
export function collect(folder,mentor){
  const {events}=recordAt(folder,mentor),rows=[];
  let stream=[],l=1,s;
  for(const [i,t]of events.entries()){
    if(t.credit){
      rows.push(...resolve(stream,l));l++;stream=[];s=undefined;continue;
    }
    if(!move(t.d)){s=undefined;continue}
    const next=events[i+1],n=scan(decode(next.frame,next.w));
    s??=scan(decode(t.frame,t.w));
    const primary=identify(s,n,t)[0];
    if(primary){
      const d=primary.d;
      stream.push({i,s,d,end:[0,1].map(k=>axis(n,k,d))});
    }
    s=n;
  }
  return rows;
}
export function fit(records){
  const baskets={};
  for(const [code,rows]of Object.entries(records)){
    // Teach only clear cuts. The ambiguous cases form a separate test.
    const clear=rows.filter(t=>t.present.margin>0&&t.present.offset===t.expectation);
    if(clear.length)baskets[code]=balanced(clear.map(t=>({
      yes:[t.masks[t.expectation]],no:t.masks.filter((_,i)=>i!==t.expectation)
    })));
  }
  return read(evidence+'U83-analogy.json.gz').folds.map(({donors:available,test})=>{
    const donors=available.filter(c=>baskets[c]);
    assert(!donors.some(c=>test.includes(c)));
    const model=induce(donors.map(c=>baskets[c]),{vocabulary:phaseCues,sources:2,penalty:.001});
    const models={phase:checkPhase(model)};
    return {donors,test,models,hash:digest(models)};
  });
}
export function report(records,folds){
  const outcomes=[];
  let clear=0,inconsistent=0;
  for(const {models,test}of folds)for(const c of test)for(const t of records[c]??[]){
    const {present,offsets,masks,expectation}=t;
    const old=present.offset;
    if(present.margin>0){
      if(old===expectation)clear++;else inconsistent++;
      continue;
    }
    const {selected}=separate(offsets,masks,models.phase);
    const after=selected??old;
    outcomes.push({c,i:t.i,k:t.k,before:old===expectation,after:after===expectation,
      possible:offsets.includes(expectation),changed:after!==old,decided:selected!=null});
  }
  const score=a=>({tests:a.length,possible:a.filter(t=>t.possible).length,
    decided:a.filter(t=>t.decided).length,changed:a.filter(t=>t.changed).length,
    before:a.filter(t=>t.before).length,after:a.filter(t=>t.after).length,
    gained:a.filter(t=>t.after&&!t.before).length,lost:a.filter(t=>t.before&&!t.after).length});
  const byWorld=Object.fromEntries(Object.entries(Object.groupBy(outcomes,r=>r.c)).map(([k,v])=>[k,score(v)]));
  return {clear,inconsistent,byWorld,...score(outcomes)};
}
export function validate(data){
  const {records,folds}=data;
  assert.equal(data.mentors,digest(mentors));
  assert.equal(digest(records),data.hash);
  assert.deepEqual(Object.keys(records),mentors.map(m=>m.code));
  for(const m of mentors){
    for(const t of records[m.code]){
      assert(move(m.steps[t.i].action));
      assert([0,1].includes(t.k)&&t.d>=2&&t.d<=21);
      assert.equal(t.masks.length,t.d);
      assert(t.masks.every(z=>Number.isInteger(z)&&z>=0&&z<2**phaseCues.length));
      assert.equal(t.offsets[0],t.present.offset);
      assert.equal(t.present.margin===0,t.offsets.length>1);
      assert(t.expectation>=0&&t.expectation<t.d);
      assert(t.future.length===2&&t.future[1]>t.future[0]&&t.future[0]>=t.i);
      for(const i of t.future){
        assert(move(m.steps[i].action));
        assert.equal(m.steps[i+1].level,t.l);
      }
      assert.equal(m.steps[t.i].level,t.l);
    }
  }
  assert.deepEqual(fit(records),folds);
  assert.deepEqual(report(records,folds),data.summary);
}
const file=evidence+'U120-phase.json.gz',deployment=evidence+'U120-selection.json.gz';
let archive;
export function phaseFor(code){
  archive??=read(deployment);
  const [f,...other]=archive.folds.filter(t=>t.test.includes(code));
  assert(f&&!other.length&&!f.donors.includes(code));
  assert.equal(digest(f.models),f.hash);
  return checkPhase(f.models.phase);
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [dir]=process.argv.slice(2);
  let data;
  if(dir==='verify')data=read(file);
  else{
    const records=Object.fromEntries(mentors.map(m=>[m.code,collect(dir,m)]));
    const folds=fit(records);
    data={mentors:digest(mentors),hash:digest(records),records,folds,summary:report(records,folds)};
  }
  validate(data);
  if(dir!=='verify'){save(file,data);save(deployment,{folds:data.folds})}
  assert.deepEqual(read(deployment),{folds:data.folds});
  console.log(data.summary);
}
