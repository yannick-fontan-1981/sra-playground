import assert from 'node:assert/strict';
import test from 'node:test';
import {readIntentions,alternatives,simulate,detours,Strategy} from '../src/gsa/strategy.mjs';
import {project} from '../scripts/hid/strategy-views.mjs';

const graph=(cells,targets,commands,origin='0,0')=>({
 origin,targets,pitch:1,kind:'prepare',actions:new Map(commands),
 nodes:new Map(cells.map(k=>{const [x,y]=k.split(',').map(Number);return [k,{x,y,key:k}]}))
});
const cmds=p=>p.plan.map(a=>a.cmd);
test('an available shortcut can be worse than preparing a gate',()=>{
 const m=graph(['0,0','1,0','2,0','0,1'],['2,0'],[
   ['0,1',{operate:true}],['1,0',{requires:'0,1'}]]);
 const plans=alternatives(m,m.origin,[],8);
 assert.deepEqual(cmds(plans[0]),[2,5,1,4,4]);
 assert.deepEqual(cmds(plans.at(-1)),[4,4]);
 assert.equal(simulate(m,m.origin,[],'2,0','complete',4),undefined);
 assert.deepEqual(cmds(alternatives(m,m.origin,['0,1'],2)[0]),[4,4]);
});
test('holding a remote station and remaining there imply different routes',()=>{
 const m=graph(['0,0','1,0','1,1','-1,0','-2,0'],['-2,0'],[
   ['1,1',{operate:true,restore:true}],['-1,0',{requires:'1,1'}]]);
 const p=alternatives(m,m.origin,[],6)[0];
 assert.deepEqual(cmds(p),[4,2,5,3,3]);assert.equal(p.plan[2].to,m.origin);
 m.actions.get('1,1').restore=false;
 assert.equal(simulate(m,m.origin,[],'-2,0','unlock',6),undefined);
});
test('an activated correspondence can connect separated regions',()=>{
 const m=graph(['0,0','0,1','0,2','9,6','9,5'],['9,5'],[
   ['0,1',{touch:true}],['0,2',{requires:'0,1',exit:'9,6'}]]);
 const plan=simulate(m,m.origin,[],'9,5','unlock',3);
 assert.deepEqual(plan.map(p=>p.cmd),[2,2,1]);assert.equal(plan[1].via,'0,2');
 assert.equal(simulate(m,m.origin,[],'9,5','unlock',5,new Set(['0,0>0,1'])),undefined);
});
test('carried evidence changes the preferred endpoint but never grants credit',()=>{
 const m=graph(['0,0','0,1','0,2','1,0','2,0'],['0,2','2,0'],[
   ['0,1',{unknownLock:8}],['1,0',{unknownLock:2}]]);
 m.carried=2;assert.equal(alternatives(m,m.origin,[],3)[0].target,'2,0');
 m.carried=8;assert.equal(alternatives(m,m.origin,[],3)[0].target,'0,2');
});
test('a failed approach rules out that edge, preserving alternatives',()=>{
 const m={start:{x:5,y:5,w:3,h:3},current:{x:8,y:5},width:25,height:25,pitch:3,
   target:{x:14,y:5},forbidden:new Set(['8,5,4'])};
 const plans=detours(m,4);
 assert.equal(plans[0].path.length,4);assert.notEqual(plans[0].path[0],4);
 assert.equal(detours(m,3).length,0);
});
test('a blank or unsupported display gives no goal',()=>{
 const rows=Array.from({length:64},()=>Array(64).fill(2));
 assert.deepEqual(readIntentions(rows),[]);
 assert.equal(new Strategy().propose({rows,o:{available_action_refs:['ACTION6']},left:20}),undefined);
});
test('spatial controls invert both scene and commands',async()=>{
 for(const [mode,id,point] of [['mirror',4,{x:60,y:7}],['transpose',1,{x:7,y:3}]]){
  const received=[],frame=Array.from({length:64},()=>Array(64).fill(0));frame[7][3]=8;
  const engine=project({async send(r){received.push(r);return {frame,availableActionIds:[3,6]}}},mode);
  const v=await engine.send({type:'action',actionId:id,data:{}});
  assert.equal(v.frame[point.y][point.x],8);assert.equal(received[0].actionId,3);
  assert.deepEqual(v.availableActionIds,[id,6]);
  await engine.send({type:'action',actionId:6,data:point});
  assert.deepEqual(received[1].data,{x:3,y:7});
 }
});