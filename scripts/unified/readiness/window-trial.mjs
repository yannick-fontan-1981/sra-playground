// Native A+B development only. Candidate and all conditions sealed together.
import './closed.mjs';
import {pathToFileURL} from 'node:url';
import {readFileSync,existsSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
import {digest,openCode,save} from './admissions.mjs';
import {build} from './window-acquisition.mjs';
const {trial}=await import('../transmission/trial.mjs');
const lessons=JSON.parse(readFileSync('docs/unified/instruction/discretion.json','utf8'));
const basic={controls:{},lessons},on={observeWindow:true};
const withSettings=controls=>({controls:{...on,...controls},lessons});
export const rooms={
  old:basic,active:withSettings({}),silent:withSettings({noWindowAuthority:true}),
  unconditional:withSettings({alwaysReopen:true,noWindowAuthority:true}),
  reverse:withSettings({reverseMembership:true}),muteReverse:withSettings({noWindowAuthority:true,reverseMembership:true}),
  forceReverse:withSettings({alwaysReopen:true,noWindowAuthority:true,reverseMembership:true}),
  direct:withSettings({directReception:true}),restart:withSettings({}),
  empty:{controls:{},lessons:[]}
};
assert.equal(digest(basic),'ed11d6096194cfc13771b22b508b6afc51f7456251e635890601653194e6f547');
export const plan=['DICO','AS66','HOLE','REWI'].flatMap((code,i)=>{
  openCode(code);
  const settings=i?['active','old','silent']:Object.keys(rooms);
  return settings.map((_,j)=>({code,arm:settings[(i+j)%settings.length]}));
});
export const chamber='f8278ac05edcee3123ef0b54343e228a99545f81f9bb5bcc480bcd9c9af56405';
export const scratch='../u-lab/U933-window/';
const git=(...args)=>execFileSync('git',args,{encoding:'utf8',windowsHide:true}).trim();
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  assert.equal(process.argv.length,2);
  assert.equal(git('status','--porcelain'),'');
  const stamp=git('rev-parse','HEAD');
  const room=await build();
  assert.equal(room.manifest.seal,chamber);
  const manifest={stamp,plan,config:digest(rooms),room:room.manifest,node:process.version};
  const seal=digest(manifest),checks=[];
  assert(!existsSync(scratch));
  save(scratch+'manifest.json.gz',manifest);
  const start=performance.now();
  let n=0;
  const worker=async()=>{
    for(;;){
      const i=n++;if(i>=plan.length)return;
      const {code,arm}=plan[i];
      const result=await trial(code,room,rooms[arm]);
      const receipt=digest([seal,i,result]);
      save(scratch+i+'.json.gz',{seal,i,result,receipt});checks[i]=receipt;
      console.log(i,code,arm,result.won,result.steps.length);
    }
  };
  await Promise.all([worker(),worker()]);
  assert.equal(git('status','--porcelain'),'');assert.equal(git('rev-parse','HEAD'),stamp);
  assert.equal(checks.length,plan.length);
  save(scratch+'done.json.gz',{seal,checks,elapsed:performance.now()-start});
  console.log('sealed',seal,checks.length);
}
