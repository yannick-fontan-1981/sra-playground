// Examiner only. A changed supply and recipient structure tests the
// retained relation in a new process. No proposition or receipt crosses.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {existsSync} from 'node:fs';
import {digest,read,save} from '../harness.mjs';
import {version} from './contrast-school.mjs';
import {leased} from './sealed-room.mjs';
import {population} from './measurement-series.mjs';
import {families} from './measurement-school.mjs';
import {arms,bundle} from './revision-controls.mjs';
import {future,retention} from './reconsider-transfer.mjs';

// A new process may recover only the variables retained as possible.
// One control removes the second measurement after all costs were paid.
export function last(row){
  return row.rounds?.at(-1)?.review??row.changed;
}
export function retained(task,row,at='final'){
  if(at==='cold')return retention(task,{},'cold');
  if(at==='first')return retention(task,{review:{result:{terms:row.changed?.result.trace.accepted}}});
  const review=at==='before'?row.rounds?.[0]?.review??row.changed:last(row);
  return retention(task,{review});
}
export const controls=Object.fromEntries(['cold','first','before'].flatMap(at=>
  ['study','studyShift'].map(name=>[at+(name==='study'?'':'Shift'),{name,at}])));
export async function transfer(plans){
  const b=bundle(),data=population();
  assert.equal(plans.revision,version());
  assert.deepEqual(plans.manifest,b.manifest);
  const runs={};
  for(const key of [...Object.keys(arms),...Object.keys(controls)]){
    const {name,at}=controls[key]??{name:key};
    const arm=arms[name];
    const items=plans.runs[name].result;
    assert.equal(items.length,families.length*data.length);
    runs[key]=await leased(b,{mode:'reuse'},async worker=>{
      const episodes=[];
      for(const [i,r]of items.entries()){
        const task=data[i%data.length];
        const memory=retained(task,r,at),both=[];
        for(const backward of [false,true]){
          const {sample,limits}=future(task,arm,backward);
          both.push(await worker.send({memory,sample,limits}));
        }
        episodes.push(both);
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
  console.log(q.revision,q.manifest.seal,q.runs.study.result.length,digest(q));
}
