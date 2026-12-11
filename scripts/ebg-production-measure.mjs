import { readFileSync, createReadStream, writeFileSync } from 'node:fs';
import { createInterface } from 'node:readline';
import { join } from 'node:path';
const [directory, mode, solver, factor]=process.argv.slice(2);
const result=JSON.parse(readFileSync(join(directory,'result.jsonl'),'utf8').trim());
const actions=[],withdrawals=[],needs=[];
const seen=new Set();
for await (const line of createInterface({input:createReadStream(join(directory,'result.jsonl.audit.jsonl')),crlfDelay:Infinity})){
  const row=JSON.parse(line);
  if(row.kind!=='action')continue;
  const {sequence,level,command,family,rawChoice,summary,receipt}=row;
  actions.push({sequence,level,command,family,criterion:rawChoice?.criterion,capturedAt:summary?.choice?.capturedAt,
    delta:receipt?.changes?.totalPixels,frames:receipt?.frameCount,check:summary?.check,
    production:rawChoice?.facts?.history?.pendingPulse ? 'pulse':rawChoice?.facts?.intention==='commit'?'sustained':null});
  const scan=value=>{
    if(!value||typeof value!=='object')return;
    if(value.kind==='sic_fallback_primary_withdrawn'||value.kind==='sic_fallback_primary_retained'){
      const id=JSON.stringify(value);if(!seen.has(id)){seen.add(id);withdrawals.push({sequence,...value});}
    }
    if(value.rule==='production_contrast_moves_revalidation_to_later_priority'){
      const id=JSON.stringify(value);if(!seen.has(id)){seen.add(id);needs.push({sequence,...value});}
    }
    for(const item of Object.values(value))scan(item);
  };
  scan(row.availableDecision);scan(row.acquiredState);scan(row.decision);
}
const measurement={mode,solver,factor,source:result.sourceSha,sourceDirty:result.sourceDirty,
  status:result.status,reason:result.reason,levels:result.levels,actions:result.actions,wallMs:result.wallMs,
  trace:result.trace,series:result.series,levelStats:result.levelStats?.map(({level,won,actions,ms,gameMs,budget,prefixHash})=>
    ({level,won,actions,ms,gameMs,budget,prefixHash})),withdrawals,needs,decisions:actions};
writeFileSync(join(directory,'measurement.json'),JSON.stringify(measurement,null,2)+'\n');
console.log(JSON.stringify({mode,solver,factor,levels:result.levels,actions:result.actions,status:result.status,withdrawals:withdrawals.length,needs:needs.length}));
if(result.status==='harness_error'||result.sourceDirty)process.exitCode=1;
