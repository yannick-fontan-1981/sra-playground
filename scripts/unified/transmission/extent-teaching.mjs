// Examiner. Verify the historical context of a proposed lesson. Only
// canonical declarations are available to the independent student.
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {digest,read,save} from '../harness.mjs';
import {inventory,path} from './itinerary-faculty.mjs';
import {resources} from './resources.mjs';
import {clauses} from '../../../src/gsa/knowledge/common/extended-lessons.mjs';

export const target='docs/unified/instruction/extent.json';
const asset='docs/unified/evidence/U870a-extent.json.gz';
export function derive({sources,measured}){
  const dossier=inventory(sources);
  const cases=dossier.map(({code,h,k,groups,underlying},i)=>{
    const {law,all}=underlying;
    const events=measured[i];
    assert.equal(events.hash,h.hash);
    const reports=events.events.filter(v=>!v.credit&&v.targets);
    const sessions=all.filter((v,j)=>v.level!==all[j-1]?.level).map(v=>
      ({at:v.at,dimensions:v.dimensions??null,supply:v.total??null,groups:v.paths??null}));
    return {code,h,k,law,sessions,
      observed:reports.filter(t=>t.targets===t.changed).length,proposed:reports.length,
      loss:groups.find(t=>t.relation==='itinerary')?.withdrawal?.lost??null};
  });
  assert(cases.some(t=>!t.observed&&t.loss>0));
  assert(cases.some(t=>t.loss>0&&t.observed>0&&t.proposed===t.observed&&
    new Set(t.sessions.map(v=>v.groups)).size>1));
  const lessons=clauses([...resources.map(t=>[t.proposition.kind,t.proposition.proposal]),
    ['projection','joint'],['extent','rooted']]);
  return {lessons,result:{origin:'explicit',cases,hash:digest(lessons),
    bytes:Buffer.byteLength(JSON.stringify(lessons))}};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const t=performance.now(),{lessons,result}=derive(read(path)),ms=performance.now()-t;
  if(process.argv.includes('--write')){
    assert(!existsSync(target)&&!existsSync(asset));
    save(target,lessons);save(asset,{ms,result});
  }
  assert.deepEqual(read(target),lessons);assert.deepEqual(read(asset).result,result);
  console.log(result.hash,result.bytes,result.cases.map(t=>[t.code,t.observed,t.loss]));
}
