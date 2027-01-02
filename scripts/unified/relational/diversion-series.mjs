// Fixed constructed worlds, disjoint from all native readers and memories.
import '../readiness/closed.mjs';
import assert from 'node:assert/strict';
import {existsSync,mkdirSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {execFileSync} from 'node:child_process';
import {chamber,settings,assess,open} from './resource-trial.mjs';
import {cohort} from './diversion-world.mjs';
import {mark,budget} from './stock-draw.mjs';
import {save,read} from './stock-trial.mjs';
export const scratch='../u-lab/U940-diversion/';
export const arms=['old','quiet','active','direct','eager'];
const git=(...args)=>execFileSync('git',args,{encoding:'utf8',windowsHide:true}).trim();
export function plan(seed){
  const entries=cohort(seed);
  const tasks=entries.flatMap(({id,law},i)=>arms.map((_,j)=>{
    const arm=arms[(j+i)%arms.length];
    return {i,arm,id,law,course:mark(settings[arm])};
  }));
  return {entries,tasks};
}

export async function execute({scratch,arms,plan,chamber,open,assess}){
  assert.equal(process.argv.length,2);
  assert.match(scratch,/^\.\.\/u-lab\/U\d+-[a-z-]+\/$/);
  assert.equal(git('status','--porcelain'),'');
  const start=performance.now(),source=git('rev-parse','HEAD'),room=await open();
  const {entries,tasks}=plan(source);
  const manifest={source,entries:mark(entries),room:room.manifest,budget,tasks,node:process.version};
  const seal=mark(manifest);assert.equal(room.manifest.seal,chamber);
  assert.equal(tasks.length,arms.length*entries.length);
  mkdirSync(scratch,{recursive:true});
  if(existsSync(scratch+'manifest.json.gz'))assert.equal(mark(read(scratch+'manifest.json.gz')),seal);
  else save(scratch+'manifest.json.gz',manifest);
  assert(!existsSync(scratch+'done.json.gz'));
  let next=0,completed=0,restored=0;
  const checks=[];
  const worker=async()=>{
    for(;;){
      const n=next++;if(n>=tasks.length)return;
      const t=tasks[n],path=scratch+n+'.json.gz';
      if(existsSync(path))restored++;
      else{
        const result=await assess(room,entries[t.i],t.arm);
        save(path,{n,seal,result,receipt:mark([n,seal,result])});
      }
      const r=read(path);assert.equal(r.n,n);assert.equal(r.seal,seal);
      assert.equal(r.receipt,mark([n,seal,r.result]));checks[n]=r.receipt;
      if(++completed%20===0)console.log('C',completed,'of',tasks.length,Math.round(performance.now()-start));
    }
  };
  await Promise.all([worker(),worker()]);
  assert.equal(checks.length,tasks.length);assert.equal(completed,tasks.length);
  assert.equal(git('rev-parse','HEAD'),source);assert.equal(git('status','--porcelain'),'');
  save(scratch+'done.json.gz',{seal,checks,restored,elapsed:performance.now()-start});
  console.log('closed',source,seal,completed,restored);
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)
  await execute({scratch,arms,plan,chamber,open,assess});
