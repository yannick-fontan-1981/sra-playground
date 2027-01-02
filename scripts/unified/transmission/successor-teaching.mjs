// Instructor evidence for a proposed family of interventions. The
// inventory is an examiner input. It does not enter the pupil's room.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {existsSync} from 'node:fs';
import {digest,read,save} from '../harness.mjs';
import {originals,auditSources,physical} from './faculty.mjs';
import {collections} from './collections.mjs';
import {clauses} from '../../../src/gsa/knowledge/common/extended-lessons.mjs';

const roster=['LS19'];
export const asset='docs/unified/evidence/U898a-successors.json.gz';
export const target='docs/unified/instruction/successors.json';

export function derive(sources){
  const [t]=auditSources(sources,roster);
  const {questions}=sources[0],cases=[];
  for(const [i,f]of t.forecasts.entries()){
    const q=questions[i],v=q.calculation,d=q.discovery;
    const row={at:f.at,level:f.level,relation:f.relation,judgment:f.claim.outcome};
    if(f.relation==='transformation'){
      assert(v.before&&v.want);
      const immediate=v.contacts.filter(t=>t.after===1);
      const future=v.contacts.filter(t=>t.after>1);
      row.contacts=immediate.map(t=>[t.role,t.method]);
      row.following=future.length;
      row.stock=v.provisions.filter(t=>t.after===1).length;
      row.anticipation=v.provisions.length;
      row.difference=v.before!==v.want;
      row.checked=true;
    }else if(f.relation==='discovery'){
      assert(d.expected>0&&d.cells>0);
      row.visible=d.cells;row.expected=d.expected;
      row.support=d.support;row.contrary=d.contrary;
    }else assert(['contact','response'].includes(f.relation));
    cases.push(row);
  }
  const withdrawal=Object.fromEntries(t.groups.map(q=>[q.relation,q.withdrawal]));
  assert(withdrawal.transformation.lost>0&&withdrawal.discovery.lost>0);
  const methods=new Set(cases.flatMap(t=>t.contacts?.map(v=>v[1])??[]));
  for(const method of ['test','analogy','symmetry','substitution'])assert(methods.has(method));
  assert(cases.some(t=>t.stock));
  const lessons=clauses([...collections.map(t=>[t.proposition.kind,t.proposition.proposal]),
    ['alteration','successors'],['replenishment','segments']]);
  return {lessons,result:{cases,baseline:t.k,reference:t.h,withdrawal,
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
