// Retrospective comparison on games won before the intervention.
// All four main cells are re-executed with one common revision.
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {read,save,evidence,digest} from './harness.mjs';
import {experiments,assemble} from './variation-control.mjs';

const stages=[
  ['pairedroutes',['','pairchoice','pairedroutes','redirect']],
  ['operatorvisits',['','operatorvisits','pairchoice','pairchoiceoperatorvisits','pairedroutes','redirect']]
];
const names=stages.map(([name,cuts])=>cuts.map(c=>'counted-factored'+name+(c?'without'+c:'')));
const collect=dirs=>names.flatMap((arms,i)=>arms.flatMap(p=>experiments.map(c=>assemble(dirs[i],p,c))));
const check=(r,c)=>{
  assert.equal(r.code,c);
  assert.match(r.memory,/^[0-9a-f]{64}$/);
  const {run,steps,policy,decisions,paired}=r;
  assert.equal(run.view,'native');
  assert.deepEqual([run.code,run.policy,run.count,run.hash],[c,policy,steps.length,digest(steps)]);
  assert.equal(steps.length,decisions.length);
  assert.equal(run.won,6);assert.equal(run.state,'WIN');
  if(!paired)return;
  assert.equal(paired.same+paired.diverged,paired.alternatives);
  assert.equal(paired.selected,decisions.filter(t=>t.comparison?.switched).length);
  assert.equal(paired.selected,paired.reviewed+paired.unread+paired.credit);
  assert.equal(paired.matched+paired.missed,paired.reviewed);
  assert.equal(paired.formed,decisions.filter(t=>t.revision?.explanation?.parallel).length);
};
function contrast(left,right){
  const j=left.steps.findIndex((t,i)=>!right.steps[i]||digest(t)!==digest(right.steps[i]));
  if(j<0){assert.deepEqual(left.steps,right.steps);return null}
  const level=left.steps[j].level;
  const compare=r=>{
    const d=r.decisions[j];
    return {plan:d.plan,models:d.forecast,executed:r.steps.slice(j).map(t=>t.action),
      ...(d.comparison&&{candidate:d.comparison.after})};
  };
  return {level,gesture:j+1-left.steps.findIndex(t=>t.level===level),before:compare(left),after:compare(right)};
}
export function evaluate(rows){
  assert.equal(rows.length,experiments.length*names.flat().length);
  const groups=experiments.map(code=>{
    const group=rows.filter(t=>t.code===code);
    assert.deepEqual(group.map(t=>t.policy),names.flat());
    assert.equal(new Set(group.map(t=>t.memory)).size,1);
    group.forEach(v=>check(v,code));
    assert.equal(new Set(group.slice(0,4).map(t=>t.source)).size,1);
    assert.equal(new Set(group.slice(4).map(t=>t.source)).size,1);
    const [early,watch,none,,both,judge,effects,reference,alone]=group;
    const same=(a,b)=>{assert.deepEqual(a.steps,b.steps);assert.equal(a.run.physical,b.run.physical)};
    same(early,judge);same(watch,reference);same(none,reference);
    const interaction=effects.run.count+judge.run.count-both.run.count-reference.run.count;
    const diff=contrast(judge,both);
    if(diff){
      const {before,after}=diff;
      assert.deepEqual(before.candidate.steps,after.plan);
      assert.deepEqual(after.plan,after.executed);
      assert.equal(after.models.models,after.models.agreement);
      assert.equal(before.candidate.base.accepted+1,before.candidate.base.total);
      assert.deepEqual(before.candidate.base.refused,['toggle']);
    }
    return {code,counts:group.map(t=>t.run.count),diff,interaction,
      gateChanged:contrast(reference,judge)!=null||contrast(effects,both)!=null,
      cooperating:contrast(alone,both)!=null};
  });
  return {games:groups,gestures:rows.reduce((k,t)=>k+t.run.count,0)};
}
if(fileURLToPath(import.meta.url)===process.argv[1]){
  const [op,tag,...dirs]=process.argv.slice(2);
  assert(/^U\d+[a-z]$/.test(tag));
  const path=evidence+tag+'-cooperation.json.gz';
  if(op==='--save'){
    assert.equal(dirs.length,names.length);
    const rows=collect(dirs);
    save(path,{rows,results:evaluate(rows)});
  }else assert.equal(op,'--check');
  const {rows,results}=read(path);
  assert.deepEqual(evaluate(rows),results);
  console.log(JSON.stringify(results));
}
