// This process cannot read the training archive or the world maker.
import {createInterface} from 'node:readline';
import {readFileSync} from 'node:fs';
import {attempt,teach} from '../../../src/gsa/knowledge/common/service-session.mjs';

if(!process.permission||process.permission.has('fs.read')||
   process.permission.has('fs.write')||process.permission.has('child'))
  throw Error('Inadequate isolation');
let blocked=false;
try{readFileSync('../read-denied.mjs')}
catch(err){blocked=err.code==='ERR_ACCESS_DENIED'}
if(!blocked)throw Error('Check failed');
let params,retained;
for await(const line of createInterface({input:process.stdin,crlfDelay:Infinity})){
  const request=JSON.parse(line);
  const start=performance.now(),cpu=process.cpuUsage();
  let result;
  if(request.start&&!params){
    params=request.start;
    result={restricted:blocked};
  }else if(request.end&&params)result={};
  else if(params?.learn&&request.receipts){
    result=teach(request.receipts);
    retained=result.memory;
  }else if(!params?.learn&&!retained&&request.memory){
    retained=request.memory;
    result={ready:true};
  }else if(retained&&request.sample){
    result=attempt(retained,request.sample,params.control);
  }else throw Error('Denied request');
  const spent=process.cpuUsage(cpu);
  process.stdout.write(JSON.stringify({result,ms:performance.now()-start,
    cpu:spent.user+spent.system,rss:process.memoryUsage.rss()})+'\n');
}
