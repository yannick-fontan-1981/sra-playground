// Isolate the cost of checking a prerequisite before enumeration.
// Both the failed allocation of effort and the revision remain readable.
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {paired,contrast,focus} from './cohorts.mjs';
import {execute,reference} from './matched.mjs';
import {by} from './impact.mjs';
import {general as verify,targeted} from './cohort-results.mjs';

const source='318d24c4d61de7651d2619a916297eaa34521069';
const outputs=['cases','general','levels'].map(k=>'docs/unified/evidence/U884d-'+k+'.json.gz');
const previous='docs/unified/evidence/U882b-general.json.gz';
const first='docs/unified/evidence/U884b-general.json.gz';
export function general(s){
  verify(s);
  const old=reference(previous),raw=reference(first);
  const what=t=>({code:t.code,won:t.won,gestures:t.steps.length,hash:t.hash,
    start:t.events[0].proof.cost,stop:t.events[0].proof.lack??null});
  const observed=[];
  for(const t of s.groups.get('active')){
    const original=old.get(t.code),earlier=raw.get(t.code);
    if(original.hash===earlier.hash){
      assert.equal(t.hash,original.hash,t.code);
      continue;
    }
    observed.push({base:what(original),earlier:what(earlier),now:what(t)});
    const wanted=t.code==='DAME'?earlier:original;
    assert.equal(t.hash,wanted.hash);
    assert.deepEqual(t.steps,wanted.steps);
  }
  assert.equal(observed.length,2);
  const restored=by(s.groups,'active','DICO');
  assert.equal(restored.steps.length,2);
  assert(!restored.events[0].proof.cost.cuts);
  s.report.active.review=observed;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)
  execute({source,outputs,previous,paired,contrast,focus,targeted,general});
