// Instructor evidence for a proposed family of interventions. The
// inventory is an examiner input. It does not enter the pupil's room.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {existsSync} from 'node:fs';
import {digest,read,save} from '../harness.mjs';
import {originals,auditSources,physical} from './faculty.mjs';
import {sequence} from './sequence.mjs';
import {clauses} from '../../../src/gsa/knowledge/common/extended-lessons.mjs';

const roster=['RLAI'];
export const asset='docs/unified/evidence/U876a-supply.json.gz';
export const target='docs/unified/instruction/supply.json';
export function derive(sources){
  const [t]=auditSources(sources,roster);
  const {questions}=sources[0],cases=[];
  for(const [i,s] of t.forecasts.entries()){
    const [view]=questions[i].inventory;
    const next=t.forecasts[i+1];
    const credit=next?.level!==s.level;
    const reading=credit?null:questions[i+1].inventory[0].values;
    const classes=new Map();
    for(const [condition,effect] of view.tests){
      const name=effect.join(',');
      if(!classes.has(name))classes.set(name,[]);
      classes.get(name).push(condition);
    }
    const remaining=reading?classes.get(reading.join(',')):null;
    if(reading)assert(remaining?.length);
    cases.push({at:s.at,level:s.level,credit,readings:view.values,choices:view.tests.length,
      classes:classes.size,after:reading,
      different:remaining?new Set(remaining.map(a=>a[0])).size:null,
      excluded:remaining?view.tests.length-remaining.length:null});
  }
  assert(cases.some(c=>c.classes>1&&c.different===1));
  assert(cases.some(c=>c.classes===1&&c.different>1));
  // This translation is explicit. Neither proposal is an induction.
  const lessons=clauses([...sequence.map(s=>[s.proposition.kind,s.proposition.proposal]),
    ['faceting','parallel'],['persistence','guarded']]);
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
  console.log(result.hash,result.bytes,result.cases.filter(t=>!t.credit).length,
    result.cases.filter(t=>t.excluded).length,result.cases.filter(t=>t.different>1).length);
}
