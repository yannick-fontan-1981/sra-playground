import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import {describe,seriesData} from '../../scripts/unified/relation-report.mjs';
import {inspectRelations,experiments} from '../../scripts/unified/relation-series.mjs';

const native=seriesData('b'),extended=seriesData('d');
test('Every available alternative independently recovers the same ten action hashes',()=>{
  const {data,contrasts,totals,identical}=native;
  assert.equal(native.commands,46950);
  assert.deepEqual([contrasts.gained,contrasts.lost],[20,0]);
  assert.deepEqual(['minusFour','onlyFrame','onlyRead','linkedFour'].map(k=>data.arms[k].metrics.won),
    [31,31,50,51]);
  for(const k of ['minusTwo','flatFour','noEqual','noDifference','noJoin'])
    assert.deepEqual(data.arms[k].records.map(r=>r.hash),data.arms.minusFour.records.map(r=>r.hash));
  const routes=Array.from({length:8},(_,i)=>'route'+i);
  for(const k of [...routes,'fullRelations','linkedTwo','linkedFour','directRanking','linkedAll'])assert(identical(k));
  assert.equal(new Set(routes.map(k=>Object.keys(totals[k].operations).join())).size,8);
  assert.deepEqual(totals.linkedFour.status,{found:1038,budget:7});
  assert.equal(totals.linkedFour.branches,3114);
  assert.equal(totals.linkedFour.refutations,2712);
  assert.equal(totals.linkedFour.sources['consider/ranking'],1);
  assert.equal(totals.linkedFour.commands,1025);
});
test('Measured participant discrepancy precedes the changed selection in the open diagnostic',()=>{
  const {data,contrasts}=native;
  const find=k=>data.arms[k].records.find(r=>r.code==='SS10');
  const prior=find('minusFour'),actual=find('linkedFour');
  const mismatch=contrasts.differences.find(r=>r.code==='SS10');
  assert.equal(mismatch.first.at,2);
  assert.equal(mismatch.delta,4);
  assert.deepEqual(mismatch.first.issued.point,{x:12,y:33});
  assert.equal(mismatch.first.issued.changed,false);
  const old=data.observations[prior.trace][0];
  const first=data.observations[actual.trace][0];
  assert.deepEqual(old.after.action,first.after.action);
  assert.equal(old.after.receipt.status,'unresolved-role');
  assert.deepEqual(first.after.receipt.excluded,[0,2]);
  assert.equal(first.after.receipt.active,283);
  const {audit}=actual;
  const readings=audit.calls.filter(([n,j])=>n===1&&audit.definitions[j].kind==='reading');
  assert.equal(readings.length,1);
  const d=audit.definitions[readings[0][1]];
  assert.deepEqual(d.answer.value,[0,-1,0,-1]);
  assert.deepEqual(d.rows,[[223],[283],[223],[283]]);
  const edited=structuredClone(actual);
  edited.audit.definitions[readings[0][1]].answer.value[0]=-1;
  assert.throws(()=>inspectRelations(edited,experiments.linkedFour.repertoire),assert.AssertionError);
});
test('A second chain with three disjoint producers holds over every transformed trajectory',()=>{
  assert.equal(extended.commands,79444);
  assert.equal(extended.contrasts.gained,163);
  assert.equal(extended.contrasts.lost,0);
  assert(extended.identical('linkedFour')&&extended.identical('route7'));
  const get=k=>Object.keys(extended.totals[k].operations)[0].split('+');
  assert.equal(new Set([...get('linkedFour'),...get('route7')]).size,6);
  assert.deepEqual(extended.totals.linkedFour.status,{found:9378,budget:70});
  assert.equal(describe(native,extended),readFileSync('docs/unified/relations.md','utf8').replaceAll('\r\n','\n'));
});
