// Examiner only. Use projected changes and their own public checks.
// The interpretation and its policy are explicit generalizations.
import {pathToFileURL} from 'node:url';
import {existsSync} from 'node:fs';
import assert from 'node:assert/strict';
import {digest,read,save} from '../harness.mjs';
import {derive as previous} from './reliability-teaching.mjs';
import {source} from './window-teaching.mjs';
import {clauses} from '../../../src/gsa/knowledge/common/extended-lessons.mjs';

export const output='docs/unified/evidence/U911a-survey.json.gz';
export const target='docs/unified/instruction/survey.json';

export function derive(){
  const {lessons:base,result:{input,withdrawal}}=previous();
  const {sources,result:{cases}}=read(source);
  assert.equal(digest(sources),input);
  const data=sources[0].questions.map(t=>t.inference);
  // Role count in the public forecasts is evidence for a discrepancy.
  // Identification of a possible hidden demand is a proposed explanation.
  const counts=cases.flatMap((t,i)=>{
    const a=data[i],predicted=a.imagesTest?.closest?.state?.agents;
    if(!predicted||predicted.length!==t.targets)return [];
    const next=cases[i+1]?.level===t.level?data[i+1].before:null;
    const common=next&&predicted.filter(p=>next.includes(p)).length;
    return [{at:t.at,level:t.level,participants:t.participants,targets:t.targets,
      checked:!!t.checked,judgment:t.judgment,next:common,credit:t.judgment==='credit'}];
  });
  assert(counts.some(x=>x.credit&&!x.checked));
  assert(counts.some(x=>x.checked&&x.judgment==='refuted'));
  // The logical alternative to an exhaustive comparison comes from
  // inspection of the calculation in U910. It is explicitly supplied.
  const lessons=clauses([...base.map(t=>[t.proposition.kind,t.proposition.proposal]),
    ['overlay','retain'],['sufficiency','reason']]);
  return {lessons,result:{input,withdrawal,counts,hash:digest(lessons),
    bytes:Buffer.byteLength(JSON.stringify(lessons))}};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const {lessons,result}=derive();
  if(process.argv[2]==='--write'){
    assert(!existsSync(output)&&!existsSync(target));
    save(target,lessons);
    save(output,result);
  }
  assert.deepEqual(read(target),lessons);
  assert.deepEqual(read(output),result);
  console.log(result.hash,result.bytes,result.counts.length);
}
