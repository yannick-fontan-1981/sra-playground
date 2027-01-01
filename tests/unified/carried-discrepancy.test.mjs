import test from 'node:test';
import assert from 'node:assert/strict';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {initialEffort} from '../../src/gsa/knowledge/atlas/projects.mjs';
import {measure} from '../../src/gsa/knowledge/atlas/address-effort.mjs';
import {generation} from '../../src/gsa/knowledge/common/generation.mjs';
import {sample} from '../../src/gsa/knowledge/common/scaled-observations.mjs';
import {monitor} from '../../src/gsa/knowledge/common/episodic-stock.mjs';
import {lattice,traverse} from '../../src/gsa/knowledge/common/conditional-traversal.mjs';
import {symmetries} from '../../src/gsa/knowledge/common/carried-discrepancy.mjs';

function fixture(){
  const cost=measure(initialEffort());
  return {g:generation(cost,'test'),ctx:{cost,menu:[3,4],remaining:12}};
}
test('a scaled reading requires complete pixels of each element including the holes',()=>{
  const a=[[2,2,8,8],[2,2,8,8],[9,9,2,2],[9,9,2,2]];
  const lens={box:[0,0,3,3],step:2,width:2,height:2,empty:2};
  const {g}=fixture();
  assert.deepEqual(sample(scan(a),lens,g),[-1,8,9,-1]);
  a[1][3]=2;
  assert.equal(sample(scan(a),lens,g),undefined);
});
test('rectangular and square laws are inferred in both orientations, unsupported edits are refused',()=>{
  for(const [width,height] of [[2,2],[3,4],[4,3],[4,4]]){
    const v=Array.from({length:width*height},(_,i)=>i);
    for(const goal of [v.slice().reverse(),v.map((_,i)=>i+width-1-2*(i%width))]){
      const m=symmetries({width,height},v,goal,fixture().g);
      assert.deepEqual(m,[goal]);
    }
    assert.deepEqual(symmetries({width,height},v,v.map(()=>9),fixture().g),[]);
  }
  assert.deepEqual(symmetries({width:2,height:2},[7,8,9,1],[9,7,1,8],fixture().g),[[2,0,3,1]]);
  const tied=symmetries({width:2,height:2},[8,8,8,2],[2,8,8,8],fixture().g);
  assert.equal(tied.length,2);
});
test('a counter is scaled from either end and a renewal can be rejected',()=>{
  const T=a=>a[0].map((_,i)=>a.map(t=>t[i]));
  for(const transposed of [false,true])for(const reverse of [false,true]){
    const {g}=fixture();
    const frame=n=>{
      const a=Array.from({length:10},(_,y)=>Array.from({length:14},(_,i)=>y===3&&(reverse?13-i:i)<2*n?6:1));
      return scan(transposed?T(a):a);
    };
    const x={stock:new Map(),spent:new Set()};
    const read=(a,b)=>monitor(x,frame(a),frame(b),{distinct:true,token:'ring',index:'p'},g);
    read(5,4);
    assert.equal(read(4,3).n,3);
    assert.equal(x.stock.size,0);
    assert.equal(read(3,5).status,'restored');
    assert.equal(x.stock.get('ring').capacity,5);
    assert.equal(read(5,3).status,'withdraw');
    assert.equal(x.bar,undefined);
  }
});
test('a border overhang belongs to its own field but a separate mark is unresolved',()=>{
  const a=Array.from({length:5},()=>Array(15).fill(0));
  for(let y=0;y<5;y++)a[y][9]=2;
  a[2][12]=2;
  const h={box:[0,0,4,4],pitch:5,floor:0};
  const map=()=>lattice(scan(a),h,[12,2],[3,4],fixture().g,[9,0,13,4]);
  assert.equal(map().get('7,2').distinct,false);
  a[3][7]=2;
  assert.equal(map().get('7,2').distinct,true);
});
function line(){
  const sites=new Map();
  for(let i=0;i<4;i++){
    const index=i+',0';
    const neighbors=[];
    if(i)neighbors.push({to:i-1+',0',d:3});
    if(i<3)neighbors.push({to:i+1+',0',d:4});
    sites.set(index,{index,neighbors,token:i===2?'plus':null});
  }
  return {sites,spent:new Set(),stock:new Map(),pose:[0,0],report:{readings:[0]},blocked:new Set()};
}
function solve(x,ctx,g,options={}){
  const add=[1],sub=[2];
  return traverse(x,ctx,options,(site,v,g,law)=>site.index!=='1,0'?[{values:v}]:
    (law?[law]:[add,sub]).map(a=>({law:a,values:[v[0]|a[0]]})),
    (u,v)=>u.index==='3,0'&&v[0]===options.end,g);
}
test('a fixed law cannot alternate with its rival to fabricate the required state',()=>{
  const {ctx,g}=fixture();
  assert.equal(solve(line(),ctx,g,{end:3}).stop,'no-joint-trajectory');
  assert.equal(solve(line(),ctx,g,{end:2}).path.length,3);
  assert.equal(ctx.cost.report().spent.walks,2);
});
test('same state reached with a different reserve and a necessary repeated encounter',()=>{
  const {ctx,g}=fixture(),x=line();
  const apply=(s,v)=>[{values:s.index==='1,0'?[v[0]+1]:v}];
  const done=(s,v)=>s.index==='3,0'&&v[0]===2;
  const run=()=>traverse(x,ctx,{},apply,done,g);
  x.bar={last:2,hits:3};
  assert.equal(run().stop,'unfunded-trajectory');
  x.stock.set('plus',{capacity:3});
  assert.deepEqual(run().path.map(t=>t.d),[4,4,3,4,4]);
  x.spent.add('2,0');
  assert.equal(run().stop,'unfunded-trajectory');
  ctx.cost.budget.walks=0;
  assert.equal(run().stop,'search-budget');
});
