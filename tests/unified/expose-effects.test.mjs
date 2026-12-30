import test from 'node:test';
import assert from 'node:assert/strict';
import {contrastsFromEffects,comparable} from '../../src/gsa/factors/expose-effects.mjs';
import {preparable,arrival} from '../../src/gsa/factors/operation-context.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {inspect} from '../../scripts/unified/reveal-effect.mjs';

test('an unchanged operation is matched on a reachable condition with a separate witness and control',()=>{
  const task={current:'initial',actions:['retain','suspend','wait'],
    predict:(s,a)=>a==='suspend'?'without':'initial',
    read:(s,a)=>a!=='retain'?undefined:s==='initial'?['stock']:['empty']};
  const plans=contrastsFromEffects(task);
  assert.equal(plans.length,1);
  const q=plans[0];
  assert.deepEqual([q.a,q.b,q.c],['retain','suspend','wait']);
  assert(comparable(q,['empty'],['stock']).projected);
  assert.equal(comparable(q,null,[]),undefined);
  assert.equal(contrastsFromEffects({...task,actions:task.actions.slice(0,2)}).length,0);
  assert.equal(contrastsFromEffects({...task,predict:(s,a)=>a==='wait'?null:'without'}).length,0);
});

const frame=(x,y)=>{
  const a=Array.from({length:14},()=>Array(18).fill(0));
  a[y][x]=2;a[5][8]=3;
  return scan(a);
};
test('the target of one movement becomes a potential obstacle to another',()=>{
  const s=frame(7,6),prev={s:frame(6,6),command:{d:4}};
  const q=preparable(prev,s,[1,2,3,4]);
  assert(q);assert.equal(q.a.d,4);assert.equal(q.b.d,1);
  assert.equal(new Set([q.a.d,q.b.d,q.c.d]).size,3);
  assert(arrival(frame(7,5),q,[q.b]).matched);
  assert(!arrival(s,q,[q.b]).matched);
  assert(!preparable(null,s,[1,2,3,4]));
  assert(!preparable(prev,s,[1,4]));
});
test('a missing response after exposure neither confirms nor refutes a change',()=>{
  const q={prior:['floor'],after:['wall'],change:{add:['wall'],remove:['floor']}};
  const step=(matched,role)=>({effect:{matched,role},credited:false});
  const yes=step(true,['floor']),newRole=step(true,['wall']),no=step(false);
  const seq=(...history)=>({history});
  const branches={a:seq(yes),ba:seq(newRole,no),ca:seq(yes,yes),bb:seq(newRole,yes),ab:seq(yes,yes)};
  const t=inspect(q,branches,3);
  assert(t.strict&&t.difference&&!t.opposite);
  assert(!inspect(q,{...branches,ca:seq(yes)},3).paired);
  const victory=inspect(q,{...branches,ba:seq(newRole,{effect:null,credited:true})},3);
  assert(victory.shorter&&victory.only&&!victory.paired&&!victory.blocked);
  assert(!inspect(q,{...branches,ba:seq(yes,no)},3).verified);
});
