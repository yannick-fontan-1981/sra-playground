import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {read,save,evidence,digest} from './harness.mjs';
import {cohort} from './translation-lab.mjs';
import {navigate} from './material-lab.mjs';

function summarize(rows){
  const sum=f=>rows.reduce((s,t)=>s+Number(f(t)),0);
  return {n:rows.length,prior:sum(t=>t.prior.win),current:sum(t=>t.broad.win),
    gains:sum(t=>t.prior.win<t.broad.win),losses:sum(t=>t.prior.win>t.broad.win),
    gesturesBefore:sum(t=>t.prior.actions),gestures:sum(t=>t.broad.actions),
    arrivals:sum(t=>t.broad.arrived),stayed:sum(t=>t.broad.stayed),other:sum(t=>t.broad.other)};
}
export function extensionStudy(tasks){
  const rows=[],groups={},patterns=['plain','bands','alternating','regions'];
  for(const pattern of patterns){
    const data=[];
    for(const task of tasks){
      const prior=navigate(task,pattern,true),broad=navigate(task,pattern,'extend');
      data.push({pattern,task,prior,broad});
    }
    groups[pattern]=summarize(data);
    for(const signal of ['distinct','ambiguous'])
      groups[pattern+'.'+signal]=summarize(data.filter(t=>t.task.signal===signal));
    const a=groups[pattern];
    console.log(pattern,a.prior,a.current,a.gains,a.losses,a.gestures);
    rows.push(...data);
  }
  return {scope:'Matched generated trials with or without retention of earlier explanations.',
    input:digest(tasks),output:digest(rows),groups,total:summarize(rows)};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const out=extensionStudy(cohort()),file=evidence+'U371b-extension.json';
  const basis=read(evidence+'U370b-materials.json');
  assert.equal(out.input,basis.input);
  for(const [k,r]of Object.entries(out.groups)){
    assert.equal(r.prior,basis.groups[k].current);
    assert.equal(r.gesturesBefore,basis.groups[k].newActions);
  }
  if(process.argv.includes('--save'))save(file,out);else assert.deepEqual(read(file),out);
}
