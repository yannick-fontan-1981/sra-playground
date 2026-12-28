import {test} from 'node:test';
import assert from 'node:assert/strict';
import {digest,read,evidence} from '../../scripts/unified/harness.mjs';
import {checkBundle,successes} from '../../scripts/unified/success-contrasts.mjs';
import {evaluate} from '../../scripts/unified/success-passages.mjs';
import {summarize} from '../../scripts/unified/success-results.mjs';

test('every teaching decision has a restored public contrast, including at a level boundary',()=>{
  const data=read(evidence+'U211a-contrasts.json.gz');
  const {totals}=checkBundle(data);
  assert.deepEqual([totals.steps,totals.forks,totals.unpaired],[1888,4393,0]);
  data.cases[0].audit.rows[0].forks[0].restored='wrong start';
  data.proof=digest(data.cases);
  assert.throws(()=>checkBundle(data));
});
test('restrict qualification to the predeclared winners and verify their independent replays',async()=>{
  const data=read(evidence+'U211b-60.json.gz');
  const r=await summarize(data);
  assert.deepEqual(r,read(evidence+'U211b-60.json'));
  assert.deepEqual([successes.length,r.completed,r.won,r.moves],[60,60,400,10829]);
  assert.deepEqual(r.regressions,[]);
  assert.deepEqual(r.changed,[]);
  assert.deepEqual(r.differentPhysical,[]);
  data.proof.runs[0].count++;
  await assert.rejects(()=>summarize(data));
  data.proof.runs[0].count--;
  data.records.pop();
  await assert.rejects(()=>summarize(data));
});
test('a successful diagnostic branch beyond budget is not an admissible solution',async()=>{
  const data=read(evidence+'U211b-passages.json.gz');
  const r=await evaluate(data);
  assert.deepEqual(r,read(evidence+'U211b-passages.json'));
  const t=r.rows.flatMap(x=>x.physical);
  assert.equal(t.length,9);
  assert(t.every(t=>t.exact));
  assert.equal(t.filter(t=>t.within).length,5);
  const a=data.find(t=>t.evidence?.some(v=>!v.within));
  const b=a.evidence.find(v=>!v.within);
  b.within=true;
  await assert.rejects(()=>evaluate(data));
  b.within=false;
  a.memory='different course';
  await assert.rejects(()=>evaluate(data));
});
