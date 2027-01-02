// Instructor evidence for a proposed family of interventions. The
// inventory is an examiner input. It does not enter the pupil's room.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {existsSync} from 'node:fs';
import {digest,read,save} from '../harness.mjs';
import {originals,auditSources,physical} from './faculty.mjs';
import {patterns} from './patterns.mjs';
import {clauses} from '../../../src/gsa/knowledge/common/extended-lessons.mjs';

const roster=['SC25'];
export const asset='docs/unified/evidence/U888a-transcriptions.json.gz';
export const target='docs/unified/instruction/transcriptions.json';
export function derive(sources){
  const [t]=auditSources(sources,roster);
  const {questions}=sources[0],cases=[];
  for(const [i,s]of t.forecasts.entries()){
    const e=questions[i].inference;
    assert.equal(e.law,'diagram');
    assert.equal(s.relation,'diagram');
    const end=s.level!==t.forecasts[i+1]?.level;
    assert.equal(end,e.terminal);
    const response=end?undefined:questions[i+1].inference.last;
    const trial=e.phase==='apply';
    if(trial)assert(response?.cleared&&response.learned?.effect);
    cases.push({at:s.at,level:s.level,end,phase:e.phase,form:e.form??null,
      same:response?.ok??null,received:trial?response.learned.effect:null,
      receipt:response?.after??null,syllables:trial?e.registered.length+1:null,
      predictions:s.claim.outcome});
  }
  const effects=cases.filter(t=>t.received);
  const reacted=new Map();
  for(const r of effects){
    if(reacted.has(r.form))assert.equal(reacted.get(r.form),r.received);
    reacted.set(r.form,r.received);
  }
  assert(reacted.size>1&&effects.length>reacted.size&&effects.every(t=>t.syllables>1));
  assert(cases.some(t=>t.phase==='write'&&t.same===false));
  const lessons=clauses([...patterns.map(t=>[t.proposition.kind,t.proposition.proposal]),
    ['transcription','submit'],['transformation','recompose']]);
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
  console.log(result.hash,result.bytes,result.cases.length,result.cases.filter(t=>t.received).length);
}
