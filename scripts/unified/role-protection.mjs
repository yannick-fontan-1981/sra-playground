// Compare identical public openings on the approved controls. Record
// when a matching score also corresponds to an identical trajectory.
import {pathToFileURL} from 'node:url';
import {load} from './role-factorial.mjs';
import {save} from './harness.mjs';
export function protection(root,view='native'){
  const {records,cases,deltas}=load(root,view,{base:['sameversion','choiceprior'],
    joint:[view==='keysbcda'?'sameversion':'cohort','jointcontrols'],guarded:['guarded','guardedinputs']});
  const same=['fingerprint','source','node'].every(k=>new Set(Object.values(records).map(r=>r.manifest[k])).size===1);
  const equal=Object.fromEntries(Object.entries(cases).map(([key,rows])=>
    [key,rows.filter(r=>r.hash===cases.base.find(t=>t.code===r.code).hash).length]));
  return {view,same,records,deltas,equal};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [root,view,path]=process.argv.slice(2);
  const report=protection(root,view);
  save(path,report);
  console.log(JSON.stringify({equal:report.equal,deltas:report.deltas}));
}
