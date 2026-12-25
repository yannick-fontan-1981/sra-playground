import test from 'node:test';
import assert from 'node:assert/strict';
import {Analogy} from '../../src/gsa/factors/affordance.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {episode} from '../../src/gsa/factors/effects.mjs';
import {trainingPacket} from '../../scripts/unified/panel.mjs';
import {configuration,agent} from '../../src/gsa/factors/agent.mjs';
import {digest,read,evidence} from '../../scripts/unified/harness.mjs';
const tree=belief=>({yes:1,no:1,belief});
const pairs={live:tree(.8),idle:tree(.3),follow:tree(.65)};
const scene=(tone=2,ambiguous=false)=>{
  const grid=Array.from({length:20},()=>Array(20).fill(0));
  grid[5][3]=tone;grid[5][9]=tone;
  if(ambiguous)grid[10].fill(tone,4,8);
  return scan(grid);
};
function attempt(a,s,answered=false){
  const e=episode();
  e.failures=new Set(['x','y']);
  if(answered)e.activity.kinds.set('point',{clear:1});
  const plans=s.objects.map(t=>({command:{d:6,p:t.point},terms:[t],relation:'responseTo',utility:0}));
  a.offer(e,s,plans,6);
  return plans[0];
}
test('an isolated pair can make a probe informative, a third rival or clear response cancels it',()=>{
  const a=new Analogy(pairs);
  const p=attempt(a,scene());
  assert(p.analogy&&p.utility>0);
  assert.equal(attempt(a,scene(4)).utility,p.utility);
  assert.equal(attempt(a,scene(4,true)).utility,0);
  assert.equal(attempt(a,scene(),true).utility,0);
  const b=new Analogy({...pairs,idle:tree(.78)});
  assert.equal(attempt(b,scene()).utility,0);
});
test('a role only crosses layouts with a confirmed step in a successful episode',()=>{
  const a=new Analogy(undefined,tree(.8)),s=scene();
  const p={c:{d:6,p:[3,5]},s,plan:{registration:{}},ref:'old',facts:[{relation:'registrationStep'}]};
  const check=()=>attempt(a,scene(7)).reuse?.ref;
  a.remember(p,false,[{matched:true}]);
  a.boundary();
  assert.equal(check(),undefined);
  a.remember(p,false,[{matched:true}]);
  a.restore();
  a.remember({...p,plan:{}},true,[]);
  a.boundary();
  assert.equal(check(),undefined);
  a.remember(p,false,[{matched:true}]);
  a.remember({...p,plan:{}},true,[]);
  a.boundary();
  assert.equal(check(),'old');
  a.restore();
  assert.equal(check(),'old');
  a.boundary();
  assert.equal(check(),undefined);
});
test('independent pair and layout controls only receive excluded-group trees',async()=>{
  const code='LS20',name='factoredanalogy';
  const [p]=await trainingPacket(name,code);
  const across=read(evidence+'U83-transfer.json.gz').folds.find(t=>t.test.includes(code));
  const within=read(evidence+'U83-analogy.json.gz').folds.find(t=>t.test.includes(code));
  assert(!across.donors.includes(code)&&!within.donors.includes(code));
  assert.equal(digest(p.layout),digest(across.models.live));
  assert.equal(digest(p.pair),within.hash);
  assert(agent(configuration(name),[p]).predictor.analogy);
  for(const [cut,k] of [['pairedprobe','pair'],['layout','layout']]){
    const policy=name+'without'+cut;
    const [q]=await trainingPacket(policy,code);
    assert.equal(q[k],undefined);
    assert(agent(configuration(policy),[q]).predictor.analogy);
  }
  assert.throws(()=>agent(configuration(name),[{...p,layout:{...p.layout,donor:code}}]));
});
