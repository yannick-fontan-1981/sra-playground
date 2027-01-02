// C only. No access to sources, controls of other readers or subsequent tasks.
import {createInterface} from 'node:readline';
import {readFileSync} from 'node:fs';
import {laboratory} from '../../../src/gsa/knowledge/common/prospective-classes.mjs';
import {session} from '../../../src/gsa/knowledge/common/service-session.mjs';
import {firstLook,prepareInquiry} from '../../../src/gsa/knowledge/common/prospective-inquiry.mjs';

if(!process.permission||process.permission.has('fs.read')||
   process.permission.has('fs.write')||process.permission.has('child'))
  throw Error('Inadequate isolation');
let blocked=false;
try{readFileSync('../read-denied.mjs')}
catch(err){blocked=err.code==='ERR_ACCESS_DENIED'}
if(!blocked)throw Error('Check failed');
let params,active,pair,school;
for await(const line of createInterface({input:process.stdin,crlfDelay:Infinity})){
  const request=JSON.parse(line);
  const start=performance.now(),cpu=process.cpuUsage();
  let result;
  if(request.start&&!params){
    params=request.start;
    if(params.acquire)school=laboratory();
    result={restricted:blocked};
  }else if(request.end&&params)result={};
  else if(school&&request.sample){
    const {memory,sample,limits}=request;
    const first=!pair;
    const ledger=pair?.ledger??session();
    const value=ledger.call(cost=>{
      const {response,issue}=firstLook(memory,sample,limits,cost);
      if(first){
        pair={issue,ledger};
        return {response,issue};
      }
      const change=school.observe(pair.issue,issue,cost);
      pair=undefined;
      return {response,issue,change};
    });
    result={...value,cost:ledger.cost()};
  }else if(!school&&params&&!active&&request.sample){
    active=prepareInquiry(request.memory,request.sample,request.limits,params.rule,params.control);
    result=active.start();
    if(!result.proposal)active=null;
  }else if(active&&typeof request.received==='string'&&Object.keys(request).length===1){
    result=active.receive(request.received);
    active=null;
  }else throw Error('No suitable request');
  const spent=process.cpuUsage(cpu);
  process.stdout.write(JSON.stringify({result,ms:performance.now()-start,
    cpu:spent.user+spent.system,rss:process.memoryUsage.rss()})+'\n');
}
