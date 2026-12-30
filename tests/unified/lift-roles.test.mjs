import {test} from 'node:test';
import assert from 'node:assert/strict';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {liftRoles,relationWords} from '../../src/gsa/factors/lift-roles.mjs';
import {extend,capacity} from '../../src/gsa/factors/recipient-relations.mjs';

function make(x,transform,inks){
  const rows=Array.from({length:13},()=>Array(13).fill(inks[0]));
  for(const [i,j,k]of [[x,4,1],[8,4,2],[6,8,2],[4,8,3]]){
    const [u,v]=transform([i,j]);rows[v][u]=inks[k];
  }
  return scan(rows);
}
const identity=t=>t;
function trial(fn=identity,colors=[0,1,2,3],flip=false){
  const s=make(3,fn,colors),n=make(4,fn,colors);
  const a={d:6,p:fn([3,4])},choices=[[8,4],[6,8],[4,8],[9,9]].map(q=>({d:6,p:fn(q)}));
  return liftRoles(s,a,n,undefined,flip?choices.toReversed():choices);
}
test('new relations survive uniform recolouring, displacement, exchanged axes and proposal reversal',()=>{
  const expected=trial();
  assert.deepEqual(trial(([x,y])=>[y,x],[3,6,5,2]),expected);
  assert.deepEqual(trial(([x,y])=>[x+1,y+1],[3,6,5,2],true).toReversed(),expected);
  assert.notDeepEqual(expected[0],expected[1]);
  const a=expected[0].map(i=>relationWords[i]);
  assert(a.includes('mobile/between/approach'));
  assert(a.includes('aim/prior/aligned'));
});
test('changing sites are evidence about an intervention, not a motion estimate',()=>{
  const s=make(3,identity,[0,1,2,3]),n=make(4,identity,[0,1,2,3]);
  const buttons=[{d:1},{d:3},{d:5}];
  const q=liftRoles(s,{d:5},n,undefined,buttons);
  assert.deepEqual(q[0],q[1]);assert.notDeepEqual(q[0],q[2]);
  assert(q.every(row=>row.every(i=>relationWords[i].startsWith('aim/'))));
  const steady=liftRoles(s,{d:4},s,undefined,[{d:6,p:[8,4]}]);
  assert(!steady[0].some(i=>/^(mobile|change)\//.test(relationWords[i])));
});
test('a projected motion changes the relation of an action to a peer in a common coordinate frame',()=>{
  const s=make(3,identity,[0,1,2,3]),n=make(4,identity,[0,1,2,3]);
  const r=liftRoles(s,{d:4},n,undefined,[{d:4},{d:3}]);
  assert(r[0].some(i=>relationWords[i]==='aim/straight'));
  assert(r[1].some(i=>relationWords[i]==='aim/opposite'));
  const rec={kind:'move.move',base:[],end:[0],change:[]};
  const x=extend(rec,r[0],'baseline'),y=extend(rec,r[0],'joint');
  assert.deepEqual(y.slice(0,x.length),x);assert(y.every(i=>i<capacity));
  assert.throws(()=>extend(rec,[1,1]));
});
