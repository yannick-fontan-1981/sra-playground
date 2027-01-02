// Instructor evidence for a proposed family of interventions. The
// inventory is an examiner input. It does not enter the pupil's room.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {existsSync,readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {digest,read,save} from '../harness.mjs';
import {originals,auditSources,physical} from './faculty.mjs';
import {successors} from './successors.mjs';
import {clauses} from '../../../src/gsa/knowledge/common/extended-lessons.mjs';

const roster=['SS18'];
export const asset='docs/unified/evidence/U900a-attainment.json.gz';
export const target='docs/unified/instruction/attainment.json';

export function derive(sources){
  const [t]=auditSources(sources,roster);
  const {questions}=sources[0],cases=[];
  const routes=readFileSync('src/gsa/factors/routes.mjs','utf8').replaceAll('\r\n','\n');
  const fingerprint=createHash('sha256').update(routes).digest('hex');
  assert.equal(fingerprint,'76f72ee2b25cc1ad5ad769920142874e398deb37b575e975d9859a8a2f9acb4b');
  assert(routes.includes('if(g.sites.includes(a))cost-=scale;'));
  for(const [i,f]of t.forecasts.entries()){
    const v=questions[i].inference;
    assert.equal(f.relation,'relative');
    const row={at:f.at,level:f.level,relation:f.relation,judgment:f.claim.outcome,
      phase:v.phase,participants:v.roles,targets:v.targets,projected:!!v.projection};
    const next=t.forecasts[i+1];
    if(next?.level===f.level){
      const after=questions[i+1].inference.before;
      const diff=after.map((p,j)=>p-v.before[j]).filter(n=>n!==0);
      row.moved=diff.length;
      row.differences=new Set(diff).size;
      if(v.projection)row.checked=v.projection.every((p,j)=>p===after[j]);
    }
    cases.push(row);
  }
  const withdrawal=Object.fromEntries(t.groups.map(q=>[q.relation,q.withdrawal]));
  assert(withdrawal.relative.lost>0);
  assert(cases.some(t=>t.moved>1&&t.differences===1&&t.checked));
  assert(cases.some(t=>t.moved>1&&t.differences>1));
  assert(cases.some(t=>t.checked===false));
  // Manual translation. The historical operator's cost is attached to
  // coverage. A separate human proposal restricts its use to evidence of
  // interference. No numerical ordering, protected site or move is sent.
  const lessons=clauses([...successors.map(t=>[t.proposition.kind,t.proposition.proposal]),
    ['attainment','restorable']]);
  return {lessons,result:{cases,baseline:t.k,reference:t.h,withdrawal,fingerprint,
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
