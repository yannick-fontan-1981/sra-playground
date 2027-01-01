// This process cannot read the training archive or the world maker.
import {createInterface} from 'node:readline';
import {readFileSync} from 'node:fs';
import {assessor} from '../../../src/gsa/knowledge/common/carry-footprint.mjs';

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
    const learner=assessor(params.memory,params.control);
    current={learner,goal:request.begin};
    result=learner.judge(current.goal);
  }else if(request.menu&&current)result=current.learner.ask(request.menu,current.goal);
  else if('signal' in request&&current){
    const {goal,learner}=current;
    const review=learner.receive(request.signal);
    result={review,forecast:learner.judge(goal)};
  }else if(request.release&&current){
    result=current.learner.bill.report();current=null;
  }
  else throw Error('Bad message order');
  const spent=process.cpuUsage(cpu);
  process.stdout.write(JSON.stringify({result,ms:performance.now()-start,
    cpu:spent.user+spent.system,rss:process.memoryUsage.rss()})+'\n');
}
