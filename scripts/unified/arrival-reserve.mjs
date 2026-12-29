// The discovery setting and the guard differ only after a public change.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {tasks,exercise} from './conditional-arrival-lab.mjs';
import {save,read,evidence,digest} from './harness.mjs';

export function compare(data){
  const total={cases:data.length};
  for(const arm of ['joint','opportunity','reserved']){
    total[arm]=Object.fromEntries(Object.keys(data[0][arm])
      .map(k=>[k,data.reduce((s,t)=>s+t[arm][k],0)]));
    if(arm!=='joint'){
      total[arm].gains=data.filter(t=>t[arm].won>t.joint.won).length;
      total[arm].losses=data.filter(t=>t[arm].won<t.joint.won).length;
    }
  }
  return total;
}
export function evaluate(settings=tasks()){
  const results=settings.map(t=>({setting:t,joint:exercise(t),
    opportunity:exercise(t,undefined,{opportunity:true}),
    reserved:exercise(t,undefined,{opportunity:true,reserve:true})}));
  const details={};
  for(const k of ['mechanism','shape','count','scale','style','tr'])
    for(const v of new Set(settings.map(t=>t[k])))details[k+'='+v]=compare(results.filter(x=>x.setting[k]===v));
  return {scope:'Public synthetic movement. Fixed settings shared with U363a. Reskins are correlated.',
    inputs:digest(settings),outputs:digest(results),total:compare(results),details};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const out=evaluate(),file=evidence+'U363b-reserve.json';
  const before=read(evidence+'U363a-conditions.json');
  assert.equal(out.inputs,before.inputs);
  assert.deepEqual(out.total.joint,before.total.joint);
  for(const [k,v]of Object.entries(before.total.opportunity))assert.equal(out.total.opportunity[k],v);
  console.log(JSON.stringify(out.total));
  for(const [k,r]of Object.entries(out.details))if(k.startsWith('mechanism='))
    console.log(k,r.joint.won,r.opportunity.won,r.reserved.won,r.reserved.gains,r.reserved.losses);
  if(process.argv.includes('--save'))save(file,out);
  else assert.deepEqual(read(file),out);
}
