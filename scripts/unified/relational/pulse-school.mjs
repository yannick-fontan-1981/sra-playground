// This process cannot read the training archive or the world maker.
import {createInterface} from 'node:readline';
import {readFileSync} from 'node:fs';
import {cycle} from '../../../src/gsa/knowledge/common/intervention-cycle.mjs';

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
  }else if(request.begin&&params&&!current){
    current=cycle(request.begin,params.memory,params.control);
    result={opening:current.opening,plan:current.plan()};
  }else if(request.values&&current){
    const read=current.accept(request.values);
    result={read,plan:current.plan()};
  }else if(request.end&&params&&!current)result={closed:true};
  else if(request.release&&current){
    result=current.finish(request.measured??undefined,!!request.parent);
    params.memory=result.memory;current=null;
  }
  else throw Error('Bad message order');
  const spent=process.cpuUsage(cpu);
  process.stdout.write(JSON.stringify({result,ms:performance.now()-start,
    cpu:spent.user+spent.system,rss:process.memoryUsage.rss()})+'\n');
}
