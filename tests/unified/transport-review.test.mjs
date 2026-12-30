import assert from 'node:assert/strict';
import test from 'node:test';
import {read,digest} from '../../scripts/unified/harness.mjs';
import {instrument} from '../../scripts/unified/transport-observations.mjs';
import {target} from '../../scripts/unified/transport-teacher.mjs';
import {checkShortage,resumption} from '../../scripts/unified/transport-review.mjs';
const teacher=read(target+'teacher.json.gz');

test('live HID prompt does not reveal the next return, teacher suffix or alternate answers',()=>{
  const clean=instrument(teacher);
  assert.throws(()=>clean.open(null,0));
  const before=clean.prompt(null,0);
  assert.throws(()=>clean.prompt(null,0));
  const altered=structuredClone(teacher);
  altered.steps[0].after='forged';
  altered.steps[1].action=42;
  altered.hash=digest(altered.steps);
  const other=instrument(altered);
  assert.deepEqual(other.prompt(null,0),before);
  assert.throws(()=>other.open(null,0));
  assert.equal(before.alternatives.length,3);
  assert(before.alternatives.every(x=>!('frame' in x||'hash' in x)));
  const response=clean.open(null,0);
  assert(response.alternatives.every(t=>t.restored===before.before));
  assert.equal(response.after,teacher.steps[0].after);
});

test('a collective obstruction cannot omit a possible destination',()=>{
  const cut={items:[4,7],targets:[9],choices:[[9],[9]]};
  assert(checkShortage(cut));
  assert.throws(()=>checkShortage({...cut,choices:[[8,9],[9]]}));
  assert.throws(()=>checkShortage({...cut,targets:[8,9],choices:[[8,9],[9]]}));
  assert.equal(checkShortage({items:[4],targets:[],choices:[[]]}),false);
});

test('every credited step and alternative is covered, including returns after losing an occupied site',()=>{
  const {study:{events,summary},report,cases}=read(target+'decisions.json.gz');
  assert.equal(summary.decisions,teacher.steps.length);
  assert.equal(summary.forks,3*teacher.steps.length);
  let start=0;
  for(const [i,end] of summary.ends.entries()){
    const rows=events.slice(start,end);
    assert(rows.every(t=>t.proposal.level===i+1&&t.assessment.status==='supported'));
    assert.deepEqual(rows.map(t=>t.observation.after),teacher.steps.slice(start,end).map(s=>s.after));
    assert.deepEqual(resumption(rows),cases[i].debts);
    assert.equal(cases[i].actions,teacher.runs[i].actions);
    assert.equal(rows.filter(t=>t.observation.credit).length,1);
    start=end;
  }
  assert.equal(report.costs.commands,report.costs.recovered+report.costs.unchanged);
  assert(report.losses>report.different&&report.different>0);
  assert(report.collective>0);
});
