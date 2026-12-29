import {test} from 'node:test';
import assert from 'node:assert/strict';
import {scan,unit} from '../../src/gsa/factors/scene.mjs';
import {itinerary,distances} from '../../src/gsa/factors/obligation-tours.mjs';
import {ObligationStudy} from '../../src/gsa/factors/obligation-study.mjs';
const graph=new Map([
  ['s',[{to:'a',action:1},{to:'b',action:2}]],
  ['a',[{to:'x',action:3},{to:'s',action:4}]],
  ['b',[{to:'s',action:1}]],
  ['x',[{to:'b',action:2}]]
]);
test('return through a previous position after satisfying a prerequisite',()=>{
  const q=itinerary(graph,'s',['a','b'],'x',4);
  assert.deepEqual(q.path.map(t=>t.to),['b','s','a','x']);
  assert(!itinerary(graph,'s',['a','b'],'x',3).path);
  assert(itinerary(graph,'s',['a','b'],'x',8,1).cut);
  assert.deepEqual(distances(graph,'s').get('x').map(t=>t.to),['a','x']);
});
test('an unfulfilled terminal condition can forbid shortcuts through the destination',()=>{
  assert(itinerary(graph,'a',['b'],'x',5,100,new Set([4])).path);
  assert(!itinerary(graph,'a',['b'],'x',5,100,new Set([4]),true).path);
  assert(!itinerary(graph,'s',['b'],'x',4,100,new Set([2]),true).path);
});
function render([x,y],marks,wall=false){
  const rows=Array.from({length:9},()=>Array(12).fill(1));
  for(const [u,v] of marks)rows[v][u]=6;
  rows[6][9]=5;
  if(wall)for(let j=2;j<=5;j++)rows[j][5]=8;
  rows[y][x]=4;
  return scan(rows);
}
test('a movement learned from unowned gestures can plan a complete visit and recognize an occlusion',()=>{
  const f=new ObligationStudy(),marks=[[4,2],[6,2],[7,5]];
  const a=render([1,2],marks),b=render([2,2],marks),s=render([3,2],marks);
  f.observe(a,b,{d:4},false);
  assert.equal(f.propose(b,[1,2,3,4],19),undefined);
  f.observe(b,s,{d:4},false);
  const q=f.propose(s,[1,2,3,4],18);
  assert(q);assert.equal(q.command.d,4);
  const n=render([4,2],marks);
  assert(f.effect(n,q));
  f.observe(s,n,q.command,false,q);
  assert.equal(f.counts.learned,0);
  f.observe(n,render([5,2],marks),{d:4},false);
  assert.equal(f.counts.disputed,1);
  assert.equal(f.counts.learned,0);
});
test('collection requires seeing the vacated place and a revision on the new scene',()=>{
  const f=new ObligationStudy(),marks=[[4,2],[6,2],[7,5]];
  for(let x=1;x<5;x++)f.observe(render([x,2],marks),render([x+1,2],x===4?marks.slice(1):marks),{d:4},false);
  assert.equal(f.counts.learned,1);
  const t=f.propose(render([5,2],marks.slice(1)),[1,2,3,4],12);
  assert(t);assert(t.proof.already>0);
  assert.equal(t.proof.branches,2);
  assert.equal(t.command.d,4);
});
test('a simulated detour reaches all the prerequisites and replans without a static action list',()=>{
  const f=new ObligationStudy();
  let marks=[[4,2],[6,3],[7,5]],p=[3,2];
  for(let x=1;x<3;x++)f.observe(render([x,2],marks,true),render([x+1,2],marks,true),{d:4},false);
  let steps=0;
  while((marks.length||p.join()!=='9,6')&&steps++<22){
    const s=render(p,marks,true),t=f.propose(s,[1,2,3,4],24-steps);
    assert(t);
    p=p.map((x,i)=>x+unit[t.command.d][i]);
    assert(!(p[0]===5&&p[1]>=2&&p[1]<=5));
    marks=marks.filter(q=>q.join()!==p.join());
    const n=render(p,marks,true);assert(f.effect(n,t));
    f.observe(s,n,t.command,false,t);
  }
  assert.equal(marks.length,0);assert.deepEqual(p,[9,6]);
});
