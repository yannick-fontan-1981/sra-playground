// No file service, native engine, examiner law, labels or future pair.
import {createInterface} from 'node:readline';
import {readFileSync} from 'node:fs';
import {induce,compileProfiles} from '../../../src/gsa/knowledge/common/induce-ports.mjs';
import {shortList} from '../../../src/gsa/knowledge/common/service-shortlist.mjs';
if(!process.permission||process.permission.has('fs.read')||
  process.permission.has('fs.write')||process.permission.has('child'))
  throw Error('Inadequate isolation');
let blocked=false;
try{readFileSync('../read-denied.mjs')}catch(e){blocked=e.code==='ERR_ACCESS_DENIED'}
if(!blocked)throw Error('Missing boundary');
let params,queries=0,trained=false;
const keys=(obj,names)=>{
  if(Object.keys(obj).sort().join(' ')!==names)throw Error('Unknown inputs');
};
for await(const line of createInterface({input:process.stdin,crlfDelay:Infinity})){
  const v=JSON.parse(line),start=performance.now(),cpu=process.cpuUsage();
  let result;
  if(v.start&&!params){
    params=v.start;
    keys(params,'limit memory');
    result={restricted:true};
  }else if(v.end&&params)result={queries};
  else if(v.traces&&params&&!queries){
    keys(v,'traces');trained=true;queries++;
    result=induce(v.traces,params.memory,params.limit);
  }else if(v.offers&&params&&!trained){
    keys(v,'mode offers');
    const mode=v.mode;
    result=v.offers.map(({tools})=>compileProfiles(tools,params.memory,params.limit,mode));
    queries+=result.length;
  }else if(v.inputs&&params&&!trained){
    keys(v,'inputs options');
    // No catalog is paired with observations during acquisition. The
    // offer list must already be sealed before the current need arrives.
    result=v.inputs.map(({frame,charge})=>{
      if(charge.branches!==0||charge.cuts!==0)throw Error('Unexpected generation');
      for(const k of Object.keys(params.limit)){
        if(charge.spent[k]+charge.left[k]!==params.limit[k]||charge.spent[k]<0||
          charge.left[k]<0)throw Error('Unpaid retrieval');
      }
      const entry=shortList(frame,charge.left,v.options);
      const total=entry.charge;
      for(const k of Object.keys(charge.left))total.spent[k]+=charge.spent[k];
      return entry;
    });
    queries+=result.length;
  }else throw Error('Invalid message');
  const spent=process.cpuUsage(cpu);
  process.stdout.write(JSON.stringify({result,ms:performance.now()-start,
    cpu:spent.user+spent.system,rss:process.memoryUsage.rss()})+'\n');
}
