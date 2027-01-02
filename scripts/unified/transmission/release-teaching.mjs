import {pathToFileURL} from 'node:url';
import {existsSync} from 'node:fs';
import assert from 'node:assert/strict';
import {digest,read,save} from '../harness.mjs';
import {derive as previous} from './relevance-teaching.mjs';
import {clauses} from '../../../src/gsa/knowledge/common/extended-lessons.mjs';

export const output='docs/unified/evidence/U914a-release.json.gz';
export const target='docs/unified/instruction/release.json';

// The historical success and the exposed student's partial attempt
// motivate a supplied hypothesis. No ground facts cross the room boundary.
export function derive(){
  const {lessons:base}=previous();
  const original=read('docs/unified/evidence/U900a-attainment.json.gz').result;
  const before=read('docs/unified/evidence/U913b-growth.json.gz');
  const prior=before.inverse.find(t=>t.code===original.withdrawal.relative.code);
  assert(prior&&!prior.closed&&prior.after==='capacity');
  const local=original.cases.filter(t=>t.level===prior.at);
  assert(local.length&&local.every(t=>t.participants===t.targets));
  assert.equal(local.at(-1).judgment,'credit');
  const lessons=clauses([...base.map(t=>[t.proposition.kind,t.proposition.proposal]),['cooperation','release']]);
  return {lessons,result:{original:digest(original),before:digest(before),prior,
    reference:original.reference,examples:local.length,source:'explicit',
    hash:digest(lessons),bytes:Buffer.byteLength(JSON.stringify(lessons))}};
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
