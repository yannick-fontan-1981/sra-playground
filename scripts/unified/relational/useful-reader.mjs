// C only. A new task creates a fresh ledger and receives its own prior.
import {createInterface} from 'node:readline';
import {readFileSync} from 'node:fs';
import {appraisal} from '../../../src/gsa/knowledge/common/disagreement-value.mjs';

if(!process.permission||process.permission.has('fs.read')||
   process.permission.has('fs.write')||process.permission.has('child'))
  throw Error('Inadequate isolation');
let blocked=false;
try{readFileSync('../read-denied.mjs')}
catch(err){blocked=err.code==='ERR_ACCESS_DENIED'}
if(!blocked)throw Error('Check failed');
let params,live;
for await(const line of createInterface({input:process.stdin,crlfDelay:Infinity})){
  const request=JSON.parse(line);
  const start=performance.now(),cpu=process.cpuUsage();
  let result;
  if(request.start&&!params){
    params=request.start;
    result={restricted:blocked};
  }else if(request.end&&params)result={};
  else if(params&&!live&&request.memory&&request.sample){
    live=appraisal(request.memory,request.sample,request.limits,params.control);
    result=live.next();
  }else if(live&&Object.keys(request).length===1&&typeof request.received==='string'){
    result=live.next(request.received);
  }else throw Error('Denied request');
  if(result.memory)live=null;
  const spent=process.cpuUsage(cpu);
  process.stdout.write(JSON.stringify({result,ms:performance.now()-start,
    cpu:spent.user+spent.system,rss:process.memoryUsage.rss()})+'\n');
}
