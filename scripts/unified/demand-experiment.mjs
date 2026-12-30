// Launch open diagnostics only. The worker, boxed pilot and native
// replay are the same executables used for the reference experiment.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {read,save,digest} from './harness.mjs';
import {examine,compareTrial} from './demand-report.mjs';
import {laboratory} from './demand-lab.mjs';
import {compileField} from '../../src/gsa/factors/role-field.mjs';
import {constructPlan} from '../../src/gsa/factors/construct-plan.mjs';

export const trials={
  reference:'creditagreement',passive:'needpassive',active:'needplan',
  noInverse:'neednoinverse',noMeans:'neednomeans',noResume:'needforget',
  breadth:'needbreadth',low:'needlow',high:'needhigh',capture:'needtrace'
};
const dual=new Set(['reference','passive','active']);
export function trial(root,name,suffix,both=dual.has(name),launch=true){
  const codes=both?['M0R0','DC22']:['M0R0'];
  const policy='counted-factored'+suffix,dir=join(root,'native',policy);
  const call=(script,args)=>execFileSync(process.execPath,['scripts/unified/'+script+'.mjs',...args],{
    windowsHide:true,stdio:['ignore','inherit','inherit']});
  if(launch){
    call('panel',[root,policy,'native',codes.join(','),String(codes.length)]);
    call('replay',[join(dir,'panel.json.gz'),join(dir,'checked.json.gz')]);
  }
  return codes.map(code=>examine(root,policy,code));
}
// Project again on the reference inputs, without giving the player
// the winning route. Difference between an open-loop forecast and play.
function fixedInputs(capture){
  return capture.episodes.map(({observedProblem:p,at,remaining:price})=>{
    assert(p);
    const d=compileField(p.field,p.signs,p.goals,{...p,forbidden:new Set(p.forbidden)});
    const {steps,log,meter}=constructPlan(d,p.state,{remaining:p.remaining});
    return {at,reference:price,state:p.state,forecast:steps?.length,log,meter};
  });
}
export function compareAll(runs){
  const {reference,active,passive,capture}=runs;
  const rows=Object.values(runs).flat();
  assert.equal(new Set(rows.map(t=>t.fingerprint)).size,1);
  for(const r of rows)r.vs=compareTrial(reference.find(t=>t.code===r.code),r);
  for(const r of [...passive,...capture])assert.equal(r.vs.first,null);
  const returned=compareTrial(active[0],runs.noResume[0]);
  const projected=fixedInputs(capture[0]);
  for(const e of capture[0].episodes)delete e.observedProblem;
  const laboratoryResult=laboratory(false);
  const key=rows.map(r=>[r.policy,r.code,r.run.hash,r.run.physical,r.participant,r.demand]);
  return {source:reference[0].source,fingerprint:reference[0].fingerprint,hash:digest(key),
    replayed:rows.reduce((n,r)=>n+r.run.count,0),returned,projected,laboratoryResult,runs};
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const [root,task,output]=process.argv.slice(2);
  assert(root&&task);
  if(task!=='report'){
    const names=task==='all'?Object.keys(trials):task.split(',');
    for(const name of names){
      assert(Object.hasOwn(trials,name));
      trial(root,name,trials[name]);
    }
  }
  if(task==='all'||task==='report'){
    assert(output);
    const runs=Object.fromEntries(Object.entries(trials).map(([k,v])=>[k,trial(root,k,v,dual.has(k),false)]));
    const report=compareAll(runs);
    save(output,report);
    for(const [k,rows] of Object.entries(runs))
      for(const r of rows)console.log(k,r.code,r.run.won,r.run.count,r.vs.first?.at??'-',r.participant.expanded);
    console.log(report.replayed,report.hash);
  }
}
