// Immutable subset of the seven open development episodes. No joint
// memory, no transmission to another actor, no alternate master policy.
import './closed.mjs';
import {readFileSync,existsSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {fileURLToPath} from 'node:url';
import {execFileSync,spawn} from 'node:child_process';
import assert from 'node:assert/strict';
import {digest,openCode,save} from './admissions.mjs';
import {localWrapper} from './private-host.mjs';

const git=(...args)=>execFileSync('git',args,{encoding:'utf8',windowsHide:true}).trim();
export const cases=['CAVA','DICO','FT09','LS19','LS20','MEMO','SS10'];
export async function isolated(){
  const stop=localWrapper('relay',[
    ["new URL('./history.mjs',import.meta.url),[],",
     "new URL('./removal-reader.mjs',import.meta.url),[process.env.PC_FORGET],"]
  ]);
  const {exercise,student}=await import('./relay.mjs');
  stop();
  const room=await student();
  let running=false;
  return async (code,mask)=>{
    openCode(code);assert(cases.includes(code)&&!running);running=true;
    process.env.PC_FORGET=mask.join(',')||'keep';
    try{
      const row=await exercise('history',code,room);
      assert(!row.K&&row.H.withdrawal.at===row.cost[0]+1);
      assert(row.H.withdrawal.altered.every(v=>mask.includes(v)));
      return row;
    }finally{delete process.env.PC_FORGET;running=false}
  };
}
export function schedule(arms,cohort=cases){
  const names=Object.keys(arms);
  assert(cohort.every(c=>cases.includes(c)));
  return cohort.flatMap((code,i)=>names.map((_,j)=>({code,arm:names[(i+j)%names.length]})));
}
export async function run({url,scratch,arms,plan}){
  assert.match(scratch,/^\.\.\/u-lab\/U\d+-[a-z-]+\/$/);
  const lane=process.argv[2];
  assert(lane===undefined||lane==='0'||lane==='1');
  assert.equal(git('status','--porcelain'),'');
  const stamp=git('rev-parse','HEAD');
  const manifest={stamp,plan,arms,node:process.version},seal=digest(manifest);
  const load=name=>JSON.parse(gunzipSync(readFileSync(scratch+name+'.json.gz')));
  if(lane!==undefined){
    assert.equal(digest(load('manifest')),seal);
    const trial=await isolated();
    for(let i=+lane;i<plan.length;i+=2){
      const {code,arm}=plan[i],origin=openCode(code);
      const began=performance.now(),prior=process.cpuUsage();
      const result=await trial(code,arms[arm]);
      const time=process.cpuUsage(prior),elapsedMs=performance.now()-began;
      assert(elapsedMs>0&&elapsedMs<600000);
      const item={i,seal,origin,result,elapsedMs,peakKiB:process.resourceUsage().maxRSS,
        cpuUs:time.user+time.system};
      assert.equal(git('rev-parse','HEAD'),stamp);
      save(scratch+i+'.json.gz',{...item,receipt:digest(item)});
      console.log(i,code,arm,result.won,result.steps.length,Math.round(elapsedMs));
    }
    return;
  }
  assert(!existsSync(scratch));
  save(scratch+'manifest.json.gz',manifest);
  const start=performance.now();
  const worker=i=>new Promise((resolve,reject)=>{
    const child=spawn(process.execPath,['--max-old-space-size=2048',fileURLToPath(url),String(i)],{stdio:'inherit',windowsHide:true});
    child.once('error',reject);child.once('exit',resolve);
  });
  assert.deepEqual(await Promise.all([worker(0),worker(1)]),[0,0]);
  const checks=plan.map(({code},i)=>{
    const {receipt,...item}=load(i);assert.equal(receipt,digest(item));
    assert.equal(item.i,i);assert.equal(item.seal,seal);assert.equal(item.result.code,code);
    return receipt;
  });
  assert.equal(git('status','--porcelain'),'');assert.equal(git('rev-parse','HEAD'),stamp);
  save(scratch+'done.json.gz',{seal,checks,elapsed:performance.now()-start});
  console.log('sealed',seal,checks.length);
}
