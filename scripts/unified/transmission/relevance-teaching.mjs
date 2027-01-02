import {pathToFileURL} from 'node:url';
import {existsSync} from 'node:fs';
import assert from 'node:assert/strict';
import {digest,read,save} from '../harness.mjs';
import {derive as previous} from './revival-teaching.mjs';
import {clauses} from '../../../src/gsa/knowledge/common/extended-lessons.mjs';

export const output='docs/unified/evidence/U913a-relevance.json.gz';
export const target='docs/unified/instruction/relevance.json';

// Isolated examiner. The new criterion was designed in response to
// conflicting outcomes on already exposed admissions. Do not export
// the comparisons, parameters, sources, commands or role assignments.
export function derive(){
  const {lessons:base,result:{input,withdrawal}}=previous();
  const a=read('docs/unified/evidence/U912b-growth.json.gz');
  const counts=a.links.filter(t=>t.test==='earlysimple'&&t.contrasts[0].arm==='combined').map(t=>({
    from:t.origin,where:t.target,link:t.id,delta:t.contrasts[0].delta,first:t.contrasts[0].first?.at??null}));
  assert.equal(counts.length,7);
  assert.deepEqual(counts.filter(t=>t.delta).map(t=>t.delta).sort((a,b)=>a-b),[-4,4]);
  const lessons=clauses([...base.map(t=>[t.proposition.kind,t.proposition.proposal]),['usefulness','relevance']]);
  return {lessons,result:{input,withdrawal,counts,previous:digest(a),
    hash:digest(lessons),bytes:Buffer.byteLength(JSON.stringify(lessons))}};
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
