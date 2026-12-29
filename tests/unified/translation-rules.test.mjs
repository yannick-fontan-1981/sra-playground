import test from 'node:test';
import assert from 'node:assert/strict';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {RelativeEdits} from '../../src/gsa/factors/relative-edits.mjs';
import {displacement,translationRules,explorePlacements} from '../../src/gsa/factors/translation-rules.mjs';
import {inquiryRoutes,purpose} from '../../src/gsa/factors/possible-contacts.mjs';
import {situation,solve} from '../../scripts/unified/translation-lab.mjs';
const menu=[1,2,3,4];
function lesson(task){
  const world=situation(task),m=new RelativeEdits();
  m.update(world.initial,world.scene,{d:world.start},false);
  return {m,world,actor:m.past.actor};
}
test('overlap of a displaced body does not make its displacement fractional',()=>{
  const {m,actor}=lesson({shape:1});
  const t=displacement(m.rules[0],actor);
  assert.deepEqual(t.vector,[1,0]);
  assert.ok(t.observed);
  const changed={...m.rules[0],part:m.rules[0].part.slice(1)};
  assert.equal(displacement(changed,actor),undefined);
  const ghosts={...m.rules[0],part:[...m.rules[0].part,[7,9,2,4]]};
  assert.equal(displacement(ghosts,actor),undefined);
});
test('the operation can turn independently of the body',()=>{
  for(const tr of [0,1,4,5]){
    const {m,actor}=lesson({shape:2,tr});
    const locked=translationRules(m,actor,menu);
    assert.equal(locked[0].rules.length,2);
    const flexible=translationRules(m,actor,menu,{separate:true});
    assert.equal(flexible[0].rules.length,4);
    assert.equal(flexible[0].rules.filter(t=>t.observed).length,1);
    assert.ok(flexible[0].rules.every(t=>t.examples===1));
  }
});
test('a distant obstacle on the side of a footprint prevents entry',()=>{
  const {m,actor,world}=lesson({shape:3});
  const [g]=translationRules(m,actor,menu,{separate:true});
  const rows=world.scene.rows.map(x=>x.slice());rows[6][4]=9;
  const s=scan(rows),z=explorePlacements(s,actor,g,5);
  assert.ok(z.frontier.some(t=>t.here===z.start&&t.rule.d===4));
  assert.ok(!z.graph.get(z.start).some(t=>t.action===4));
  assert.ok(explorePlacements(s,actor,g,5,{limit:1}).cut);
});
test('a distinct contact can be selected before observing any previous completion',()=>{
  const t={layout:1,shape:2,style:1,tr:2,size:2};
  const {m,world}=lesson(t);
  const all=inquiryRoutes(world.scene,m,menu,30,[],{separate:true});
  const route=purpose(all);
  assert.equal(world.judge(route.commands),'goal');
  assert.equal(world.shortest(30).length,route.cost);
  const experiment=solve(t);
  assert.equal(experiment.together.successful,0);
  assert.equal(experiment.apart.successful,1);
  assert.equal(experiment.apart.inconsistent,0);
});
