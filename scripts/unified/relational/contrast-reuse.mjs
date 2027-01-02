// New process for every arm. Reuse the unchanged student of U883.
// Only the surviving terms can be restored, no questions or transcripts.
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {arms,checkInquiry,instructor,population,version} from './contrast-school.mjs';
import {leased} from './sealed-room.mjs';
import {build,samples,bill} from './service-trials.mjs';
import {rules} from './prior-receipts.mjs';
import {requests} from './contrast-targets.mjs';
import {recall} from '../../../src/gsa/knowledge/common/induce-services.mjs';
import {digest,read,save} from '../harness.mjs';

export function verifyQuestioning(record){
  const lessons=population(),terms=rules('maintain');
  assert.equal(record.sessions.length,lessons.length);
  assert.deepEqual(record.manifest,instructor().manifest);
  return lessons.map(({memory,b,exposure},i)=>{
    const s=record.sessions[i];
    assert.equal(s.source,exposure);
    assert.deepEqual(Object.keys(s.arms).sort(),Object.keys(arms).sort());
    const result=Object.fromEntries(Object.entries(s.arms).map(([n,r])=>
      [n,checkInquiry(memory,arms[n][0],terms[b],r.result)]));
    assert.deepEqual(result.prior,memory);
    assert.deepEqual(result.plain,result.discover);
    assert.deepEqual(result.reverse,result.discover);
    return result;
  });
}

export async function reuse(before){
  const record=read(before);
  assert.equal(record.revision,version());
  const applications=verifyQuestioning(record);
  const workbook=requests(),names=Object.keys(arms),reader=build();
  assert.equal(applications.length,workbook.length);
  const sessions=[];
  for(const [i,cases]of workbook.entries()){
    const batch=samples(cases),replies={};
    for(const name of names.slice(i%names.length).concat(names.slice(0,i%names.length))){
      const memory=recall(applications[i][name]);
      const cycle=await leased(reader,{control:{}},async r=>{
        const loaded=await r.send({memory});
        assert(loaded.result.ready);
        const decisions=[];
        for(const sample of batch){
          const answer=await r.send({sample});
          bill(answer.result.cost);
          decisions.push(answer);
        }
        return {loaded,decisions};
      });
      replies[name]={terms:digest(memory),...cycle};
    }
    sessions.push({batch:digest(batch),replies});
  }
  return {predecessor:digest(record),revision:version(),manifest:reader.manifest,sessions};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [out,before]=process.argv.slice(2);
  assert(out&&before&&!existsSync(out));
  const data=await reuse(before);
  save(out,data);
  assert.equal(digest(read(out)),digest(data));
  console.log(data.revision,data.manifest.seal,digest(data));
}
