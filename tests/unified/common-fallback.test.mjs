import {test} from 'node:test';
import assert from 'node:assert/strict';
import {digest,read} from '../../scripts/unified/harness.mjs';
import {file,validate} from '../../scripts/unified/rescue-verdict.mjs';

test('native fallback receipts preserve the independent prefix and every charged undo',()=>{
  const a=read(file);
  const {all:x}=validate(a);
  assert.deepEqual([x.immediate,x.deferred,x.noHelp],[34,1,5]);
  assert.deepEqual([x.own,x.delegated,x.undo,x.reset],[415,6620,3,0]);
  assert.equal(x.ownCredits+x.delegatedCredits,x.won);
  assert.equal(x.won+x.lost,x.levels);
});
test('a resigned receipt cannot confer credit, time or historical decisions on the model',()=>{
  for(const corrupt of [
    r=>r.delegatedCredits++,r=>r.hand.remaining[0]++,
    r=>r.decisions[r.modelSteps]='model',r=>r.events[0].before='unrelated'
  ]){
    const a=read(file),i=a.items.findIndex(x=>x.result.hand&&x.result.modelSteps);
    const x=a.items[i];
    corrupt(x.result);
    a.index.receipts[i]=x.seal=digest(x.result);
    assert.throws(()=>validate(a));
  }
});
