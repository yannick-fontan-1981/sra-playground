// Instructor evidence for a proposed family of interventions. The
// inventory is an examiner input. It does not enter the pupil's room.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {existsSync} from 'node:fs';
import {digest,read,save} from '../harness.mjs';
import {originals,auditSources,physical} from './faculty.mjs';
import {supply} from './supply.mjs';
import {clauses} from '../../../src/gsa/knowledge/common/extended-lessons.mjs';

const roster=['STCK'];
export const asset='docs/unified/evidence/U882a-series.json.gz';
export const target='docs/unified/instruction/series.json';
export function derive(sources){
  const [t]=auditSources(sources,roster);
  const {questions}=sources[0],cases=[];
  for(const [i,s]of t.forecasts.entries()){
    const item=questions[i].inference;
    const credit=s.level!==t.forecasts[i+1]?.level;
    assert.equal(item.law,s.relation);
    assert.equal(item.terminal,credit);
    const register=item.register?.before;
    if(register)assert.deepEqual(register.panel,register.body);
    const end=!!item.execution;
    const rival=item.contrasts.map(c=>({role:c.role,possibleCredit:c.outcomes.some(t=>t.credit)}));
    const offset=s.claim.claims.filter(t=>t.relation==='addressed-change');
    const projected=s.claim.claims.filter(t=>t.relation==='seriesForecast');
    cases.push({at:s.at,level:s.level,phase:item.phase,credit,
      series:projected.length,wrong:projected.filter(t=>t.matched===false).length,
      divergentPoint:offset.some(t=>t.matched===false),measuredPair:!!register,
      execution:end,passive:item.bindings.some(t=>t.passive),
      decisiveAtCredit:credit?rival.filter(t=>!t.possibleCredit).map(t=>t.role):null,
      compatibleAtCredit:credit?rival.filter(t=>t.possibleCredit).map(t=>t.role):null});
  }
  assert(cases.some(t=>t.divergentPoint&&t.series>0));
  assert(cases.some(t=>t.passive));
  assert(cases.some(t=>t.decisiveAtCredit?.length));
  assert(cases.some(t=>t.compatibleAtCredit?.length));
  const lessons=clauses([...supply.map(t=>[t.proposition.kind,t.proposition.proposal]),
    ['reciprocity','common'],['contact','erode'],['contact','displace']]);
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
  console.log(result.hash,result.bytes,result.cases.length,result.cases.filter(t=>t.execution).length);
}
