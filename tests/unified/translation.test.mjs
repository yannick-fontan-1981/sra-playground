import test from 'node:test';
import assert from 'node:assert/strict';
import { sign } from '../../src/gsa/signs.mjs';
import { SignMemory } from '../../src/gsa/sign-memory.mjs';
import { Knowledge } from '../../src/gsa/knowledge.mjs';
import { translate,chooseEdits,editWalk,shift } from '../../src/gsa/word-relations.mjs';

const block=(c,word)=>({c,tokens:[...word]});
const rule=(x,a,y,b)=>({from:block(x,a),to:block(y,b)});
function table(rules,from,to,edit='phrase',cursor=0){
  const items=edit==='phrase'?to.tokens.map(v=>block(to.c,v)):rules.flatMap(x=>[x.from,x.to]);
  return {rules,from,to,edit,cursor,items};
}

test('rotation of a sign preserves the orbit without collapsing independent shapes',()=>{
  const m=[[1,1,1],[1,0,0],[0,1,0]],flip=m.map(r=>r.slice().reverse());
  assert.equal(sign(m),sign(flip));
  assert.notEqual(sign(m,true),sign(flip,true));
  assert.notEqual(sign(m),sign(m.slice(1)));
});

test('multiple parses and a two-edge channel retain their derivations',()=>{
  const rules=[rule(2,'ac',1,'x'),rule(2,'a',1,'y'),rule(2,'c',1,'z'),
    rule(1,'x',3,'mn'),rule(1,'yz',3,'mp')];
  const scene=table(rules,block(2,'ac'),block(3,'op'));
  const result=translate(scene);
  assert.deepEqual(result.answers.map(x=>x.out.join('')).sort(),['mn','mp']);
  assert(result.answers.every(a=>a.chain.length===2));
  assert.equal(translate(scene,{single:true}).answers.length,0);
  assert.equal(translate(scene,{limit:0}),undefined);
  const cycles=new Map([[3,[...'mnop']]]);
  assert.deepEqual(chooseEdits(scene,cycles).edits,[2,0]);
});

test('a closed walk is reusable only while its witnesses remain consistent',()=>{
  const k=new Knowledge(),m=new SignMemory(k,'world');
  const novel=[block(0,'bc')];
  const a=m.record(0,['a'],['b'],true,'a','b');
  m.record(0,['c'],['b'],false,'b','c');
  assert.equal(m.read(novel).unknown,0);
  m.record(0,['c'],['a'],true,'c','d');
  const restored=new SignMemory(new Knowledge(k.checkpoint()),'world');
  assert.deepEqual(restored.read(novel).cycles.get(0),[...'bca']);
  assert.equal(new SignMemory(k,'elsewhere').read(novel).unknown,0);
  k.contest(a[0].proof);
  assert.equal(m.read(novel).unknown,0);
  k.restore(a[0].proof);
  m.record(0,['a'],['c'],true,'d','e');
  assert(!m.read(novel)?.cycles.has(0));
});

test('a common direction changes a whole group, preserving internal offsets',()=>{
  assert.deepEqual(shift([...'ba'],[...'abc'],-1),[...'ac']);
  assert.equal(shift([...'aa'],[...'bcd'],1),undefined);
  const s=table([rule(1,'a',2,'wx'),rule(2,'yz',4,'m')],block(1,'c'),block(4,'o'),'rules');
  const cycles=new Map([[1,[...'abc']],[2,[...'wxyz']],[4,[...'mno']]]);
  const plan=chooseEdits(s,cycles);
  assert.equal(plan.stages.length,2);
  assert.equal(chooseEdits(s,cycles,{frozen:true}),undefined);
  assert.equal(chooseEdits(s,cycles,{single:true}),undefined);
  assert.equal(chooseEdits(s,cycles,{limit:1}),undefined);
  assert.equal(plan.stages[1].out.join(''),'o');
  const impossible=table([rule(1,'a',2,'wx'),rule(2,'yy',4,'m')],block(1,'c'),block(4,'o'),'rules');
  assert.equal(chooseEdits(impossible,cycles),undefined);
});

// Independent breadth-first check, allowing arbitrary reversals on the ring.
function minSteps(a,start){
  let mask=a.reduce((m,d,i)=>m|(d?1<<i:0),0);
  const left=a.reduce((n,d)=>n+Math.abs(d),0),seen=new Set();
  const q=[[mask,start,0]];
  for(let h=0;h<q.length;h++){
    const [m,i,n]=q[h],next=m&~(1<<i),k=(next<<5)|i;
    if(!next)return left+n;
    if(seen.has(k))continue;
    seen.add(k);
    for(const d of [1,-1])q.push([next,(i+d+a.length)%a.length,n+1]);
  }
}
test('shortest edit walk on every subset of up to seven sites and every starting point',()=>{
  for(let n=1;n<=7;n++)for(let mask=0;mask<1<<n;mask++)for(let start=0;start<n;start++){
    const a=Array.from({length:n},(_,i)=>(mask&(1<<i))?(i%2?-1:2):0);
    const result=editWalk(a,start);
    assert.equal(result.length,minSteps(a,start));
    let k=start;
    for(const id of result){
      if(id<=2)a[k]+=id===1?-1:1;
      else k=(k+n+(id===3?-1:1))%n;
    }
    assert(a.every(v=>!v));
  }
});

test('two distinct words can constrain the same variable and conflict',()=>{
  const c=new Map([[1,['a']],[2,[...'xy']]]);
  const s=table([rule(1,'a',2,'x')],block(1,'aa'),block(2,'xy'),'rules');
  assert.equal(chooseEdits(s,c),undefined);
});

test('a functional table cannot license conflicting outputs by using a duplicate rule',()=>{
  const cycles=new Map([[1,['a']],[2,[...'xy']]]);
  const twice=[rule(1,'a',2,'x'),rule(1,'a',2,'y')];
  const incompatible=table(twice,block(1,'aa'),block(2,'xy'),'rules');
  assert(chooseEdits(incompatible,cycles));
  assert.equal(chooseEdits(incompatible,cycles,{functional:true}),undefined);
  const coherent=table(twice,block(1,'aa'),block(2,'xx'),'rules');
  const p=chooseEdits(coherent,cycles,{functional:true});
  assert.equal(p.edits[1],0);
  assert.equal(Math.abs(p.edits[3]),1);
  const other=table([...twice.slice(0,1),rule(1,'a',3,'y')],block(1,'a'),block(2,'x'),'rules');
  assert(chooseEdits(other,cycles,{functional:true}));
});
