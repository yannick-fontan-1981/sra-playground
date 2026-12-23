import test from 'node:test';
import assert from 'node:assert/strict';
import { composeLandings } from '../../src/gsa/composed-landings.mjs';

// Two regions. The initial mode admits the bridge, then the switch opens
// the last approach. Click and arrival belong to different regions.
const a=[0,0],b=[1,2],c=[2,4],d=[20,20],e=[21,22],f=[22,24],g=[23,26],h=[24,28];
const scene={sites:[a,b,c,d,e,f,g,h],anchor:a,offset:[1,2],goal:h,marks:[e],
  limited:[b],pairs:[[c,d]],switches:[f],gates:[{point:g,open:false}]};

test('a projected win composes independent changes and survives replanning',()=>{
  const m=composeLandings(scene);
  let state=m.initial;
  const expected=[b,c,e,f,g,h];
  for (const [i,p] of expected.entries()) {
    assert.deepEqual(m.plan(state).path,expected.slice(i));
    assert(!m.won(state));
    state=m.step(state,p);
    if (p===c) assert.deepEqual(state.at,d);
    if (p!==b) assert.deepEqual(state.spent,[String(b)]);
    if (p===e) assert.equal(state.left.length,0);
    if (p===f) assert(state.flipped);
  }
  assert(m.won(state));
  assert.deepEqual(m.plan(state).path,[]);
  assert.deepEqual(m.highlights(state),[g]);
  assert.deepEqual(m.choices(state),[]);
  assert.equal(m.step(state,g),null);
  assert(!m.goalVisible(state));
});

test('a constraint on the plan does not remove the observed highlight',()=>{
  const m=composeLandings(scene,{excluded:[b]});
  assert.deepEqual(m.highlights(m.initial),[b]);
  assert.deepEqual(m.choices(m.initial),[]);
  for (const option of [{toggle:false},{transport:false},{excluded:[b]}])
    assert.equal(composeLandings(scene,option).plan().status,'no-route-in-model');
  assert.equal(composeLandings(scene).plan(undefined,1).status,'limit');
});

test('credits, gate mode and consumed sites distinguish returns to the same position',()=>{
  const m=composeLandings(scene);
  const before={at:g,flipped:true,left:[String(e)],spent:[]};
  assert(!m.choices(before).includes(h));
  const after={...before,left:[]};
  assert(m.choices(after).includes(h));
  assert(!m.choices({...after,at:h}).length);
  const bridge={...m.initial,spent:[String(b)]};
  assert.equal(m.step(bridge,b),null);
  assert(m.step(m.initial,b));
  assert.equal(m.step({...after,at:f,flipped:false},g),null);
  assert(m.step({...after,at:f},g));
});
