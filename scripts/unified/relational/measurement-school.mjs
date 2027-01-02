// Examiner. No native data, games, held-out controls or external memory.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {existsSync} from 'node:fs';
import {digest,read,save} from '../harness.mjs';
import {version} from './contrast-school.mjs';
import {pupil} from './useful-missions.mjs';
import {room,leased} from './sealed-room.mjs';
import {bill} from './service-trials.mjs';
import {policies,records} from './measurement-series.mjs';
import {receiptModel,acquire} from '../../../src/gsa/knowledge/common/recover-measurements.mjs';
import {session} from '../../../src/gsa/knowledge/common/service-session.mjs';

export function bundle(){
  const deps=pupil().manifest.listing.filter(([s])=>s.startsWith('src/')).map(
    ([s])=>s.split('/').at(-1).slice(0,-4));
  return room('measurement-reader',deps.concat('descriptive-classes','recover-measurements','evidence-preservation'));
}
const controls={standard:{},short:{short:true},opposed:{conflict:true},reordered:{reverse:true}};
export const families=Object.keys(policies);
export function auditModels(training){
  assert.deepEqual(training.manifest,bundle().manifest);
  const rules={};
  for(const [key,options]of Object.entries(controls)){
    const result=training.trials[key].result;
    assert.equal(result.length,families.length);
    const read=[];
    for(const [i,name]of families.entries()){
      const {cost,...fit}=result[i].result;
      bill(cost);
      const rows=records(name,options);
      const judge=session(),expected=judge.call(c=>acquire(rows,c));
      assert.deepEqual(fit,expected);
      assert.deepEqual(cost,judge.cost());
      read.push(receiptModel(fit.rule));
    }
    rules[key]=read;
  }
  return rules;
}
export async function learn(){
  const b=bundle(),trials={};
  for(const [k,options]of Object.entries(controls)){
    trials[k]=await leased(b,{mode:'calibrate'},async worker=>{
      const reports=[];
      for(const name of families)reports.push(await worker.send({rows:records(name,options)}));
      return reports;
    });
  }
  const training={manifest:b.manifest,revision:version(),trials};
  auditModels(training);
  return training;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const output=process.argv[2];
  assert(output&&!existsSync(output));
  const data=await learn();
  save(output,data);
  assert.equal(digest(read(output)),digest(data));
  console.log(data.revision,data.manifest.seal,digest(data));
}
