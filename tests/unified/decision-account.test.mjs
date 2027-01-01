import test from 'node:test';
import assert from 'node:assert/strict';
import {reviews} from '../../scripts/unified/decision-account.mjs';
const sample=(credit,...statuses)=>({proof:{command:{d:1}},review:{credit,
  reads:statuses.map(status=>({status,terminal:credit}))}});
test('a mixed review is one return, not two confirmed actions',()=>{
  const data=[sample(false,'confirmed','contradicted'),sample(false,'confirmed','unmeasured'),
    sample(false,'confirmed'),sample(true,'unmeasured'),sample(false),{proof:{}}];
  const {actions,noAction,image,terminal}=reviews(data);
  assert.equal(actions,5);assert.equal(noAction,1);
  assert.deepEqual(image,{returns:4,empty:1,multiple:2,allConfirmed:1,conflict:1,incomplete:2,
    measured:4,total:5,confirmed:3,contradicted:1,unmeasured:1});
  assert.equal(terminal.total,1);
  assert.equal(terminal.measured,0);
});
test('a terminal signal cannot double as a visible receipt',()=>{
  const v=sample(true,'confirmed');
  v.review.reads[0].terminal=false;
  assert.throws(()=>reviews([v]));
  assert.throws(()=>reviews([{proof:{command:{d:1}}}]));
});