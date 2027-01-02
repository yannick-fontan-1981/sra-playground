import assert from 'node:assert/strict';
import test from 'node:test';
import {pendingWork,reproject} from '../../src/gsa/knowledge/experiments/reproject-motion.mjs';
import {key} from '../../src/gsa/knowledge/common/surface-facts.mjs';
const point=n=>({turn:0,agents:[n],crates:[],bridges:[],mirrors:[],threats:[]});
const actual=point(4);
const p={premise:{relation:'mobility'},constraint:'joint-access',legs:[{op:4},{op:1}]};
const sent={aligned:true,forecasts:[{change:'pooled-contact',from:point(3),ways:[{state:actual}]}]};
const receipt=[{actual,status:'confirmed',relation:'mobility'}];
const cost={assess:()=>true};
test('A suffix needs a measured response, same actors, payment and ownership',()=>{
  const hold=pendingWork(p,sent,receipt,cost);
  assert.deepEqual(hold.operations,[1]);
  for(const e of [[],[{...receipt[0],actual:point(7)}],[{...receipt[0],status:'missing'}]])
    assert.equal(pendingWork(p,sent,e,cost),undefined);
  assert.equal(pendingWork(p,{...sent,aligned:false},receipt,cost),undefined);
  assert.equal(pendingWork(p,sent,receipt,{assess:()=>false}),undefined);
  assert.equal(pendingWork({...p,constraint:'test-activation'},sent,receipt,cost),undefined);
});
function run(ways,allowPrediction=true,anchor=actual){
  const hold=pendingWork(p,sent,receipt,cost);
  const ledger={pay:()=>true,stats:{transitions:0}};
  const answer=reproject({}, {state:anchor,laws:[[0,1]]},{menu:[1],remaining:1,memo:{remainder:hold}},
    ledger,{allowPrediction},()=>ways);
  return answer??ledger.stats.reconsidered.stop;
}
test('A fresh projection rejects a blocked step, lost anchor or multiple distinct effects',()=>{
  const way={s:point(5),seen:key(point(5)),ids:[1],test:true};
  assert.equal(run([]),'blocked');assert.equal(run([way,way]),'ambiguous');
  assert.equal(run([way],false),'conditional');
  assert.equal(run([way],true,point(6)),'no-anchor');
  assert.deepEqual(run([way]),[{op:1,after:way.seen}]);
});
