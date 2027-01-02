import {pathToFileURL} from 'node:url';
import {existsSync} from 'node:fs';
import assert from 'node:assert/strict';
import {digest,read,save} from '../harness.mjs';
import {derive as previous} from './release-teaching.mjs';
import {clauses} from '../../../src/gsa/knowledge/common/extended-lessons.mjs';

export const output='docs/unified/evidence/U917a-multiplicity.json.gz';
export const target='docs/unified/instruction/multiplicity.json';

// The historical success and the exposed student's partial attempt
// motivate a supplied hypothesis. No ground facts cross the room boundary.
export function derive(){
  const {lessons:base}=previous();
  const inventory=read('docs/unified/evidence/U850b-inventory.json.gz');
  const prior=read('docs/unified/evidence/U915b-circumstances.json.gz');
  const witness=inventory.all.find(t=>t.code==='SKBN');
  const evidence=prior.current.records.find(t=>t.code===witness.code);
  assert.equal(witness.h.won,witness.levels);
  assert.equal(evidence.won,1);
  assert.equal(evidence.exceptions.at(-1).stop,'no-reachable-difference');
  const specialist=witness.stage.flatMap(v=>v.h.modes.filter(t=>t.role==='dependent')
    .map(t=>({level:v.level,from:t.at,n:t.n})));
  assert.equal(specialist.length,witness.levels);
  const lessons=clauses([...base.map(t=>[t.proposition.kind,t.proposition.proposal]),['multiplicity','rebind']]);
  return {lessons,result:{reference:witness.h,specialist,before:evidence.commitment,
    examples:specialist.length,source:'explicit',historical:digest(inventory),
    prior:digest(prior),hash:digest(lessons),bytes:Buffer.byteLength(JSON.stringify(lessons))}};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const {lessons,result}=derive();
  if(process.argv[2]==='--write'){
    assert(!existsSync(output)&&!existsSync(target));
    save(target,lessons);save(output,result);
  }
  assert.deepEqual(read(target),lessons);
  assert.deepEqual(read(output),result);
  console.log(result.hash,result.bytes,result.examples);
}
