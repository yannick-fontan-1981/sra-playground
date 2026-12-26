import assert from 'node:assert/strict';
import test from 'node:test';
import {attribution} from '../../scripts/unified/transfer-attribution.mjs';
import {read,evidence} from '../../scripts/unified/harness.mjs';
import {transferScore} from '../../scripts/unified/transfer-score.mjs';

function row(code,levels=[1,2,3,4,5,6],demonstrated=false,kinship=code){
  return {code,available:6,games:levels.map(v=>+(v===6)),levels,
    actions:[6,6,6,6,6,6],kinship,demonstrated,described:false};
}

test('A solver upgrade and a prior victory cannot count as causal transfer',()=>{
  const t=attribution([row('A'),row('B',[0,2,0,1,6,6],false,'A'),
    row('C',[0,1,6,0,6,6]),row('D',[0,1,2,6,1,6]),
    row('E',[0,6,0,1,6,6]),row('F',[6,0,0,1,6,6]),row('G',undefined,true)],2);
  assert.equal(t.met,true);
  assert.deepEqual(t.qualified,['A','B']);
  assert.deepEqual(t.excluded,['C','D','F']);
  assert.deepEqual(t.sufficientWithoutPreviousLessons,['B']);
  assert.deepEqual(t.bothNecessary,['A']);
  assert.equal(t.distinctKinGroups,1);
  assert.equal(t.teachers.size,1);
  assert.equal(t.outside.size,6);
});
test('A lost level anywhere vetoes the target and malformed evidence fails closed',()=>{
  const t=attribution([row('A'),row('B',[0,2,1,1,0,1],true)],1);
  assert.equal(t.met,false);
  assert.deepEqual(t.lost,['B']);
  assert.throws(()=>attribution([row('A'),row('A')]));
  assert.throws(()=>attribution([{...row('B'),games:[0,0,0,0,0,0]}]));
  assert.throws(()=>attribution([row('A')],0));
});
test('U134t is a two-win transfer reference with zero eligible new wins against itself',async()=>{
  const t=await transferScore(read(evidence+'U134t-results.json.gz'));
  const rows=t.rows.map(x=>{
    const pair=[x.without,x.with];
    const a=[...pair,...pair,...pair];
    return {code:x.code,available:x.levels,demonstrated:x.demonstrated,
      games:a.map(t=>+t.completed),levels:a.map(t=>t.won),actions:a.map(t=>t.gestures)};
  });
  const b=attribution(rows);
  assert.deepEqual(t.outside.delta.completed,['SKBN','SS02']);
  assert.equal(b.qualified.length,0);
  assert.deepEqual(b.outside.levels,[104,122,104,122,104,122]);
  assert.deepEqual(b.outside.games,[16,18,16,18,16,18]);
  assert.deepEqual(b.all.games,[24,30,24,30,24,30]);
  assert.deepEqual(b.all.levels,[169,216,169,216,169,216]);
  assert.deepEqual(b.all.lost,[]);
});
