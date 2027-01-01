// This process cannot read the training archive or the world maker.
import {createInterface} from 'node:readline';
import {readFileSync} from 'node:fs';
import {apprentice} from '../../../src/gsa/knowledge/common/retain-readability.mjs';

if(!process.permission||process.permission.has('fs.read')||
   process.permission.has('fs.write')||process.permission.has('child'))
  throw Error('Inadequate isolation');
let blocked=false;
try{readFileSync('../read-denied.mjs')}
catch(err){blocked=err.code==='ERR_ACCESS_DENIED'}
if(!blocked)throw Error('Check failed');
let params,current;
for await(const line of createInterface({input:process.stdin,crlfDelay:Infinity})){
  const request=JSON.parse(line);
  const start=performance.now(),cpu=process.cpuUsage();
  let result;
  if(request.start&&!params){
    params=request.start;
    result={restricted:blocked};
  }else if(request.end&&params&&current)result=current.save();
  else if(request.offer&&params){
    current??=apprentice(params.memory,params.control);
    result=current.propose(request.offer);
  }else if('signal' in request&&current)result=current.receive(request.signal);
  else if(request.complete&&current)result=current.hypothesize();
  else throw Error('Bad message order');
  const spent=process.cpuUsage(cpu);
  process.stdout.write(JSON.stringify({result,ms:performance.now()-start,
    cpu:spent.user+spent.system,rss:process.memoryUsage.rss()})+'\n');
}
