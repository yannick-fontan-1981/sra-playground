import test from 'node:test';
import assert from 'node:assert/strict';
import {wiring,matching,tips,response,collision,reviseBorder} from '../../src/gsa/linked-rods.mjs';
import {projection,depict} from '../../src/gsa/bar-images.mjs';
import {corridor} from '../../src/gsa/bar-path.mjs';

const rod=(ink,x,y,dx,dy,len,parent=-1,marked=false)=>({ink,x,y,dx,dy,len,parent,marked});
const control=(ink,sign)=>({ink,sign,axis:'x'});
const scene=(rods,targets,operations)=>wiring({rods,targets,operations,
  n:3,r:1,width:48,height:40,blocked:new Set(),cap:12,mark:13,boxes:[],
  channels:new Set(operations.map(t=>t.ink))});
test('remote actuation and passive propagation are distinct, a wall vetoes the complete command',()=>{
  const m=scene([rod(5,4,4,1,0,2,-1,true),rod(5,8,24,0,1,2),
    {...rod(3,8,30,1,0,4,1),passive:true}],[[13,4]],[control(5,1)]);
  const op=m.operations[0];
  assert.deepEqual(op.sources,[0,1]);assert.deepEqual(op.affected,[0,1,2]);
  const a=response(m,m.rods,op).s;
  assert.deepEqual(tips(m,a),[[10,4]]);
  assert.equal(a[2].y,33);
  m.blocked.add(33017);
  const second=response(m,m.rods,op);
  assert.equal(second.blocked.i,2);
  assert.equal(second.s,m.rods);
});
test('a nominal turn would overlap its own support, the next pose clears it',()=>{
  const m=scene([rod(2,14,11,0,1,1),rod(5,14,14,1,0,3,0,true)],
    [[8,14]],[control(5,0)]);
  const a=response(m,m.rods,m.operations[0]);
  assert.equal(a.quarters,2);assert(matching(m,a.s));
  assert.deepEqual(a.s[0],m.rods[0]);
  m.blocked.add(14008);
  assert(!response(m,m.rods,m.operations[0]).quarters);
});
test('two rods can touch without acquiring a common motion',()=>{
  const m=scene([rod(7,5,8,1,0,2,-1,true),rod(8,11,11,0,1,2)],
    [[11,8]],[control(7,1),control(8,-1)]);
  const plan=corridor(m,m.rods,2);
  assert.deepEqual(plan.steps,[0]);
  const v=response(m,m.rods,m.operations[0]).s;
  assert(!collision(m,v,m.operations[0]));
  const changed=response(m,v,m.operations[1]).s;
  assert.equal(changed[0],v[0]);
});
test('an occluding interface hides part of the load, not its world position',()=>{
  const m=scene([rod(2,11,11,1,0,2,-1,true)],[[17,11]],[control(2,1)]);
  m.boxes.push({x:16,y:9,u:18,v:13});
  projection(m);
  const s=response(m,m.rods,m.operations[0]).s;
  assert(matching(m,s));
  assert.deepEqual(depict(m,s).markers,[]);
  assert.deepEqual(tips(m,s),[[17,11]]);
});
test('a short segment keeps its directed attachment even with no apparent overlap',()=>{
  const m=scene([rod(1,20,21,0,1,2),rod(4,20,27,1,0,1,0,true)],
    [[20,27]],[control(4,0)]);
  const a=response(m,m.rods,m.operations[0]);
  assert.equal(a.quarters,2);
  assert.equal(a.s[1].dx,-1);
});
test('contradiction changes the mounting limit of only the affected support',()=>{
  const m=scene([rod(1,43,7,1,0,2,-1,true),rod(2,43,21,1,0,2)],
    [[46,7]],[control(1,1),control(2,1)]);
  const [op,other]=m.operations;
  assert.equal(response(m,m.rods,op).blocked.category,'lost');
  assert(!reviseBorder(m,m.rods,op,()=>false));
  const a=reviseBorder(m,m.rods,op,v=>v[0].len===3);
  assert.equal(a.open,true);
  assert.deepEqual(response(m,m.rods,op).s,a.s);
  assert.equal(response(m,m.rods,other).blocked.category,'lost');
  assert(!reviseBorder(m,m.rods,other,v=>v[1].len===4));
  assert.equal(reviseBorder(m,m.rods,op,t=>t===m.rods).open,false);
});
