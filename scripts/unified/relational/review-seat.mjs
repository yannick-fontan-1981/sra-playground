// This process cannot read the training archive or the world maker.
import {createInterface} from 'node:readline';
import {readFileSync} from 'node:fs';
import {reviewDesk} from '../../../src/gsa/knowledge/common/certificate-review.mjs';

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
  }else if(request.end&&params&&!current)result={};
  else if(request.begin&&params&&!current){
    current=reviewDesk(params.memory,params.control);
    result=current.start(request.begin);
  }else if(request.packets&&current)result=current.brief(request.packets);
  else if(request.inspect&&current)result=current.inspect(request.inspect);
  else if(request.release&&current)result=current.complete(request.release);
  else if(request.follow&&current)result=current.learn(request.follow);
  else if('signal' in request&&current)result=current.observe(request.signal);
  else if(request.exam&&current){
    result=current.answer(request.exam);
    current=null;
  }
  else throw Error('Bad message order');
  const spent=process.cpuUsage(cpu);
  process.stdout.write(JSON.stringify({result,ms:performance.now()-start,
    cpu:spent.user+spent.system,rss:process.memoryUsage.rss()})+'\n');
}
