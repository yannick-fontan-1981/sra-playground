// Examiner only. Each setting has a single instructional history and a
// batch of new requests. Only an induced, validated version space may be
// transferred. There is no access to the source episodes in the reader.
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {execFileSync} from 'node:child_process';
import {room,leased} from './sealed-room.mjs';
import {limits} from '../../../src/gsa/knowledge/common/bounded-enquiry.mjs';
import {recall} from '../../../src/gsa/knowledge/common/induce-services.mjs';
import {syllabus} from './prior-receipts.mjs';
import {tasks} from './service-workshop.mjs';
import {digest,read,save} from '../harness.mjs';

export const build=()=>room('service-reader',[
  'bounded-enquiry','knowledge','service-domains','service-properties','affinity-inquiry',
  'generation','effect-properties','effect-methods','method-outlook','finite-allocations',
  'source-allocation','service-window','induce-services','support-channels','compose-services',
  'realize-services','service-session'
]);
export const policies={
  rich:{},inherited:{inherited:true},local:{direct:true},
  noCounts:{noAggregate:true},noSubstitution:{noSubstitution:true},noMajority:{noQuorum:true},
  replace:{naive:true},labels:{trustLabels:true},reverse:{reverse:true},cold:{}
};
export const group=cases=>Array.from(Map.groupBy(cases,(t)=>t.a+'/'+t.b).values());
export function bill(counter){
  assert(counter.peak<=32&&counter.branches<=counter.peak);
  assert.deepEqual(Object.keys(counter.spent),Object.keys(limits));
  for(const [k,n] of Object.entries(counter.spent))assert(Number.isSafeInteger(n)&&n>=0&&n<=limits[k],k);
}
const revision=()=>execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim();
export function samples(rows){
  return rows.map(t=>{
    const sample=structuredClone(t.sample);
    const raw=JSON.stringify(sample);
    assert(!/method|terms|state|profile|allocate|maintain|received|law|quota|identity|population|partner|answer|sequence|result|plan|choice|condition|proof|verdict|label[^s]/i.test(raw));
    return sample;
  });
}
async function ask(reader,batch){
  const replies=[];
  for(const sample of batch){
    const response=await reader.send({sample});
    bill(response.result.cost);
    replies.push(response);
  }
  return replies;
}
export async function learn(){
  const bundle=build(),groups=group(tasks()),{examples}=syllabus(),sessions=[];
  for(const rows of groups){
    const [{a,b}]=rows,prior=examples(a,b);
    const batch=samples(rows);
    const cycle=await leased(bundle,{learn:true,control:{}},async reader=>{
      const first=await reader.send({receipts:prior});
      const {memory,state,cost}=first.result;
      assert.equal(state,'consistent');
      bill(cost);
      assert.deepEqual(memory,recall(memory));
      const reverse=await reader.send({receipts:prior.toReversed()});
      assert.deepEqual(reverse.result.memory,memory);
      const records=await ask(reader,batch);
      return {first,reverse,records};
    });
    sessions.push({prior:digest(prior),batch:digest(batch),...cycle});
  }
  return {revision:revision(),manifest:bundle.manifest,sessions};
}
export async function repeat(file){
  const memo=read(file),groups=group(tasks()),bundle=build(),results=[];
  assert.deepEqual(memo.manifest,bundle.manifest);
  assert.equal(groups.length,memo.sessions.length);
  assert.equal(memo.revision,revision());
  for(const [i,rows]of groups.entries()){
    const batch=samples(rows);
    assert.equal(digest(batch),memo.sessions[i].batch);
    const record={};
    const entries=Object.entries(policies);
    for(const [name,control] of entries.slice(i%entries.length).concat(entries.slice(0,i%entries.length))){
      const memory=name==='cold'?{}:recall(memo.sessions[i].result.first.result.memory);
      const cycle=await leased(bundle,{control},async reader=>{
        assert.equal((await reader.send({memory})).result.ready,true);
        return ask(reader,batch);
      });
      record[name]=cycle;
    }
    results.push(record);
  }
  return {revision:revision(),manifest:bundle.manifest,predecessor:digest(memo),results};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [out,prior]=process.argv.slice(2);
  if(!out||existsSync(out))throw Error('Supply a new examination path');
  const product=prior?await repeat(prior):await learn();
  save(out,product);
  assert.equal(digest(read(out)),digest(product));
  console.log(product.revision,product.manifest.seal,digest(product));
}
