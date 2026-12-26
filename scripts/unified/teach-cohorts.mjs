// Keep teacher identities and coordinates on the audit side.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {mentors,recordAt,decode} from './distill-records.mjs';
import {digest,evidence,read,save} from './harness.mjs';
import {programs,summarize,compatible,validCohort} from '../../src/gsa/factors/cohorts.mjs';

export function gather(events){
  const out=[];
  let sequence=[];
  for(const [i,t] of events.entries()){
    if(typeof t.d==='string'){sequence=[];continue}
    sequence.push({i,c:t.d,p:t.xy,r:decode(t.frame,t.w)});
    if(t.credit){
      out.push(...programs(sequence));sequence=[];
    }
  }
  return out;
}
export function fit(records){
  return read(evidence+'U83-analogy.json.gz').folds.map(({donors,test})=>{
    assert(!donors.some(c=>test.includes(c)));
    const lesson=summarize(donors.map(c=>records[c].terms));
    assert(validCohort(lesson));
    const models={inferences:lesson.weights.some(Boolean)?[lesson]:[]};
    return {test,donors,models,hash:digest(models)};
  });
}
export function verify(study){
  const {records,folds}=study;
  assert.equal(study.proof,digest(records));
  assert.deepEqual(Object.keys(records),mentors.map(m=>m.code));
  for(const m of mentors){
    const {terms,hash}=records[m.code];
    assert.equal(hash,m.hash);
    for(const t of terms){
      assert.equal(t.links,t.source.length);
      assert.equal(new Set(t.attempts).size,t.links);
      assert(t.attempts.every(i=>m.steps[i].action===6));
      assert(t.attempts.includes(t.change));
      assert.deepEqual(t.laws,compatible(t.occupancy,t.links,t.response));
    }
  }
  assert.deepEqual(fit(records),folds);
  return {folds};
}
const proof=evidence+'U142-cohorts.json.gz',packet=evidence+'U142-inferences.json.gz';
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [dir]=process.argv.slice(2);
  if(dir!=='--show'){
    const records=Object.fromEntries(mentors.map(m=>{
      const {events}=recordAt(dir,m);
      return [m.code,{hash:m.hash,terms:gather(events)}];
    }));
    const study={records,proof:digest(records),folds:fit(records)};
    save(packet,verify(study));
    save(proof,study);
  }
  assert.deepEqual(verify(read(proof)),read(packet));
  console.log(read(packet).folds.map(t=>t.models.inferences[0]?.weights));
}
