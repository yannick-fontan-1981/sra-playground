import assert from 'node:assert/strict';
import {test} from 'node:test';
import {configuration} from '../../src/gsa/factors/agent.mjs';
import {centered,panelAt,changedMaterial} from '../../src/gsa/factors/marked-cores.mjs';
import {checkTransfer,compareLinks,projectTransfer} from '../../src/gsa/factors/profile-view.mjs';
const m={stride:5,cells:[0,5,10].map(x=>({x,y:0,source:[x+2,2]}))};
const board=()=>Array.from({length:5},()=>Array(15).fill(7));
test('read a nested actor even when the perimeter still names the carrier',()=>{
  const a=board();
  for(const i of [2,7])a[2][i]=0;
  const write=(i,r)=>{a[2][i-1]=a[2][i+1]=a[1][i]=a[3][i]=r};
  write(2,5);
  assert.equal(centered(m,a,0,5),0);
  assert.equal(centered(m,a,0,5,2),undefined);
  assert.equal(centered(m,a,0,7),1);
  write(7,5);
  assert.equal(centered(m,a,0,5),undefined);
  assert.equal(centered(m,a,0,5,3),undefined);
  a[3][7]=9;
  assert.equal(centered(m,a,0,5),0);
});
test('a point addresses at most one panel',()=>{
  const roles=[{box:{l:0,u:2,b:5,r:3}},{box:{l:3,u:5,b:10,r:7}}];
  assert.equal(panelAt(roles,[1,3]),0);
  assert.equal(panelAt(roles,[6,8]),1);
  assert.equal(panelAt(roles,[3,5]),-1);
  assert.equal(panelAt(roles,[18,1]),-1);
});
test('a response must affect the postulated material independently of unrelated repainting',()=>{
  const a=board(),b=board();
  a[0][1]=3;b[0][1]=6;
  const links=[{at:0,ink:7,shift:false}];
  assert.deepEqual(compareLinks(m,a,b,links),[{at:0,want:false,visible:true,shift:false}]);
  b[1][1]=3;
  assert.equal(compareLinks(m,a,b,links)[0].shift,true);
});
test('project opposite causes even if they predict the same actor cell',()=>{
  const a=board(),b=board();
  const g={step:[,,,,[1,2,-1]],roles:[{push:true,b:9}],portals:[]};
  const s={turn:0,p:[0],v:[7,9,7]};
  const p=projectTransfer(g,s,{v:[7,7,9]},4);
  assert.deepEqual(p,{source:1,dest:2,ink:9});
  s.p[0]=1;g.step[3]=[-1,0,1];g.roles[0].push=false;
  assert.deepEqual(projectTransfer(g,s,{v:[]},4),{source:0,dest:1,ink:9});
  a[1][6]=9;
  assert(!checkTransfer(m,a,b,p).matched);
  b[0][12]=9;a[1][12]=9;
  assert(checkTransfer(m,a,b,p).matched);
  assert.deepEqual(changedMaterial(m,a,b,2,9),{gained:1,lost:1,changed:2});
});
test('the earlier observer stays reproducible',()=>{
  assert(configuration('factoredcores').cores);
  assert.deepEqual(configuration('factoredcoreswithoutlocalcores'),configuration('factoredsafeviews'));
});
