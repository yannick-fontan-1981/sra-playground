import {test} from 'node:test';
import assert from 'node:assert/strict';
import {read,digest} from '../../scripts/unified/harness.mjs';
import {archive} from '../../scripts/unified/relational/recovery-study.mjs';
import {corpus} from '../../scripts/unified/relational/recovery-cases.mjs';
import {attach} from '../../scripts/unified/relational/recovery-matrix.mjs';

const report=read(archive),inputs=corpus(report.seed);
const matrix=read('docs/unified/evidence/U921b-matrix.json.gz');
const {aggregate:a}=matrix.history.at(-1).observations;
const result=(name,i,k='free')=>report.trials[name].details[k].trails[i];

test('independent prices and all 3120 conversations reproduce the matrix',()=>{
  assert.equal(digest(attach()),digest(matrix));
  assert.equal(matrix.rows.length,32);
  assert.deepEqual([matrix.status.N2,matrix.status.N3],[5,4]);
  assert.deepEqual([a.free.n,a.free.certified,a.free.bad,a.free.continued,a.free.promisesKept],[240,166,0,102,102]);
  assert.deepEqual([a.free.solved,a.prepare.solved,a.reserve.solved,a.neither.solved],[199,151,149,151]);
  assert.equal(a.free.width,27);assert.equal(a.free.peak,32);assert.equal(a.free.cuts,22);
  assert.equal(a.free.edges,a.rebuild.edges-68619);
  assert.deepEqual([a.prepare.added,a.prepare.lost],[49,1]);
  assert(a.silent.firstPaid===a.free.firstPaid&&a.silent.lost===0);
  assert.equal(a.strict.solved,166);
  assert.equal(a.strict.bad,0);
});

test('two receipts, one sealed choice and a certified fallback used when needed',()=>{
  const rows=inputs.identity;
  const [x,y]=[0,1].map(i=>result('identity',i));
  assert.deepEqual(rows[0].frame,rows[1].frame);
  assert.deepEqual(x.slice(0,1),y.slice(0,1));
  assert.equal(x[1].seal,y[1].seal);
  assert.equal(x[1].issued.before.time,5);
  assert.equal(x[1].issued.plan.price.time,5);
  const b=x[1].issued.plan.branches.find(b=>b.value===x[1].review.value);
  assert.equal(b.remaining.time,4);
  assert.equal(b.holds,true);
  assert.deepEqual(b.first,x[2].issued.decision);
  assert.equal(x[2].issued.reuse,true);
  assert.equal(x[3].issued.decision.answer,y[2].issued.decision.answer);
  assert.equal(x[3].issued.after.time,0);
  assert.equal(y[2].issued.after.time,3);
  assert.equal(result('identity',0,'prepare').at(-1).issued.stopped,'unproved');
});

test('preserve the adverse case and the sibling on which a guarantee is unavailable',()=>{
  const a=result('bifurcation',12)[0].issued,b=result('bifurcation',13)[0].issued;
  assert.deepEqual(a,b);
  assert.equal(a.stopped,'cost-of-enquiry');
  assert.equal(a.log.stage[0].guaranteed,false);
  assert.equal(a.log.stage[0].price.time,5);
  assert.equal(a.before.time,4);
  assert(result('bifurcation',12,'prepare').at(-1).issued.decision.answer!=null);
  assert(result('bifurcation',13,'prepare').at(-1).issued.stopped);
});
