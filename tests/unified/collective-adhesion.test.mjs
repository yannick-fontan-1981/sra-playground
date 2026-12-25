import test from 'node:test';
import assert from 'node:assert/strict';
import {pulse,compact,falling,endpoint,pinned,shortest,forecastRoute} from '../../src/gsa/adhesion-mechanics.mjs';
import {fieldInput} from '../../src/gsa/field-controls.mjs';
import {act} from '../../src/gsa/law-program.mjs';
const field=(pieces,walls=[],axis=0,remaining=7)=>({w:5,h:4,walls:new Set(walls),toggle:true,
  initial:{pieces:pieces.map(([p,side])=>({p,side})),hold:true,axis,remaining}});
test('a row may consume a chain of simultaneous departures, but cannot inherit adhesion',()=>{
  const m=field([[6,4],[7,4],[8,4]],[],4);
  const z=pulse(m,m.initial);
  assert.deepEqual(z.links,[[7,8],[6,7]]);
  assert.deepEqual(z.state.pieces.map(t=>t.p),[7,8,9]);
  assert.deepEqual(pinned(m,z.state),[9]);
  assert.equal(pulse(m,z.state).moved,0);
  m.walls.add(9);
  assert.equal(pulse(m,m.initial).moved,0);
  assert.deepEqual(pinned(m,m.initial),[]);
});
test('two switches recover the same setting and may change the geometry',()=>{
  const m=field([[2,1],[9,4]]);
  const pair=s=>falling(m,falling(m,s,5).state,5).state;
  assert.equal(compact(m,pair(m.initial)),compact(m,m.initial));
  const chosen={...m.initial,axis:2};
  const after=pair(chosen);
  assert.notEqual(compact(m,chosen),compact(m,after));
  assert.equal(after.axis,2);
  assert.equal(after.remaining,5);
  assert.deepEqual(pinned(m,after),[19]);
});
test('on the last credit a win prevails and a useless step restores the opening',()=>{
  const m=field([[6,1],[13,4]]);
  const a=falling(m,m.initial,1).state;
  const s={...a,remaining:1};
  assert.equal(falling(m,s,1).state,m.initial);
  assert.equal(falling(m,s,0).state,s);
  assert.equal(falling(m,s,7).charged,false);
  assert.equal(falling(m,s,4).won,true);
  const r=shortest(m,m.initial,2);
  assert.equal(r.ways,2);
  assert.deepEqual(r.first,[1,4]);
  assert.ok(forecastRoute(m,m.initial,r.steps));
  assert.equal(shortest(m,m.initial,1).steps,undefined);
});
test('a permanent wrong corner can be freed by releasing its two neighbours',()=>{
  const m=field([[0,4],[1,1],[5,3]]);
  assert.equal(shortest(m,m.initial,Infinity,{toggle:false}).exhausted,true);
  const r=shortest(m,m.initial,12),path=forecastRoute(m,{...m.initial,remaining:12},r.steps);
  assert.equal(path.at(-1).debt.length,0);
  assert.deepEqual(path.flatMap(t=>t.released).sort(),[1,2]);
});
test('packing and pulse calculations agree in all directions on irregular obstructions',()=>{
  for(let x=0;x<20;x++)for(let y=0;y<20;y++){
    if(x===y||[3,7,11].includes(x)||[3,7,11].includes(y))continue;
    const m=field([[x,1+x%4],[y,1+y%4]],[3,7,11]);
    for(const hold of [true,false])for(let d=1;d<=5;d++){
      const s={...m.initial,hold};
      assert.equal(compact(m,falling(m,s,d).state),compact(m,endpoint(m,s,d)));
    }
  }
});
test('the cursor hit region follows the visible controls through exchanged axes',()=>{
  const m={axes:[3,4,1,2,5],pads:[{i:3,j:6,x:1,y:4,w:5,h:4,d:1}],point:([x,y])=>[10-y,x]};
  assert.equal(fieldInput(m,act(6,3,1)),1);
  assert.equal(fieldInput(m,act(6,2,1)),0);
  assert.equal(fieldInput(m,act(3)),1);
});
