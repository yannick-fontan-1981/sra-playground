import test from 'node:test';
import assert from 'node:assert/strict';
import {jumps,applyJump,ride,solveRelay,consumes,population} from '../../src/gsa/relay-search.mjs';
import {point,tileAt,xy,stride,register,lattice} from '../../src/gsa/relay-grid.mjs';

function fixture(){
  return {n:5,pitch:8,origin:[3,2],size:[120,120],goal:0,tracks:new Map(),fixed:new Set(),
    pairs:new Map(),rejected:new Set(),blocked:new Set(),exposed:new Set(),cuts:new Map(),
    boundary:new Set(),visited:new Set(),edges:new Map()};
}
function connect(m,a,b){
  for(const [p,q,d] of [[a,b,4],[b,a,3]]){
    const links=m.tracks.get(p)??[];
    links[d]=q;m.tracks.set(p,links);
  }
}
test('a displaced viewport retains a signed seat and its inverse',()=>{
  const m=fixture();
  for(const p of [0,4,-1,2-stride*2,-3+stride*2]){
    m.origin=[44,41];
    const [x,y]=point(m,p);
    assert.equal(tileAt(m,{x,y}),p);
    assert.equal(xy(p)[0]+stride*xy(p)[1],p);
  }
});
test('the grid comes from repeated shapes and algebraic alignment',()=>{
  const r=Array.from({length:43},()=>Array(59).fill(7));
  const put=(x,y,ink)=>{
    for(let j=-1;j<=5;j++)for(let i=-1;i<=5;i++){
      const rim=Math.min(i,j)<0||Math.max(i,j)>4;
      r[y+j][x+i]=rim?8:([0,4].includes(i)&&[0,4].includes(j))?11:ink;
    }
  };
  for(const x of [2,10,18,26,34])put(x,3,x===10||x===18?0:11);
  const m=lattice(r),v=register(m,r);
  assert.deepEqual([m.pitch,m.n,m.goal,v.fixed.size,v.items.size],[8,5,0,5,2]);
  assert.equal(lattice(r.map(t=>t.map(()=>0))),undefined);
});
test('an observed consumption law is directional and has a traceable exception',()=>{
  const m=fixture();
  m.pairs.set('4/0',{proof:'contrast',consumes:true});
  assert.equal(consumes(m,0,4),false);
  assert.equal(consumes(m,4,0),true);
  m.fixed.add(5);
  const pose={mobile:new Set(),items:new Map([[3,4],[4,0]])};
  const [jump]=jumps(m,pose);
  assert.equal(jump.prior,'contrast');
  assert.deepEqual([...applyJump(pose,jump).items],[[5,4]]);
  pose.items.set(5,'post');
  assert.deepEqual(jumps(m,pose),[]);
});
test('a chain of vehicles moves in unison or is arrested by its leader',()=>{
  const m=fixture();
  for(let i=2;i<5;i++)connect(m,i,i+1);
  const pose={mobile:new Set([2,3,4]),items:new Map([[2,0],[4,'post'],[0,9]])};
  const next=ride(m,pose,4);
  assert.deepEqual([...next.items],[[0,9],[3,0],[5,'post']]);
  assert.equal(ride(m,next,4),undefined);
  assert.deepEqual([...pose.mobile],[2,3,4]);
  m.hidden=new Map([[5,[,,,,6]],[6,[,,,5]]]);
  assert.equal(ride(m,next,4).items.get(6),'post');
  assert.equal(m.tracks.has(6),false);
});
test('equal immediate reductions can leave unequal futures',()=>{
  const m=fixture();
  m.fixed=new Set([0,1,2,3,4,5]);
  const pose={items:new Map([[1,0],[2,0],[4,0]]),mobile:new Set()};
  const choices=jumps(m,pose);
  assert.deepEqual(choices.map(t=>population(m,applyJump(pose,t)).length),[2,2]);
  const solution=solveRelay(m,pose,4);
  assert.equal(solution.steps.length,2);
  assert.equal(solution.steps[0].to,3);
  const rejected=choices.find(t=>t.to===0);
  assert.equal(jumps(m,applyJump(pose,rejected)).length,0);
  assert.equal(solveRelay(m,pose,3)?.purpose==='reduce',false);
});
