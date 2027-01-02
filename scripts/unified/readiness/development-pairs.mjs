// Native A+B development only. Candidate and all conditions sealed together.
import './closed.mjs';
import {pathToFileURL} from 'node:url';
import {readFileSync,existsSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {fileURLToPath} from 'node:url';
import {execFileSync,spawn} from 'node:child_process';
import assert from 'node:assert/strict';
import {digest,openCode,save} from './admissions.mjs';
const {trial}=await import('../transmission/trial.mjs');
export async function runSeries({url,build,chamber,plan,rooms,scratch}){
  assert.match(scratch,/^\.\.\/u-lab\/U\d+-[a-z-]+\/$/);
  for(const task of plan){
    openCode(task.code);
    assert(Object.hasOwn(rooms,task.arm));
  }
  const git=(...args)=>execFileSync('git',args,{encoding:'utf8',windowsHide:true}).trim();

  const lane=process.argv[2];
  assert(lane===undefined||lane==='0'||lane==='1');
  assert.equal(git('status','--porcelain'),'');
  const stamp=git('rev-parse','HEAD');
  const room=await build();
  assert.equal(room.manifest.seal,chamber);
  const manifest={stamp,plan,config:digest(rooms),room:room.manifest,node:process.version};
  const seal=digest(manifest),checks=[];
  // A dispatcher can share a Python singleton within a Node process.
  // Run one session at a time in each of two separate examiners.
  const load=f=>JSON.parse(gunzipSync(readFileSync(scratch+f+'.json.gz')));
  if(lane!==undefined){
    assert.equal(digest(load('manifest')),seal);
    for(let i=+lane;i<plan.length;i+=2){
      const {code,arm}=plan[i];
      const result=await trial(code,room,rooms[arm]);
      const receipt=digest([seal,i,result]);
      save(scratch+i+'.json.gz',{seal,i,result,receipt});
      console.log(i,code,arm,result.won,result.steps.length);
    }
    return;
  }
  assert(!existsSync(scratch));
  save(scratch+'manifest.json.gz',manifest);
  const start=performance.now();
  const examiner=j=>new Promise((resolve,reject)=>{
    const child=spawn(process.execPath,[fileURLToPath(url),String(j)],{stdio:'inherit',windowsHide:true});
    child.once('error',reject);child.once('exit',resolve);
  });
  assert.deepEqual(await Promise.all([examiner(0),examiner(1)]),[0,0]);
  for(let i=0;i<plan.length;i++){
    const v=load(i);
    assert.equal(v.i,i);assert.equal(v.seal,seal);
    assert.equal(digest([seal,i,v.result]),v.receipt);
    checks[i]=v.receipt;
  }
  assert.equal(git('status','--porcelain'),'');assert.equal(git('rev-parse','HEAD'),stamp);
  assert.equal(checks.length,plan.length);
  save(scratch+'done.json.gz',{seal,checks,elapsed:performance.now()-start});
  console.log('sealed',seal,checks.length);
}
