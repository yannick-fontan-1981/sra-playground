// Examiner-only, descriptive after the draw. These episodes do not
// select the next reading and are never made available to a new learner.
import assert from 'node:assert/strict';
import {read} from '../harness.mjs';
import {path,inspect} from './comparison-study.mjs';

const archive=read(path),{cases,report}=inspect(archive);
const at=(i,k='active')=>archive.groups[k].result[i];
const chosen=r=>r.trail.map(t=>t.chosen);
const method=r=>r.transfer.rules;
const resolved=r=>r.transfer.checks.every(t=>t!=null);
assert.equal(cases[7].hidden,'literal');
assert.equal(cases[9].hidden,'order');
assert.deepEqual(cases[7].readable,cases[9].readable);
for(const i of [7,9]){
  const r=at(i),withdrawn=at(i,'withheld');
  assert.deepEqual(chosen(r),[0,2,1,4,null]);
  assert.deepEqual(chosen(withdrawn),[0,1,2,3,null]);
  assert.deepEqual(r.trail[1].before,withdrawn.trail[1].before);
  assert.equal(r.trail[1].before.spent.edges,8771);
  assert.deepEqual(r.trail.map(t=>t.rules.length),[7,7,5,2,1]);
  assert.deepEqual(method(r),[cases[i].hidden]);
  assert.deepEqual(method(withdrawn),['literal','order']);
  assert.equal(withdrawn.transfer.checks.filter(t=>t==null).length,2);
  assert(resolved(r));
  assert.equal(at(i,'immediate').trail.length,1);
}
assert.deepEqual(at(7).trail.slice(0,4),at(9).trail.slice(0,4));
const inputs=cases[7].readable,last=inputs[4];
assert(inputs[1].every((v,j)=>v+7===last[j]));
const t=at(7).trail[2];
assert.equal(t.enquiry.proposed.distinct,5);
assert.equal(t.enquiry.proposed.possibility[0].slice(-1),'0');
assert.equal(t.enquiry.proposed.possibility[1].slice(-1),'1');
assert.deepEqual(method(at(28)),['literal','order']);
assert(resolved(at(28,'information')));
assert(resolved(at(28,'immediate')));
const n=cases.filter((_,i)=>resolved(at(i))&&!resolved(at(i,'immediate'))&&
  !resolved(at(i,'withheld'))&&!resolved(at(i,'unpaired'))).length;
console.log('Only full condition within factorial',n);
for(const [k,t]of Object.entries(report.total)){
  const count=report.changes[k];
  console.log(k,t.qualified.join(','),count.gained.length,count.lost.length,
    t.penalized,t.agenda.at(-1),t.answers.at(-1));
}
