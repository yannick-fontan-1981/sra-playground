// Instructor-room audit only. A correct local anticipation need not
// validate other claims carried by the very same proposal.
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {read,digest,save} from '../harness.mjs';
import {path,auditSources} from './faculty.mjs';
import {examine} from './transfer-properties.mjs';
import {clauses} from '../../../src/gsa/knowledge/common/extended-lessons.mjs';

export const addition='docs/unified/instruction/timing.json';
export const evidence='docs/unified/evidence/U856a-timing.json.gz';

export function extractTiming(sources){
  const list=auditSources(sources),cases=[];
  for(const [s,{code,forecasts}]of list.entries()){
    const aligned=[],open=[];
    const q=sources[s].questions;
    for(const [i,f] of forecasts.entries()){
      const a=q[i].calculation,b=q[i+1]?.calculation;
      if(!a||q[i].relation!=='transformation'||!b||q[i+1]?.relation!=='transformation'||
        f.level!==forecasts[i+1]?.level)continue;
      const claims=f.claim.claims??[];
      const meet=a.services?.interceptions?.filter(t=>t.event.type==='meet'&&t.event.i===1);
      const measured=claims.find(t=>t.relation==='interception'&&t.projection&&t.intended&&t.matched);
      if(measured&&meet?.some(t=>t.event.site===measured.actual.join(','))&&
        a.before&&b.before&&a.id===b.id&&a.before!==b.before)
        aligned.push({at:f.at,level:f.level,joint:f.claim.outcome});
      if(!claims.some(t=>t.relation==='intermediateArrival'&&t.matched&&t.intended&&t.actual===true))continue;
      if(a.display&&b.display&&a.target&&b.target&&digest(a.display)===digest(b.display)&&
        digest(a.target)!==digest(b.target))
        open.push({at:f.at,level:f.level,joint:f.claim.outcome});
    }
    cases.push({code,aligned,open});
  }
  assert(cases.some(t=>t.aligned.length));
  assert(cases.some(t=>t.open.length));
  const previous=examine(sources).lessons;
  const lessons=clauses([...previous.map(t=>[t.proposition.kind,t.proposition.proposal]),
    ['encounter','project'],['collection','separate']]);
  return {cases,lessons,source:digest(sources),previous:digest(previous),
    bytes:Buffer.byteLength(JSON.stringify(lessons)),checksum:digest(lessons),
    derivation:'conversion-by-developer'};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const {sources}=read(path);
  const before=performance.now(),cpu=process.cpuUsage();
  const {lessons,...result}=extractTiming(sources);
  const duration=performance.now()-before,spent=process.cpuUsage(cpu);
  if(process.argv[2]==='--write'){
    assert(!existsSync(evidence)&&!existsSync(addition));
    save(evidence,{result,duration,cpuUs:spent.user+spent.system});
    save(addition,lessons);
  }
  assert.deepEqual(read(evidence).result,result);
  assert.deepEqual(read(addition),lessons);
  console.log(result.checksum,result.bytes,duration,result.cases.map(t=>[t.code,t.aligned.length,t.open.length]));
}
