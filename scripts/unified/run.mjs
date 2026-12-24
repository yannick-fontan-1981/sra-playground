// One reproducible run from the opening, with its own evidence directory.
// The parent binds the anonymous pilot to a family-excluded memory and
// validates the entire result on a new dispatcher before printing a score.
import assert from 'node:assert/strict';
import { existsSync,mkdirSync,mkdtempSync,readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join,resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { projections } from '../hid/strategy-views.mjs';
import { baseline,check,compare,digest,matchSet,read,save,totals } from './harness.mjs';
import { execute,environment,inputs,inspect,pathFor,select } from './panel.mjs';
import { measure } from './metrics.mjs';
import { validate } from './replay.mjs';
import { verifyPath } from './campaign.mjs';

const usage=`node scripts/unified/run.mjs [--games all|CODE,CODE] [--view native|${projections.join('|')}]
  [--jobs 1..16] [--out DIRECTORY] [--memory trained|none] [--check DIRECTORY]
Start every game at level 1. Default: all games, native, 4 workers, trained.
A new temporary directory is used unless --out is given. To resume, repeat
the command with the same directory and revision. --check only replays.`;
export function argumentsFor(args){
  const {values:v}=parseArgs({args,options:{games:{type:'string'},view:{type:'string'},jobs:{type:'string'},
    memory:{type:'string'},out:{type:'string'},check:{type:'string'},help:{type:'boolean',short:'h'}}});
  if(v.help)return {help:true};
  if(Object.hasOwn(v,'check')){
    assert(v.check.length&&Object.keys(v).length===1,'Use --check DIRECTORY on its own');
    return {check:resolve(v.check)};
  }
  const codes=select(v.games??'all');
  const view=v.view??'native';
  assert(view==='native'||projections.includes(view),'Unknown view');
  const jobs=Number(v.jobs??4);
  assert(Number.isInteger(jobs)&&jobs>0&&jobs<=16,'Use 1 to 16 workers');
  const memory=v.memory??'trained';
  assert(['trained','none'].includes(memory),'Unknown memory');
  const policy='counted-'+(memory==='trained'?'reliable':'nobanks')+'-coupledtrace';
  if(v.out!==undefined)assert(v.out.length);
  return {view,codes,policy,jobs,out:v.out?resolve(v.out):undefined};
}
const record='unified-run.json';
export function prepare(root,manifest){
  const path=join(root,record);
  mkdirSync(root,{recursive:true});
  if(existsSync(path)){
    assert.deepEqual(read(path),manifest,'Different source or test settings. Choose an empty directory.');
    return;
  }
  assert.equal(readdirSync(root).length,0,'Output directory must be empty or contain a matching run');
  save(path,manifest);
}
export async function certify(root,checking=false){
  const spec=read(join(root,record));
  const {policy,view,codes}=spec;
  assert(['counted-reliable-coupledtrace','counted-nobanks-coupledtrace'].includes(policy));
  assert(view==='native'||projections.includes(view));
  assert.deepEqual(select(codes.join(',')),codes);
  const rows=codes.map(code=>{
    const p=read(pathFor(root,policy,view,code));
    const row=inspect(p,spec);
    assert.equal(row.source,spec.source);
    assert.equal(row.code,code);
    const {algebra,decisions,stages}=p.receipt.unified;
    return {...row,algebra,decisions,stages};
  });
  matchSet(rows,codes);
  rows.forEach(check);
  const metrics=measure(rows);
  const proof=await validate(rows);
  const results=rows.map((r,i)=>{
    verifyPath(r,proof.runs[i]);
    return {code:r.code,finished:r.finished,won:r.won,levels:r.levels,gestures:r.steps.length,
      reached:proof.runs[i].reached,state:r.state,cpuMs:Math.round(r.cpuUs/1000),audit:r.audit,receipt:r.receipt};
  });
  const summary=totals(rows);
  assert.equal(proof.executed,summary.gestures);
  const comparison=view==='native'?compare(baseline.filter(r=>codes.includes(r.code)),rows):null;
  const report={spec,summary,comparison,metrics,results,replay:digest(proof)};
  const file=join(root,'result.json'),archive=join(root,'replay.json.gz');
  if(!checking){save(archive,proof);save(file,report)}
  assert.deepEqual(read(archive),proof);
  assert.deepEqual(read(file),report);
  return report;
}
export async function run(args){
  const options=argumentsFor(args);
  if(options.help){console.log(usage);return}
  environment();
  const root=options.check??options.out??mkdtempSync(join(tmpdir(),'gsa-'));
  console.log('Evidence',root);
  if(!options.check){
    const {view,codes,policy,jobs}=options;
    prepare(root,{...inputs(),view,codes,policy});
    await execute(root,policy,view,codes,jobs);
  }
  const {spec,summary:s,metrics:m,comparison:c}=await certify(root,!!options.check);
  console.log('Verified',spec.source,spec.policy,spec.view,s.finished+'/'+s.games,'games',
    s.won+'/'+s.levels,'levels',s.gestures,'gestures',m.costs.cpuMs,'ms CPU');
  if(c)console.log('vs AN753',c.gains.length,'gains',c.losses.length,'losses');
  console.log(join(root,'result.json'));
}
if(process.argv[1]===fileURLToPath(import.meta.url))await run(process.argv.slice(2));
