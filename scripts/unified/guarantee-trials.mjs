// The old C groups and the independent C challenge use the same pilot
// entry and recorder. A model is created from scratch for every episode.
import assert from 'node:assert/strict';
import {execFileSync,fork} from 'node:child_process';
import {existsSync,writeFileSync} from 'node:fs';
import {gzipSync} from 'node:zlib';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {detached} from './detached-model.mjs';
import {trial,digest,logical,arms as old} from './redistribution-trial.mjs';
import {laws} from './redistribution-draw.mjs';
import {ceiling} from './redistribution-world.mjs';
import {audit} from './redistribution-study.mjs';
import {readData} from './redistribution-results.mjs';

export const active={terms:{endpoints:true},variation:{joint:true}};
export const arms={
  model:active,prior:{},endpoints:{terms:{endpoints:true}},joint:{variation:{joint:true}},
  existing:{terms:active.terms,variation:{joint:true,project:false}},
  passive:{terms:active.terms,variation:{joint:true,showOnly:true}},
  direct:{...active,direct:true},permuted:{...active,...old.permuted},
  single:old.single,point:old.point,
  simple:{...active,policy:'first'},information:{...active,policy:'information'},
  replaceable:{variation:active.variation,terms:{...active.terms,...old.replaceable.terms}},
  withdraw:{...active,...old.withdraw},recompute:{variation:active.variation,terms:{...active.terms,recompute:true}},
  solo:{terms:{endpoints:true,independent:true}},
  unbudgeted:{terms:active.terms,variation:{joint:true,reserve:false}},
  jointUnbudgeted:{variation:{joint:true,reserve:false}},
  fixed:{variation:active.variation,terms:{endpoints:true,fixed:true}},
  tied:{variation:active.variation,terms:{endpoints:true,tied:true}}
};
const names=Object.keys(arms);
const git=(...items)=>execFileSync('git',items,{encoding:'utf8'}).trim();
export function current(){
  assert.equal(git('status','--porcelain','--untracked-files=all'),'');
  return git('rev-parse','HEAD');
}
function compact(r){
  for(const [i,{proof,usage}]of r.full.entries()){
    const a=proof.attempts.find(t=>t.impossible);
    const b=proof.attempts.find(t=>t.joint);
    const v=r.log[i];
    if(a?.impossible.length)v.impossible=a.impossible.length;
    if(b)v.assembly=b.joint;
    v.sense=+usage.perception.toFixed(4);
    v.plan=+usage.projection.toFixed(4);
  }
  delete r.full;
  return r;
}
export const behavior=t=>({...logical(t),log:logical(t).log.map(({sense,plan,...a})=>a)});
export const legacy=t=>({...behavior(t),log:behavior(t).log.map(({impossible,assembly,...a})=>a)});
async function armRun(name,groups,link,sha){
  assert.equal(current(),sha);
  const tic=performance.now(),cpu=process.cpuUsage();
  const {createCommon,receipt}=await detached('incidence');
  assert.equal(digest(receipt),link);
  const load=performance.now()-tic;
  const rows=groups.map(({world,skins})=>skins.map(skin=>
    laws(world.locks).map(rule=>compact(trial(createCommon,arms[name],world,skin,rule,true)))));
  const signature=digest(rows.flat(2).map(behavior));
  return {rows,signature,link,stats:{load,elapsed:performance.now()-tic,cpu:process.cpuUsage(cpu),
    peakKiB:process.resourceUsage().maxRSS}};
}
function launch(name,link,sha,groups){
  return new Promise((resolve,reject)=>{
    const sub=fork(fileURLToPath(import.meta.url),['--one',name,link,sha],{serialization:'advanced',execArgv:[]});
    let found;
    sub.once('message',x=>{found=x});
    sub.once('error',reject);
    sub.once('exit',code=>{
      if(code||!found)return reject(Error('Missing '+name+' exit '+code));
      console.log(name,found.rows.flat(2).filter(t=>t.won).length,found.signature.slice(0,12));
      resolve(found);
    });
    sub.send(groups.map(({world,skins})=>({world,skins})));
  });
}
export function verify(data,expected){
  assert.deepEqual(data.arms,arms);
  assert.deepEqual(names,Object.keys(data.runs));
  assert.deepEqual(data.groups,expected);
  for(const [i,group]of data.groups.entries()){
    assert.deepEqual(group.bound,ceiling(group.world,laws(group.world.locks)));
    for(const run of Object.values(data.runs))audit(group,run.rows[i]);
  }
  for(const run of Object.values(data.runs)){
    assert.equal(run.rows.length,expected.length);
    assert.equal(run.link,digest(data.linkage));
    assert.equal(run.signature,digest(run.rows.flat(2).map(behavior)));
  }
}
export function compareBase(data,old){
  for(const arm of ['prior','point','single']){
    const reference=old.runs[arm==='prior'?'model':arm];
    assert.equal(digest(data.runs[arm].rows.flat(2).map(legacy)),reference.signature);
  }
}
export async function compare(to,groups,version,sha){
  assert(to?.endsWith('.json.gz')&&!existsSync(to));
  assert.equal(sha,current());
  const t=performance.now(),runs={};
  const linkage=(await detached('incidence')).receipt;
  for(let i=0;i<names.length;i+=4){
    const part=names.slice(i,i+4);
    const results=await Promise.all(part.map(n=>launch(n,digest(linkage),sha,groups)));
    for(const [k,name]of part.entries())runs[name]=results[k];
  }
  const data={sha,version,groups,linkage,runs,arms,elapsed:performance.now()-t,node:process.version};
  assert.equal(sha,current());
  writeFileSync(to,gzipSync(JSON.stringify(data),{level:9}),{flag:'wx'});
  const recorded=readData(to);verify(recorded,groups);
  return recorded;
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [, ,file,name,link,sha]=process.argv;
  if(file==='--one'){
    const groups=await new Promise(r=>process.once('message',r));
    const answer=await armRun(name,groups,link,sha);
    process.send(answer,()=>process.disconnect());
  }else{
    const prior=readData();
    const data=await compare(file,prior.groups,'U765b',current());
    compareBase(data,prior);
    console.log('Verified',names.length,'controls and previous evidence.');
  }
}
