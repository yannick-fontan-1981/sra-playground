import {test} from 'node:test';
import assert from 'node:assert/strict';
import {ReviewPlans,planningState} from '../../src/gsa/factors/review-plans.mjs';
import {StalledCourse} from '../../src/gsa/factors/stalled-course.mjs';

const seek={relation:'response'},walk=n=>({relation:'approach',route:new Array(n)});
const c={d:6,p:[9,2]},d={d:6,p:[2,9]};
test('review never consumes a candidate and needs the actual gesture at the same observation',()=>{
  const r=new ReviewPlans(),trial=r.check('a',seek,c);
  assert.deepEqual(trial,r.check('a',seek,c));
  assert.equal(trial.signals.familiar,false);
  assert.equal(r.check('a',{},c).signals.again,false);
  r.record(trial,'a',{});
  const s=r.check('a',seek,c).signals;
  assert.ok(s.familiar&&s.repeated&&s.unchanged&&s.refused&&!s.returned);
  assert.equal(r.check('a',seek,d).signals.repeated,false);
  assert.equal(r.check('b',seek,c).signals.familiar,false);
  r.reset();
  assert.deepEqual(trial,r.check('a',seek,c));
});
test('a secondary failure does not cancel a fulfilled plan',()=>{
  const r=new ReviewPlans(),t=r.check('a',walk(3),c);
  const facts=[{id:1,relation:'approach'},{id:2,relation:'change'}];
  r.observe(t,'b',walk(3),facts,[{id:1,matched:true},{id:2,matched:false}]);
  const q=r.check('b',walk(2),c).signals;
  assert.ok(q.alone&&q.closer&&!q.previousFailure&&!q.contradiction&&!q.unsupported);
  r.record(r.check('b',walk(2),c),'a',{failed:true});
  const z=r.check('a',walk(1),c).signals;
  assert.ok(z.previousFailure&&z.closer&&!z.loop&&!z.contradiction);
  assert.equal(r.check('a',walk(4),c).signals.contradiction,true);
  assert.equal(r.check('a',seek,c).signals.contradiction,false);
});
test('a return from undo/reset preserves trials while suspending a new warning',()=>{
  const r=new ReviewPlans(),a=new StalledCourse();
  r.record(r.check('a',seek,c),'b',{});
  r.record(r.check('b',seek,d),'a',{});
  const before=r.check('a',seek,c);
  assert.equal(a.assess(before.signals).openReturn,true);
  r.restore();
  const s=r.check('a',seek,c).signals,q=a.assess(s);
  assert.ok(s.repeated&&s.afterReturn&&!s.again&&!s.unsupported);
  assert.ok(!q.released&&!q.openReturn&&!q.verify);
  assert.equal(planningState({relation:'response',route:[1]},c).seeking,false);
});
test('release requires a prior failed investigation and independent review',()=>{
  const a=new StalledCourse();
  const q={open:true,familiar:true,unsupported:true};
  const pre=a.assess(q);
  assert.equal(Object.keys(pre).length,25);
  assert.ok(pre.verify&&pre.unproductive&&!pre.released);
  assert.deepEqual(pre,a.assess(q));
  a.accept(q,pre);
  assert.equal(a.assess(q).released,true);
  for(const exception of [{closer:true},{afterReturn:true},{open:false},{familiar:false}])
    assert.equal(a.assess({...q,...exception}).released,false);
  a.reset();
  assert.deepEqual(pre,a.assess(q));
});
