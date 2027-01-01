// Examiner only. The readings that motivate each claim stay with the
// teacher. A reader receives neither the order nor the examples.
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {read,save,digest} from '../harness.mjs';
import {path,inspect} from './linked-faculty.mjs';
import {relays} from './relays.mjs';
import {clauses} from '../../../src/gsa/knowledge/common/extended-lessons.mjs';

export const addition='docs/unified/instruction/classes.json';
export const evidence='docs/unified/evidence/U862a-relations.json.gz';
export function extractClasses(sources){
  const list=inspect(sources),cases=[];
  for(const [s,{code,forecasts}]of list.entries()){
    const readings=[];
    for(const [i,f]of forecasts.entries()){
      const q=sources[s].questions[i].classification;
      if(!q?.stable||!q.examples?.length||!q.claim?.program)continue;
      const here=f.claim.claims.find(t=>t.relation==='furtherExample');
      const levels=new Set(q.examples.map(t=>t.label));
      const fields=Object.keys(q.query.fields).filter(k=>q.examples.every(t=>Object.hasOwn(t.fields,k)));
      readings.push({at:f.at,level:f.level,groups:levels.size,basis:q.examples.length,
        identifiable:fields.length>0,addressed:levels.has(q.claim.label),
        compound:q.claim.program.tests.length>1,subclaim:here?.matched,whole:f.claim.outcome});
    }
    cases.push({code,readings});
  }
  assert(cases.some(c=>!c.readings.length));
  assert(cases.some(c=>c.readings.some(t=>t.groups>1&&t.identifiable&&t.addressed&&t.subclaim)&&
    c.readings.some(t=>t.compound)));
  // Explicit developer conversion. No threshold, example, outcome,
  // descriptor name, action, code, order or count enters the lesson.
  const lessons=clauses([...relays.map(t=>[t.proposition.kind,t.proposition.proposal]),
    ['distinction','derive'],['designation','correspond']]);
  return {cases,lessons,source:digest(sources),previous:digest(relays),
    bytes:Buffer.byteLength(JSON.stringify(lessons)),checksum:digest(lessons),
    derivation:'conversion-by-developer'};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const {sources}=read(path);
  const before=performance.now(),cpu=process.cpuUsage();
  const {lessons,...result}=extractClasses(sources);
  const duration=performance.now()-before,spent=process.cpuUsage(cpu);
  if(process.argv[2]==='--write'){
    assert(!existsSync(evidence)&&!existsSync(addition));
    save(evidence,{result,duration,cpuUs:spent.user+spent.system});
    save(addition,lessons);
  }
  assert.deepEqual(read(evidence).result,result);
  assert.deepEqual(read(addition),lessons);
  console.log(result.checksum,result.bytes,duration,result.cases.map(t=>[t.code,t.readings.length]));
}
