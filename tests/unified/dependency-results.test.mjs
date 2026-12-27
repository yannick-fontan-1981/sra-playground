import test from 'node:test';
import assert from 'node:assert/strict';
import {digest,read,evidence} from '../../scripts/unified/harness.mjs';
import {order,evaluateContrasts} from '../../scripts/unified/dependency-results.mjs';
import {category,challenge,validate} from '../../scripts/unified/review-challenge.mjs';

test('an unresolved pair earns no ranking credit, regardless of absolute calibration',()=>{
 const make=(chance,credit)=>({chance,credit});
 const rows=[
  [make(.2,true),make(.3,false)],[make(.1,false),make(.4,true)],
  [make(.5,true),make(.5,false)],[make(.7,true),make(.7,true)],
  [make(.4,true),make(.7,true)],[make(.01,false),make(.29,false)]];
 const expected={ranked:4,onlyPreferred:1,onlyOther:1,both:1,neither:1,ties:2,tiedDifferent:1,net:0};
 assert.deepEqual(order(rows,'chance'),expected);
 assert.deepEqual(order(rows.map(p=>p.toReversed()),'chance'),expected);
});

test('the fixed design and reference trajectory determine all paired tables',()=>{
 const result=read(evidence+'U172-results.json.gz');
 const again=evaluateContrasts(result.records);
 assert.equal(digest(result),digest(again));
 assert.equal(again.overall.pairs,again.coverage.pairs);
 for(const item of [again.overall,...Object.values(again.kinds),...Object.values(again.groups)]){
   for(const q of Object.values(item.byMethod)){
     assert.equal(q.ranked+q.ties,item.pairs);
     assert.equal(q.expected,(item.credit+q.net)/2);
   }
 }
 const row=Object.values(result.records)[0].rows[0];
 row.design='0'.repeat(64);
 assert.throws(()=>evaluateContrasts(result.records));
});

test('nearby points are isolated from reordered plans and length changes',()=>{
 assert.equal(category([[10,8],2],[[12,9],2]),'aim');
 assert.equal(category([[10,8],2],[[14,8],2]),'substitute');
 assert.equal(category([[10,8],2],[2,[10,8]]),'reorder');
 assert.equal(category([1],[1,2]),'longer');
 assert.equal(category([2,3],[2]),'shorter');
 assert.throws(()=>category([2],[2]));
 const file=read(challenge),n=validate(file);
 assert.equal(n.tested,n.reviews);
 Object.values(file.plans)[0].probes=[];
 assert.throws(()=>validate(file));
});
