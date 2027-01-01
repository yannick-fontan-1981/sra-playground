// Examiner only. A common summary of proposed prefix transitions and
// the next actual state. Teacher commands and vocabulary stay here.
import {pathToFileURL} from 'node:url';
import {existsSync} from 'node:fs';
import assert from 'node:assert/strict';
import {digest,read,save} from '../harness.mjs';
import {inventory,path} from './itinerary-faculty.mjs';
import {extent} from './extent.mjs';
import {clauses} from '../../../src/gsa/knowledge/common/extended-lessons.mjs';

export const target='docs/unified/instruction/sequence.json';
export const asset='docs/unified/evidence/U874a-sequence.json.gz';
export function derive({sources,measured}){
  const seen=[];
  for(const [i,s]of inventory(sources).entries()){
    if(s.underlying.law!=='sharedPrefix')continue;
    const series=s.underlying.all,events=measured[i];
    assert.equal(events.hash,s.h.hash);
    const checks=[];
    for(const [j,t]of series.entries()){
      if(events.events[j].credit)continue;
      const row=series[j+1];
      assert.equal(row.level,t.level);
      assert.equal(t.chains,row.chains);
      const actual=row.active;
      const advance=actual.flatMap((v,k)=>v>t.active[k]?[k]:[]);
      const erasure=actual.flatMap((v,k)=>v<t.active[k]?[k]:[]);
      checks.push({at:t.at,n:t.chains,advance,erasure,
        matched:digest(actual)===digest(t.after),consistent:!erasure.length||advance.length>0});
    }
    const lost=s.groups.find(t=>t.relation==='itinerary')?.withdrawal?.lost;
    seen.push({code:s.code,h:s.h,k:s.k,lost,checks});
  }
  assert(seen.some(t=>t.lost>0&&t.checks.some(s=>!s.matched)&&
    t.checks.some(s=>s.advance.length>1&&s.erasure.length)));
  const lessons=clauses([...extent.map(t=>[t.proposition.kind,t.proposition.proposal]),
    ['succession','ordered'],['synchrony','common']]);
  return {lessons,result:{origin:'explicit',seen,hash:digest(lessons),
    bytes:Buffer.byteLength(JSON.stringify(lessons))}};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const mark=performance.now(),{lessons,result}=derive(read(path)),ms=performance.now()-mark;
  if(process.argv.includes('--write')){
    assert(!existsSync(target)&&!existsSync(asset));
    save(target,lessons);save(asset,{ms,result});
  }
  assert.deepEqual(read(target),lessons);assert.deepEqual(read(asset).result,result);
  console.log(result.hash,result.bytes,result.seen.map(t=>[t.code,t.checks.filter(c=>c.matched).length,
    t.checks.length,t.lost]));
}
