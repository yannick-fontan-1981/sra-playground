import {supportDomain} from '../../../src/gsa/knowledge/common/situated-supply.mjs';
import {createInterface} from 'node:readline';
import {readFileSync} from 'node:fs';
import {measure} from '../../../src/gsa/knowledge/atlas/address-effort.mjs';

if(!process.permission||process.permission.has('fs.read')||
   process.permission.has('fs.write')||process.permission.has('child'))
  throw Error('Inadequate isolation');
let blocked=false;
try{readFileSync('../read-denied.mjs')}
catch(err){blocked=err.code==='ERR_ACCESS_DENIED'}
if(!blocked)throw Error('Missing boundary');
let params,queries=0;

function check(x){
  queries++;
  const cost=measure({...params.limit},params.policy);
  const v=supportDomain(x,cost,params.policy);
  const {spent,branches,cuts,calls}=cost.report();
  return {status:v.status,proxy:v.proxy,deficit:v.optimistic?.deficit,
    cause:v.cause,spent,branches,cuts,forms:calls.flatMap(t=>t.used),
    ...(params.detail&&{v})};
}
for await(const line of createInterface({input:process.stdin,crlfDelay:Infinity})){
  const request=JSON.parse(line);
  const start=performance.now(),cpu=process.cpuUsage();
  let result;
  if(request.start&&!params){
    params=request.start;
    result={restricted:blocked};
  }else if(request.end&&params)result={queries};
  else if(request.frames&&params)result=request.frames.map(check);
  else throw Error('Unknown input');
  const spent=process.cpuUsage(cpu);
  process.stdout.write(JSON.stringify({result,ms:performance.now()-start,
    cpu:spent.user+spent.system,rss:process.memoryUsage.rss()})+'\n');
}
