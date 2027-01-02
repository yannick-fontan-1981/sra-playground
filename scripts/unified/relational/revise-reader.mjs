// C only. No access to sources, controls of other readers or subsequent tasks.
import {createInterface} from 'node:readline';
import {readFileSync} from 'node:fs';
import {reconsider} from '../../../src/gsa/knowledge/common/revise-authority.mjs';
import {reuse} from '../../../src/gsa/knowledge/common/evidence-preservation.mjs';

if(!process.permission||process.permission.has('fs.read')||
   process.permission.has('fs.write')||process.permission.has('child'))
  throw Error('Inadequate isolation');
let blocked=false;
try{readFileSync('../read-denied.mjs')}
catch(err){blocked=err.code==='ERR_ACCESS_DENIED'}
if(!blocked)throw Error('Check failed');
let params,active,observed;
for await(const line of createInterface({input:process.stdin,crlfDelay:Infinity})){
  const request=JSON.parse(line);
  const start=performance.now(),cpu=process.cpuUsage();
  let result;
  if(request.start&&!params){
    params=request.start;
    result={restricted:blocked};
  }else if(request.end&&params&&!active)result={};
  else if(params.mode==='reuse'&&request.sample){
    result=reuse(request);
  }else if(params.mode==='plan'&&!active&&request.sample){
    active=reconsider(request);observed=false;
    result=active.start();
    if(!result.proposal)active=null;
  }else if(active&&[0,1].includes(request.bit)&&Object.keys(request).length===(observed?1:2)){
    result=observed?active.receive(request.bit):active.change(request.bit,request.update);
    observed=true;
    if(!result.proposal)active=null;
  }else throw Error('Unsupported message');
  const spent=process.cpuUsage(cpu);
  process.stdout.write(JSON.stringify({result,ms:performance.now()-start,
    cpu:spent.user+spent.system,rss:process.memoryUsage.rss()})+'\n');
}
