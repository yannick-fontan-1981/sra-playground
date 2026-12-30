import test from 'node:test';
import assert from 'node:assert/strict';
import {receiveFaces} from '../../src/gsa/factors/disclosures.mjs';
import {scopeTest} from '../../src/gsa/factors/scope.mjs';
import {challenge,images,indexWorld,ray} from '../../src/gsa/factors/processes.mjs';

function opticalBench(){
  const count=25;
  return indexWorld({base:{turn:0,agents:[10],crates:[22],threats:[],mirrors:[1,12],bridges:[]},
    w:5,h:5,count,sites:[21],tones:[1],water:Array(count).fill(false),wall:Array(count).fill(false),
    gates:[],conditions:[],reflectors:[{incline:-1,directions:[2,4]},{incline:1,directions:[3,2]}],
    step:[0,-5,5,-1,1].map((d,k)=>Array.from({length:count},(_,i)=>
      i+d<0||i+d>=count||k===3&&i%5===0||k===4&&i%5===4?-1:i+d))});
}

test('A compacted catalogue cannot change a question asked about the previous state',()=>{
  const current=opticalBench(),start=current.base;
  const before=scopeTest(current,start,4,2);
  assert.equal(ray(current,start,10,4),22);
  const original=current.reflectors;
  const past=receiveFaces(current,[original[1]]);
  assert.equal(past.reflectors,original);
  assert.equal(current.catalog,original);
  assert.deepEqual(scopeTest(past,start,4,2),before);
  assert.equal(ray(current,{...start,mirrors:[12]},10,4),22);
  assert.equal(current.reflectors.length,1);
  assert.equal(receiveFaces(current,[original[1]]),current);
  assert.equal(receiveFaces(current,undefined),current);
});
test('When all reflectors disappear, rejection concerns the old projection and the revision goes to the live world',()=>{
  const g=opticalBench(),start=g.base;
  const past=receiveFaces(g,[]);
  assert(images(past,start).length);
  challenge(g,start,start,past);
  assert.equal(g.simultaneous,true);
  assert.equal(g.jointRefusal.blocked,true);
  assert.equal(past.simultaneous,undefined);
  assert.equal(g.reflectors.length,0);
  assert.deepEqual(images(g,{...start,mirrors:[]}),[]);
  receiveFaces(g,[past.reflectors[0]]);
  assert.equal(g.catalog.length,2);
  assert.equal(g.reflectors.length,1);
});
