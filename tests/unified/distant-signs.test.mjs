import assert from 'node:assert/strict';
import test from 'node:test';
import {configuration} from '../../src/gsa/factors/agent.mjs';
import {combine} from '../../src/gsa/factors/inventory.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {chooseAssignment,assignmentCounts} from '../../src/gsa/factors/meaning-assignment.mjs';
import {MeaningAssignment} from '../../src/gsa/factors/assignment-questions.mjs';
import {distantViews,signCounts,updateSigns} from '../../src/gsa/factors/distant-signs.mjs';
import {paint,palette,splitView} from '../../scripts/unified/split-view.mjs';

function image({issued=false,filled=false,noise=0,labels=[8,9]}={}){
  const rows=Array.from({length:60},()=>Array(64).fill(0));
  const draw=(x,y,w,h,edge,inside)=>{
    for(let u=0;u<w;u++)for(let v=0;v<h;v++)
      rows[y+v][x+u]=u&&v&&u<w-1&&v<h-1?inside:edge;
  };
  draw(2,2,6,6,3,0);draw(12,2,6,6,4,filled?4:0);
  draw(2,13,7,6,7,issued?0:labels[0]);draw(12,13,7,6,7,labels[1]);
  for(let i=0;i<noise;i++)rows[24+3*Math.floor(i/18)][2+3*(i%18)]=1;
  return scan(rows);
}

test('Two unresolved alphabets lead to a conditional prediction and a reversed binding',()=>{
  for(const noise of [0,100]){
    const m=signCounts(),e={},s=image({noise}),n=image({noise,issued:true,filled:true});
    combine(e,s,[],{capacityLaws:true});
    assert.deepEqual(e.inventories,[]);
    const views=distantViews(e,s,[6],m,false);
    assert.equal(views.length,1);
    assert.deepEqual(views[0].capacity,[1,1]);
    assert.equal(distantViews(e,s,[6],m,true).length,0);
    const a=new MeaningAssignment(assignmentCounts(),{active:true,signs:m,joint:true});
    const request=scene=>a.consider(views,scene,[6],null,()=>false,c=>c,false,true,2);
    const plan=request(s);
    assert(plan.proof.assignment.disjoint);
    assert.equal(plan.proof.assignment.priorExamples,0);
    assert.deepEqual(plan.p,[5,15]);
    a.observe(plan,n,false);
    assert.equal(m.predicted,1);
    updateSigns(views,s,plan,n,false,m);
    assert.equal(distantViews(e,n,[6],m,true).length,1);
    assert.equal(m.recorded,1);
    const next=request(n);
    assert.equal(next.proof.assignment.priorExamples,1);
    assert.equal(next.proof.assignment.cost,1);
    assert.deepEqual(next.p,[15,15]);
    assert.equal(m.inspected,1);
    assert.equal(m.parsed,1);
    assert.equal(m.capped,0);
  }
});
test('A named reading takes precedence and a missing click menu supplies no intervention',()=>{
  const e={},m=signCounts(),s=image({labels:[3,4]});
  combine(e,s,[],{capacityLaws:true});
  assert.equal(e.inventories.length,1);
  assert.equal(distantViews(e,s,[6],m,false),e.inventories);
  assert.equal(distantViews({},s,[],m,false),undefined);
  assert.equal(m.inspected,0);
});
test('Unrelated changes, reusable controls and repeated observations are treated separately',()=>{
  const s=image(),n=image({issued:true,filled:true}),c={d:6,p:[5,15]},m=signCounts();
  const read=()=>distantViews({},s,[6],m,false);
  const a=read(),b=read(),v=read();
  updateSigns(a,s,{d:2},n,false,m);
  assert(a[0].withdrawn);
  updateSigns(b,s,c,image({filled:true}),false,m);
  assert(b[0].withdrawn);
  updateSigns(v,s,c,s,false,m);
  assert(!v[0].withdrawn);
  updateSigns(v,s,c,n,true,m);
  updateSigns(v,s,c,undefined,false,m);
  assert.deepEqual(v[0].seen,[]);
  updateSigns(v,s,c,n,false,m);
  updateSigns(v,s,c,n,false,m);
  assert.equal(m.invalid,2);assert.equal(m.unresponsive,1);
  assert.equal(m.duplicate,1);assert.equal(v[0].seen.length,1);
});
test('One output per row can be feasible while the full simultaneous observation is impossible',()=>{
  const p={capacity:[1,1],active:[0,1],allowed:[[1],[1]],values:[0,0],left:2,
    models:[{law:'clip',amounts:[[0,1],[1,0]]}]};
  const t=chooseAssignment(p,{unbound:true,joint:true});
  assert(t.predict([0,1]));assert(t.predict([1,0]));
  assert.equal(t.predict([1,1]),false);
  assert.equal(t.predict([0,0]),false);
  assert.equal(t.predict([0,2]),undefined);
});
test('Public pixel intervention preserves shapes, control addresses, source images and transient distinctions',()=>{
  const scene=image(),{rows}=scene;
  assert.deepEqual(palette(scene.all,'first'),[]);
  for(const [x,c]of [[30,3],[38,4]])for(const i of [0,1,2])for(const j of [0,1,2])rows[3+j][x+i]=c;
  assert.equal(palette(scan(rows).all,'narrow').length,2);
  const lens=splitView('first'),packet={frame:rows,level:1};
  const before=structuredClone(packet),visible=lens.observe(packet);
  assert.deepEqual(before,packet);assert.deepEqual([...lens.levels.get(1).keys()],[0,3,4]);
  assert.notEqual(visible.frame[3][30],3);assert.equal(visible.frame[2][2],3);
  assert.deepEqual(lens.observe(packet),visible);
  const point={type:'action',actionId:6,data:{x:30,y:3}};
  assert.equal(lens.physical(point),point);
  const existing=visible.frame[3][30];
  const extra=structuredClone(packet);extra.frame[0][0]=existing;
  const changed=lens.observe(extra);
  assert.notEqual(changed.frame[0][0],existing);
  assert.equal(changed.frame[3][30],existing);
  const full=[Array.from({length:16},(_,i)=>i)];
  assert.throws(()=>paint(full,scan(full).all,new Map([[2,3]])),/Insufficient/);
});
test('Every new hypothesis can be withdrawn without changing its predecessor',()=>{
  const a=configuration('factoreddistinctsigns');
  assert.deepEqual(configuration('factoreddistinctsignswithoutdisjointsigns'),configuration('factoredbindinghandover'));
  assert.deepEqual(configuration('factoredparallelsignswithoutindependentedges'),a);
  assert.deepEqual(configuration('factoredattestedsignswithoutwaitforsigns'),a);
});
test('An implicit return keeps only earlier trials and requires every opening pixel',()=>{
  const s=image(),v=image({issued:true,filled:true});
  for(const [enabled,noise,menu,expected] of [[false,0,[6],false],[true,1,[6],false],[true,0,[1,6],false],[true,0,[6],true]]){
    const e={},m=signCounts(),views=distantViews(e,s,[6],m,false,enabled);
    updateSigns(views,s,{d:6,p:[5,15]},v,false,m);
    assert.equal(views[0].seen.length,1);
    updateSigns(views,v,{d:6,p:[15,15]},image({noise}),false,m,menu);
    assert.equal(views[0].seen.length,1);
    assert.equal(m.reappeared,1);
    assert.equal(m.retained,+expected);
    assert.equal(distantViews(e,s,[6],m,false,enabled).length,+expected);
  }
  assert.deepEqual(configuration('factoredrenewedsignswithoutretainsigns'),configuration('factoreddistinctsigns'));
});
