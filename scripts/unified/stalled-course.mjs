import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {digest,read,save,evidence} from './harness.mjs';
import {approvedRuns,collect} from './review-plans.mjs';
import {StalledCourse} from '../../src/gsa/factors/stalled-course.mjs';
const fields=Object.keys(new StalledCourse().assess({}));
const marks=()=>({episodes:0,withinHalf:0,delay:0,hits:0,terminal:0,stepsLeft:0});
const counts=()=>Object.fromEntries(fields.map(k=>[k,marks()]));
function add(stats,positions,n){
  for(const k of fields){
    const steps=positions[k];
    if(!steps?.length)continue;
    const a=stats[k],start=steps[0];
    a.episodes++;a.hits+=steps.length;a.terminal+=+(steps.at(-1)===n-1);
    a.withinHalf+=+(start<n/2);a.delay+=start;a.stepsLeft+=n-start;
  }
}
export function alerts(episode){
  const monitor=new StalledCourse(),positions={};
  for(const [i,{signals}]of episode.steps.entries()){
    const flags=monitor.assess(signals);
    for(const [k,v]of Object.entries(flags))if(v)(positions[k]??=[]).push(i);
    monitor.accept(signals,flags);
  }
  return positions;
}
export function scripts(root,consume){
  const prior=read(evidence+'U419a-plans.json');
  for(const [key,row]of Object.entries(prior.studies)){
    const {runs,...proof}=approvedRuns(root,key);
    assert.deepEqual({...proof,...collect(runs)},row);
    for(const {code,episodes}of runs)for(const episode of episodes)
      consume(key,code,episode,alerts(episode));
  }
}
export function evaluate(root){
  const original=counts(),controls=counts(),incomplete=counts(),cohorts={},inventory=[];
  scripts(root,(key,code,episode,positions)=>{
    const n=episode.steps.length;
    if(key==='original'){assert(episode.won);add(original,positions,n)}
    else if(episode.won)add(controls,positions,n);
    else{
      add(incomplete,positions,n);
      add(cohorts[key]??=counts(),positions,n);
    }
    inventory.push(digest([key,code,episode.level,positions]));
  });
  return {scope:'Reconstruction on the four U419a cohorts. Conditions defined using only previous visible outcomes and the proposed action. Compare their first occurrence with the length of the executed episode. Early detection does not imply a useful replacement.',original,controls,incomplete,cohorts,
    episodes:inventory.length,proof:digest(inventory)};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const result=evaluate(process.argv[2]);save(process.argv[3],result);
  for(const k of fields){
    const totals=[result.original,result.controls,result.incomplete,...Object.values(result.cohorts)];
    console.log(k,...totals.map(t=>t[k].episodes),result.incomplete[k].withinHalf,result.incomplete[k].stepsLeft);
  }
}
