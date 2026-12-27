import {test} from 'node:test';
import assert from 'node:assert/strict';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {References} from '../../src/gsa/factors/referents.mjs';
import {comparisons} from '../../src/gsa/factors/precedence-table.mjs';
import {reduceFront,provision} from '../../src/gsa/factors/ordered-resources.mjs';

const arc=[[0,1],[1,2],[2,3],[3,4],[4,0]];
test('a directed relation is neither a scalar strength nor a commutative inventory',()=>{
 assert.deepEqual(reduceFront([1,0],[2,2,0],arc),{left:[],right:[]});
 assert.deepEqual(reduceFront([1,0],[2,2,1],arc),{left:[0],right:[]});
 assert.deepEqual(reduceFront([0,1],[2,2,1],arc),undefined);
 assert.deepEqual(reduceFront([0,1],[1,1],arc),{left:[0,1],right:[]});
 assert.deepEqual(reduceFront([0],[1],arc,{reverse:true}),{left:[],right:[1]});
 assert.deepEqual(reduceFront([0],[0],arc),{left:[],right:[]});
 assert.deepEqual(reduceFront([0],[1],[[0,1],[1,0]]),undefined);
});
test('a prefix with a surviving resource can make the last exchange impossible',()=>{
 const stages=[{left:[0],right:[1],supply:1},{right:[1,0],supply:1},{right:[2,1,0],supply:0}];
 const result=provision(stages,arc,[0,1,2,3,4]);
 assert(result);
 for(const [i,t]of result.plan.entries()){
    assert(t.survivors.length);
    const next=result.plan[i+1];
    if(next)assert.deepEqual(next.queue,t.survivors.concat(t.add));
 }
 assert.equal(provision(stages,arc,[4]),undefined);
 assert.equal(provision(stages,arc,[0,1,2,3,4],{},1),undefined);
 assert.equal(provision([{left:[0],right:[0],supply:2}],arc,[1]),undefined);
});
function sample(mirror,reverse,damage=false){
 const rows=Array.from({length:55},()=>Array(78).fill(0));
 function square(x,y,c,w=3){
   for(let i=0;i<w;i++)for(let j=0;j<w;j++)rows[y+j-1][x+i-1]=c;
 }
 for(let j=0;j<5;j++){
   const y=6+j*7,after=(j+1)%5;
   square(10+10*j,48,j+1,4);
   square(9,y,j+1);square(15,y,j+6);
   square(31,y,after+1,2);square(36,y,after+6,2);
   const x=22,dir=reverse?-1:1;
   rows[y][x+dir]=rows[y-1][x]=rows[y+1][x]=11;
 }
 if(damage)square(36,6,9,2);
 return scan(mirror?rows.map(row=>row.slice().reverse()):rows);
}
test('five arbitrary types can be paired across a reflected legend and arrows can reverse',()=>{
 for(const mirrored of [true,false])for(const reverse of [true,false]){
   const v=[...comparisons(sample(mirrored,reverse),new References([]))];
   assert.equal(v.length,1);
   const {names,aliases,rel}=v[0];
   assert.deepEqual(aliases,names.map(c=>c+5));
   const edges=rel.map(([a,b])=>[names[a]-1,names[b]-1]);
   assert.deepEqual(edges,arc.map(([a,b])=>reverse?[b,a]:[a,b]));
 }
 assert.equal([...comparisons(sample(false,false,true),new References([]))].length,0);
});
