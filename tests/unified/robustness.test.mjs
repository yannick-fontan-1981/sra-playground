import assert from 'node:assert/strict';
import test from 'node:test';
import { jointly,response } from '../../scripts/unified/robustness.mjs';

const task=(code,physical,won=1,seed=12)=>({code,seed,physical,won,
  levels:2,finished:won===2,state:won===2?'WIN':'PLAY',steps:Array(5),reached:[1,3].slice(0,won)});
test('a change of appearance can retain the result without preserving the physical path',()=>{
  const left=[task('a',0),task('b',1,2),task('c',2),task('d',3)];
  const right=[task('a',0),task('c',4,2),task('b',5),task('d',6)];
  const out=response(right,left);
  assert.equal(out.paths,1);
  assert.deepEqual(out.wins,['c']);
  assert.deepEqual(out.losses,['b']);
  assert.equal(out.missing,1);
  assert.equal(out.extra,1);
  assert.equal(out.retained,4);
  assert.throws(()=>response([task('a',0,2)],[task('a',0)]));
  assert.throws(()=>response([task('a',0,1,13)],[task('a',0)]));
});
test('a signed interaction requires the two matched individual visual controls',()=>{
  const trials=['native','clockwise','combined','shift'].map((view,i)=>({
    view,rows:[task('a',i,[2,1,1,1][i]),task('b',i,[2,2,0,2][i])],
  }));
  assert.equal(jointly(trials.slice(0,3)),null);
  const result=jointly(trials);
  assert.deepEqual(result.changes.map(r=>r.levels),[1,-2]);
  assert.equal(result.levels,-1);
  assert.equal(result.wins,0);
  assert.equal(result.actions,0);
});
