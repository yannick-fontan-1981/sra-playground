import test from 'node:test';
import assert from 'node:assert/strict';
import {digest,evidence,read} from '../../scripts/unified/harness.mjs';
import {partition} from '../../scripts/unified/transfer-exposure.mjs';

const score=()=>read(evidence+'U120t-score.json');
const index=()=>read('docs/unified/distillation/sources.json');
const bank=()=>read(evidence+'U28-bank.json.gz');

test('having a reasoning description differs from supplying a demonstration',()=>{
  const {rows,exposure:x}=partition(score(),index(),bank());
  assert.equal(x.teachers.games,50);
  assert.equal(x.describedOutside.games,50);
  assert.equal(x.notDescribed.games,38);
  assert.equal(x.notDescribed.levels+x.describedOutside.levels,x.untrained.levels);
  assert.equal(x.notDescribed.with.games+x.describedOutside.with.games,x.untrained.with.games);
  assert.equal(x.notDescribed.groups,5);
  assert.equal(rows.find(r=>r.code==='RSRV').kinship,rows.find(r=>r.code==='RLAI').kinship);
  assert(rows.every(r=>!r.demonstrated||r.described));
});
test('a missing source or regrouping a relative invalidates the summary',()=>{
  const data=index(),split=bank();
  delete data.games.LS20;
  assert.throws(()=>partition(score(),data,split));
  split.identities[0].fold++;
  assert.throws(()=>partition(score(),index(),split));
});
test('a family in the original teaching pool is counted even when excluded from this recipient',()=>{
  const {rows,exposure:x}=partition(score(),index(),bank());
  const names=rows.filter(t=>t.mentorKin).map(t=>t.code);
  assert.deepEqual(names.sort(),['TU93','WA30']);
  assert.equal(x.noMentorKin.games,86);
  assert.equal(x.noMentorKin.groups,53);
  assert.equal(x.hasMentorKin.levels+x.noMentorKin.levels,x.untrained.levels);
  for(const k of ['with','without'])for(const m of ['games','levels','gestures','partial','atStart']){
    assert.equal(x.noMentorKin[k][m]+x.hasMentorKin[k][m],x.untrained[k][m]);
  }
  assert(rows.filter(t=>t.demonstrated).every(t=>!('mentorKin' in t)));
});
test('sharing the same shape also counts even with a different family assignment',()=>{
  const split=bank(),data=score();
  const sample=split.identities.find(x=>x.code==='SS02');
  const tutor=split.identities.find(x=>x.code==='CAVA');
  assert.notEqual(sample.fold,tutor.fold);
  assert.notEqual(sample.shape,tutor.shape);
  sample.shape=tutor.shape;
  data.partition=digest(split.identities);
  const {rows,exposure:x}=partition(data,index(),split);
  assert(rows.find(t=>t.code===sample.code).mentorKin);
  assert.equal(x.hasMentorKin.games,3);
  assert.equal(x.noMentorKin.games,85);
});
