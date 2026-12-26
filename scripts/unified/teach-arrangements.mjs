// Offline extraction. All examples, including omissions, are tied
// to the public demonstrations, before excluding the test cohort.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {mentors,recordAt,decode} from './distill-records.mjs';
import {digest,evidence,read,save} from './harness.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {Attendance,arrangements} from '../../src/gsa/factors/constellations.mjs';

export function collect(events){
  const learner=new Attendance();
  let scene;
  for(const [i,k] of events.entries()){
    if(!k.xy){scene=learner.pending=undefined;continue}
    scene??=scan(decode(k.frame,k.w));
    const next=events[i+1],after=k.credit?undefined:scan(decode(next.frame,next.w));
    learner.see(scene,k.xy,after,k.credit,i);
    scene=after;
  }
  return learner.samples;
}
export function fit(records){
  const partition=read(evidence+'U83-analogy.json.gz');
  return partition.folds.map(({donors:train,test})=>{
    const donors=train.filter(c=>records[c].samples.length>0);
    assert(!donors.some(c=>test.includes(c)));
    const models={inferences:donors.flatMap(c=>arrangements(records[c].samples))};
    return {test,donors,models,hash:digest(models)};
  });
}

const proof=evidence+'U138-arrangements.json.gz',packet=evidence+'U138-inferences.json.gz';
export function verify(study){
  const {records,folds}=study;
  assert.deepEqual(Object.keys(records),mentors.map(t=>t.code));
  assert.equal(study.proof,digest(records));
  for(const m of mentors){
    const r=records[m.code];
    assert.equal(r.hash,m.hash);
    for(const s of r.samples){
      const k=m.steps[s.ref];
      assert(k.point&&s.responses.length>=2);
      assert(s.ref+1===m.steps.length||m.steps[s.ref+1].level>k.level);
      for(const [i,t] of s.responses.entries()){
        assert.equal(t.ref,s.ref+i-s.responses.length);
        assert.equal(m.steps[t.ref].level,k.level);
        assert(m.steps[t.ref].point);
      }
    }
  }
  assert.deepEqual(fit(records),folds);
  return {folds};
}

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [dir]=process.argv.slice(2);
  const show=dir==='--show';
  if(!show){
    const records=Object.fromEntries(mentors.map(m=>{
      const {events}=recordAt(dir,m);
      return [m.code,{hash:m.hash,samples:collect(events)}];
    }));
    const study={records,proof:digest(records),folds:fit(records)};
    save(packet,verify(study));
    save(proof,study);
  }
  const expected=verify(read(proof));
  assert.deepEqual(read(packet),expected);
  for(const row of expected.folds)console.log(row.donors,row.test.length,JSON.stringify(row.models));
}
