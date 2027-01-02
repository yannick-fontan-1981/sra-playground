// Instructor evidence for a proposed family of interventions. The
// inventory is an examiner input. It does not enter the pupil's room.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {existsSync} from 'node:fs';
import {digest,read,save} from '../harness.mjs';
import {originals,auditSources,physical} from './faculty.mjs';
import {impulses} from './impulses.mjs';
import {clauses} from '../../../src/gsa/knowledge/common/extended-lessons.mjs';

const roster=['DICO'];
export const asset='docs/unified/evidence/U891a-addresses.json.gz';
export const target='docs/unified/instruction/addresses.json';
export function derive(sources){
  const [t]=auditSources(sources,roster);
  const {questions}=sources[0],cases=[];
  for(const [i,s]of t.forecasts.entries()){
    const r=questions[i].inference;
    assert.equal(r.law,'diagnosis');
    assert.equal(s.relation,r.law);
    const end=s.level!==t.forecasts[i+1]?.level;
    const members=r.partition.flat(),offered=new Set(r.query);
    assert.equal(members.length,new Set(members).size);
    assert(r.query.every(i=>members.includes(i)));
    const kept=r.candidates.filter(i=>offered.has(i));
    const next=end?null:questions[i+1].inference;
    const focus=r.phase==='refine';
    if(focus){
      assert(!end);
      assert.deepEqual(next.candidates,r.candidates);
      assert.deepEqual(new Set(next.partition.flat()),offered);
    }else{
      assert.equal(r.phase,'intervene');
      if(next){
        const complement=r.candidates.filter(i=>!offered.has(i));
        assert([kept,complement].some(k=>digest(k)===digest(next.candidates)));
      }
    }
    cases.push({at:s.at,level:s.level,end,focus,checked:!!next,anticipated:!!r.terminal,
      address:members.length,candidates:r.candidates.length,extent:offered.size,
      reduction:next?r.candidates.length-next.candidates.length:null,report:s.claim.outcome});
  }
  assert(cases.some(t=>t.focus)&&cases.some(t=>t.reduction>0)&&cases.some(t=>t.end&&!t.anticipated));
  const lessons=clauses([...impulses.map(t=>[t.proposition.kind,t.proposition.proposal]),
    ['receptionWindow','witnesses'],['addressing','nested'],['neighborhood','surround']]);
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
