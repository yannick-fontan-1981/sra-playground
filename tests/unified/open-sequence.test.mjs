import test from 'node:test';
import assert from 'node:assert/strict';
import {schedules,follow,extendAt,additions,separates,compareAt} from '../../src/gsa/factors/open-sequence.mjs';
import {probe} from '../../scripts/unified/extend-sequences.mjs';

test('an internal continuation can read a stop that the inventory forgets',()=>{
  const pair=[false,true].map(stop=>({events:[{add:[2],stop}]}));
  const [first,continuation]=schedules('order',pair),op={add:[7]};
  assert(!separates(compareAt('order',pair,[],first,op)));
  const w=follow('order',pair,[],continuation,op);
  assert.equal(w.when,'admission');assert.deepEqual(w.out,[[2,7],[2]]);
  assert.deepEqual(w.outside,[2,7]);
  assert.throws(()=>follow('order',pair,[],first,op));
});
test('common clock and unequal lengths are explicit for interrupted writes',()=>{
  const t={at:0,ifValue:0,put:2},a={edits:[t]},b={edits:[t,t]};
  const r=probe('update',[a,b],[0],{});
  assert(!r.answers.first&&!r.answers.continue);
  const w=r.answers.during;
  assert(w.plan.unequal&&w.plan.boundary);
  assert.equal(w.when,'suffix');assert(!r.answers.strict);
  assert.deepEqual(w.out,[[0],[2]]);
  assert.deepEqual(a.edits,[t]);assert.deepEqual(b.edits,[t,t]);
});
test('identity of operations cannot be inferred from a copy in only one law',()=>{
  const laws=[{steps:[{keep:[2]}]},{steps:[{keep:[1]},{keep:[2]}]}];
  const options=additions('retention',laws,[1,2],1);
  assert.deepEqual(options.filter(t=>t.origin==='common').map(t=>t.op),[{keep:[2]}]);
  assert.throws(()=>extendAt('retention',laws[0],2,{keep:[1]}));
  assert.deepEqual(schedules('path',[{},{}]),[]);
});
test('unordered edges stay equivalent when the relation is invoked in sequence',()=>{
  const pair=[{links:[[[0,1],[2,0]]]},{links:[[[2,0],[0,1]]]}];
  const r=probe('chain',pair,[2],{});
  assert(r.comparable>0);assert.equal(r.contrasts,0);
  assert.equal(separates([[],undefined]),false);
});
