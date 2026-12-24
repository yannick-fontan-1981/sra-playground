import test from 'node:test';
import assert from 'node:assert/strict';
import {act,click} from '../../src/gsa/law-program.mjs';
import {binding,seed,compile,reserve,agrees,suppliers} from '../../src/gsa/layer-reservations.mjs';
const scene=target=>{
  const w=target[0].length,h=target.length;
  const palettes=Array.from({length:w+h},()=>[2,5]);
  return {target,w,h,controls:palettes.map((_,i)=>[[4,i*7],[8,i*7]]),point:p=>p,
    palettes,selected:-1,k:1,axes:[1,2,3,4]};
};
const perform=(m,s,a)=>a.reduce((v,c)=>reserve(m,v,c).s,s);
test('color agreement alone does not allow two reservations in one layer',()=>{
  const m=scene([[5]]),s=seed(m);
  const a=perform(m,s,[click([8,0]),act(1),click([8,7])]);
  assert(!agrees(m,a));
  const b=reserve(m,a,act(4));
  assert.equal(b.s,a);
  assert.equal(b.event,'conflict');
  assert(agrees(m,reserve(m,b.s,act(3)).s));
});
test('the same point can select two successive values without moving its neighbor',()=>{
  const m=scene([[2]]),s=seed(m);
  const p=click(m.controls[0][0]);
  const a=reserve(m,s,p).s,b=reserve(m,a,p).s;
  assert.notDeepEqual(a.palette[0],s.palette[0]);
  assert.deepEqual(s.palette,b.palette);
  assert.equal(a.palette[1],s.palette[1]);
});
test('reversing independent blocks preserves feasibility on all two-by-two binary requests',()=>{
  for(let mask=0;mask<16;mask++){
    const m=scene([0,1].map(i=>[0,1].map(j=>mask>>(2*i+j)&1?2:5)));
    const s=seed(m);
    for(const prefer of [true,false]){
      const plan=binding(m,s,prefer);
      assert(plan);
      for(const order of [[0,1,2,3],[3,2,1,0],[0,3,2,1]]){
        const actions=compile(m,s,plan,order).actions;
        assert(agrees(m,perform(m,s,actions)));
      }
    }
  }
});
test('a source cannot meet two different fixed obligations, a limit is not a refutation',()=>{
  const m=scene([[2,5]]);
  const a=perform(m,seed(m),[click([8,0]),act(1),act(1)]);
  assert(!binding(m,a));
  assert(binding(m,seed(m)));
  const u=suppliers([[1,2],[2,1]],[{from:[0,1],value:1}],()=>1,0);
  assert(u.truncated);assert(!u.best);
});
test('attribution can skip all locally preferred labels to satisfy a shared constraint',()=>{
  const a=suppliers([[9,5],[9,4],[9,4]],[
    {from:[0,1],value:9},{from:[1,2],value:4},{from:[0,2],value:5}],
    (i,v)=>Number(v!==9));
  assert.deepEqual(a.best,[5,9,4]);
  assert(!a.truncated);
});
