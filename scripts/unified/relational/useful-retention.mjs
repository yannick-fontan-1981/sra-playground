// Sealed acquisition is over before renewal. Only the retained terms
// cross. No source, probe, ordering or reply can be supplied on restart.
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {population,version} from './contrast-school.mjs';
import {samples} from './service-trials.mjs';
import {cases,renewal} from './conditional-stocks.mjs';
import {settings,pupil,send,verify} from './useful-missions.mjs';
import {leased} from './sealed-room.mjs';
import {digest,read,save} from '../harness.mjs';

export const courses=['none','purpose','unfocused','double'];
export const isolated={max:0};
export function review(training){
  const data=cases(),roster=population(),requests=[];
  assert.deepEqual(training.manifest,pupil().manifest);
  assert.equal(training.trials.length,data.length);
  for(const [i,tests]of data.entries()){
    const log=training.trials[i],{memory}=roster[i];
    assert.equal(log.prior,digest(memory));
    assert.equal(log.batch,digest(samples(tests)));
    assert.deepEqual(Object.keys(log.runs).sort(),Object.keys(settings).sort());
    for(const [arm,t]of Object.entries(log.runs)){
      assert.equal(t.result.length,tests.length);
      for(const [j,records]of t.result.entries()){
        const source=tests[j];
        const result=verify(source,memory,records,settings[arm]);
        if(!source.part||!courses.includes(arm))continue;
        for(const direction of [false,true]){
          const test=renewal(source,direction);
          assert.notEqual(digest(test.sample),digest(source.sample));
          requests.push({i,j,arm,test,direction,memory:result.memory});
        }
      }
    }
  }
  assert.equal(requests.length,384);
  return requests;
}

export async function repeat(training){
  assert.equal(training.revision,version());
  const requests=review(training),bundle=pupil();
  const episodes=[];
  // Reinstantiate the process even for an otherwise identical request.
  for(const entry of requests){
    const {test,memory}=entry;
    const [sample]=samples([test]);
    const run=await leased(bundle,{control:isolated},async reader=>{
      const records=await send(reader,sample,memory,null,isolated);
      verify(test,memory,records,isolated);
      assert.deepEqual(records[0].result.memory,memory);
      return records;
    });
    episodes.push({source:digest(memory),input:digest(sample),...run});
  }
  return {predecessor:digest(training),revision:version(),manifest:bundle.manifest,episodes};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [output,source]=process.argv.slice(2);
  assert(output&&source&&!existsSync(output));
  const data=await repeat(read(source));
  save(output,data);
  assert.equal(digest(read(output)),digest(data));
  console.log(data.revision,data.manifest.seal,digest(data));
}
