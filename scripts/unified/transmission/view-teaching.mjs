// Instructor evidence for a proposed family of interventions. The
// inventory is an examiner input. It does not enter the pupil's room.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {existsSync} from 'node:fs';
import {digest,read,save} from '../harness.mjs';
import {originals,auditSources,physical} from './faculty.mjs';
import {durations} from './durations.mjs';
import {clauses} from '../../../src/gsa/knowledge/common/extended-lessons.mjs';

const roster=['REWI'];
export const asset='docs/unified/evidence/U895a-views.json.gz';
export const target='docs/unified/instruction/views.json';
export function derive(sources){
  const [t]=auditSources(sources,roster);
  const {questions}=sources[0],cases=[];
  for(const [i,s]of t.forecasts.entries()){
    const r=questions[i].course;
    assert.equal(r.law,'exemplar');
    assert.equal(s.relation,'itinerary');
    const end=s.level!==t.forecasts[i+1]?.level;
    assert.equal(end,r.mode==='match');
    if(r.mode==='observe'){
      assert(r.prediction.restores);
      assert.equal(questions[i+1].course.mode,'recall');
      cases.push({at:s.at,level:s.level,operation:r.mode,restored:r.prediction.restores,
        report:s.claim.outcome});
      continue;
    }
    const {identity,seen}=r;
    assert.equal(seen,identity.near.length);
    assert.equal(identity.coordinates.length,1);
    const [[j,x,y]]=identity.coordinates;
    const match=identity.near[j];
    assert.equal(match.distance,0);
    assert(identity.near.every((q,i)=>i===j||q.distance>0));
    if(end){
      assert.equal(s.claim.outcome,'credit');
      assert.deepEqual([r.to[0],r.to[1]],[x,y]);
    }else{
      assert.deepEqual(r.to,match.slot);
      assert.deepEqual(questions[i+1].course.identity,identity);
    }
    cases.push({at:s.at,level:s.level,end,operation:r.mode,checked:true,seen,
      inspected:identity.examined,margin:Math.min(...identity.near.filter(q=>q!==match).map(q=>q.distance)),
      report:s.claim.outcome});
  }
  assert(cases.some(s=>s.margin===1));
  const lessons=clauses([...durations.map(t=>[t.proposition.kind,t.proposition.proposal]),
    ['parallelView','sample']]);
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
