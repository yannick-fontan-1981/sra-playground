import test from 'node:test';
import assert from 'node:assert/strict';
import {read,sum} from '../../scripts/unified/harness.mjs';
import {sourceArms,cohort} from '../../scripts/unified/coupling-comparison.mjs';
const result=read('docs/unified/evidence/U610h-public.json.gz');
const pair=(a,b)=>result.comparisons.find(t=>t.from==='U610'+a&&t.to==='U610'+b);

test('Every public arm starts on the same admissible games, command budgets and memory',()=>{
  assert.equal(result.source,'4228a8efab03158e235dd0a97c1ccb46b2028a75');
  assert.deepEqual(result.roster,cohort);
  assert.equal(result.comparisons.length,21);
  const [a]=result.summaries;
  assert.equal(sum(result.summaries,x=>x.gestures),13590);
  for(const group of result.summaries){
    assert.equal(group.name,sourceArms[group.tag]);
    assert.match(group.proof,/^[0-9a-f]{64}$/);
    assert.deepEqual(group.records.map(r=>r.input),a.records.map(r=>r.input));
    assert.equal(group.gestures,sum(group.records,r=>r.commands));
    assert.equal(group.won,sum(group.records,r=>r.won));
    if(group.hidden)assert.equal(sum(group.records,r=>r.exposed),0);
    for(const t of group.records)assert.equal(sum(t.cost),t.commands);
  }
});
test('A passive reader preserves every command, whereas an active one can help in a withdrawal and interfere in full play',()=>{
  const [a,b,c,d,e,f,g]=result.summaries;
  assert.equal(pair('b','c').different,0);
  assert.deepEqual([a.won,b.won,c.won,d.won,e.won,f.won,g.won],[11,1,1,15,1,69,80]);
  assert.equal(c.totals.used,0);
  assert.equal(d.totals.tests,0);
  assert.equal(d.totals.onPlan,15);
  assert.equal(f.totals.used,73);
  assert.equal(f.totals.onPlan,0);
  assert.equal(pair('b','d').negative,0);
  assert.equal(pair('f','g').positive,11);
  const where=pair('f','g').changes.filter(t=>t.delta);
  assert.deepEqual(where.map(t=>[t.code,t.first,t.before.phase,t.delta]),
    [['SS06',3,'approach',8],['SS09',1,'approach',3]]);
});
