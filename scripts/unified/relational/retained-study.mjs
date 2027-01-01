// Separate acquisition and application commands. Only a small,
// validated declarative snapshot is available to the evaluation batch.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {existsSync,statSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {digest,read,save,sum} from '../harness.mjs';
import {lectures} from './observation-carriers.mjs';
import {train,trainingAudit,targets,schoolroom,classes} from './condition-training.mjs';
import {analyze,execute,editions} from './condition-evaluation.mjs';
import {validateMemory} from '../../../src/gsa/knowledge/common/readable-effect.mjs';

export const cohorts=[0,1,2,3];
export const path='docs/unified/evidence/U867b-';
export const archive=i=>path+'retention-'+i+'.json.gz';
export const seed=(source,i,scope)=>digest([source,'measurement-condition-v1',scope,i]);
const authority=source=>{
  assert(/^[0-9a-f]{40}$/.test(source));
  const git=(...argv)=>execFileSync('git',argv,{encoding:'utf8'}).trim();
  assert.equal(git('rev-parse','HEAD'),source);
  assert.equal(git('diff','--name-only','HEAD','--','scripts/unified/relational','src/gsa/knowledge/common'),'');
};
const training=path+'formation.json.gz',snapshot=path+'knowledge.json.gz';
function distinctScopes(source,schools){
  return schools.map((h,i)=>{
    assert.deepEqual(h.manifest,schoolroom().manifest);
    return trainingAudit(seed(source,i,'school'),h);
  });
}
async function learn(source){
  const schools=[];
  for(const i of cohorts)schools.push(await train(seed(source,i,'school')));
  return {source,schools};
}
export async function acquire(source){
  authority(source);
  assert(!existsSync(snapshot)&&!existsSync(training));
  const study=await learn(source);
  const states=distinctScopes(source,study.schools);
  save(training,study);
  save(snapshot,{source,states,seal:digest(states)});
  const size=statSync(snapshot).size;
  console.log('Memory, compressed bytes',size,digest(states));
  for(const [i,rows] of states.entries())
    console.log(i,Object.entries(rows).map(([k,t])=>k+'='+t.epochs+'/'+Number(!!t.principle)).join(' '));
}
export function restore(){
  const {source,states,seal}=read(snapshot);
  assert.equal(states.length,cohorts.length);
  assert.equal(digest(states),seal);
  for(const stage of states)for(const value of Object.values(stage))validateMemory(value);
  return {source,states};
}
export const tasks=(source,i)=>lectures(seed(source,i,'application'),4);
const timeVs=groups=>Object.fromEntries(Object.entries(groups).map(([name,g])=>[name,{
  task:sum(g.result,t=>t.ms),applying:sum(g.result,t=>t.applyMs),wall:g.performance.ms,
  peak:g.performance.peak,cpu:g.performance.cpu}]));
export async function measure(source,i){
  // The formation archive is not opened during this stage.
  const s=restore();
  assert.equal(s.source,source);
  const memory=s.states[i],bundle=targets(),scenes=tasks(source,i);
  const groups=await execute(bundle,memory,scenes);
  const report=analyze(scenes,groups,memory);
  return {source,i,design:digest(scenes),manifest:bundle.manifest,memory:digest(memory),
    groups,report,times:timeVs(groups)};
}
function verify(record,source,i,memory){
  const scenes=tasks(source,i);
  assert.equal(record.source,source);assert.equal(record.i,i);
  assert.equal(record.design,digest(scenes));
  assert.equal(record.memory,digest(memory));
  assert.deepEqual(record.manifest,targets().manifest);
  const report=analyze(scenes,record.groups,memory);
  assert.deepEqual(record.report,report);
  return report;
}
export function totals(reports){
  const out={};
  for(const key of Object.keys(reports[0].by)){
    const rows=reports.map(t=>t.by[key]);
    const sums={};
    for(const arm of Object.keys(rows[0].conditions)){
      const q=rows.map(t=>t.conditions[arm]);
      const v={};
      for(const metric of ['n','resolved','paid','visible','identified','switched','rejections',
        'forecasts','interrupted','dates'])v[metric]=sum(q,t=>t[metric]);
      v.score=[0,1,2,3,4].map(j=>sum(q,t=>t.score[j]));
      v.gains=sum(rows,t=>t.shifts[arm].plus);
      v.losses=sum(rows,t=>t.shifts[arm].minus);
      v.peak=Math.max(...q.map(t=>t.peak));
      v.spent=Object.fromEntries(Object.keys(q[0].spent).map(k=>[k,sum(q,t=>t.spent[k])]));
      sums[arm]=v;
    }
    out[key]={sums,joint:sum(rows,t=>t.joint),selection:sum(rows,t=>t.selection)};
  }
  return out;
}
export async function assess(repeat=false){
  const {source,states}=restore();
  const old=read(training);
  assert.equal(old.source,source);
  assert.deepEqual(states,distinctScopes(source,old.schools));
  if(repeat){
    const clone=await learn(source);
    assert.deepEqual(states,distinctScopes(source,clone.schools));
    for(const i of cohorts)for(const [k]of classes){
      const {time,...one}=old.schools[i][k],{time:ignored,...two}=clone.schools[i][k];
      assert.deepEqual(one,two);
    }
  }
  const reports=[];
  for(const i of cohorts){
    const record=read(archive(i)),report=verify(record,source,i,states[i]);
    if(repeat){
      const clone=await measure(source,i);
      assert.deepEqual(clone.report,report);
      for(const k of Object.keys(editions(states[i])))
        assert.equal(clone.groups[k].trace,record.groups[k].trace);
    }
    reports.push(report);
    console.log(i,record.source,report.divergences,digest(report));
  }
  const total=totals(reports);
  for(const [k,{sums:q}]of Object.entries(total))
    console.log(k,q.cold.score[4],q.XY.score[4],q.YX.score[4],q.parent.score[4],
      q.revise.score[4],q.corrected.score[4],q.mixed.score[4],q.XY.gains,q.XY.losses);
  console.log('checked',digest(total));
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [kind,source,index]=process.argv.slice(2);
  if(kind==='--train')await acquire(source);
  else if(kind==='--collect'){
    authority(source);
    for(const i of (index==null?cohorts:[Number(index)])){
      assert(cohorts.includes(i)&&!existsSync(archive(i)));
      const record=await measure(source,i);
      save(archive(i),record);console.log(i,record.report.divergences,digest(record.report));
    }
  }else await assess(kind==='--replay');
}
