import {commission,synthesize} from '../../../src/gsa/knowledge/common/proof-consultation.mjs';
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

let pending;
function propose(frame){
  queries++;
  const cost=measure({...params.limit},params.policy);
  const issue=commission(frame,cost,params.policy);
  return {frame,cost,issue};
}
function receipt(row,t){
  const {frame,cost,issue}=row;
  const v=synthesize(frame,issue,t,cost);
  const {spent,branches,cuts}=cost.report();
  const p=issue.plan;
  return {status:p.status,reason:p.reason,orders:p.orders,sent:issue.sent,
    blocked:issue.blocked,state:v.state,proofs:v.proofs,possible:v.possible,failures:v.failures,
    spent,branches,cuts,work:p.work,charge:issue.priced.spent.edges,pre:issue.priced.branches,
    exclusion:p.diagnostic,counts:p.simple,
    ...(params.detail&&{issue,v})};
}
for await(const line of createInterface({input:process.stdin,crlfDelay:Infinity})){
  const request=JSON.parse(line);
  const start=performance.now(),cpu=process.cpuUsage();
  let result;
  if(request.start&&!params){
    params=request.start;
    result={restricted:blocked};
  }else if(request.end&&params&&!pending)result={queries};
  else if(request.frames&&params&&!pending){
    pending=request.frames.map(propose);
    result=pending.map(t=>t.issue.sent);
  }else if(pending&&request.receipts?.length===pending.length){
    result=request.receipts.map((v,i)=>receipt(pending[i],v));pending=undefined;
  }
  else throw Error('Unknown input');
  const spent=process.cpuUsage(cpu);
  process.stdout.write(JSON.stringify({result,ms:performance.now()-start,
    cpu:spent.user+spent.system,rss:process.memoryUsage.rss()})+'\n');
}
