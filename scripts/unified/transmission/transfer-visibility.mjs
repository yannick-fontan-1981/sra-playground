// Examiner only. Separate the question of gaining a new view from
// persistence of its contents. This does not validate a cross-boundary
// memory. That is a separate mechanism belonging to the student.
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {read,digest,save} from '../harness.mjs';
import {path,auditSources} from './faculty.mjs';
import {extractTiming} from './transfer-timing.mjs';
import {clauses} from '../../../src/gsa/knowledge/common/extended-lessons.mjs';

export const addition='docs/unified/instruction/visibility.json';
export const evidence='docs/unified/evidence/U857a-visibility.json.gz';
export function extractVisibility(sources){
  const list=auditSources(sources),cases=[];
  for(const [s,{code,forecasts}]of list.entries()){
    const fresh=[],review=[];
    for(const [i,f]of forecasts.entries()){
      const q=sources[s].questions[i],a=q.calculation;
      const t=f.claim.claims?.find(x=>x.relation==='freshEvidence'&&x.intended&&x.projection);
      if(t&&q.relation==='discovery'&&q.discovery&&t.expect===true)
        fresh.push({at:f.at,level:f.level,matched:t.matched,joint:f.claim.outcome});
      if(q.relation!=='transformation'||!a?.recalled?.refs?.length||
        !a.missingView?.rivals?.includes('obscured')||!a.missingView.rivals.includes('obsolete'))continue;
      if(a.missingView.inspection?.choice)
        review.push({at:f.at,level:f.level,confirmed:f.comparison.agreement});
    }
    cases.push({code,fresh,review});
  }
  assert(cases.some(t=>t.fresh.some(q=>q.matched===true)&&t.fresh.some(q=>q.matched===false)&&
    t.review.some(q=>t.fresh.some(a=>a.at<q.at&&a.level===q.level))));
  const previous=extractTiming(sources).lessons;
  const lessons=clauses([...previous.map(t=>[t.proposition.kind,t.proposition.proposal]),['visibility','accumulate']]);
  return {cases,lessons,source:digest(sources),previous:digest(previous),
    bytes:Buffer.byteLength(JSON.stringify(lessons)),checksum:digest(lessons),
    derivation:'conversion-by-developer'};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const {sources}=read(path);
  const before=performance.now(),cpu=process.cpuUsage();
  const {lessons,...result}=extractVisibility(sources);
  const duration=performance.now()-before,spent=process.cpuUsage(cpu);
  if(process.argv[2]==='--write'){
    assert(!existsSync(evidence)&&!existsSync(addition));
    save(evidence,{result,duration,cpuUs:spent.user+spent.system});
    save(addition,lessons);
  }
  assert.deepEqual(read(evidence).result,result);
  assert.deepEqual(read(addition),lessons);
  console.log(result.checksum,result.bytes,duration,result.cases.map(t=>[t.code,t.fresh.length,t.review.length]));
}
