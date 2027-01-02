// Instructor evidence for a proposed family of interventions. The
// inventory is an examiner input. It does not enter the pupil's room.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {existsSync} from 'node:fs';
import {digest,read,save} from '../harness.mjs';
import {originals,auditSources,physical} from './faculty.mjs';
import {addresses} from './addresses.mjs';
import {clauses} from '../../../src/gsa/knowledge/common/extended-lessons.mjs';

const roster=['FITE'];
export const asset='docs/unified/evidence/U893a-durations.json.gz';
export const target='docs/unified/instruction/durations.json';
export function derive(sources){
  const [t]=auditSources(sources,roster);
  const {questions}=sources[0],cases=[];
  for(const [i,s]of t.forecasts.entries()){
    const r=questions[i]?.inference;
    if(!r){
      assert.equal(s.claim.host,'undo');
      assert.equal(s.claim.outcome,'restored');
      assert.equal(s.after,t.forecasts[i-2]?.after);
      cases.push({at:s.at,level:s.level,host:s.claim.host});
      continue;
    }
    assert.equal(r.law,'endurance');
    assert.equal(s.relation,r.law);
    const end=s.level!==t.forecasts[i+1]?.level;
    const next=end?null:questions[i+1]?.inference;
    assert(r.route.length&&r.remaining>=1&&r.reserve>=1);
    const change=!!next&&r.mode!==next.mode;
    if(next){
      assert.equal(next.remaining,r.remaining-1);
      if(change)assert(next.reserve<r.reserve);
    }
    if(end)assert.equal(r.remaining,1);
    cases.push({at:s.at,level:s.level,end,checked:!!next,anticipated:!!r.terminal,
      projected:r.route.length,offers:r.alternatives.length,counter:r.remaining,stock:r.reserve,
      change,range:r.span,report:s.claim.outcome});
  }
  assert(cases.some(t=>t.change)&&cases.some(t=>t.range>1)&&cases.some(t=>t.host));
  const lessons=clauses([...addresses.map(t=>[t.proposition.kind,t.proposition.proposal]),
    ['duration','continue'],['exposure','approach']]);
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
