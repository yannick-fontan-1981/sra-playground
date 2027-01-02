import {enquiry} from '../../../src/gsa/knowledge/common/conditional-recovery.mjs';
import {createInterface} from 'node:readline';
import {readFileSync} from 'node:fs';
if(!process.permission||process.permission.has('fs.read')||
   process.permission.has('fs.write')||process.permission.has('child'))
  throw Error('Inadequate isolation');
let blocked=false;
try{readFileSync('../read-denied.mjs')}
catch(err){blocked=err.code==='ERR_ACCESS_DENIED'}
if(!blocked)throw Error('Missing boundary');
let params,queries=0;

let batch;
function step(t){
  const issued=t.issue();
  return {issued,done:!issued.decision||issued.decision.answer!=null};
}
for await(const line of createInterface({input:process.stdin,crlfDelay:Infinity})){
  const request=JSON.parse(line);
  const start=performance.now(),cpu=process.cpuUsage();
  let result;
  if(request.start&&!params){
    params=request.start;
    result={restricted:blocked};
  }else if(request.end&&params&&!batch)result={queries};
  else if(request.frames&&params&&!batch){
    batch=request.frames.map(frame=>enquiry(frame,params.limit,params.policy));
    queries+=batch.length;
    result=batch.map(step);
  }else if(batch&&request.outcomes?.length===batch.length){
    result=batch.map((t,i)=>{
      if(!t){
        if(request.outcomes[i]!==null)throw Error('Extra observation');
        return {done:true};
      }
      const review=t.receive(request.outcomes[i]);
      if(['unfunded','unknown-channel','terminal'].includes(review.status))return {review,done:true};
      return {review,...step(t)};
    });
  }else throw Error('Invalid request');
  for(let i=0;i<(batch?.length??0);i++)if(result[i].done)batch[i]=null;
  if(batch&&!batch.some(Boolean))batch=undefined;
  const spent=process.cpuUsage(cpu);
  process.stdout.write(JSON.stringify({result,ms:performance.now()-start,
    cpu:spent.user+spent.system,rss:process.memoryUsage.rss()})+'\n');
}
