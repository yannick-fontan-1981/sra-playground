// Draw once from a clean detached revision. The host and independent
// judge can see the construction. Each model sees only its own display.
import assert from 'node:assert/strict';
import {randomBytes} from 'node:crypto';
import {execFileSync,spawn} from 'node:child_process';
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {join} from 'node:path';
import {bases,conditions} from './correspondence-draw.mjs';
import {optimum,views} from './correspondence-world.mjs';
import {episode,budget,replay} from './correspondence-episode.mjs';
import {problems,windows} from './correspondence-silence.mjs';
import {signature,verifyRun} from './correspondence-judge.mjs';
import {detached} from './detached-model.mjs';
import {digest,read,save} from './harness.mjs';
import {policies} from './term-study.mjs';

export const arms={...windows,onehop:{...policies.onehop,responseWindow:'local'},
  rigid:{...policies.rigid,responseWindow:'local'},unbound:policies.prior,specialist:null};
export const names=Object.keys(arms);
const menu=digest({arms,budget,views});
const git=(...args)=>execFileSync('git',args,{encoding:'utf8',windowsHide:true}).trim();
const tip=()=>{
  assert.equal(git('status','--porcelain','--untracked-files=all'),'');
  assert.equal(git('rev-parse','--abbrev-ref','HEAD'),'HEAD');
  return git('rev-parse','HEAD');
};
const origin=root=>join(root,'origin.json.gz');
const row=(root,i)=>join(root,'world-'+i+'.json.gz');
export function design(seed){
  const used=new Set(Object.values(problems).map(signature));
  return bases(seed).map(t=>{
    const hash=signature(t.spec),overlap=used.has(hash);used.add(hash);
    return {...t,hash,overlap};
  });
}
function validate(plan){
  assert.equal(plan.source,tip());assert.equal(plan.node,process.version);
  assert.equal(plan.menu,menu);assert.deepEqual(plan.worlds,design(plan.seed));
  return plan;
}
function path(run){
  const {setup,elapsed,cpu,actor,...rest}=run;
  return rest;
}
export function fingerprint(outcomes){
  return digest(outcomes.map(({control,best,cases})=>({
    control,best,cases:cases.map(({view,results})=>({view,
      results:names.map(arm=>path(results[arm]))}))
  })));
}
function runWorld({family,spec},index,factory){
  return conditions(family).map((control,c)=>{
    const instance={...spec,control},best=optimum(instance);
    const cases=views.map((view,j)=>{
      const results={};
      for(let shift=0;shift<names.length;shift++){
        const key=names[(index+c+j+shift)%names.length];
        const trial=episode(instance,view,arms[key]?factory:null,arms[key]);
        replay(instance,view,trial);
        verifyRun(instance,view,trial);
        if(trial.credit)assert(best.cut||best.steps<=trial.actions.length);
        results[key]=trial;
      }
      assert.equal(new Set(names.map(a=>results[a].initial)).size,1);
      return {view,results};
    });
    return {control,best,cases};
  });
}
async function work(root,index,stride){
  const plan=validate(read(origin(root)));
  const {createCommon,receipt}=await detached('term-inquiry');
  assert.equal(plan.detached,digest(receipt));
  for(let i=index;i<plan.worlds.length;i+=stride){
    const file=row(root,i);
    if(existsSync(file)){
      const item=read(file);
      assert.equal(item.origin,digest(plan));assert.equal(item.index,i);
      assert.equal(fingerprint(item.outcomes),item.fingerprint);
      continue;
    }
    const begin=performance.now();
    const outcomes=runWorld(plan.worlds[i],i,createCommon);
    assert.equal(plan.source,tip());
    const elapsed=performance.now()-begin;
    save(file,{origin:digest(plan),index:i,outcomes,fingerprint:fingerprint(outcomes),elapsed,
      peakKiB:process.resourceUsage().maxRSS});
    console.log('world',i,Math.round(elapsed));
  }
}
export function collect(root){
  const plan=read(origin(root));
  assert.deepEqual(plan.worlds,design(plan.seed));
  assert.equal(plan.menu,menu);
  const entries=plan.worlds.map((_,i)=>{
    const item=read(row(root,i));
    assert.equal(item.origin,digest(plan));assert.equal(item.index,i);
    assert.equal(item.fingerprint,fingerprint(item.outcomes));
    return item;
  });
  return {plan,entries};
}
async function run(action,root,n,from){
  assert(typeof root==='string'&&root.length);
  assert(Number.isInteger(n)&&n>0&&n<=5);
  if(action==='child')return work(root,Number(from),n);
  if(action==='draw'){
    const source=tip();
    assert(!existsSync(root));
    const {receipt}=await detached('term-inquiry');
    const seed=randomBytes(32).toString('hex');
    save(origin(root),{source,node:process.version,seed,menu,detached:digest(receipt),worlds:design(seed)});
    console.log('sealed',source,seed);
  }else if(action==='repeat'){
    assert(!existsSync(root));
    save(origin(root),validate(read(origin(from))));
  }else assert.equal(action,'resume');
  const plan=validate(read(origin(root)));
  const workers=await Promise.all(Array.from({length:n},(_,j)=>new Promise(resolve=>{
    const p=spawn(process.execPath,[process.argv[1],'child',root,String(n),String(j)],{stdio:'inherit',windowsHide:true});
    p.on('exit',resolve);
  })));
  assert(workers.every(t=>t===0),JSON.stringify(workers));
  const {entries}=collect(root);
  if(action==='repeat'){
    const earlier=collect(from);
    assert.deepEqual(plan,earlier.plan);
    assert.deepEqual(entries.map(t=>t.fingerprint),earlier.entries.map(t=>t.fingerprint));
  }
  console.log('verified',entries.length,digest(entries.map(t=>t.fingerprint)));
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)
  await run(process.argv[2],process.argv[3],Number(process.argv[4]),process.argv[5]);
