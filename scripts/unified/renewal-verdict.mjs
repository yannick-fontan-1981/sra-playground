import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {digest,read} from './harness.mjs';
import {path as earlier,main} from './endowment-verdict.mjs';
import {settings} from './renewal-controls.mjs';

export const path='docs/unified/evidence/U740b-continuations.json.gz';
export const source='7927e81c3be4786c2d31765d0b3b376d935c41c7';
export function interaction(runs){
  const old=read(earlier).runs.model.rows;
  const names=['before','reuse','factor','rank','reusefactor','reuserank','factorrank','model'];
  const groups=new Map();
  let reuses=0,validations=0,unique=0,lost=0,triple=0;
  const failures=[];
  for(const [j,before] of old.entries()){
    const control=runs.before.rows[j],after=runs.model.rows[j];
    assert.equal(control.history,before.history);
    assert.equal(control.reason,before.reason);
    assert.deepEqual(control.events.map(t=>t.spent),before.events.map(t=>t.spent));
    const bits=names.map(k=>Number(runs[k].rows[j].credit));
    const [y,a,b,c,ab,ac,bc,abc]=bits;
    triple+=abc-ab-ac-bc+a+b+c-y;
    if(abc&&!bits.slice(0,7).some(Boolean))unique++;
    if(!abc&&bits.slice(0,7).every(Boolean))lost++;
    const key=bits.join('');
    if(!groups.has(key))groups.set(key,[]);
    groups.get(key).push(j);
    if(!abc&&after.bound.feasible)failures.push(j);
    for(const row of after.events){
      const t=row.details[0];
      if(t){reuses+=t.carried??0;validations+=t.validations??0}
    }
  }
  return {names,patterns:Object.fromEntries(groups),unique,lost,triple,failures,reuses,validations,
    unchanged:digest(runs.full.rows.map(t=>t.history))===digest(runs.all.rows.map(t=>t.history))};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [file=path,prefix]=process.argv.slice(2);
  main(file,prefix,settings,source,interaction);
}
