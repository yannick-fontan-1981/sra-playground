import test from 'node:test';
import assert from 'node:assert/strict';
import { MethodStudy } from '../../src/gsa/method-study.mjs';

const fields=['gain','cost'];
const vectors=xs=>xs.map(([gain,cost])=>({gain,cost}));
function episode(m,n,choices,correct,context=n){
  const spec=m.forecast('before/'+n,'space/'+context,vectors(choices));
  const result=m.settle(spec.ref,'after/'+n,correct==null?undefined:[correct]);
  return {spec,result};
}

test('a proposal made after an error needs a genuinely separate future trial',()=>{
  const m=new MethodStudy(fields);
  episode(m,1,[[1,0],[2,0]],1);
  assert.equal(m.active,0);
  assert.equal(m.offers.length,1);
  const a=episode(m,2,[[0,4],[3,4]],1,1);
  assert.equal(a.spec.trials[0].pick,1);
  assert.equal(m.active,0);
  episode(m,3,[[0,5],[3,5]],undefined);
  assert.equal(m.active,0);
  const b=episode(m,4,[[2,7],[4,7]],1);
  assert.equal(b.spec.base.pick,0);
  assert.equal(m.current().terms[0].field,'gain');
  assert(!m.current().scopes.includes('space/4'));
});

test('a learned procedure can generate another, be refuted, and replay from its parent',()=>{
  const m=new MethodStudy(fields);
  episode(m,1,[[1,0],[3,2]],1);
  episode(m,2,[[7,0],[9,0]],1);
  const v=m.active;
  episode(m,3,[[5,8],[5,2]],1);
  assert.equal(m.active,v);
  episode(m,4,[[2,4],[2,3]],1);
  const branch=m.active;
  assert.equal(m.current().parent,v);
  assert.deepEqual(m.current().terms,[{field:'gain',sign:1},{field:'cost',sign:-1}]);
  const options=vectors([[6,3],[6,1],[0,0]]);
  assert.equal(m.preview(options).pick,1);
  assert.equal(m.preview(options,v).pick,0);
  const a=episode(m,5,[[1,9],[1,7]],0);
  assert.equal(a.result.revoked,branch);
  assert.equal(m.active,v);
  assert.equal(m.report().observations.length,5);
  m.checkout(branch,'read-only comparison');
  assert.equal(m.preview(options).pick,1);
  m.checkout(0,'revert all edits');
  assert.equal(m.preview(options).pick,0);
  assert.equal(m.report().observations.length,5);
});

test('no identifier, action or outcome can be used as a substitute for a recorded comparison',()=>{
  const m=new MethodStudy(fields);
  assert.throws(()=>m.preview([{gain:1,cost:1,code:'held-out'}]));
  assert.throws(()=>m.preview([{cost:0,gain:NaN}]));
  const f=m.forecast('x','context',vectors([[2,3],[4,2]]));
  f.base.pick=1;
  assert.throws(()=>m.checkout(0,'pending'));
  assert.throws(()=>m.settle('x','y',[2]));
  assert.throws(()=>m.settle('z','y',[1]));
  const r=m.settle('x','y',[1]);
  assert.equal(r.pick,0);
  assert.throws(()=>m.settle('x','y',[1]));
  assert.throws(()=>m.forecast('x','other',vectors([[1,3]])));
});
