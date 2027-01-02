// Instructor evidence for a proposed family of interventions. The
// inventory is an examiner input. It does not enter the pupil's room.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {existsSync} from 'node:fs';
import {digest,read,save} from '../harness.mjs';
import {originals,auditSources,physical} from './faculty.mjs';
import {series} from './series.mjs';
import {clauses} from '../../../src/gsa/knowledge/common/extended-lessons.mjs';

const roster=['DAME'];
export const asset='docs/unified/evidence/U884a-cohorts.json.gz';
export const target='docs/unified/instruction/cohorts.json';
export function derive(sources){
  const [t]=auditSources(sources,roster);
  const {questions}=sources[0],cases=[];
  for(const [i,s]of t.forecasts.entries()){
    const e=questions[i].inference;
    assert.equal(e.law,s.relation);
    const end=s.level!==t.forecasts[i+1]?.level;
    assert.equal(end,e.terminal);
    const movement=e.phase==='displacement';
    assert(movement||e.phase==='selection');
    assert.equal(e.after,e.before-Number(movement));
    assert(e.population.exact?.length||e.population.every!=null);
    const first=e.path[0];
    if(!end){
      assert.equal(e.forecast.occupied.length,e.after);
      assert.equal(e.after,questions[i+1].inference.before);
    }
    const departures=s.claim.claims.filter(t=>t.relation==='addressed-change');
    cases.push({at:s.at,level:s.level,phase:e.phase,end,count:e.before,after:e.after,
      different:movement&&first.choice.join()!==first.arrival.join(),
      extended:movement&&first.extended,exact:!!e.population.exact?.length,
      placeRefuted:departures.some(t=>t.matched===false)});
  }
  assert(cases.some(t=>t.different)&&cases.some(t=>t.extended));
  assert(cases.some(t=>t.exact)&&cases.some(t=>!t.exact)&&cases.some(t=>t.placeRefuted));
  const lessons=clauses([...series.map(t=>[t.proposition.kind,t.proposition.proposal]),
    ['inventory','conform'],['passage','through'],['impression','receive']]);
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
  console.log(result.hash,result.bytes,result.cases.length,result.cases.filter(t=>t.different).length);
}
