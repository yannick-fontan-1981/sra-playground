import test from 'node:test';
import assert from 'node:assert/strict';
import {average,centreOf} from '../../src/gsa/centroid-field.mjs';
import {inverse,centroidPlan} from '../../src/gsa/centroid-search.mjs';
import {recipes,allocations,overlay} from '../../src/gsa/centroid-paint.mjs';
import {domains,action,contact,fulfilled} from '../../src/gsa/centroid-motion.mjs';
import {disc} from '../../src/gsa/joint-centres.mjs';

const scene=()=>{
  const m={w:40,h:40,white:1,wall:4,solids:new Set([4,6]),
    initial:Array.from({length:40},()=>Array(40).fill(8)),
    s:{loc:[[8,22],[18,22]],focus:0,masks:[[7,7,7,7]]},
    groups:[{ports:[0,1]}],paints:[],targets:[{p:[34,6],mask:[7,7,7,7]}]};
  return domains(m);
};
test('the inverse comes from the unrounded sum of all contributions',()=>{
  const g={ports:[0,1,2]},s={loc:[[4,5],[16,12],[15,3]]};
  assert.deepEqual(centreOf(s,g),[11,6]);
  const p=inverse(s,g,1,[14,8]);
  assert.deepEqual(p,[23,16]);
  assert.deepEqual(average(s.loc.with(1,[25,18])),[14,8]);
  assert.notDeepEqual(average(s.loc.with(1,[26,18])),[14,8]);
});
test('select before placing and distinguish the constraints on the terminal and disc',()=>{
  const m=scene();
  m.initial[24][10]=6;m.initial[24][9]=6;
  m.initial[12][13]=4;
  domains(m);
  const select=action(m,m.s,[20,20]);
  assert.equal(select.s.focus,1);
  assert.deepEqual(select.s.loc,m.s.loc);
  assert.equal(action(m,m.s,[10,25]).kind,'place');
  assert.equal(action(m,m.s,[13,12]).kind,'wall');
  assert.equal(action(m,m.s,[4,26]).kind,'obstacle');
});
test('a covered intermediate position need not invalidate an admissible result',()=>{
  const m=scene();
  m.initial[17][17]=6;m.initial[17][18]=6;
  domains(m);
  assert.equal(action(m,m.s,[16,12]).kind,'obstacle');
  assert.equal(action(m,m.s,[24,4]).kind,'place');
});
test('negative-space socket and paint contact have different support',()=>{
  const p=[12,11];
  assert.equal(contact(p,[17,13],true),true);
  assert.equal(contact(p,[17,14],true),false);
  assert.equal(contact(p,[17,11]),false);
  assert.equal(contact(p,[16,13]),true);
  assert.equal(contact(p,[16,14]),false);
});
test('neutral patches preserve information, incompatible local orientations do not compose',()=>{
  const m=scene();
  m.targets=[{mask:[2,3,2,3]},{mask:[3,2,3,2]}];
  m.paints=[{mask:[2,1,2,1]},{mask:[1,3,1,3]}];
  const blank=[1,1,1,1];
  assert.deepEqual(recipes(m,blank),[{goal:0,need:[0,1]}]);
  const after=overlay(m.white,blank,m.paints[1].mask);
  assert.deepEqual(overlay(m.white,after,m.paints[0].mask),m.targets[0].mask);
  m.s.masks=[blank,blank];m.groups.push({ports:[2,3]});
  assert.deepEqual(allocations(m),[]);
});
test('choose a preparatory configuration when no direct inverse is on screen',()=>{
  const m=scene(),plan=centroidPlan(m,8);
  assert.ok(plan.path.length>1);
  const states=[m.s];
  for(const p of plan.path)states.push(action(m,states.at(-1),p).s);
  assert.ok(fulfilled(m,states.at(-1)));
  assert.equal(centroidPlan(m,1),undefined);
});
test('only a connected occlusion supported by a visible continuation counts as a wire',()=>{
  const m=scene();m.pigments=new Set([8]);m.wire=3;
  const g=m.initial,p=[18,18];
  g[18][16]=3;g[18][17]=3;
  assert.equal(disc(m,g,p),false);
  g[18][15]=3;
  assert.equal(disc(m,g,p),true);
  g[18][20]=3;
  assert.equal(disc(m,g,p),false);
});
test('a clipped terminal can still contribute its position to the derived centre',()=>{
  const m=scene(),z=action(m,m.s,[0,16]);
  assert.equal(z.kind,'place');
  assert.deepEqual(z.q,[9,19]);
  m.initial[17][1]=4;
  assert.equal(action(m,m.s,[0,16]).kind,'wall');
});
