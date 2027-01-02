import {observeReceipt} from '../../../src/gsa/knowledge/common/service-projection.mjs';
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

for await(const line of createInterface({input:process.stdin,crlfDelay:Infinity})){
  const request=JSON.parse(line);
  const start=performance.now(),cpu=process.cpuUsage();
  let result;
  if(request.start&&!params){
    params=request.start;
    result={restricted:blocked};
  }else if(request.end&&params)result={queries};
  else if(request.frames&&params){
    result=request.frames.map(({tree,receipt,balance})=>{
      const response=observeReceipt(tree,receipt,balance);
      return {response,balance};
    });
    queries+=result.length;
  }else throw Error('Invalid request');
  const spent=process.cpuUsage(cpu);
  process.stdout.write(JSON.stringify({result,ms:performance.now()-start,
    cpu:spent.user+spent.system,rss:process.memoryUsage.rss()})+'\n');
}
