import test from 'node:test';
import assert from 'node:assert/strict';
import {composeLandings} from '../../src/gsa/composed-landings.mjs';
import {indexJumps,priorities} from '../../src/gsa/jump-atlas.mjs';
import {predict,target} from '../../src/gsa/jump-projection.mjs';
import {click,act} from '../../src/gsa/law-program.mjs';

// A three-spoke junction. A branch needs the bridge to remain
// reusable until after a visit to the other branch.
const home=[20,20],bridge=[24,28],mark=[16,12],goal=[28,36];
const simple={sites:[home,bridge,mark,goal],anchor:home,goal,offset:[4,8],marks:[mark],limited:[bridge]};
function trial(){
  const model=composeLandings(simple),atlas=indexJumps(model);
  const t={state:model.initial,model,atlas,support:0,prior:0};
  const m={world:{scene:simple},offers:[bridge,mark],point:p=>p,meter:{width:11},shown:11,
    elapsed:0,bounds:{low:4,high:4},live:[t],denied:new Set()};
  return {m,t,model,atlas};
}
test('an illuminated landing can eliminate the only return, then become necessary',()=>{
  const {m,t,model,atlas}=trial(),a=atlas.choices(t.state,6);
  assert.equal(a.find(q=>q.d===bridge).cost,Infinity);
  assert.equal(atlas.opening.distance,4);
  assert.equal(priorities(m,3),undefined);
  assert.deepEqual(priorities(m,4).p.d,mark);
  const next=model.step(model.step(t.state,mark),home);
  assert.equal(atlas.lookup(next).distance,2);
  t.state=next;
  assert.deepEqual(priorities(m,2).p.d,bridge);
  assert.equal(indexJumps(model,{avoid:[bridge]}).opening.distance,Infinity);
  assert.equal(indexJumps(model,{limit:1}).cut,true);
});
test('the atlas keeps legal, affordable and solved questions independent',()=>{
  const {atlas,model}=trial();
  for(const n of atlas.nodes){
    const route=model.plan(n.s);
    assert.equal(n.distance,route.path?.length??Infinity);
    if(n.distance>0&&Number.isFinite(n.distance)){
      assert(atlas.choices(n.s,n.distance).some(q=>q.viable));
      assert(!atlas.choices(n.s,n.distance-1).some(q=>q.viable));
    }
  }
});
test('a blocked click does not spend a support, credit has priority at the limit',()=>{
  const {m,t,model}=trial();
  t.state=model.step(model.step(model.step(t.state,mark),home),bridge);
  m.elapsed=3;m.shown=3;
  assert.deepEqual(predict(m,t,click(mark)).s.spent,[]);
  assert.deepEqual(predict(m,t,click(home)).kinds,['restored']);
  const last=predict(m,t,click(goal));
  assert.equal(last.won,true);
  assert.deepEqual(last.kinds,['credit']);
  assert.deepEqual(last.s.spent,[String(bridge)]);
  assert.deepEqual(predict(m,t,act(7)).s,model.initial);
});
test('the entire pitch, including a seam, has a unique owner under reflection',()=>{
  const {m}=trial();
  m.point=([x,y])=>[46-y,48-x];
  assert.deepEqual(target(m,click(m.point([18,18]))),home);
  assert.deepEqual(target(m,click(m.point([21,21]))),home);
  assert.equal(target(m,click(m.point([22,21]))),undefined);
});
test('the same transition can both consume the old support and transport to a new region',()=>{
  const exit=[42,8],finish=[46,16];
  const scene={...simple,marks:[],goal:finish,pairs:[[goal,exit]],sites:[...simple.sites,exit,finish]};
  const model=composeLandings(scene),a=indexJumps(model);
  const r=a.route(model.initial);
  assert.equal(r[1].via,true);
  assert.deepEqual(r[1].lost,[String(bridge)]);
  assert.deepEqual(r[1].arrived,exit);
  assert.equal(r.length,3);
});
