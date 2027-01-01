// Input is exclusively the observed prefix, legal menu, visible reply
// and reduced memory. Never import an examiner or an environment here.
import {createInterface} from 'node:readline';
import {createContinuity} from '../../../src/gsa/knowledge/common/continuity-reader.mjs';

if(!process.permission||process.permission.has('fs.read')||
    process.permission.has('fs.write')||process.permission.has('child'))
  throw Error('Isolation not active');
let reader;
for await(const line of createInterface({input:process.stdin,crlfDelay:Infinity})){
  const request=JSON.parse(line);
  const start=performance.now(),cpu=process.cpuUsage();
  let result;
  if(request.start){
    if(reader)throw Error('Repeated initialization');
    reader=createContinuity(request.start);
    result={restricted:true};
  }else if(request.end){
    result=reader.save();
  }else if(request.input)result=reader.consider(request.input);
  else if(request.feedback)result=reader.receive(request.feedback);
  else throw Error('Bad message');
  const spent=process.cpuUsage(cpu);
  process.stdout.write(JSON.stringify({result,ms:performance.now()-start,
    cpu:spent.user+spent.system,rss:process.memoryUsage.rss()})+'\n');
}