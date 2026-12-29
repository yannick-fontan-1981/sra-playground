import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {read,save,evidence,digest} from './harness.mjs';
import {cohort} from './translation-lab.mjs';
import {trial} from './contact-experiment-lab.mjs';
import {ContactExperiments} from '../../src/gsa/factors/contact-experiments.mjs';
import {situation} from './translation-lab.mjs';
const menu=[1,2,3,4];
export function run(task,order,limit=30){
  const w=situation(task),p=new ContactExperiments({order});
  p.observe(w.initial,w.scene,{d:w.start},false);
  let s=w.scene,won=0,cost=0;
  const identities=new Set();
  for(let i=0;i<limit;i++){
    const t=p.propose(s,menu,limit-i);
    if(!t)break;
    if(t.contact)identities.add(t.subject);
    const {credit,image}=w.advance(t.command.d);cost++;
    p.observe(s,image,t.command,credit,t);
    if(credit){won=1;break}
    s=image;
  }
  const {cost:projected,...tours}=p.tours;
  return {won,cost,distinct:identities.size,rejected:p.counts.rejected,projected,...tours};
}
export function compare(rows){
  const result={cases:rows.length};
  for(const arm of ['revise','near','tour']){
    const stats=Object.fromEntries(Object.keys(rows[0][arm]).map(k=>
      [k,rows.reduce((s,t)=>s+t[arm][k],0)]));
    stats.gains=rows.filter(t=>t[arm].won>t.revise.won).length;
    stats.losses=rows.filter(t=>t[arm].won<t.revise.won).length;
    result[arm]=stats;
  }
  result.gainsOverNear=rows.filter(t=>t.tour.won>t.near.won).length;
  result.lossesOverNear=rows.filter(t=>t.tour.won<t.near.won).length;
  return result;
}
export function study(input){
  const data=input.map(task=>{
    const a=trial(task,{});
    return {task,revise:{won:a.wins,cost:a.cost,rejected:a.rejections},near:run(task,'near'),tour:run(task,'tour')};
  });
  const groups={};
  for(const k of ['signal','shape','layout','style','tr','size'])
    for(const v of new Set(input.map(t=>t[k])))groups[k+'='+v]=compare(data.filter(t=>t.task[k]===v));
  return {scope:'Simulated questions after a public move. Rejection is measured. Draws are correlated.',
    input:digest(input),output:digest(data),total:compare(data),groups};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const result=study(cohort()),file=evidence+'U369b-order.json',base=read(evidence+'U369a-questions.json');
  assert.equal(result.input,base.input);
  assert.equal(result.total.revise.won,base.total.revise.wins);
  assert.equal(result.total.revise.cost,base.total.revise.cost);
  console.log(JSON.stringify(result.total));
  for(const [k,t]of Object.entries(result.groups))if(/signal|shape|layout/.test(k))
    console.log(k,t.revise.won,t.near.won,t.tour.won,t.gainsOverNear,t.lossesOverNear);
  if(process.argv.includes('--save'))save(file,result);
  else assert.deepEqual(read(file),result);
}
