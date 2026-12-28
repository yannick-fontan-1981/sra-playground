import test from 'node:test';
import assert from 'node:assert/strict';
import {configuration} from '../../src/gsa/factors/agent.mjs';
import {controlledPair,contrastValues,separatingWord,compareChannels} from '../../src/gsa/factors/controlled-pairs.mjs';
import {closure,portBudget} from '../../src/gsa/factors/propagation.mjs';
import {indices} from '../../src/gsa/factors/collections.mjs';
import {stream} from '../../scripts/unified/transfer-networks.mjs';

test('joint necessity, numerical compensation and order have independent witnesses',()=>{
  const r=controlledPair([],1,-1,{
    apply:(s,a)=>s.concat(a),identify:s=>s,
    view:s=>[s.reduce((x,y)=>x+y,0),+(s.length===2),+(s.length===2&&s[0]===1)]
  });
  assert(!r.commutes);
  assert(r.effects.find(t=>t.j===0).balanced);
  assert(r.effects.find(t=>t.j===1).coRequired);
  assert(r.effects.find(t=>t.j===2).order);
  assert.deepEqual(contrastValues([1],[null],[1],[2],[1]),[]);
  assert.deepEqual(contrastValues([1],[1],[1],null,[1]),[]);
});
test('do not execute the second half of a pair across a terminal or unavailable command',()=>{
  const r=controlledPair(0,1,2,{apply:(s,v)=>v===1?s+v:undefined,
    view:t=>[t],identify:t=>t,terminal:t=>t===1});
  assert.equal(r.commutes,undefined);assert.deepEqual(r.blocked,[false,true,true,true]);
});
test('check the degree identity beyond rectangular tessellations',()=>{
  const next=stream(503811);
  let closed=0,open=0;
  for(const n of indices(15).map(j=>j+3)){
    // A ring with perpendicular chords and incomplete port activations.
    const sides=indices(n).map(i=>[(i+1)%n,(i+2)%n,(i+n-1)%n,(i+n-2)%n]);
    for(const t of indices(192)){
      const ports=sides.map(a=>a.map(()=>next(2)));
      if(t%3===1)for(const [i,row]of sides.entries())
        for(const d of [0,1])ports[row[d]][d+2]=ports[i][d];
      const q=portBudget(ports),c=closure(sides,ports);
      assert.equal(2*c.cycles+c.leaks,q.surplus+2*(c.groups.length-1));
      if(c.groups.length===1&&q.connectionForcesTree)assert.equal(c.leaks+c.cycles,0);
      if(!c.leaks&&c.groups.length>1)closed++;
      if(c.groups.length===1&&c.leaks)open++;
    }
  }
  assert(closed&&open);
});
test('criteria are not converses when unused loops are possible',()=>{
  const sides=[[null,1,3,null],[null,2,4,0],[null,null,5,1],
    [0,4,null,null],[1,5,null,3],[2,null,null,4]];
  const ports=[[0,1,1,0],[0,0,1,1],[0,0,1,0],[1,1,0,0],[1,0,0,1],[1,0,0,0]];
  const q=closure(sides,ports);
  assert(portBudget(ports).connectionForcesTree);
  assert.equal(q.groups.length,2);assert.equal(q.cycles,1);assert.equal(q.leaks,0);
});
test('the simultaneous contrast can be withdrawn without changing prior skills',()=>{
  assert.deepEqual(configuration('factoredcomparisonswithoutpairedcauses'),configuration('factoredscope'));
});

test('shared continuation can expose a change before the display moves',()=>{
  const options={identify:t=>t,read:n=>[Number(n>=4)],remaining:5,terminal:n=>n>=4,
    step:(n,k)=>k==='tick'?n+1:n,coordinates:n=>[n,1,null],target:[1],
    options:n=>['tick',n%2===0?'east':'west','tick']};
  const q=compareChannels(0,options);
  assert.equal(q.length,2);
  assert.deepEqual(q[0].changed,[0]);assert.deepEqual(q[0].fixed,[1]);
  assert.deepEqual(q[0].unknown,[2]);assert.deepEqual(q[0].gains,[0]);
  assert.deepEqual(q[0].probe.commands,['tick','tick','tick']);
  assert.equal(q[1].probe,undefined);
  assert.equal(separatingWord(0,1,{...options,limit:1}).status,'limit');
  assert.equal(separatingWord(0,1,{...options,remaining:2}).status,'no observed split within budget');
  assert.equal(separatingWord(0,1,{...options,read:n=>n?[null]:[1]}).status,'no observed split within budget');
  assert.equal(separatingWord(0,1,{...options,terminal:n=>n===1}).status,'no observed split within budget');
});
test('a common gesture may operate on different members according to the active selection',()=>{
  const t=separatingWord([2,5,0],[2,5,1],{
    identify:t=>t,read:([a,b])=>[a*b],
    step:([a,b,i])=>i?[a,b+1,i]:[a+1,b,i],
    options:()=>[{d:1}]
  });
  assert.deepEqual(t.commands,[{d:1}]);
  assert.deepEqual([t.left,t.right],[[15],[12]]);
});
