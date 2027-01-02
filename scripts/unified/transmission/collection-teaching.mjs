// Instructor evidence for a proposed family of interventions. The
// inventory is an examiner input. It does not enter the pupil's room.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {existsSync} from 'node:fs';
import {digest,read,save} from '../harness.mjs';
import {originals,auditSources,physical} from './faculty.mjs';
import {views} from './views.mjs';
import {clauses} from '../../../src/gsa/knowledge/common/extended-lessons.mjs';

const roster=['MEMO'];
export const asset='docs/unified/evidence/U896a-collections.json.gz';
export const target='docs/unified/instruction/collections.json';
export function derive(sources){
  const [t]=auditSources(sources,roster);
  const {questions}=sources[0],cases=[];
  for(const [i,s]of t.forecasts.entries()){
    const r=questions[i].course;
    assert.equal(r.law,'antecedent');
    assert.equal(s.relation,'itinerary');
    assert.equal(r.to,r.start+1);
    const end=s.level!==t.forecasts[i+1]?.level;
    assert.equal(end,r.to===r.places);
    if(!end)assert.equal(questions[i+1].course.start,r.to);
    if(!r.start){
      assert.equal(r.displayed,1);
      cases.push({at:s.at,level:s.level,opening:true,report:s.claim.outcome});
      continue;
    }
    assert.equal(r.sources.length,1);
    assert.deepEqual(r.identity.common,[r.target]);
    const origin=r.sources[0],last=questions[i-1].course;
    assert.equal(origin.selected,JSON.stringify(last.scope)===JSON.stringify(origin.at));
    const changes=[];
    if(!origin.color)changes.push('colour');
    if(!origin.oriented)changes.push('orientation');
    if(origin.scale[0]!==origin.scale[1])changes.push('size');
    cases.push({at:s.at,level:s.level,checked:true,visible:r.displayed,emphasized:!!r.marked,
      lastSelected:origin.selected,changes,end,report:s.claim.outcome});
  }
  assert(cases.some(s=>s.changes?.length===3));
  const lessons=clauses([...views.map(t=>[t.proposition.kind,t.proposition.proposal]),
    ['recurringWitness','correspondence']]);
  return {lessons,result:{cases,baseline:t.k,reference:t.h,withdrawal:t.groups[0].withdrawal,
    hash:digest(lessons),bytes:Buffer.byteLength(JSON.stringify(lessons))}};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const root=process.argv[2],write=root&&root!=='--replay';
  if(write)assert(!existsSync(asset)&&!existsSync(target));
  const a=performance.now();
  const sources=write?originals(root,roster):read(asset).sources;
  const {lessons,result}=derive(sources),ms=performance.now()-a;
  if(root)await physical(roster);
  if(write){save(target,lessons);save(asset,{ms,result,sources})}
  assert.deepEqual(read(target),lessons);
  assert.deepEqual(read(asset).result,result);
  console.log(result.hash,result.bytes,result.cases.length,result.cases.filter(t=>t.checked).length);
}
