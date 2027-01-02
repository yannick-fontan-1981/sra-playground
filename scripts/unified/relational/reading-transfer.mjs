// C, new processes. Send only a version space of symbolic rules
// and an unrelated supply problem. No original signal or checkpoint.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {existsSync} from 'node:fs';
import {digest,read,save} from '../harness.mjs';
import {version} from './contrast-school.mjs';
import {leased} from './sealed-room.mjs';
import {population} from './measurement-series.mjs';
import {families} from './measurement-school.mjs';
import {bundle,settings} from './reading-controls.mjs';
import {input} from './measurement-transfer.mjs';

export async function transfer(plans){
  const b=bundle(),data=population();
  assert.equal(plans.revision,version());
  assert.deepEqual(plans.manifest,b.manifest);
  const runs={};
  for(const arm of Object.keys(settings)){
    const items=plans.runs[arm].result;
    assert.equal(items.length,families.length*data.length);
    runs[arm]=await leased(b,{mode:'reuse'},async worker=>{
      const episodes=[];
      for(const [i,r]of items.entries()){
        const task=data[i%data.length];
        const next=await worker.send(input(task,r,'next'));
        const opposite=await worker.send(input(task,r,'opposite'));
        episodes.push({next,opposite});
      }
      return episodes;
    });
  }
  return {revision:version(),manifest:b.manifest,input:digest(plans),runs};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [out,path]=process.argv.slice(2);
  assert(out&&path&&!existsSync(out));
  const q=await transfer(read(path));
  save(out,q);
  assert.equal(digest(read(out)),digest(q));
  console.log(q.revision,q.manifest.seal,q.runs.stable.result.length,digest(q));
}
