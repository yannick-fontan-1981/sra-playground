import assert from 'node:assert/strict';
import test from 'node:test';
import {rectangle} from '../../src/gsa/factors/return-rectangle.mjs';
import {rectangles,firstContrast} from '../../scripts/unified/condition-rectangle.mjs';

const actions={a:[1,0],b:[0,1],A:[-1,0],B:[0,-1]};
const basic={start:[0,0],left:['a'],right:['b'],key:JSON.stringify,reverse:c=>c.toUpperCase(),
  advance:(s,c)=>s.map((x,i)=>x+actions[c][i])};
test('two orders and both return edges are verified independently',()=>{
  const plan=rectangle({...basic,remaining:5,reserve:1});
  assert.deepEqual(plan.corners,[[0,0],[1,0],[1,1],[0,1]]);
  assert.deepEqual(plan.path.map(t=>t.command),['a','b','A','B']);
  assert.deepEqual(plan.path.at(-1).state,basic.start);
  assert(!rectangle({...basic,remaining:4,reserve:1}));
  assert(!rectangle({...basic,reverse:()=>null}));
  assert(!rectangle({...basic,advance:(s,c)=>s[1]&&c==='a'?[2,2]:basic.advance(s,c)}));
  assert(!rectangle({...basic,advance:(s,c)=>c==='B'?[3,3]:basic.advance(s,c)}));
  assert(!rectangle({...basic,advance:(s,c)=>c==='A'?[3,3]:basic.advance(s,c)}));
  assert(!rectangle({...basic,right:['a']}));
});
test('a mixed experiment crosses both axes without exceeding its declared capacity',()=>{
  for(let k=2;k<=6;k++){
    const list=rectangles(k,true);
    const crossed=firstContrast(list,[]);
    assert(crossed.length>0&&crossed.every(q=>q.joint));
    assert.equal(firstContrast(list,[{}]),list);
    for(const q of crossed){
      assert(q.full.every(x=>x.any<=k));
      assert(q.input.some(x=>x.active>0&&x.material>0));
      assert(q.input.some(x=>x.active>0&&!x.material));
      assert(q.input.some(x=>x.material>0&&!x.active));
      assert.equal(q.cost+q.restore,q.full.length);
    }
  }
});
