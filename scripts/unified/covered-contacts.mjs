import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {read,save,evidence,digest} from './harness.mjs';
import {cohort} from './translation-lab.mjs';
import {trial} from './contact-experiment-lab.mjs';
import {run} from './question-order-lab.mjs';
function stats(data){
  const out={cases:data.length};
  for(const mode of ['prior','near','late','reserve']){
    const measure={};
    for(const k of Object.keys(data[0][mode]))measure[k]=data.reduce((a,t)=>a+t[mode][k],0);
    for(const base of ['prior','near']){
      measure[base+'Gains']=data.filter(t=>t[mode].won>t[base].won).length;
      measure[base+'Losses']=data.filter(t=>t[mode].won<t[base].won).length;
    }
    out[mode]=measure;
  }
  return out;
}
export function study(tasks){
  const rows=tasks.map(task=>{
    const a=trial(task,{});
    return {task,prior:{won:a.wins,cost:a.cost},near:run(task,'near'),
      late:run(task,'late'),reserve:run(task,'reserve')};
  });
  const groups={};
  for(const k of ['signal','shape','layout'])
    for(const v of new Set(tasks.map(t=>t[k])))groups[k+'='+v]=stats(rows.filter(t=>t.task[k]===v));
  return {scope:'Simulated contact inquiry. The late intervention waits until the original choice is undefined.',
    input:digest(tasks),output:digest(rows),total:stats(rows),groups};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const result=study(cohort()),file=evidence+'U369c-motion.json';
  const baseline=read(evidence+'U369b-order.json');
  assert.equal(result.input,baseline.input);
  assert.equal(result.total.near.won,baseline.total.near.won);
  assert.equal(result.total.prior.won,baseline.total.revise.won);
  console.log(JSON.stringify(result.total));
  for(const [k,t]of Object.entries(result.groups))
    console.log(k,t.prior.won,t.near.won,t.late.won,t.reserve.won);
  if(process.argv.includes('--save'))save(file,result);
  else assert.deepEqual(read(file),result);
}
