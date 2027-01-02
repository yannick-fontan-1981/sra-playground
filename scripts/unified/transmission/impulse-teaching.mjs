// Instructor evidence for a proposed family of interventions. The
// inventory is an examiner input. It does not enter the pupil's room.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {existsSync} from 'node:fs';
import {digest,read,save} from '../harness.mjs';
import {originals,auditSources,physical} from './faculty.mjs';
import {transcriptions} from './transcriptions.mjs';
import {clauses} from '../../../src/gsa/knowledge/common/extended-lessons.mjs';

const roster=['AS66'];
export const asset='docs/unified/evidence/U890a-impulses.json.gz';
export const target='docs/unified/instruction/impulses.json';
export function derive(sources){
  const [t]=auditSources(sources,roster);
  const {questions}=sources[0],cases=[];
  for(const [i,s]of t.forecasts.entries()){
    const r=questions[i].inference;
    assert.equal(r.law,'field');
    assert.equal(s.relation,'field');
    const end=s.level!==t.forecasts[i+1]?.level;
    assert.equal(end,r.terminal);
    assert.equal(r.observed.length,r.projection.length);
    const next=end?null:questions[i+1].inference;
    if(next)assert.deepEqual(r.projection,next.observed);
    const {settle,wrap,autonomous,transmit}=r.hypothesis;
    cases.push({at:s.at,level:s.level,end,expected:r.projection.length,
      compatible:r.reached,settle,wrap,autonomous,transmit,
      stylesChanged:r.observed.some(([p,c],j)=>c!==r.projection[j][1]),
      clockMoved:next?digest(r.clocks)!==digest(next.clocks):null,
      separated:r.tests?.C13?.toggled??[],size:r.shape,unit:r.scale,checked:!!next,
      predictions:s.claim.outcome});
  }
  assert(cases.some(v=>v.stylesChanged)&&cases.some(v=>v.clockMoved)&&
    cases.some(v=>v.expected>1)&&cases.some(v=>v.separated.includes('wrap')));
  const lessons=clauses([...transcriptions.map(t=>[t.proposition.kind,t.proposition.proposal]),
    ['reception','enclose'],['cadence','nested']]);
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
