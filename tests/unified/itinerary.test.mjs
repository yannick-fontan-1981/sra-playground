import test from 'node:test';
import assert from 'node:assert/strict';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {tour,bearing} from '../../src/gsa/factors/itinerary.mjs';
import {product} from '../../src/gsa/factors/products.mjs';
import {proposals} from '../../src/gsa/factors/visits.mjs';
import {Courses} from '../../src/gsa/factors/courses.mjs';
import {configuration} from '../../src/gsa/factors/agent.mjs';

test('coverage agrees with independent permutations on every four-place directed graph',()=>{
  for(let mask=0;mask<4096;mask++){
    let k=0;
    const vertices=[0,1,2,3];
    const edges=vertices.map(i=>vertices.flatMap(to=>i!==to&&mask&(1<<k++)?[{to}]:[]));
    const has=(i,j)=>edges[i].some(e=>e.to===j);
    const paths=[[0,1,2,3],[0,1,3,2],[0,2,1,3],[0,2,3,1],[0,3,1,2],[0,3,2,1]];
    for(const goal of [undefined,3]){
      const valid=paths.some(p=>(goal==null||p[3]===goal)&&p.slice(1).every((v,i)=>has(p[i],v)));
      const answer=tour({edges,start:0,goal,required:vertices});
      assert.equal(!!answer,valid);
      if(answer)assert.equal(new Set(answer.path.map(x=>x.to)).size,3);
    }
  }
});
test('reaching and covering the same graph impose different constraints',()=>{
  const m={edges:[[{to:1},{to:2}],[{to:3}],[{to:1}],[{to:2}]],start:0,goal:3};
  assert.deepEqual(tour(m).path.map(t=>t.to),[1,3]);
  m.required=[0,1,2,3];
  assert.deepEqual(tour(m).path.map(t=>t.to),[2,1,3]);
  assert.equal(tour({...m,limit:2}),undefined);
  assert.equal(tour({...m,budget:0}),undefined);
});
test('a visit through independent changing values is invariant to cycle direction',()=>{
  for(const sizes of [[2,2],[2,3],[3,2,3],[2,4,3],[3,3,3]]){
    const displays=sizes.map((_,i)=>({p:[i+1,4],bbox:[i,0,i,3]}));
    const m=product(sizes.map(k=>Array(k)),displays);
    const a=tour(m);
    const actual=sizes.map(()=>0),seen=new Set([actual.join()]);
    for(const step of a.path){
      const i=step.factor;
      actual[i]=(actual[i]+(i%2?1:sizes[i]-1))%sizes[i];
      seen.add(actual.join());
    }
    assert.equal(seen.size,m.required.length);
  }
});
const square=(n,c)=>Array.from({length:n},()=>Array(n).fill(c));
function signs(){
  const lines=square(7,1);
  for(let i=1;i<=5;i++)lines[3][i]=2;
  for(let j=1;j<=2;j++)lines[3-j][5-j]=lines[3+j][5-j]=2;
  return lines;
}
const transpose=a=>a[0].map((_,x)=>a.map(row=>row[x]));
test('an oriented stroke differs from a ring and a symmetric cross',()=>{
  const a=signs();
  assert.deepEqual(bearing(a),[1,0]);
  assert.deepEqual(bearing(transpose(a)),[0,1]);
  assert.deepEqual(bearing(a.map(r=>r.slice().reverse())),[-1,0]);
  assert.equal(bearing(square(5,3)),undefined);
  for(let i=1;i<=5;i++)a[i][3]=1;
  assert.equal(bearing(a),undefined);
});
function board(n,step,offset,extra){
  const rows=square(2*offset+1+n*step,4);
  for(let i=0;i<n*n;i++){
    let x=offset+(i%n)*step,y=offset+Math.floor(i/n)*step,k=step/2;
    for(let j=1;j<step;j++)rows[y+j].fill(2,x+1,x+step);
    if(i===0||i===n*n-1||extra&&i===1){
      for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++)
        if(Math.max(Math.abs(b),Math.abs(a))===2)rows[y+k+a][x+k+b]=8;
      if(i===0)rows[y+k][x+k]=11;
    }
  }
  return rows;
}
test('fresh bindings on unrelated sizes, ambiguous ends and a contradictory effect',()=>{
  for(const r of [board(3,10,4),board(5,8,3).reverse().map(row=>row.map(k=>(k+5)%16))]){
    const s=scan(r),engine=new Courses(configuration('factoredjourney')),plans=[];
    engine.offer(s,[6],100,plans);
    assert.equal(plans.length,1);
    assert([8,24].includes(plans[0].route.length));
    engine.observe(s,s,plans[0].command,false,'i+1',plans[0]);
    assert.equal(engine.progressing(100),false);
    const retry=[];
    engine.offer(s,[6],100,retry);assert.deepEqual(retry,[]);
    assert.deepEqual(proposals(s,[1,2],100),[]);
    assert.deepEqual(proposals(s,[6],100,configuration('factoredjourneywithoutvisitall')),[]);
  }
  assert.deepEqual(proposals(scan(board(3,10,3,true)),[6],100),[]);
});
