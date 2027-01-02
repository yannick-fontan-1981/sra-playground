// Lab C only. The possibility of change is not announced to the learner.
// Only the examiner can compare the two laws or score an unmade test.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {existsSync} from 'node:fs';
import {digest,read,save} from '../harness.mjs';
import {version} from './contrast-school.mjs';
import {room,leased} from './sealed-room.mjs';
import {population} from './measurement-series.mjs';
import {families} from './measurement-school.mjs';
import {trained} from './reading-controls.mjs';
import {feedback} from './measurement-plans.mjs';
import {open,scenario,observe,bundle as original} from './reconsider-controls.mjs';

const pair=(settings={},width=3,people=6,links=true)=>({settings,width,people,links});
const retain={learn:true};
const both={
  prior:pair({trust:true}),present:pair(),study:pair(retain),transposed:pair({trust:true,learn:true}),
  direct:pair({...retain,direct:true}),checked:pair({...retain,check:true}),
  stable:pair({...retain,stationary:true}),reversed:pair({...retain,reverse:true}),
  unbound:pair({...retain,unbound:true}),chosen:pair({...retain,chosen:true}),
  withdrawn:pair({...retain,withhold:true}),empty:pair({...retain,none:true}),
  forgotten:pair({...retain,forget:true}),limited:pair(retain,3,3),noLink:pair(retain,3,6,false),
  repeated:{...pair(retain),repeat:true},trustRepeat:{...pair({trust:true}),repeat:true}
};
const check={...retain,reconsiderReading:true};
const readings={
  questioned:pair(check,2),myopic:pair({...check,myopic:true},2),
  firstValid:pair({...check,fixedOrder:1},2),lastValid:pair({...check,fixedOrder:-1},2),
  low:pair({...check,fixedReading:1},2),high:pair({...check,fixedReading:-1},2),
  raw:pair({...check,rawPairs:true},2),fixedProbe:pair({...check,fixedProbe:true},2),
  invertible:pair({...check,bijective:true},2),doubt:pair(check),
  ignored:pair({...check,imposePrior:true},2),deprived:pair({...check,withoutCheck:true},2)
};
export const arms={
  ...Object.fromEntries(Object.entries(readings).flatMap(([n,a])=>
    [['',{}],['Reverse',{invert:true}],['Mute',{constant:1}],['Silent',{constant:0}]]
      .map(([suffix,law])=>[n+suffix,{...a,change:true,...law}]))),
  ...both,...Object.fromEntries(Object.entries(both).map(([name,a])=>[name+'Shift',{...a,change:true}])),
  ...Object.fromEntries([2,4,5,6,7].map(width=>['width'+width,{...pair(retain,width),change:true}])),
  corrupt:{...pair(retain),invert:true},corruptShift:{...pair(retain),invert:true,change:true}
};
export function bundle(){
  const deps=original().manifest.listing.filter(([path])=>path.startsWith('src/'))
    .map(([path])=>path.split('/').at(-1).slice(0,-4));
  return room('revise-reader',deps.concat('transfer-successors','receipt-orientation','revise-authority'));
}

export function returnBit(arm,name,task,proposal){
  const bit=observe(scenario(arm,task),name,proposal);
  return arm.constant??(arm.invert?1-bit:bit);
}
export async function run(){
  const {models,seal}=trained(),b=bundle(),data=population(),runs={};
  for(const [key,arm]of Object.entries(arms)){
    runs[key]=await leased(b,{mode:'plan'},async worker=>{
      const episodes=[];
      for(const [j,name]of families.entries())for(const task of data){
        const record=await worker.send(open(arm,models,j,task));
        if(!record.result.proposal){episodes.push({record});continue}
        const bit=feedback('informed',name,task,record.result.proposal);
        const {update}=scenario(arm,task);
        const changed=await worker.send({bit,update});
        let active=changed;
        const rounds=[];
        while(active.result.proposal){
          assert(rounds.length<3);
          const reply=returnBit(arm,name,task,active.result.proposal);
          active=await worker.send({bit:reply});
          rounds.push({reply,review:active});
        }
        episodes.push({record,bit,changed,rounds});
      }
      return episodes;
    });
  }
  return {revision:version(),manifest:b.manifest,input:seal,runs};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [out]=process.argv.slice(2);
  assert(out&&!existsSync(out));
  const q=await run();
  save(out,q);
  assert.equal(digest(read(out)),digest(q));
  console.log(q.revision,q.manifest.seal,Object.keys(q.runs).length,q.runs.study.result.length,digest(q));
}
