import assert from 'node:assert/strict';
import test from 'node:test';
import {read,evidence} from '../../scripts/unified/harness.mjs';
import {check} from '../../scripts/unified/approach-policy.mjs';
import {configuration} from '../../src/gsa/factors/agent.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {aspects,RelationsOfAction} from '../../src/gsa/factors/approach-fields.mjs';
import {chooseApproach} from '../../src/gsa/factors/approach-choice.mjs';

const point=(x,y)=>({p:[x,y]});
const scene=(rotate=false)=>{
  const board=Array.from({length:9},()=>Array(9).fill(0));
  board[4][2]=1;board[4][6]=2;board[1][3]=3;
  const s=scan(rotate?board.map((_,y)=>board.map((_,x)=>[0,7,9,1][board[8-x][y]])):board);
  const w={actor:s.label(rotate?[4,2]:[2,4]),index:new Map()};
  return {s,w,c:{d:rotate?2:4},r:rotate?point(4,3):point(3,4)};
};
const has=(t,k)=>!!(t.history&(1<<aspects.history.indexOf(k)));
test('approach evidence is a relation, independent of ink and joint quarter turn',()=>{
  const project=({s,w,c,r})=>{
    const a=new RelationsOfAction();
    const first=a.describe(s,c,r,w);
    assert.notEqual(first.geometry,null);
    a.observe(s,c,r,w,s,false);
    return [first,a.describe(s,c,r,w)];
  };
  assert.deepEqual(project(scene()),project(scene(true)));
});
test('a forecast is not a visit, and only the actual action is remembered on the same interior',()=>{
  const {s,w,c,r}=scene();
  const a=new RelationsOfAction();
  for(let i=0;i<5;i++)assert.equal(a.describe(s,c,r,w).history,0);
  a.observe(s,c,r,w,s,false);
  const t=a.describe(s,c,r,w);
  for(const name of ['aimed','refused','attempted','previous'])assert.ok(has(t,name));
  assert.ok(!has(t,'traversed'));
  const different=a.describe(s,{d:1},point(2,4),w);
  assert.ok(has(different,'traversed')&&has(different,'source'));
  assert.ok(!has(different,'attempted'));
  assert.ok(!has(a.describe(scene(true).s,c,r,w),'attempted'));
  a.reset();
  assert.equal(a.describe(s,c,r,w).history,0);
});
test('a unique, untried alternative must preserve credit and improve the prospect of learning',()=>{
  const item=(novel,credit,attempted=false)=>({novel:{pool:novel},credit:{pool:credit},attempted});
  const policy={scope:'attempted',protect:true};
  const next=(head,...rest)=>chooseApproach([head,...rest],0,false,policy);
  const repeated=item(.4,.2,true),fresh=item(.8,.2);
  assert.equal(next(item(.4,.2),fresh),undefined);
  assert.equal(next(repeated,item(.8,.1)),undefined);
  assert.equal(next(repeated,item(.8,.2,true)),undefined);
  assert.equal(next(repeated,item(.4,.9)),undefined);
  assert.equal(next(repeated,fresh,fresh),undefined);
  assert.deepEqual(next(repeated,item(.8,.1),fresh),{i:2,margin:.4});
  assert.equal(configuration('factoredrelationalrecourse').approachChoice,true);
  assert.equal(configuration('factoredchoiceprior').approachChoice,false);
});
test('live and offline rankings yield the same recorded one-step contrasts',()=>{
  const load=k=>read(evidence+k);
  assert.deepEqual(check(load('U407a-roles.json.gz'),load('U400b-rules.json.gz'),
    load('U407b-rules.json.gz')),load('U407c-alternatives.json'));
});
