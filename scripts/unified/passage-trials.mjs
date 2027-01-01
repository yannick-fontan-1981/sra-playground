// U788. Frozen structural transfer to closed symbolic C trials only.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
import {gzipSync,gunzipSync} from 'node:zlib';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {draw,view,observation,canonical} from './passage-draw.mjs';
import {breadth,review,horizon} from './passage-world.mjs';
import {limits,variations,fingerprint} from './passage-reader.mjs';

export const hash=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
export const readArchive=f=>JSON.parse(gunzipSync(readFileSync(f)));
export const policy={name:'passage-1',limits,variations,fingerprint,horizon,
  priority:'win-in-both-rotations',unreachable:'report-separately',memory:'cold'};
const program=fileURLToPath(new URL('./passage-reader.mjs',import.meta.url));
const revision=()=>execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim();
const clean=()=>assert.equal(execFileSync('git',['status','--porcelain','--untracked-files=all'],{encoding:'utf8'}),'');
export function pilot(arm,tier,inputs){
  const clock=performance.now();
  const raw=execFileSync(process.execPath,[program],{input:JSON.stringify({inputs,arm,tier}),
    encoding:'utf8',maxBuffer:64*1024*1024});
  const batch=JSON.parse(raw);
  assert.equal(batch.fingerprint,fingerprint);
  assert.equal(batch.results.length,inputs.length);
  return {arm,tier,...batch,ms:performance.now()-clock};
}
export const forms=worlds=>worlds.flatMap(t=>t.rotations.map(r=>view(t.base,r)));
export const inputs=worlds=>forms(worlds).map(t=>observation(t,horizon));
export const trials=Object.keys(limits).flatMap(tier=>
  (tier==='tight'?Object.keys(variations):Object.keys(variations).reverse()).map(arm=>({tier,arm})));
export function code([at,m,c,b]){
  return String.fromCharCode(0,at,-1,...c<0?[]:[c],-1,m,-1,-1,...b<0?[]:[b],-1);
}
export function receipt(world,t,tier){
  assert.equal(t.commands.length,t.predictions.length);
  assert.equal(!!t.commands.length,t.offer);
  for(const [k,v]of Object.entries(t.spent)){
    assert(Number.isSafeInteger(v)&&v>=0&&v<=({...limits[tier],walks:8,investigations:4,tests:12288,probes:12})[k]);
  }
  assert(t.branches<=32);
  const actual=review(world,t.commands);
  const n=actual.trace.findIndex((s,i)=>code(s)!==t.predictions[i]);
  const discrepancy=n>=0?n+1:actual.valid?null:actual.trace.length+1;
  return {solved:actual.solved&&actual.valid,discrepancy,steps:actual.trace.length,
    moved:actual.trace.some(t=>t[1]!==world.mirror),dropped:actual.trace.some(t=>t[3]>=0),
    active:actual.crossings.filter(t=>t.support).length,permanent:actual.crossings.filter(t=>t.floor).length,
    crossed:actual.crossings.length,contacts:actual.contacts,returns:hash(actual.trace)};
}
export function verify(data,{bounds=true}={}){
  assert.deepEqual(data.policy,policy);
  const worlds=draw(data.source);
  assert.equal(worlds.length,120);
  assert.deepEqual(worlds,data.worlds);
  const scenes=forms(worlds);
  assert.equal(data.input,hash(inputs(worlds)));
  assert.equal(new Set(scenes.map(canonical)).size,scenes.length);
  assert.deepEqual(data.series.map(({arm,tier})=>({arm,tier})),trials);
  if(bounds)assert.deepEqual(data.bounds,worlds.map(t=>[breadth(t.base),breadth(t.base,{lock:true})]));
  for(const row of data.series){
    assert.equal(row.fingerprint,fingerprint);
    assert.equal(row.results.length,scenes.length);
    for(const [i,item]of row.results.entries()){
      assert.deepEqual(item.receipt,receipt(scenes[i],item,row.tier));
      const [all,fixed]=data.bounds[Math.floor(i/2)];
      if(item.receipt.solved){
        assert.notEqual(all.status,'unreachable-within-budget');
        if(!item.receipt.moved)assert.notEqual(fixed.status,'unreachable-within-budget');
        if(all.status==='reachable')assert(all.length<=item.commands.length);
      }
    }
  }
  return data;
}

export function series(source){
  clean();assert.equal(revision(),source);
  const started=performance.now(),worlds=draw(source),scenes=forms(worlds);
  const packets=inputs(worlds),series=[];
  for(const {tier,arm}of trials){
    const row=pilot(arm,tier,packets);
    for(const [i,t]of row.results.entries())t.receipt=receipt(scenes[i],t,tier);
    series.push(row);
    console.log(tier,arm,Math.round(row.ms),row.results.filter(t=>t.receipt.solved).length,
      row.results.filter(t=>t.receipt.discrepancy).length);
  }
  // Bounds are measured only after the last controller has exited.
  const bounds=worlds.map(t=>[breadth(t.base),breadth(t.base,{lock:true})]);
  clean();assert.equal(revision(),source);
  return {source,policy,worlds,input:hash(packets),series,bounds,node:process.version,ms:performance.now()-started};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [out,source]=process.argv.slice(2);
  if(source){
    assert(!existsSync(out));
    const data=series(source);
    writeFileSync(out,gzipSync(JSON.stringify(data),{level:9}),{flag:'wx'});
  }
  const validated=verify(readArchive(out));
  console.log('verified',validated.source,validated.worlds.length,validated.series.length);
}
