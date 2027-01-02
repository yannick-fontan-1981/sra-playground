import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {read} from '../../scripts/unified/harness.mjs';
import {startup,verifyMatrix} from '../../scripts/unified/transmission/cross-origin.mjs';
import {analyse,path,render} from '../../scripts/unified/transmission/cross-report.mjs';

test('the template remains a sparse view of reviewed opportunities',()=>{
  const {seed,counts}=startup();
  assert.deepEqual(counts,{S:44,NR:1753,populated:9});
  const csv=readFileSync('docs/unified/GSA-matrice-U876.csv','utf8');
  assert.throws(()=>verifyMatrix(seed,csv.replace('L06|L07','L06')));
  assert.throws(()=>verifyMatrix(seed,csv.replace(';NR;',';L07;')));
  assert.throws(()=>verifyMatrix(seed,csv.replace(';S;',';NR;')));
  const dup=structuredClone(seed);dup.liens[0].id=dup.liens[1].id;
  assert.throws(()=>verifyMatrix(dup,csv));
});
test('one historical withdrawal cannot be multiplied across views',()=>{
  const saved=read(path),result=analyse(saved.input);
  assert.deepEqual(result,saved);
  const {totals,points}=result;
  assert.deepEqual(totals.demonstrated,['HOLE','MIND','THER']);
  assert.equal(totals.freeBenefitRate,null);
  assert.equal(points.filter(p=>p.nativeBenefitOutsideSource).length,3);
  for(const q of points.filter(p=>p.attribution==='joint')){
    assert(q.sources.includes(q.target));assert(!q.nativeBenefitOutsideSource);
  }
  for(const q of points.filter(p=>p.attribution==='C'))assert(!q.nativeBenefitOutsideSource);
  assert.equal(new Set(points.map(t=>t.id)).size,10);
  assert.equal((render(result).match(/^### L[0-9]+$/gm)||[]).length,10);
});
test('exposure, reached without action and deferred levels stay distinct',()=>{
  const {openings,input:{baseline:b}}=read(path);
  const r=b.starts.flatMap(t=>t.rows);
  assert.equal(r.filter(t=>t.status==='open').length,16);
  const unseen=r.filter(t=>t.status==='unseen');
  assert.equal(unseen.length,83);
  assert(unseen.every(t=>!t.opening&&!t.visits&&t.gestures===null));
  assert.equal(openings.filter(x=>x.gestures===0).length,1);
  const q=openings.find(x=>x.code==='SS09');
  assert.equal(q.gestures,0);assert.equal(q.observed.choices,0);
  assert.equal(q.inference.resource,'transitions');
  assert.equal(q.observed.questions.length,2);
  assert.equal(openings.filter(t=>t.observed.registered>0).length,1);
  assert.equal(openings.filter(t=>t.observed.questions.length>0).length,16);
});
test('credit, influence and useful reductions remain distinguishable',()=>{
  const q=read(path);
  const rows=q.input.batches.flatMap(t=>t.pairs);
  const pick=(k,a)=>rows.find(t=>t.code===k&&t.arm===a);
  assert.equal(pick('HOLE','unclassified').next,5);
  assert.equal(pick('MIND','withdrawn').delta,1);
  const count=pick('THER','ordered');
  assert.equal(count.delta,0);
  assert.deepEqual(count.start.tested.spent,count.start.reference.spent);
  assert.equal(count.full.steps,count.control.steps);
  assert.equal(count.firstRead.enabled.length,1);
  assert.equal(count.firstRead.removed.length,2);
  assert(count.full.spent.edges<count.control.spent.edges);
  assert.equal(q.input.other.checking.extraCost,18606);
});
