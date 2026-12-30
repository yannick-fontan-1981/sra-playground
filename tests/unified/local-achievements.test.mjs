import test from 'node:test';
import assert from 'node:assert/strict';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {LocalAchievements,localOffers,changesAt} from '../../src/gsa/factors/local-achievements.mjs';
import {resultOf,control} from '../../scripts/unified/achievement-native.mjs';
import {recordDemand} from '../../scripts/unified/achievement-study.mjs';

function scene(points,carrier=-1,w=11){
  const rows=Array.from({length:5},()=>Array(w).fill(0));
  for(const x of points)rows[2][x]=2;
  if(carrier>=0)rows[2][carrier]=4;
  return scan(rows);
}
const click=x=>({d:6,p:[x,2]});
const east={d:4};
const offers=(s,m,opts)=>[...localOffers(s,[1,2,3,4,6],m,opts).values()];

test('Two localized changes bind a third member without relying on level credit',()=>{
  const a=scene([1,3,5]),b=scene([3,5]),c=scene([5]),d=scene([]);
  const m=new LocalAchievements();
  assert.equal(offers(a,m).length,0);
  m.update(a,click(1),b);
  assert.equal(offers(b,m).length,0);
  const p=offers(b,m,{minimum:1});
  assert.equal(p.length,2);
  const demand=recordDemand(p[0].demands[0]);
  assert.deepEqual(control(b,[6],p[0].command,demand,[],0),{kind:'equivalent',command:click(5)});
  m.update(b,click(3),c);
  const [q]=offers(c,m);
  assert.deepEqual(q.command,click(5));
  assert.equal(resultOf(c,d,recordDemand(q.demands[0])).label,'localized');
  assert.equal(resultOf(c,undefined,recordDemand(q.demands[0])).label,'unavailable');
  m.clear();assert.equal(offers(c,m,{minimum:1}).length,0);
});

test('A moving copy and a remote countdown are rivals to an acquired obligation',()=>{
  const a=scene([1,3,5,7]),b=scene([3,5,7]),c=scene([5,7]),d=scene([7]),m=new LocalAchievements();
  assert.equal(changesAt(a,click(1),scene([3,5,7,9])).size,0);
  m.update(a,click(9),b);
  m.update(b,click(3),c);
  m.update(c,click(5),d);
  assert.equal(offers(d,m).length,0);
  assert.equal(offers(d,m,{remote:false}).length,1);
});

test('A hidden member requires a departure before claiming the effect',()=>{
  const a=scene([2,4,6],1),b=scene([4,6],2),c=scene([4,6],3);
  const d=scene([6],4),e=scene([6],5);
  const m=new LocalAchievements();
  m.update(a,east,b);
  assert.equal([...m.demands(b,{minimum:1})].length,0);
  assert.equal([...m.demands(b,{minimum:1,immediate:true})].length,2);
  m.update(b,east,c);
  assert.deepEqual(offers(c,m,{minimum:1})[0].command,east);
  m.update(c,east,d);
  assert.equal([...m.demands(d)].length,0);
  m.update(d,east,e);
  const [p]=offers(e,m);
  assert.deepEqual(p.command,east);
  const demand=recordDemand(p.demands[0]);
  assert.equal(resultOf(e,scene([],6),demand).label,'obscured');
  assert.equal(resultOf(e,scene([6],4),demand).label,'retained');
});

test('Reappearing on departure refutes a permanent disappearance',()=>{
  const m=new LocalAchievements();
  m.update(scene([2,4,6],1),east,scene([4,6],2));
  const n=scene([2,4,6],3);
  m.update(scene([4,6],2),east,n);
  assert.equal(offers(n,m,{minimum:1,immediate:true}).length,0);
  assert(m.stats.recovered>0);
});

test('Different colours can establish the same argument shape only with supporting examples',()=>{
  const board=inks=>{
    const rows=Array.from({length:5},()=>Array(11).fill(0));
    inks.forEach((v,i)=>rows[2][2*i+1]=v);
    return scan(rows);
  };
  const a=board([1,2,3]),b=board([0,2,3]),c=board([0,0,3]),m=new LocalAchievements();
  m.update(a,click(1),b);
  assert.equal(offers(b,m,{minimum:1}).length,0);
  m.update(b,click(3),c);
  assert.deepEqual(offers(c,m)[0].command,click(5));
  assert.equal(offers(c,m,{flexible:false}).length,0);
});

test('One global mutation cannot stand for a set of independent actions',()=>{
  const m=new LocalAchievements(),a=scene([1,3,5,7]),b=scene([5,7]);
  m.update(a,click(1),b);
  assert.equal(offers(b,m,{minimum:1}).length,0);
  assert(m.stats.multiple);
});
