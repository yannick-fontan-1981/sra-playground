import test from 'node:test';
import assert from 'node:assert/strict';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {requirements,sweep} from '../../src/gsa/factors/future-conditions.mjs';
import {learnOrder,orderBy,portable,preferred} from '../../src/gsa/factors/conditional-order.mjs';
import {result,testMenu} from '../../scripts/unified/transfer-conditions.mjs';
const world=(a=2,b=3,flip=false)=>{
  const rows=Array.from({length:8},()=>Array(10).fill(0));
  rows[4][flip?7:2]=a;rows[4][flip?4:5]=b;
  return scan(rows);
};
const right={d:4},down={d:2},left={d:3};
const motion=(s,x=2)=>({members:[s.label([x,4])],step:1});
test('a continuation distinguishes a new reachable endpoint from a new effect of its first action',()=>{
  const s=world(),m=motion(s);
  const one=sweep(s,m,[right,right]);
  assert(!one.includes('end/contact'));
  const demand=requirements(s,m,[right,right]);
  const p=demand(right),q=demand(down);
  assert(p.sweep.includes('relative/adds/end/centered'));
  assert(!q.sweep.includes('relative/adds/end/centered'));
  assert(p.sweep.every(portable));
  const recolored=world(6,4);
  assert.deepEqual(p,requirements(recolored,motion(recolored),[right,right])(right));
  const reflected=world(6,4,true);
  assert.deepEqual(p,requirements(reflected,motion(reflected,7),[left,left])(left));
  assert.throws(()=>requirements(s,m,[]));
});
test('a duplicated discriminator and its complement give only one vote per source',()=>{
  const yes={conditions:['path/contact','equivalent'],win:true};
  const no={conditions:['miss'],win:false};
  const one=[yes,no],many=[one,one,one,one];
  assert.equal(learnOrder([many]).rules.length,0);
  const model=learnOrder([many,[one]]);
  assert.equal(model.rules.length,1);
  assert.equal(model.rules[0].support,2);
  const judge=orderBy(model);
  assert(judge(yes.conditions)>judge(no.conditions));
  assert.equal(learnOrder([many,[[{...yes,win:false},{...no,win:true}]]]).rules.length,0);
  for(const f of ['point/12','role/color/red','shape/triangle','control/top'])
    assert.throws(()=>learnOrder([[[{conditions:[f],win:true},no]]]));
  assert.deepEqual(preferred([1,1,0]),[0,1]);assert.throws(()=>preferred([Number.NaN]));
});
test('unknown outcomes, unoffered witnesses and after-action conditions cannot influence prospective choices',()=>{
  const rows=[{prior:{first:[],chain:[],sweep:[]},win:false,repeat:false,offered:true},
    {prior:{first:['x'],chain:['x'],sweep:['x']},win:true,repeat:true,offered:false}];
  const f=t=>t.length,orders={first:f,chain:f,sweep:f};
  const t=testMenu({rows},'prior',orders);
  assert.equal(t.n,1);assert(!t.possible);assert.equal(t.predictions.first.credit,0);
  assert.equal(testMenu({rows},'response',orders).n,0);
  assert.equal(result([1,1],rows).credit,.5);
  assert.equal(result([],[]).earned,0);
});
