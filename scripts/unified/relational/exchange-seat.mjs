// Every example is a new episode. Only the current public problem
// and the response to the prepaid experiment can enter its state.
import {createInterface} from 'node:readline';
import {readFileSync} from 'node:fs';
import {begin,conclude} from '../../../src/gsa/knowledge/common/exchange-probes.mjs';

if(!process.permission||process.permission.has('fs.read')||
   process.permission.has('fs.write')||process.permission.has('child'))
  throw Error('Inadequate isolation');
let blocked=false;
try{readFileSync('../read-denied.mjs')}
catch(err){blocked=err.code==='ERR_ACCESS_DENIED'}
if(!blocked)throw Error('Check failed');
let arm,current;
for await(const line of createInterface({input:process.stdin,crlfDelay:Infinity})){
  const request=JSON.parse(line);
  const start=performance.now(),cpu=process.cpuUsage();
  let result;
  if(request.start&&!arm){
    arm=request.start.arm;
    result={restricted:blocked};
  }else if(request.end&&arm&&!current)result={};
  else if(request.input&&arm&&!current){
    current=begin(request.input,arm);
    const {c,...proof}=current;
    result=proof;
  }else if('observed' in request&&current){
    result=conclude(current,request.observed,arm);
    current=undefined;
  }else throw Error('Bad message');
  const spent=process.cpuUsage(cpu);
  process.stdout.write(JSON.stringify({result,ms:performance.now()-start,
    cpu:spent.user+spent.system,rss:process.memoryUsage.rss()})+'\n');
}
