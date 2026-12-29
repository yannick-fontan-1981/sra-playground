import test from 'node:test';
import assert from 'node:assert/strict';
import {jointParts,witnessParts,repeatedParts,locateParts} from '../../src/gsa/factors/marks.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {Passage,answer} from '../../src/gsa/factors/passage.mjs';

test('track an object by a complementary co-moving fragment only after distinct evidence',()=>{
  const samples=new Map();
  const a={fragments:[{tag:'a'},{tag:'b'},{tag:'c'}]},b={};
  const tags=jointParts({signs:new Map([['a',[a]],['b',[a]],['c',[a,{}]]])},
    {signs:new Map([['a',[b]],['b',[b]],['c',[b]]])},a,b);
  assert.deepEqual(tags,['a','b']);
  witnessParts(samples,tags,'first');witnessParts(samples,tags,'first');
  assert.deepEqual(repeatedParts(samples),[]);
  witnessParts(samples,['b'],'second');
  assert.deepEqual(repeatedParts(samples),['b']);
  const model={tag:'a',alternates:repeatedParts(samples)};
  assert.deepEqual(locateParts({signs:new Map([['b',[a]]])},model),{actor:a,tag:'b'});
  assert.equal(locateParts({signs:new Map([['a',[a]],['b',[b]]])},model),undefined);
  assert.equal(locateParts({signs:new Map([['b',[a,b]]])},model),undefined);
});
function instant(x,paint=0){
  const w=5,rows=Array.from({length:w*6},()=>Array(w*8).fill(0));
  for(let j=0;j<w;j++)for(let i=0;i<w;i++){
    rows[2*w+j][x*w+i]=i===j||i+j===w-1?3:paint;
  }
  return scan(rows);
}
test('a new background can break the original mask while preserving a second fragment',()=>{
  const a=instant(1),b=instant(2),c=instant(3),d=instant(4,8);
  const tracker=new Passage(true);
  tracker.observe(a,b,4);
  tracker.observe(b,c,4);
  const v=tracker.read(c);assert(v&&v.ref.alternates.length);
  const other=tracker.read(d);assert(other);
  assert.equal(answer(v,4,d).kind,'moves');
  assert.deepEqual(other.actor.p,[4,2]);
  tracker.reset();assert(!tracker.read(d));
});
