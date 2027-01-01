// Examiner-side C runner. A separate worker per intervention keeps
// timings, episode state, caches and version counters out of other arms.
import assert from 'node:assert/strict';
import {execFileSync,fork} from 'node:child_process';
import {existsSync,writeFileSync,readFileSync} from 'node:fs';
import {gzipSync,gunzipSync} from 'node:zlib';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {detached} from './detached-model.mjs';
import {audit,behavior,session} from './referential-session.mjs';
import {digest} from './redistribution-trial.mjs';
import {generate} from './referential-draw.mjs';
import {frozen,policies} from './referential-policies.mjs';

export const archive='docs/unified/evidence/U773b-twins.json.gz';
export const read=f=>JSON.parse(gunzipSync(readFileSync(f)));
const git=(...a)=>execFileSync('git',a,{encoding:'utf8'}).trim();
export function current(){
  assert.equal(git('status','--porcelain','--untracked-files=all'),'');
  return git('rev-parse','HEAD');
}
const order=Object.keys(policies);
export const seal=rows=>digest(rows.flat(2).map(behavior));

async function once(settings,graph,sha,groups){
  assert.equal(current(),sha);
  const tic=performance.now(),cpu=process.cpuUsage();
  const {createCommon,receipt}=await detached('constraint-inquiry');
  assert.equal(digest(receipt),graph);
  const load=performance.now()-tic;
  const rows=groups.map(({world,rules,skins})=>skins.map(skin=>
    rules.map(rule=>session(createCommon,settings,world,skin,rule))));
  return {rows,signature:seal(rows),graph,stats:{
    load,cpu:process.cpuUsage(cpu),elapsed:performance.now()-tic,peakKiB:process.resourceUsage().maxRSS}};
}
function run(arm,sha,groups,settings,graph){
  return new Promise((resolve,reject)=>{
    const sub=fork(fileURLToPath(import.meta.url),['--one',arm,sha],{serialization:'advanced',execArgv:[]});
    let found;
    sub.once('message',x=>{found=x});
    sub.once('error',reject);
    sub.once('exit',code=>{
      if(code||!found)return reject(Error('Incomplete '+arm+' exit '+code));
      console.log(arm,found.rows.flat(2).filter(t=>t.won).length,found.signature.slice(0,12));
      resolve(found);
    });
    sub.send({settings,graph,groups:groups.map(({world,skins,rules})=>({world,skins,rules}))});
  });
}
export function verify(data){
  assert.equal(data.version,'references/v1');
  assert.deepEqual(data.policies,policies);
  assert.equal(digest(data.linkage),frozen);
  assert.deepEqual(data.groups,generate(data.sha));
  assert.deepEqual(Object.keys(data.runs),order);
  for(const arm of order){
    const x=data.runs[arm];
    assert.equal(x.graph,frozen);
    assert.equal(x.signature,seal(x.rows));
    assert.equal(x.rows.length,data.groups.length);
    for(const [i,t]of x.rows.entries())audit(data.groups[i],t);
  }
  return data;
}
export async function compare(sha,groups,controls,graph){
  const runs={},arms=Object.keys(controls);
  for(let j=0;j<arms.length;j+=4){
    const keys=arms.slice(j,j+4);
    const done=await Promise.all(keys.map(k=>run(k,sha,groups,controls[k],graph)));
    for(const [q,k]of keys.entries())runs[k]=done[q];
  }
  return runs;
}
export async function draw(path){
  assert(path?.endsWith('.json.gz')&&!existsSync(path));
  const sha=current(),tic=performance.now();
  const linkage=(await detached('constraint-inquiry')).receipt;
  assert.equal(digest(linkage),frozen);
  const groups=generate(sha);
  const runs=await compare(sha,groups,policies,frozen);
  const data={version:'references/v1',sha,policies,linkage,groups,runs,node:process.version,
    elapsed:performance.now()-tic};
  assert.equal(current(),sha);
  writeFileSync(path,gzipSync(JSON.stringify(data),{level:8}),{flag:'wx'});
  return verify(read(path));
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [op,name,sha]=process.argv.slice(2);
  if(op==='--one'){
    const {groups,settings,graph}=await new Promise(r=>process.once('message',r));
    const answer=await once(settings,graph,sha,groups);
    process.send(answer,()=>process.disconnect());
  }else{
    const d=op==='--draw'?await draw(name):verify(read(op??archive));
    console.log(d.sha,d.groups.length,Object.keys(d.runs).length,d.elapsed.toFixed(0));
  }
}
