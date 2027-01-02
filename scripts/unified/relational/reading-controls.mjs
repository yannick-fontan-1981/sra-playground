// Verification C only. Use precisely the frozen teaching receipts. The
// policy class and observed outcome enter separately. Never the channel.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {existsSync} from 'node:fs';
import {digest,read,save} from '../harness.mjs';
import {version} from './contrast-school.mjs';
import {room,leased} from './sealed-room.mjs';
import {population} from './measurement-series.mjs';
import {auditModels,bundle as initial,families} from './measurement-school.mjs';
import {issue,feedback} from './measurement-plans.mjs';

export const settings={
  stable:{},reversed:{},drift:{},both:{},
  order:{reverse:true},direct:{direct:true},
  repeat:{repeat:true},uniform:{uniform:true},mirror:{mirror:true},
  disconnected:{remove:true},forget:{forget:true},varying:{},unknown:{volatile:true}
};
export function bundle(){
  const deps=initial().manifest.listing.filter(([s])=>s.startsWith('src/')).map(
    ([s])=>s.split('/').at(-1).slice(0,-4));
  return room('guarded-reader',deps.concat('verify-reading'));
}
export function trained(){
  const t=read('docs/unified/evidence/U892b-school.json.gz');
  const seal=digest(t);
  assert.equal(seal,'b3edf9015cb26f4cea10c6b26788bbbe8733b6dff9be55ef10655d87db94aa1b');
  return {models:auditModels(t),seal};
}
export function emit(arm,name,task,proposal,second=false){
  // All replacement experiments use the same inverted convention.
  const drift=arm==='drift'||arm==='both';
  const flipped=!['stable','drift'].includes(arm)&&!(second&&(arm==='varying'||arm==='unknown'));
  return feedback(drift?'drift':'informed',name,task,proposal)^Number(flipped);
}
export function inputs(arm,models,j,task){
  return {...issue('informed',models,j,task),settings:settings[arm]};
}
export async function experiments(){
  const {models,seal}=trained(),b=bundle(),data=population(),runs={};
  for(const arm of Object.keys(settings)){
    runs[arm]=await leased(b,{mode:'plan'},async worker=>{
      const episodes=[];
      for(const [j,name]of families.entries())for(const task of data){
        const record=await worker.send(inputs(arm,models,j,task));
        const {proposal}=record.result;
        if(!proposal){episodes.push({record});continue}
        const bit=emit(arm,name,task,proposal);
        const contrast=await worker.send({bit});
        const second=contrast.result.proposal;
        if(!second){episodes.push({record,bit,contrast});continue}
        const reply=emit(arm,name,task,second,true);
        const review=await worker.send({bit:reply});
        episodes.push({record,bit,contrast,reply,review});
      }
      return episodes;
    });
  }
  return {revision:version(),manifest:b.manifest,input:seal,runs};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [out]=process.argv.slice(2);
  assert(out&&!existsSync(out));
  const q=await experiments();
  save(out,q);
  assert.equal(digest(read(out)),digest(q));
  console.log(q.revision,q.manifest.seal,q.runs.stable.result.length,digest(q));
}
