// C only. No access to sources, controls of other readers or subsequent tasks.
import {createInterface} from 'node:readline';
import {readFileSync} from 'node:fs';
import {practice} from '../../../src/gsa/knowledge/common/interpret-services.mjs';

if(!process.permission||process.permission.has('fs.read')||
   process.permission.has('fs.write')||process.permission.has('child'))
  throw Error('Inadequate isolation');
let blocked=false;
try{readFileSync('../read-denied.mjs')}
catch(err){blocked=err.code==='ERR_ACCESS_DENIED'}
if(!blocked)throw Error('Check failed');
let params,current,training,episode;
for await(const line of createInterface({input:process.stdin,crlfDelay:Infinity})){
  const request=JSON.parse(line);
  const start=performance.now(),cpu=process.cpuUsage();
  let result;
  if(request.start&&!params){
    params=request.start;
    result={restricted:blocked};
  }else if(request.end&&params&&!episode)result={};
  else if(params&&!episode&&request.reset&&Object.keys(request).length===3){
    training=params.mode==='acquire';
    current=practice(request.model,request.controls);
    result={received:true};
  }else if(current&&!episode&&request.sample){
    episode=current.episode(request,training);
    result=episode.step();
    if(!result.proposal)episode=null;
  }else if(episode&&request.received&&Object.keys(request).length===2){
    result=episode.step(request);
    if(!result.proposal)episode=null;
  }else throw Error('Unsupported message');
  const spent=process.cpuUsage(cpu);
  process.stdout.write(JSON.stringify({result,ms:performance.now()-start,
    cpu:spent.user+spent.system,rss:process.memoryUsage.rss()})+'\n');
}
