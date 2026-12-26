// The recipient is given distributions over local relationships. Its
// own entire fold is held out and origin identities stay in the audit.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {mentors,recordAt,decode} from './distill-records.mjs';
import {digest,evidence,read,save} from './harness.mjs';
import {scan,move} from '../../src/gsa/factors/scene.mjs';
import {Witness,cues,categories} from '../../src/gsa/factors/facets.mjs';
import {induction,validRelations} from '../../src/gsa/factors/relativity.mjs';

export function gather(events){
  const w=new Witness();
  let s;
  const scene=t=>scan(decode(t.frame,t.w));
  if(events.some(t=>move(t.d)))for(const [i,t] of events.entries()){
    s??=scene(t);
    const n=!t.credit&&events[i+1]?scene(events[i+1]):undefined;
    w.see(s,n,{d:t.d,p:t.xy},t.credit,i);s=n;
    if(t.credit)w.start();
  }
  return {rows:w.rows,links:w.links};
}
export function fit(records){
  return read(evidence+'U83-analogy.json.gz').folds.map(({donors,test})=>{
    assert(!donors.some(c=>test.includes(c)));
    const lesson=induction(donors.map(c=>records[c]));
    assert(validRelations(lesson));
    const models={inferences:[lesson]};
    return {test,donors,models,hash:digest(models)};
  });
}
export function verify(study){
  const {records,folds}=study;
  assert.equal(study.proof,digest(records));
  assert.deepEqual(Object.keys(records),mentors.map(m=>m.code));
  for(const m of mentors){
    const {rows,links,hash}=records[m.code];
    assert.equal(hash,m.hash);
    assert.deepEqual(Object.keys(rows),categories);
    for(const {index} of links)assert(move(m.steps[index].action));
    for(const {yes,no} of Object.values(rows).flat()){
      assert.equal(yes.length,1);
      assert(no.length>0);
      assert(yes.concat(no).every(v=>Number.isSafeInteger(v)&&v>=0&&v<2**cues.length));
    }
  }
  assert.deepEqual(fit(records),folds);
  return {folds};
}
const proof=evidence+'U141-relative.json.gz',packet=evidence+'U141-inferences.json.gz';
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [dir]=process.argv.slice(2);
  if(dir!=='--show'){
    const records=Object.fromEntries(mentors.map(m=>{
      const {events}=recordAt(dir,m);
      return [m.code,{hash:m.hash,...gather(events)}];
    }));
    const study={records,proof:digest(records),folds:fit(records)};
    save(packet,verify(study));
    save(proof,study);
  }
  assert.deepEqual(verify(read(proof)),read(packet));
  console.log(read(packet).folds.map(t=>t.models.inferences[0].contacts.length));
}
