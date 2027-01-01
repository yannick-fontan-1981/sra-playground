// Two phases. Pending questions can only be followed by paid receipts.
// Generalization tests never flow back into any training opportunity.
import {createInterface} from 'node:readline';
import {readFileSync} from 'node:fs';
import {studying} from '../../../src/gsa/knowledge/common/deliberate-comparison.mjs';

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
    current=studying(request.input,arm);
    result=current.consider();
  }else if('visible' in request&&current){
    current.take([request.visible]);result=current.consider();
  }else if(request.transfer&&current){
    result=current.apply(request.transfer);
    current=undefined;
  }else throw Error('Bad message');
  const spent=process.cpuUsage(cpu);
  process.stdout.write(JSON.stringify({result,ms:performance.now()-start,
    cpu:spent.user+spent.system,rss:process.memoryUsage.rss()})+'\n');
}
