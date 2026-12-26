// Verb distributions per observed opportunity set, not per recipient.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {mentors,recordAt} from './distill-records.mjs';
import {digest,evidence,read,save} from './harness.mjs';
import {Syntax,syntax} from '../../src/gsa/factors/syntax.mjs';

export function votes(events){
  const collector=new Syntax();
  for(const {menu,d,credit} of events)collector.see(menu,d,credit);
  return [...collector.rules.values()];
}
export function fit(records){
  return read(evidence+'U83-analogy.json.gz').folds.map(({donors,test})=>{
    assert(!donors.some(c=>test.includes(c)));
    const models={inferences:syntax(donors.map(c=>records[c].terms))};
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
    assert.equal(terms.flatMap(v=>v.end).reduce((a,b)=>a+b,0),m.levels);
    assert.equal(terms.flatMap(v=>v.open.concat(...v.follow)).reduce((a,b)=>a+b,0),
      m.steps.filter(t=>t.action>0&&t.action<=6).length);
  }
  assert.deepEqual(fit(records),folds);
  return {folds};
}
const proof=evidence+'U139-syntax.json.gz',packet=evidence+'U139-inferences.json.gz';
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [dir]=process.argv.slice(2);
  if(dir!=='--show'){
    const records=Object.fromEntries(mentors.map(m=>{
      const {events}=recordAt(dir,m);
      return [m.code,{hash:m.hash,terms:votes(events)}];
    }));
    const study={records,proof:digest(records),folds:fit(records)};
    save(packet,verify(study));
    save(proof,study);
  }
  assert.deepEqual(verify(read(proof)),read(packet));
  console.log(read(packet).folds.map(t=>t.models.inferences.length));
}
