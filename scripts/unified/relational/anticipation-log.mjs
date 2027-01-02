// Offline examiner. Advertise elapsed times separately from the
// reproducible inputs, forecasts and debits. Only the latter are replayed.
import {createHash} from 'node:crypto';
import {readFileSync,writeFileSync} from 'node:fs';
import {gzipSync,gunzipSync} from 'node:zlib';
import assert from 'node:assert/strict';
import {leased,situationRoom} from './situation-room.mjs';
import {initialEffort} from '../../../src/gsa/knowledge/atlas/projects.mjs';

export const digest=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
export const recover=path=>JSON.parse(gunzipSync(readFileSync(path)));
export const directory='docs/unified/evidence/';
export function seal(path,record,performance,write=false){
  const hash=digest(record);
  if(write){
    const bytes=JSON.stringify({sealedAt:new Date().toISOString(),hash,record,performance})+'\n';
    writeFileSync(path,gzipSync(bytes,{level:9}),{flag:'wx'});
  }
  const saved=recover(path);
  assert.equal(digest(saved.record),saved.hash);
  assert.equal(saved.hash,hash);
  return saved;
}
export function versioned(path){
  const v=recover(path);
  assert.equal(digest(v.record),v.hash);
  return v;
}

export const room=()=>situationRoom('anticipation-seat',['anticipate-services']);
export async function predictions(bundle,frames,policy={},batchSize=8){
  const limit=initialEffort(),times=[];
  const session=await leased(bundle,{limit,policy},async reader=>{
    const answers=[];
    for(let i=0;i<frames.length;i+=batchSize){
      const batch=frames.slice(i,i+batchSize);
      const {result,ms}=await reader.send({frames:batch});
      assert.equal(result.length,batch.length);
      times.push(ms);
      for(const [j,forecast]of result.entries()){
        const prefix=batch[j];
        assert(forecast.charge.branches<=32);
        assert(Object.values(forecast.charge.left).every(n=>n>=0));
        answers.push({prefix:digest(prefix),roles:digest(prefix.catalog),forecast});
      }
    }
    return answers;
  });
  assert.equal(session.performance.state.queries,frames.length);
  return {record:{limit,policy,manifest:bundle.manifest,answers:session.result},
    performance:{...session.performance,times}};
}
