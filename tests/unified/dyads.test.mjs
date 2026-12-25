import assert from 'node:assert/strict';
import test from 'node:test';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {dyad,relate,dyadFacts,resemblance} from '../../src/gsa/factors/dyads.mjs';
import {enlarged} from '../../scripts/unified/teach-invariance.mjs';
import {question,dyadsFor} from '../../scripts/unified/teach-dyads.mjs';
import {evidence,read} from '../../scripts/unified/harness.mjs';

function row(ink=7){
  const board=Array.from({length:22},()=>Array(22).fill(0));
  for(const x of [3,5,9,11,17,19])board[7][x]=ink;
  board[16][2]=5;
  return scan(board);
}
function marked(k,m){
  return !!(m&(1<<dyadFacts.indexOf(k)));
}
test('the arrangement survives scale, reflection and palette changes',()=>{
  const a=row(),b=enlarged(row(4));
  const d=dyad(a,a.objects[0],a.objects[2]);
  assert.equal(d.inner,1);
  const aligned=dyad(b,b.objects[5],b.objects[3]);
  const wrong=dyad(b,b.objects[5],b.objects[2]);
  assert.equal(aligned.first.facing,d.first.facing);
  assert.equal(aligned.last.facing,d.last.facing);
  assert.equal(marked('oneMark',relate(d,aligned)),false);
  assert.equal(marked('sameRank',relate(d,aligned)),true);
  assert.equal(marked('otherFacing',relate(d,wrong)),false);
  assert.equal(marked('sameRank',relate(d,aligned,true)),false);
  assert.equal(dyad(a,a.objects[0],a.objects[0]),undefined);
});
test('the target labels alternatives without selecting or deleting any input',()=>{
  const s=row();
  const [x,y,z]=s.objects,d=dyad(s,x,z);
  const a=question(s,x,y,d),b=question(s,x,z,d);
  const masks=t=>t.yes.concat(t.no).sort();
  assert.deepEqual(masks(a.rule),masks(b.rule));
  assert.equal(a.rule.no.length+1,s.objects.length-1);
  assert.equal(question(s,x,y,undefined),undefined);
  assert.equal(resemblance([d],s.objects[2]),d);
});
test('the transfer model for each recipient excludes the entire assigned group',()=>{
  const data=read(evidence+'U88-dyads.json.gz');
  for(const f of data.folds)for(const code of f.test){
    assert(!f.donors.includes(code));
    assert.deepEqual(dyadsFor(code),f.models.full);
  }
  assert.throws(()=>dyadsFor('missing'));
});
