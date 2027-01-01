// Examiner-side queue. Closed native roster only. One process per
// worker, fresh factories and a fresh native environment per entry.
import assert from 'node:assert/strict';
import {execFileSync,spawn} from 'node:child_process';
import {existsSync} from 'node:fs';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {openCode,registry} from './discovery-roster.mjs';
import {digest,read,save} from './harness.mjs';
import {sourceRevision} from './project-occasions.mjs';

const pathFor=(root,arm,code)=>join(root,arm,code+'.json.gz');
// Leave room for the atomic writer's temporary suffix, including
// under Windows' limit on individual path components. Retain support
// for the older long index in recovered batches. The full ordered
// choices are always verified in the file, independently of its name.
export function batchIndex(root,arms,reading=false){
  const label=arms.join(',');
  const legacy=join(root,'index-'+label+'.json.gz');
  if(label.length<=210)return legacy;
  const short=join(root,'index-'+digest(arms)+'.json.gz');
  if(reading&&label.length<=241&&!existsSync(short)&&existsSync(legacy))return legacy;
  return short;
}
function clean(){
  assert.equal(execFileSync('git',['status','--porcelain','--untracked-files=all'],{encoding:'utf8'}),'');
  return sourceRevision();
}
function checked(root,arm,code,source,policy){
  const item=read(pathFor(root,arm,code));
  assert.equal(item.source,source);
  assert.equal(item.policy,policy);
  assert.equal(item.arm,arm);
  assert.deepEqual(item.origin,openCode(code));
  assert.equal(item.seal,digest(item.result));
  assert.equal(item.node,process.version);
  return item;
}
// A diagnostic may keep a declared subset of the already open registry.
// Selection never enlarges the registry and never changes an entry.
function population(codes){
  if(codes===undefined)return registry;
  assert(Array.isArray(codes)&&codes.length>0);
  const rows=registry.filter(t=>codes.includes(t.code));
  assert.deepEqual(rows.map(t=>t.code),codes);
  return rows;
}
export async function runAdmissions(url,menu,run,parameters,argv=process.argv.slice(2),codes){
  const [root,selection,n,index]=argv;
  assert(root&&selection&&/^[a-z,]+$/.test(selection));
  const arms=selection.split(','),count=Number(n);
  assert.equal(arms.length,new Set(arms).size);
  assert(arms.every(x=>menu.includes(x)));
  assert(Number.isInteger(count)&&count>0&&count<=6);
  const plan=population(codes).flatMap(({code},i)=>arms.map((_,j)=>({code,arm:arms[(i+j)%arms.length]})));
  const source=clean(),policy=digest(parameters);
  if(index===undefined){
    const start=performance.now();
    const outcomes=await Promise.all(Array.from({length:count},(_,j)=>new Promise(resolve=>{
      const worker=spawn(process.execPath,['--max-old-space-size=2048',fileURLToPath(url),...argv,String(j)],
        {stdio:'inherit',windowsHide:true});
      worker.on('exit',exit=>resolve(exit));
    })));
    assert(outcomes.every(x=>x===0),JSON.stringify(outcomes));
    const receipts=plan.map(({arm,code})=>checked(root,arm,code,source,policy).seal);
    assert.equal(clean(),source);
    save(batchIndex(root,arms),{source,policy,node:process.version,arms,count,
      plan,receipts,elapsedMs:performance.now()-start});
    console.log('checked',source,policy,plan.length,Math.round(performance.now()-start));
    return;
  }
  assert(Number.isInteger(+index)&&+index>=0&&+index<count);
  for(const [i,{arm,code}]of plan.entries()){
    if(i%count!==+index)continue;
    const dest=pathFor(root,arm,code);
    if(existsSync(dest)){checked(root,arm,code,source,policy);continue}
    const origin=openCode(code),start=performance.now(),cpu=process.cpuUsage();
    const result=await run(arm,code);
    const elapsedMs=performance.now()-start,time=process.cpuUsage(cpu);
    assert(elapsedMs<600000,'per-case time ceiling');
    const peakKiB=process.resourceUsage().maxRSS;
    assert.equal(sourceRevision(),source);
    save(dest,{arm,origin,source,node:process.version,policy,result,seal:digest(result),elapsedMs,
      peakKiB,cpuUs:time.user+time.system});
    console.log(arm,code,result.won,result.steps?.length,Math.ceil(elapsedMs),peakKiB);
  }
}
export function frozenBatch(root,arms,codes){
  const roster=population(codes);
  const index=read(batchIndex(root,arms,true));
  assert.deepEqual(index.arms,arms);
  assert.equal(index.plan.length,roster.length*arms.length);
  assert.equal(index.receipts.length,index.plan.length);
  const keys=new Set();
  const items=index.plan.map(({arm,code},i)=>{
    assert(arms.includes(arm));openCode(code);
    assert(roster.some(t=>t.code===code));
    const key=[arm,code].join('/');
    assert(!keys.has(key));keys.add(key);
    const t=checked(root,arm,code,index.source,index.policy);
    assert.equal(t.seal,index.receipts[i]);return t;
  });
  return {index,items};
}
