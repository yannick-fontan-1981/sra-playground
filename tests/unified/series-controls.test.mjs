import {test} from 'node:test';
import assert from 'node:assert/strict';
import {futureExtents,byLimits,picture,limits,policies,seriesControls} from '../../scripts/unified/series-controls.mjs';

test('boundaries allow more than one legal continuation from the same prefix',()=>{
  assert.deepEqual(limits(8,[1,6],[-1,7]),{clipped:[0,7],halt:[1,6],slide:[0,7]});
  const prefix=[[3,3],[2,5],[1,7]].map(p=>picture(9,p));
  const stop=picture(9,[1,7]),crop=picture(9,[0,8]),short=picture(9,[2,7]);
  assert.equal(byLimits(prefix,[stop,crop]).index,undefined);
  assert.equal(byLimits(prefix,[stop,short]).index,0);
  assert.equal(byLimits(prefix,[short,crop]).index,1);
  assert.equal(byLimits(prefix,[crop,crop]).index,undefined);
});
test('a partially clipped support and an intact displaced one need separate predictions',()=>{
  const make=p=>picture(9,p,true);
  const prefix=[[2,2],[1,2],[0,2]].map(make);
  const answers=[[0,2],[0,3],[1,4]].map(make);
  assert.deepEqual(byLimits(prefix,answers).allowed,[0,1]);
  assert.equal(byLimits(prefix,[answers[2],answers[1]]).index,1);
});
test('a rectangle can expand on both axes, and an interior hole invalidates this experiment',()=>{
  const rectangle=([x,r,y,s])=>({patch:{a:7,b:8,tokens:Array.from({length:56},(_,i)=>
    +(x<=i%7&&i%7<=r&&y<=Math.floor(i/7)&&Math.floor(i/7)<=s))}});
  const prefix=[[2,2,1,1],[1,3,1,2],[0,4,1,3]].map(rectangle);
  const next=[[0,4,1,3],[0,5,1,4],[0,6,1,4]].map(rectangle);
  assert.deepEqual(byLimits(prefix,next).allowed,[0,1,2]);
  assert.equal(futureExtents(prefix.slice(0,2)),undefined);
  const punctured=rectangle([0,5,1,4]);punctured.patch.tokens[16]=0;
  assert.equal(byLimits(prefix,[punctured,next[0]]),undefined);
  assert.equal(futureExtents(prefix.concat(punctured)),undefined);
});
test('one visible pair can correspond to different physical laws, both orders are verified',()=>{
  const q=seriesControls([7],policies());
  assert(q.totals.atEdge&&q.totals.ambiguous);
  assert.equal(q.totals.pairs,q.totals.ambiguous+q.totals.unambiguous);
  assert.equal(q.choices.conditional.unstable,0);
  assert.equal(q.choices.conditional.conflictAnswer,0);
  for(const k of ['clipped','slide','halt'])assert.equal(q.scores[k].conditional.wrong,0);
  const unexpected=seriesControls([7],policies(),true,true);
  assert(unexpected.scores.recoil.conditional.wrong>0);
});
