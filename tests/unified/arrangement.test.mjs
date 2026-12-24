import assert from 'node:assert/strict';
import test from 'node:test';
import { adjacentPairs, consistentLoss, firstContrast, jointTrial, coincidence, needsCrossing }
  from '../../src/gsa/arrangement.mjs';
import { consequence } from '../../src/gsa/contact-lab.mjs';

function geometry(w=13,h=9,span=1) {
  const xy=p=>[p%w,Math.floor(p/w)];
  const at=(x,y)=>x*span+y*span*w;
  const cells=[];
  for(let i=0;i<w;i+=span)for(let j=0;j<h;j+=span)cells.push(i+j*w);
  return {w,h,at,xy,walk:new Set(cells),fluid:new Set(),mirrors:new Map(),
    circuits:[],faces:new Map(),project:true,transmit:true,delta:[-w*span,w*span,-span,span]};
}
const position=(p,b=[],bad=[])=>({p,b,bad,bridges:[]});

test('A reachable contrast checks its continuation cost, not only the distance to the probe',()=>{
  const task={start:0,actions:[1,2],signature:String,next:(n,d)=>n+d,
    experiment:(before,n)=>n===1||n===4?{n}:null,estimate:n=>n===1?10:2,budget:4};
  const q=firstContrast(task);
  assert.deepEqual(q.route,[2,2]);
  assert.equal(q.remaining,2);
  assert.equal(firstContrast({...task,budget:3}),undefined);
  assert.equal(firstContrast({...task,limit:0}),undefined);
});
test('Joint disappearance is only a rival and cannot explain an extra loss or changed support',()=>{
  for(const [w,h,span] of [[17,9,1],[30,22,2]]){
    const m=geometry(w,h,span), c=m.at;
    const start=position(c(1,1),[c(3,5)],[c(3,3),c(6,3),c(9,3)]);
    const step=(m,z,law,d)=>d===2?{...z,bad:[z.bad[0]+span,...z.bad.slice(1)]}:z;
    const q=jointTrial(m,start,'field',6,{step,signature:JSON.stringify,plan:()=>[3,1]});
    assert.deepEqual(q.route,[2,2]);
    assert.equal(adjacentPairs(m,q.test.expected.bad).length,1);
    assert.equal(consistentLoss(q.test.expected,q.test.alt,q.test.pair),true);
    assert.equal(consistentLoss(q.test.expected,{...q.test.alt,bad:[]},q.test.pair),false);
    assert.equal(consistentLoss(q.test.expected,{...q.test.alt,bridges:[c(2,3)]},q.test.pair),false);
    assert.equal(jointTrial(m,start,'field',5,{step,signature:JSON.stringify,plan:()=>undefined}),undefined);
  }
});
test('An oriented reflector can transfer cargo alone, from either axis, unless a channel is shut',()=>{
  for(const [w,h,pitch,kind] of [[11,11,1,1],[24,27,2,-1]]){
    const m=geometry(w,h,pitch), c=m.at, q=c(5,4);
    const side=pitch*(-kind);
    const agent=c(1,2), from=c(5-2*kind,4), to=c(5,6);
    m.mirrors.set(q,kind);
    m.faces.set(q,[side,w*pitch]);
    const s=position(agent,[from]);
    const t=consequence(m,s,'field',5);
    assert.equal(t.p,agent);
    assert.deepEqual(t.b,[to]);
    assert.deepEqual(consequence(m,t,'field',5),s);
    const shade=position(agent,[c(5+2*kind,4)]);
    assert.deepEqual(consequence(m,shade,'field',5),shade);
    m.circuits.push({mouths:[q+side],marks:[c(1,1)],open:false});
    assert.deepEqual(consequence(m,s,'field',5),s);
    assert.deepEqual(consequence(m,position(c(1,1),[from]),'field',5).b,[to]);
  }
});
test('A possible bridge is useful only while the visible destination is disconnected',()=>{
  const m=geometry(9,7),c=m.at;
  m.goal=c(7,3);
  const s=position(c(1,2));
  for(let i=0;i<7;i++){m.walk.delete(c(4,i));m.fluid.add(c(4,i))}
  assert.equal(needsCrossing(m,s),true);
  assert.equal(needsCrossing(m,{...s,bridges:[c(4,6)]}),false);
  m.mirrors.set(c(1,5),-1);
  m.mirrors.set(c(2,6),1);
  assert.equal(needsCrossing(m,s),false);
});
test('A combined role is tested only when every previous requirement can be held together',()=>{
  const m=geometry(),a=m.at(2,1),b=m.at(3,2);
  const seal={marks:[a,b],mouths:[a],open:true,seal:true};
  m.circuits.push(seal);
  const step=(_,s,l,d)=>d===4 && s.p!==a?{...s,p:a}:s;
  const ask=s=>coincidence(m,s,'field',2,step,JSON.stringify);
  assert.equal(ask(position(a-1)),undefined);
  assert.deepEqual(ask(position(a-1,[b])).route,[4]);
  assert.equal(ask(position(a-1,[],[b])).test.seal,seal);
  seal.checked=true;
  assert.equal(ask(position(a-1,[b])),undefined);
});
