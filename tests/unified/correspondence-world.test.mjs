import assert from 'node:assert/strict';
import test from 'node:test';
import {start,views,frame,change,images,conclusions,solved,optimum} from '../../scripts/unified/correspondence-world.mjs';
import {fixtures} from '../../scripts/unified/correspondence-exhibit.mjs';
import {episode,replay} from '../../scripts/unified/correspondence-episode.mjs';
import {policies} from '../../scripts/unified/term-study.mjs';
import {createInquiry} from '../../src/gsa/knowledge/common/term-inquiry.mjs';
const first=views[0];

test('all cuts, outputs with equal lengths, ambiguity and block substitution',()=>{
  const q=images([1,2],[[[1],[2]],[[2],[0]],[[1,2],[1,1]],[[1,2],[2,0]]]);
  assert.deepEqual(q.sort(),[[1,1],[2,0]]);
  assert.deepEqual(conclusions(start(fixtures.segment)),[[2,1,2]]);
  assert.equal(conclusions(start(fixtures.amb)).length,4);
  assert(!solved(start(fixtures.amb)));
  assert(optimum(fixtures.amb).unreachable);
  assert(optimum(fixtures.inert).unreachable);
  assert(optimum(fixtures.clamped,0).cut);
  assert.equal(optimum(fixtures.clamped).steps,5);
  assert.equal(optimum(fixtures.delayed).steps,8);
});
test('two hidden dynamics share the opening and one neutral reply',()=>{
  const live=start(fixtures.delayed),still=start(fixtures.inert);
  const show=s=>frame(s,first);
  assert.deepEqual(show(live),show(still));
  for(const w of [live,still])change(w,1,first);
  assert.deepEqual(show(live),show(still));
  for(const w of [live,still])change(w,1,first);
  assert.notDeepEqual(show(live),show(still));
});
test('one edit moves a whole selected block, holding the external readings fixed',()=>{
  const q=start({...fixtures.coupled,active:1});
  assert.deepEqual(q.cells[1].letters,[1,0]);
  change(q,1,first);
  assert.deepEqual(q.cells[1].letters,[2,1]);
  assert.deepEqual(q.target.letters,fixtures.coupled.output);
  change(q,2,first);
  assert.deepEqual(q.cells[1].letters,[1,0]);
});
test('no evaluator verdict is needed to project a typed route, but the return changes the plan',()=>{
  for(const view of views){
    const run=(q,a)=>episode(q,view,createInquiry,policies[a]);
    const v=run(fixtures.long,'model');
    assert(v.credit&&v.detail[0].first===3);
    assert.deepEqual(run(fixtures.long,'direct').actions,v.actions);
    assert.equal(run(fixtures.long,'onehop').actions.length,0);
    const q=run(fixtures.clamped,'model');
    assert.equal(q.initial,v.initial);
    assert.equal(q.actions.length,2);
    assert.deepEqual(q.actions,v.actions.slice(0,2));
    assert.deepEqual(q.quiet,[2]);assert(!q.credit);
    assert.equal(q.detail[1].end,'wrong-mutable-support');
    assert.equal(q.stop,'no-anchored-operator');
    replay(fixtures.long,view,v);
    assert.throws(()=>replay(fixtures.long,view,{...v,credit:false}));
  }
});
test('competing equal length outputs are not a discretionary guess',()=>{
  const p=episode(fixtures.amb,first,createInquiry,policies.model);
  assert.equal(p.stop,'competing-consequences');
  assert.deepEqual(p.actions,[]);
});
