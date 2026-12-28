// Offline. Limit the intervention bench to reference trajectories already solved
// by the common pilot. The rest of the panel is never brought to this reader.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {existsSync} from 'node:fs';
import {read,save,digest,sum,matchSet,evidence} from './harness.mjs';
import {mentors,replay} from './distill-records.mjs';
import {audit} from './graduate-bench.mjs';
import {reviewCase} from './graduate-archive.mjs';

const frozen=read(evidence+'U209n-milestones.json');
export const successes=frozen.rows.filter(t=>t.won===t.levels).map(t=>t.code).sort();
export const initial=mentors.filter(t=>successes.includes(t.code));
export const outside=successes.filter(c=>!initial.some(t=>t.code===c));
const file=evidence+'U211a-contrasts.json.gz';
export function checkBundle({cases,proof}){
  assert.equal(digest(cases),proof);
  matchSet(cases,initial.map(t=>t.code));
  const rows=cases.map(t=>reviewCase(initial.find(r=>t.code===r.code),t.trace,t.audit));
  return {rows,totals:Object.fromEntries(Object.keys(rows[0]).filter(k=>k!=='code')
    .map(k=>[k,sum(rows,r=>r[k])]))};
}
export function teacherEvidence(){
  const bundle=read(file);
  checkBundle(bundle);
  return bundle.cases.map(t=>({...t,source:initial.find(r=>t.code===r.code)}));
}
if(import.meta.main){
  const [op='--check',dir,list]=process.argv.slice(2);
  assert(['--collect','--assemble','--check'].includes(op));
  const path=c=>join(dir,'contrasts',c+'.json.gz');
  if(op==='--collect'){
    for(const code of list.split(',')){
      const r=initial.find(t=>t.code===code);assert(r);
      if(!existsSync(path(code))){
        const trace=await replay(r,join(dir,'frames'));
        const tests=await audit(r,trace);
        save(path(code),{code,trace,audit:tests});
      }
      const {trace,audit:tests}=read(path(code));
      const v=reviewCase(r,trace,tests);
      console.log(code,v.steps,v.forks,v.unpaired,v.undo,v.reset);
    }
  }else{
    if(op==='--assemble'){
      const cases=initial.map(t=>read(path(t.code)));
      const bundle={cases,proof:digest(cases)};
      checkBundle(bundle);
      save(file,bundle);
    }
    console.log(checkBundle(read(file)).totals);
  }
}
