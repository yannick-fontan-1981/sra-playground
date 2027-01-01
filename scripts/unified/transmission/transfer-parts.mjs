// Only the examiner reads these sources. An admitted relation does not
// specify an operator, command, order, region, palette or expected result.
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {read,save,digest} from '../harness.mjs';
import {path,inspect} from './linked-faculty.mjs';
import {classes} from './classes.mjs';
import {clauses} from '../../../src/gsa/knowledge/common/extended-lessons.mjs';
export const addition='docs/unified/instruction/relations.json';
export const evidence='docs/unified/evidence/U864a-coupling.json.gz';

export function extract(sources){
  const dossier=inspect(sources);
  const cases=dossier.map(({code,forecasts,groups,h,k},i)=>{
    const rows=[];
    for(const [j,f]of forecasts.entries()){
      const a=sources[i].questions[j]?.assignment;
      const effect=f.claim.claims.find(t=>t.relation==='jointAssignment');
      const setting=f.claim.claims.find(t=>t.relation==='currentSetting');
      if(!effect||!setting||!a?.examples?.length||!a.queries?.length)continue;
      const shared=Object.keys(a.queries[0].fields).filter(k=>
        [...a.examples,...a.queries].every(t=>Object.hasOwn(t.fields,k)));
      rows.push({at:f.at,level:f.level,reference:a.examples.length,subjects:a.queries.length,
        background:a.roles.includes('context'),interior:a.roles.includes('inside'),
        supports:shared.length,occluded:a.examples.filter(t=>t.implicit).length,
        change:a.path[0]?.mask?.length??0,setting:setting.matched,effect:effect.matched});
    }
    return {code,h,k,withdrawal:groups.find(t=>t.relation==='assignment')?.withdrawal??null,rows};
  });
  assert(cases.some(t=>!t.rows.length));
  assert(cases.some(t=>t.withdrawal?.lost>0&&t.rows.some(v=>v.occluded&&v.change>1&&
    v.supports&&v.effect&&v.setting)));
  // Hypotheses selected by the developer after studying both successes
  // and failures of the supplied comparison. No automatic extraction.
  const lessons=clauses([...classes.map(t=>[t.proposition.kind,t.proposition.proposal]),
    ['scope','parts'],['binding','retained'],['applicability','conditional']]);
  return {cases,lessons,bytes:Buffer.byteLength(JSON.stringify(lessons)),
    checksum:digest(lessons),origin:'explicit'};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const {sources}=read(path);
  const before=performance.now(),cpu=process.cpuUsage();
  const {lessons,...result}=extract(sources);
  const duration=performance.now()-before,spent=process.cpuUsage(cpu);
  if(process.argv[2]==='--write'){
    assert(!existsSync(evidence)&&!existsSync(addition));
    save(evidence,{result,duration,cpuUs:spent.user+spent.system});
    save(addition,lessons);
  }
  assert.deepEqual(read(evidence).result,result);
  assert.deepEqual(read(addition),lessons);
  console.log(result.checksum,result.bytes,duration,result.cases.map(t=>[t.code,t.rows.length]));
}
