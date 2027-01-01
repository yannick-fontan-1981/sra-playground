import test from 'node:test';
import assert from 'node:assert/strict';
import {aggregate,divergence,contrasts,report,asset} from '../../scripts/unified/correspondence-verdict.mjs';
import {read,digest} from '../../scripts/unified/harness.mjs';

test('same prefixes and stopped controls are distinguished at the first available choice',()=>{
  const x={actions:[1,2]},a={actions:[1,2,3]},b={actions:[1,2,4]};
  assert.equal(divergence(a,a),null);
  assert.deepEqual(divergence(a,x),{at:3,local:3,reference:null});
  assert.deepEqual(divergence(a,b),{at:3,local:3,reference:4});
});
test('a faster failure cannot improve the cost of common successes',()=>{
  function pair(x,y,win,old){
    const results={local:{actions:x},old:{actions:y}};
    return {cases:[{results},{results}],table:{local:{win,steps:2*x.length},old:{win:old,steps:2*y.length}}};
  }
  const q=contrasts([pair([2],[1,1],true,true),pair([1,2,3],[1],true,false),pair([],[2],false,true)],'old');
  assert.deepEqual([q.gains,q.losses,q.both,q.localSteps,q.otherSteps],[1,1,1,2,4]);
});
test('a solver with its own accounting is not assigned zero computational work',()=>{
  const q=aggregate([{elapsed:[0.5],cpu:2000,setup:0,credit:false,actions:[],quiet:[]}]);
  assert(!Object.hasOwn(q,'search'));assert.equal(q.cpuMs,2);
});
test('the double run and all initial observations are reconstructible, retaining controls and overlaps',()=>{
  const archive=read(asset);
  const q=report(archive);
  assert.equal(digest(archive.report),digest(q));
  assert.equal(q.total,196);assert.equal(q.bases,32);
  assert(Object.values(q.costs).every(t=>t.count===392));
  archive.repeat[0]='refuted';
  assert.throws(()=>report(archive));
});
