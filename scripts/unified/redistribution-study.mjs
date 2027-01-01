// C only, one fresh process per control. The generator is sealed before
// the first draw. No native data, progress summaries or withheld worlds.
import assert from 'node:assert/strict';
import {execFileSync,fork} from 'node:child_process';
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
import {gzipSync,gunzipSync} from 'node:zlib';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {draw,laws} from './redistribution-draw.mjs';
import {ceiling} from './redistribution-world.mjs';
import {trial,digest,arms,replay,logical} from './redistribution-trial.mjs';
import {detached} from './detached-model.mjs';

const self=fileURLToPath(import.meta.url);
const git=(...items)=>execFileSync('git',items,{encoding:'utf8'}).trim();
const names=Object.keys(arms);
const file=f=>JSON.parse(gunzipSync(readFileSync(f)));
const store=(f,body)=>writeFileSync(f,gzipSync(JSON.stringify(body),{level:9}),{flag:'wx'});
function source(){
  assert.equal(git('status','--porcelain','--untracked-files=all'),'');
  return git('rev-parse','HEAD');
}
export function audit(group,records){
  const {world,skins}=group;
  const rules=laws(world.locks);
  assert.equal(records.length,skins.length);
  for(const [j,skin] of skins.entries()){
    const seen=new Map();
    assert.equal(records[j].length,rules.length);
    let won=0;
    for(const [k,law]of rules.entries()){
      const r=records[j][k];replay(r,world,skin,law);
      let prefix='';
      for(const step of r.log){
        const decision=step.abstain?'wait':step.command.join();
        if(seen.has(prefix))assert.equal(seen.get(prefix),decision,'inconsistent before a visible fork');
        seen.set(prefix,decision);
        prefix+='|'+decision+'/'+Number(step.blocked);
      }
      if(r.won){
        assert(group.bound.starts[k]!=null&&group.bound.starts[k]<=r.log.length);
        won++;
      }
    }
    assert(won<=group.bound.compatible);
  }
}
export function verify(data){
  const bases=draw(data.sha);
  assert.deepEqual(data.arms,arms);
  assert.equal(data.groups.length,bases.length);
  assert.deepEqual(Object.keys(data.runs),names);
  assert.equal(data.node.split('.')[0],'v24');
  for(const [i,base]of bases.entries()){
    const group=data.groups[i];
    assert.deepEqual(group,{...base,bound:ceiling(base.world,laws(base.world.locks))});
    for(const name of names){
      const batch=data.runs[name];
      assert.equal(batch.rows.length,bases.length);
      assert.equal(batch.link,digest(data.linkage));
      audit(group,batch.rows[i]);
    }
  }
  for(const batch of Object.values(data.runs))
    assert.equal(batch.signature,digest(batch.rows.flat(2).map(logical)));
}
async function execute(name,sha){
  assert.equal(source(),sha);
  assert(Object.hasOwn(arms,name));
  const tic=performance.now(),usage=process.cpuUsage();
  const {createCommon,receipt}=await detached('incidence');
  const load=performance.now()-tic;
  const rows=draw(sha).map(({world,skins})=>skins.map(skin=>
    laws(world.locks).map(law=>trial(createCommon,arms[name],world,skin,law))));
  const signature=digest(rows.flat(2).map(logical));
  return {rows,signature,link:digest(receipt),stats:{load,elapsed:performance.now()-tic,
    cpu:process.cpuUsage(usage),peakKiB:process.resourceUsage().maxRSS}};
}
function launch(name,sha){
  return new Promise((resolve,reject)=>{
    const sub=fork(self,['--one',name,sha],{serialization:'advanced',execArgv:[]});
    let found;
    sub.on('message',x=>{found=x});
    sub.on('error',reject);
    sub.on('exit',code=>{
      if(code||!found)return reject(Error('No result for '+name+', '+code));
      console.log(name,found.rows.flat(2).filter(t=>t.won).length,found.signature.slice(0,12));
      resolve(found);
    });
  });
}
async function run(to){
  assert(to?.endsWith('.json.gz')&&!existsSync(to),'New destination required');
  const t=performance.now(),sha=source();
  const linkage=(await detached('incidence')).receipt;
  const groups=draw(sha).map(g=>({...g,bound:ceiling(g.world,laws(g.world.locks))}));
  const runs={};
  for(let i=0;i<names.length;i+=4){
    const part=names.slice(i,i+4);
    const results=await Promise.all(part.map(n=>launch(n,sha)));
    for(const [k,name]of part.entries())runs[name]=results[k];
  }
  const data={sha,linkage,node:process.version,arms,groups,runs,elapsed:performance.now()-t};
  assert.equal(source(),sha);
  store(to,data);
  verify(file(to));
  console.log('verified',names.length,groups.length,'bases',runs.model.rows.flat(2).length,'episodes per control');
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [, ,op,target,sha]=process.argv;
  if(op==='--one'){
    assert(process.send);
    process.send(await execute(target,sha));
  }else if(op==='--verify'){
    const data=file(target);verify(data);console.log('verified',data.sha);
  }else await run(op);
}
