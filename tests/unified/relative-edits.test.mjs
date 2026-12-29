import assert from 'node:assert/strict';
import test from 'node:test';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {edits,RelativeEdits} from '../../src/gsa/factors/relative-edits.mjs';
const blank=()=>Array.from({length:9},()=>Array(11).fill(0));
function stage(items){
  const rows=blank();
  for(const [x,y,v]of items)rows[y][x]=v;
  return scan(rows);
}
const dot=(x,y)=>stage([[x,y,7]]);
test('a role is learned without a destination and can move on another axis',()=>{
  for(const turn of [false,true]){
    const p=new RelativeEdits({turn}),a=dot(3,4),b=dot(4,4),c=dot(4,3);
    assert.equal(p.predict(a,{d:4}),undefined);
    p.update(a,b,{d:4},false);
    const q=p.predict(b,{d:1});
    assert.equal(!!q,turn);
    if(turn){
      assert.equal(q.turn,true);assert.equal(q.shift,true);
      assert.deepEqual(q.path.slice(0,3),['actor','C16','follows']);
      assert.equal(p.update(b,c,{d:1},false,q),true);
      assert.equal(p.counts.allChanges,1);
      assert.equal(p.counts.transferredHits,1);
    }
  }
});
const tap=x=>({d:6,p:[x,4]});
test('material variables require a one-to-one visible binding, even at another location',()=>{
  const a=stage([[2,4,1],[3,4,2],[6,4,3],[7,4,4]]);
  const b=stage([[2,4,2],[3,4,1],[6,4,3],[7,4,4]]);
  const c=stage([[2,4,2],[3,4,1],[6,4,4],[7,4,3],[8,8,9]]);
  for(const rename of [false,true]){
    const p=new RelativeEdits({rename});
    p.update(a,b,tap(2),false);
    const q=p.predict(b,tap(6));
    assert.equal(!!q,rename);
    if(q){
      assert.ok(q.shift&&q.rename);
      assert.deepEqual(q.changes,[[6,4,4],[7,4,3]]);
      assert.equal(p.update(b,c,tap(6),false,q),true);
      assert.equal(p.counts.unexpected,1);
      assert.equal(p.counts.allChanges,0);
      assert.equal(p.counts.correct,2);
    }
  }
  const p=new RelativeEdits();p.update(a,b,tap(2),false);
  assert.equal(p.predict(stage([[6,4,3],[7,4,3]]),tap(6)),undefined);
});
test('an output-only material cannot be renamed by guessing its value',()=>{
  const p=new RelativeEdits();
  p.update(stage([[2,4,1]]),stage([[2,4,2]]),tap(2),false);
  assert.equal(p.predict(stage([[4,4,5]]),tap(4)),undefined);
});
test('a refutation revises the tree, missing support and credit are not positive measurements',()=>{
  const p=new RelativeEdits(),s=dot(2,3),n=dot(3,3);
  p.update(s,n,{d:4},false);
  const t=p.predict(n,{d:4});
  assert.ok(t);
  assert.equal(p.update(n,n,{d:4},false,t),false);
  assert.equal(p.counts.wrong,1);
  assert.ok(p.tree.rank(p.tree.echo(t.path))<0);
  assert.equal(p.update(n,undefined,{d:4},true,t),undefined);
  assert.equal(p.counts.precise,0);
  assert.equal(p.counts.goal,1);
  assert.equal(p.rules.length,0);
  assert.equal(p.predict(n,{d:4}),undefined);
  assert.equal(edits(s,n,1),undefined);
  assert.equal(edits(s,undefined),undefined);
});
