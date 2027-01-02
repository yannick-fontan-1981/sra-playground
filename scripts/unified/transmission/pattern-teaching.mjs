// Instructor evidence for a proposed family of interventions. The
// inventory is an examiner input. It does not enter the pupil's room.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {existsSync} from 'node:fs';
import {digest,read,save} from '../harness.mjs';
import {originals,auditSources,physical} from './faculty.mjs';
import {cohorts} from './cohorts.mjs';
import {clauses} from '../../../src/gsa/knowledge/common/extended-lessons.mjs';

const roster=['CONN'];
export const asset='docs/unified/evidence/U886a-patterns.json.gz';
export const target='docs/unified/instruction/patterns.json';
export function derive(sources){
  const [t]=auditSources(sources,roster);
  const {questions}=sources[0],cases=[];
  for(const [i,s]of t.forecasts.entries()){
    const e=questions[i].inference;
    assert.equal(s.relation,'occupation');
    assert.equal(e.law,'occupy');
    const end=s.level!==t.forecasts[i+1]?.level;
    assert.equal(end,e.terminal);
    const observed=key=>s.claim.claims.find(w=>w.relation===key);
    const self=observed('retainedPlacement'),reply=observed('followingPlacement');
    if(!end)assert(self?.matched&&reply?.matched);
    cases.push({at:s.at,level:s.level,end,groups:e.open,ready:e.ready,thresholdChange:e.stretch,
      shapes:e.shapes.length,ordered:!!e.gravity,reply:reply?.actual??null,
      otherClaim:s.claim.outcome,projected:e.reactionPlan.reused});
  }
  assert(cases.every(t=>t.ordered&&t.thresholdChange>0));
  assert(cases.some(t=>t.groups>1)&&cases.some(t=>t.projected));
  assert(cases.some(t=>t.reply===0)&&cases.some(t=>t.reply===1));
  const lessons=clauses([...cohorts.map(t=>[t.proposition.kind,t.proposition.proposal]),
    ['progression','extend'],['support','prefix']]);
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
  console.log(result.hash,result.bytes,result.cases.length,result.cases.filter(t=>t.projected).length);
}
