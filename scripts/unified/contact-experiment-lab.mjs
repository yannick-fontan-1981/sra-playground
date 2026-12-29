// The examiner knows the true receiver. The pilot sees a gesture
// and a pair of public images, then selects each subsequent command.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {read,save,evidence,digest} from './harness.mjs';
import {situation,cohort} from './translation-lab.mjs';
import {ContactExperiments} from '../../src/gsa/factors/contact-experiments.mjs';
const menu=[1,2,3,4];
export function trial(task,options,limit=30){
  const world=situation(task),pilot=new ContactExperiments(options);
  let s=world.scene,cost=0,done=false;
  pilot.observe(world.initial,s,{d:world.start},false);
  while(cost<limit){
    const t=pilot.propose(s,menu,limit-cost);
    if(!t)break;
    const {image,credit}=world.advance(t.command.d);
    pilot.observe(s,image,t.command,credit,t);
    cost++;
    if(credit){done=true;break}
    s=image;
  }
  const r=pilot.counts;
  return {wins:Number(done),cost,rejections:r.rejected,revised:r.revised,
    changed:r.mixed,surprises:r.disputed,supported:r.learned,issued:r.tested};
}
export function review(entries){
  const keys=Object.keys(entries[0].repeat);
  const total={count:entries.length};
  for(const k of ['repeat','revise']){
    total[k]=Object.fromEntries(keys.map(name=>[name,entries.reduce((s,t)=>s+t[k][name],0)]));
  }
  return {...total,gains:entries.filter(t=>t.revise.wins>t.repeat.wins).length,
    losses:entries.filter(t=>t.revise.wins<t.repeat.wins).length};
}
export function assess(input){
  const data=input.map(t=>({task:t,repeat:trial(t,{reconsider:false}),revise:trial(t,{})}));
  const groups={};
  for(const k of ['signal','shape','layout','style','tr','size'])
    for(const v of new Set(input.map(t=>t[k])))groups[k+'='+v]=review(data.filter(t=>t.task[k]===v));
  return {scope:'Same cohort and renderer as U368b, no target in the trial. Multiple correlated views of each situation.',
    input:digest(input),output:digest(data),total:review(data),groups};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const result=assess(cohort()),file=evidence+'U369a-questions.json';
  assert.equal(read(evidence+'U368b-motion.json').input,result.input);
  console.log(JSON.stringify(result.total));
  for(const [k,t]of Object.entries(result.groups))if(/signal|shape|layout/.test(k))
    console.log(k,t.repeat.wins,t.revise.wins,t.gains,t.losses);
  if(process.argv.includes('--save'))save(file,result);
  else assert.deepEqual(read(file),result);
}
