// Examiner only. Use projected changes and their own public checks.
// The interpretation and its policy are explicit generalizations.
import {pathToFileURL} from 'node:url';
import {existsSync} from 'node:fs';
import assert from 'node:assert/strict';
import {digest,read,save} from '../harness.mjs';
import {derive as previous} from './admission-teaching.mjs';
import {source} from './window-teaching.mjs';
import {clauses} from '../../../src/gsa/knowledge/common/extended-lessons.mjs';

export const output='docs/unified/evidence/U910a-reliability.json.gz';
export const target='docs/unified/instruction/reliability.json';

export function derive(){
  const {lessons:base,result:{input,withdrawal}}=previous();
  const {sources,result:{cases}}=read(source);
  assert.equal(digest(sources),input);
  const data=sources[0].questions.map(t=>t.inference);
  const exchanges=[];
  for(const [i,t]of cases.entries()){
    const v=data[i],q=v.mobility?.receiver;
    if(q?.k!=='agents'||q.adjacent!==false||!v.projection)continue;
    const left=v.before.indexOf(q.origin),right=v.before.indexOf(q.end);
    if(left<0||right<0||left===right||
      v.projection[left]!==q.end||v.projection[right]!==q.origin)continue;
    const later=cases[i+1]?.level===t.level?data[i+1]:null;
    const corroborated=!!later&&later.before[left]===q.end&&later.before[right]===q.origin;
    exchanges.push({at:t.at,level:t.level,left,right,judgment:t.judgment,
      measured:!!t.checked,corroborated});
  }
  // A local agreement is not evidence for the whole teacher forecast.
  // No teacher trace identifies an uncertainty premium. The proposed
  // explanation for which bearer to prefer is a human generalization.
  assert(exchanges.some(v=>v.corroborated&&v.judgment==='confirmed'));
  assert(exchanges.some(v=>v.judgment==='refuted'));
  const lessons=clauses([...base.map(t=>[t.proposition.kind,t.proposition.proposal]),
    ['reliability','compare']]);
  return {lessons,result:{input,withdrawal,exchanges,hash:digest(lessons),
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
  console.log(result.hash,result.bytes,result.exchanges.length);
}
