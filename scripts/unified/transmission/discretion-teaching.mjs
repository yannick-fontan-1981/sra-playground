import {pathToFileURL} from 'node:url';
import {existsSync} from 'node:fs';
import assert from 'node:assert/strict';
import {digest,read,save} from '../harness.mjs';
import {derive as previous} from './contingency-teaching.mjs';
import {clauses} from '../../../src/gsa/knowledge/common/extended-lessons.mjs';

export const output='docs/unified/evidence/U924a-discretion.json.gz';
export const target='docs/unified/instruction/discretion.json';

// The source of the contrast and the actual student entry are distinct.
// Only the two canonical clauses are added to the previous course.
export function derive(){
  const {lessons:base}=previous();
  const inventory=read('docs/unified/evidence/U850b-inventory.json.gz');
  const prior=read('docs/unified/evidence/U922b-levels.json.gz');
  const examples=['SS05','SS18','SS10'].map(code=>{
    const witness=inventory.all.find(t=>t.code===code);
    assert.equal(witness.h.won,witness.levels);
    const entries=prior.table.filter(t=>t.code===code);
    const gap=entries.find(t=>t.trained.status==='attempt');
    assert.equal(gap.level,7);
    const demonstrations=witness.stage.map(t=>({
      level:t.level,n:t.h.steps,source:t.h.modes,agreement:t.entry?.same??null,
      tests:t.h.tests,measured:t.h.hits}));
    return {code,reference:witness.h,demonstrations,student:digest(entries),
      gap:{stage:gap.level,cost:gap.trained.n}};
  });
  const lessons=clauses([...base.map(t=>[t.proposition.kind,t.proposition.proposal]),
    ['margin','defer'],['concurrence','retain']]);
  return {lessons,result:{origin:'explicit hypothesis after exposed diagnosis',
    examples,prior:prior.source,historical:digest(inventory),hash:digest(lessons),bytes:Buffer.byteLength(JSON.stringify(lessons))}};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const {lessons,result}=derive();
  if(process.argv[2]==='--write'){
    assert(!existsSync(output)&&!existsSync(target));
    save(target,lessons);save(output,result);
  }
  assert.deepEqual(read(target),lessons);
  assert.deepEqual(read(output),result);
  console.log(result.hash,result.bytes,result.examples.length);
}
