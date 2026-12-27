import test from 'node:test';
import assert from 'node:assert/strict';
import {read} from '../../scripts/unified/harness.mjs';
import {contrast} from '../../scripts/unified/revision-results.mjs';
import {compareOmissions} from '../../src/gsa/factors/plan-contrasts.mjs';
import {planFile,summary} from '../../scripts/unified/graduate-pruning.mjs';

test('shortening requires two distinct interior omissions without host recovery',()=>{
  const prior={belief:.5},plan=[1,4,4,4,2,'undo',1,3,1];
  assert.equal(compareOmissions(prior,[1,1,1,1]),undefined);
  assert.equal(compareOmissions(prior,[1,2,3]),undefined);
  const [x,y]=compareOmissions(prior,plan);
  const paths=[];
  for(const t of [x,y]){
    const [[start,n]]=t.edits;
    assert(start>1&&start+n<=plan.length);
    const after=plan.toSpliced(start-1,n);
    assert(after.includes('undo'));
    assert.notEqual(after[start-1],plan[start-1]);
    paths.push(after);
  }
  assert.notDeepEqual(paths[0],paths[1]);
});
test('a success available in both arms is not a differential benefit',()=>{
  const yes={code:'a',top:true,bottom:true,unavailable:false};
  assert.deepEqual(contrast([yes,{...yes,bottom:false},{...yes,top:false}]),{
    n:3,worlds:1,first:1,second:1,both:1,neither:0,net:0,preferred:2,other:2,unavailable:0
  });
});
test('the frozen population includes levels where the model abstains',()=>{
  const dump=read(planFile);
  const data=summary(dump);
  assert.equal(data.games,38);
  assert.equal(data.levels,260);
  assert(data.ranked<data.eligible&&data.eligible<data.levels);
  assert.deepEqual(dump.output.map(d=>d.code).sort(),dump.roster.map(e=>e.code).sort());
});
