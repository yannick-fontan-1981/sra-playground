// C only. No access to sources, controls of other readers or subsequent tasks.
import {createInterface} from 'node:readline';
import {readFileSync} from 'node:fs';
import {monitor,relevance,review} from '../../../src/gsa/knowledge/common/future-relevance.mjs';
import {practice} from '../../../src/gsa/knowledge/common/interpret-services.mjs';

if(!process.permission||process.permission.has('fs.read')||
   process.permission.has('fs.write')||process.permission.has('child'))
  throw Error('Inadequate isolation');
let blocked=false;
try{readFileSync('../read-denied.mjs')}
catch(err){blocked=err.code==='ERR_ACCESS_DENIED'}
if(!blocked)throw Error('Check failed');
let params,current,decide,settings,episode;
for await(const line of createInterface({input:process.stdin,crlfDelay:Infinity})){
  const request=JSON.parse(line);
  const start=performance.now(),cpu=process.cpuUsage();
  let result;
  if(request.start&&!params){
    params=request.start;
    result={restricted:blocked};
  }else if(request.end&&params&&!episode)result={};
  else if(params?.mode==='study'&&request.reset&&!current){
    current=monitor(request.prior,request.settings);
    result={ready:true};
  }else if(params?.mode==='study'&&current){
    if(request.endOfPair){current.boundary();result={ready:true}}
    else if(request.conclude){result={memory:current.save()};current=null}
    else result=current.consider(request);
  }else if(params?.mode==='apply'&&!episode&&request.reset){
    current=practice(request.model,{});
    settings=request.settings;
    decide=relevance(request.terms,settings);
    result={received:true};
  }else if(params?.mode==='apply'&&current&&!episode&&request.sample){
    episode=review(current.episode(request),decide,settings);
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
