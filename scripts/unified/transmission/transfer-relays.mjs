// Examiner only. The readings that motivate each claim stay with the
// teacher. A reader receives neither the order nor the examples.
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {read,save,digest} from '../harness.mjs';
import {path,inspect} from './linked-faculty.mjs';
import {visibility} from './visibility.mjs';
import {clauses} from '../../../src/gsa/knowledge/common/extended-lessons.mjs';

export const addition='docs/unified/instruction/relays.json';
export const evidence='docs/unified/evidence/U858a-relations.json.gz';
export function extractRelays(sources){
  const list=inspect(sources),cases=[];
  for(const [s,{code,forecasts}]of list.entries()){
    const readings=[];
    for(const [i,f]of forecasts.entries()){
      const q=sources[s].questions[i],network=q.course?.network;
      if(!network?.wires||!network.next?.outputs||!network.causes?.length)continue;
      const {ambiguous,reused,next,causes}=network;
      const after=forecasts[i+1]?.level===f.level?sources[s].questions[i+1].course?.network:null;
      const dropped=after?ambiguous-after.ambiguous:null;
      const count=causes.filter(t=>t.tuple?.length>1&&t.laws?.some(k=>
        /^(?:!)?(once|all|some|atLeast|exactly)/.test(k))).length;
      readings.push({at:f.at,level:f.level,ambiguous,reused,dropped,count,
        partial:next.outputs.some(v=>v>0&&v<1),joint:f.claim.outcome});
    }
    cases.push({code,readings});
  }
  assert(cases.some(c=>!c.readings.length));
  assert(cases.some(c=>c.readings.some(t=>t.dropped>0&&t.partial)&&
    c.readings.some(t=>t.count>0&&t.reused>0)));
  const lessons=clauses([...visibility.map(t=>[t.proposition.kind,t.proposition.proposal]),
    ['coupling','realign'],['dependence','exchangeable']]);
  return {cases,lessons,source:digest(sources),previous:digest(visibility),
    bytes:Buffer.byteLength(JSON.stringify(lessons)),checksum:digest(lessons),
    derivation:'conversion-by-developer'};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const {sources}=read(path);
  const before=performance.now(),cpu=process.cpuUsage();
  const {lessons,...result}=extractRelays(sources);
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
