// Exposed episodes only. A shorter path does not certify the cause
// of the refusal. Preserve alternatives computed before the return.
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
import {digest,read,save} from './harness.mjs';
import {trial} from './demand-experiment.mjs';
import {compareTrial} from './demand-report.mjs';

const variants={base:'needrenew',silent:'needrecord',active:'needcontrast',unread:'needunread',bypass:'needdetour'};
const dual=name=>name==='base'||name==='active';
export function compareScopes(root){
  const runs={},all=[];
  for(const [name,suffix] of Object.entries(variants)){
    const entries=trial(root,name,suffix,dual(name),false);
    runs[name]=entries;
    for(const r of entries){
      const u=read(join(root,'native',r.policy,r.code+'.json.gz')).receipt.unified;
      r.comparison=compareTrial(runs.base.find(t=>t.code===r.code),r);
      r.counts=u.knowledge.factored.possibleRefusal;
      r.projects=r.episodes.filter(t=>t.invention?.scope).map(t=>({at:t.at,claim:t.invention.scope}));
      all.push(r);
    }
  }
  assert(all.every(t=>t.fingerprint===all[0].fingerprint&&t.source===all[0].source));
  assert.equal(runs.silent[0].comparison.first,null);
  const evidence=all.map(t=>[t.run.physical,t.run.hash,t.projects,t.counts]);
  return {source:all[0].source,fingerprint:all[0].fingerprint,hash:digest(evidence),runs,
    replayed:all.reduce((n,t)=>n+t.run.count,0)};
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const [root,task,output]=process.argv.slice(2);
  assert(root&&task);
  if(task!=='report')for(const name of task==='all'?Object.keys(variants):task.split(',')){
    assert(Object.hasOwn(variants,name));
    trial(root,name,variants[name],dual(name));
  }
  if(task==='report'||task==='all'){
    assert(output);
    const result=compareScopes(root);
    save(output,result);
    for(const [name,rows] of Object.entries(result.runs))
      for(const t of rows)console.log(name,t.code,t.run.won,t.run.count,t.comparison.first?.at);
    console.log(result.replayed,result.hash);
  }
}
