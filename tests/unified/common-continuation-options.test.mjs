import test from 'node:test';
import assert from 'node:assert/strict';
import {compareRoutes} from '../../src/gsa/knowledge/common/continuation-options.mjs';
import {reopen} from '../../src/gsa/knowledge/common/reopen-condition.mjs';
import {compile} from '../../src/gsa/knowledge/common/temporal-induction.mjs';
import {undertake} from '../../src/gsa/knowledge/common/service-network.mjs';
import {opening} from '../../scripts/unified/continuity-examples.mjs';
import {chamber,optimum} from '../../scripts/unified/continuity-chamber.mjs';

test('a later return cannot erase the interruption that forced the repair',()=>{
  const view={...opening,horizon:5,reset:false,
    moves:[...opening.moves,{on:[2],off:[0],add:[0],remove:[]}]};
  for(const direct of [true,false])for(const law of ['identity','reestablish']){
    const memory=compile(undefined,{direct});
    const reader=undertake(view,memory,{recourse:{open:true},direct});
    const game=chamber(view,law),ops=[];
    for(let op;(op=reader.next())!==undefined;){
      ops.push(op);
      reader.feedback(game.apply(op));
    }
    assert.deepEqual(ops,[0,1,2,3,2]);
    const {receipts,stop}=reader.report();
    assert.deepEqual(receipts.map(t=>t.cost),[3,2]);
    assert.equal(receipts[1].features.returns,true);
    assert.equal(receipts[1].features.continuous,false);
    assert.equal(receipts[1].features.constant,false);
    assert.equal(stop==='credit',law==='reestablish');
    const local=optimum(view,law,60000,[0,1,2]);
    assert.equal(local.possible,law==='reestablish');
  }
});
test('a search cutoff never justifies declaring the model unable to find a way',()=>{
  const theory=[['renewed',true]];
  const measurements=[{facts:{renewed:false,shared:true},observed:false}];
  const revision=reopen(theory,measurements,{compare:true,siblings:[[['shared',false]]]});
  const offers=[{restart:false,ops:[0],properties:{renewed:false,shared:true}},
    {restart:true,ops:[0,2],properties:{renewed:false,shared:false}}];
  const {result,before}=compareRoutes(offers,theory,measurements,revision);
  assert.equal(before.sufficient,'open');
  assert.equal(result.both.reason,'unexplained');
  assert.equal(result.both.ordinary,0);
  assert.equal(result.both.explore,1);
  const limited=compareRoutes(offers,theory,measurements,revision,{truncated:true});
  assert.equal(limited.result.both.reason,'indeterminate');
  assert.equal(limited.result.both.explore,0);
});
test('reset is costed separately and can still win when in-place changes are unhelpful',()=>{
  const theory=[['ready',true]],observations=[];
  const revision=reopen(theory,observations,{compare:true});
  const offers=[{restart:true,ops:[0,1],properties:{ready:true}},
    {restart:false,ops:[2,1],properties:{ready:true}}];
  const first=compareRoutes(offers,theory,observations,revision);
  assert.equal(first.result.both.same,1);
  assert.equal(first.options[0].cost,3);
  offers[1].properties.ready=false;
  assert.equal(compareRoutes(offers,theory,observations,revision).result.both.same,0);
});
