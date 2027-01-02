// C only. Cross consumption learning and protection of distinctions.
// Validate the four enquiry arms before the separate reuse pass.
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {digest,read,save} from '../harness.mjs';
import {version} from './contrast-school.mjs';
import {leased} from './sealed-room.mjs';
import {bundle,reset,transact} from './facility-controls.mjs';
import {applications,laws,cohort} from './facility-examples.mjs';
import {tests,source,compact} from './facility-transfer.mjs';
import {memoryAt} from './lease-transfer.mjs';

export const treatments={
  neither:['withheld',{noEffect:true}],informed:['live',{noEffect:true}],
  protected:['withheld',{}],both:['live',{}],
  stop:['live',{stopAtAnswer:true}],urgent:['live',{urgentOnly:true}],
  single:['live',{staticOrder:1}],fewest:['live',{fewest:true}]
};
const prior={informed:'inactive',protected:'withheld',both:'live'};
export const dir='docs/unified/evidence/U905b-';
export const seals=["8d32dae901cf9169c08050ada4ba44ff969b207c49d30d0967adfbb2d189e33b","2b956e30dfe9bb74fe7e623b8a54d2da6bb04dba79db27cf4782a07ff82cb004"];
export function load(){
  const [trained,frozen]=['controls','transfer'].map((n,i)=>{
    const x=read(dir+n+'.json.gz');
    assert.equal(digest(x),seals[i]);
    return x;
  });
  return {trained,frozen};
}

export async function examine(which){
  const {trained,frozen}=load();
  const data=cohort(),b=bundle(),set=applications(),runs={};
  assert.deepEqual(frozen.manifest,b.manifest);
  assert.deepEqual(frozen.tests,tests);
  assert.equal(trained.data,digest(data));
  assert.equal(frozen.applications,digest(set));
  for(const k of which??Object.keys(treatments)){
    const [origin,settings]=treatments[k];
    runs[k]=await leased(b,{mode:'apply'},async worker=>{
      const rows=[];
      for(const i of laws){
        const {model,controls}=source(trained.runs,origin,i);
        await reset(worker,model,controls);
        let j=0;
        for(const {bench}of set)for(const task of tests){
          const job=data[task];
          const events=await transact(worker,job,bench,i,settings);
          assert(events.every(e=>!e.result.lesson));
          const result=compact(job,events);
          if(prior[k])assert.deepEqual(result,frozen.runs[prior[k]].result[i].rows[j]);
          const memory=memoryAt(events,job.task),first=memoryAt(events,job.task,'after-one');
          const earliest=events.findIndex(e=>e.result.state!=='unknown');
          rows.push({result,memory,first,earliest,
            queries:events.slice(0,-1).map(e=>digest(e.result.proposal))});
          j++;
        }
      }
      return rows;
    });
    console.log(k,runs[k].result.length,Math.round(runs[k].performance.ms));
  }
  return {revision:version(),seals,manifest:b.manifest,tests,bench:digest(set),runs};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [out,arms]=process.argv.slice(2);
  assert(out&&!existsSync(out));
  const q=await examine(arms?.split(','));
  save(out,q);
  assert.equal(digest(read(out)),digest(q));
  console.log(q.revision,digest(q));
}