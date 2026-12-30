// Public prefixes first. The examiner provides the unordered pair only.
// All context is acquired by playing the original public path forwards.
import {join} from 'node:path';
import assert from 'node:assert/strict';
import {read,save,digest,evidence} from './harness.mjs';
import {MixedReader} from '../../src/gsa/factors/mixed-reader.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {successes} from './admitted-games.mjs';
import {questions} from './mixed-order.mjs';

const command=t=>({d:t.action,...t.point&&{p:[t.point.x,t.point.y]}});
export function inputs(examples){
  const indices=new Set(questions(examples)),reader=new MixedReader(),items=[];
  let s=scan(examples[0].view),episode=0;
  for(const [i,t]of examples.entries()){
    const act=command(t);
    if(indices.has(i)){
      const compare=reader.sample(s),other=command(examples[i+1]);
      const facts=compare(act,other);
      assert(facts);assert.deepEqual(facts,compare(other,act));
      items.push({i,episode,facts});
    }
    const n=examples[i+1]&&scan(examples[i+1].view);
    reader.observe(s,act,n,t.credit);
    if(t.credit)episode++;
    s=n;
  }
  return items;
}
export function gather(dir){
  const records=[];
  for(const code of successes){
    const data=read(join(dir,'U435-events',code+'.json.gz'));
    assert.equal(data.digest,digest(data.examples));
    if(!questions(data.examples).length)continue;
    const items=inputs(data.examples);
    records.push({code,hash:data.hash,items});
  }
  return records;
}
if(import.meta.main){
  const records=gather(process.argv[2]);
  const summary={protocol:digest(read(evidence+'U565a-protocol.json')),
    worlds:records.length,questions:records.flatMap(r=>r.items).length,proof:digest(records)};
  if(process.argv.includes('--save'))save(evidence+'U565c-circumstances.json.gz',{summary,records});
  console.log(summary);
}
