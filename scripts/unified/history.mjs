// Offline regeneration. Run at the U07 checkout to avoid applying a historical
// perturbation to later code. The anonymous child's arguments carry no cohort.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { execFileSync } from 'node:child_process';
import { lab, evidence, read, digest, game, capture } from './harness.mjs';

const [filter='*',launch='all',slice='0/1']=process.argv.slice(2);
const [part,parts]=slice.split('/').map(Number);
assert(Number.isInteger(part)&&Number.isInteger(parts)&&part>=0&&part<parts);
const {rows}=read(evidence+'U05-runs.json.gz');
const todo=rows.filter(r=>(filter==='*'||r.policy===filter)&&(launch==='all'||r.view===launch));
assert(todo.length);
const child=process.env.U_REGENERATE==='1';
const clear=()=>{ for(const k of Object.keys(process.env))
  if(/^(HID_|GSA_|.*_CONTROL$)/.test(k))delete process.env[k]; };
const text=p=>readFileSync(p,'utf8').replaceAll('\r\n','\n');
if(!child) {
  const commit='9c10ff97d6c2c4fd4253fddbfe3b6817598c5489';
  execFileSync('git',['diff','--exit-code','--quiet',commit,'--','src','scripts/hid',lab]);
  const arms=new Set(todo.map(r=>r.view+' '+r.policy));
  for(const arm of arms) {
    const [view,k]=arm.split(' ');
    const set=todo.filter(r=>r.view===view&&r.policy===k);
    if(set.length<=part)continue;
    const {extension,filterHash}=set[0];
    const args=[];
    function preload(path,hash,query=''){
      assert.equal(digest(text(path)),hash);
      args.push('--import='+pathToFileURL(resolve(path)).href+query);
    }
    if(extension) preload('scripts/unified/frozen/'+(k==='defer'?k:'dense')+'.mjs',extension);
    if(filterHash)preload(lab+'an753-feedback-hook.mjs',filterHash,'?arm='+
      ({cut:'cut',basisCut:'cut',basisSham:'sham',basisWin:'win',basisTransitions:'transitions'})[k]);
    execFileSync(process.execPath,[...args,process.argv[1],k,view,slice],
      {env:{...process.env,U_REGENERATE:'1'},stdio:'inherit',windowsHide:true});
  }
} else {
  clear();
  process.env.GSA_COMPOSE='all';
  if(launch!=='native')process.env.HID_VIEW=launch;
  await import('../hid/strategy-views.mjs');
  const {run}=await import('../hid/transfer-run.mjs');
  for(const row of todo.filter((_,i)=>i%parts===part)){
    const {code,levels,group,fold,budgets}=game.get(row.code);
    const r=await run({code,levels,group},fold,budgets);
    const {ms,decisionAndReturnMs,...rest}=capture(r,launch,filter);
    const fixed={...rest,extension:row.extension,filterHash:row.filterHash,
      prefixes:r.summary.levelStats.map(l=>l.prefixHash),authority:r.summary.authority};
    assert.equal(digest(fixed),row.stableHash,code);
    console.log(launch,filter,code,row.won,row.steps.length,'identical');
  }
}
