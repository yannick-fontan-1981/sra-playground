import test from 'node:test';
import assert from 'node:assert/strict';
import {basis,encodeTests,ConditionalPosterior} from '../../src/gsa/factors/conditional-posterior.mjs';

const equal=(x,y)=>assert.ok(Math.abs(x-y)<1e-10,[x,y].join(' != '));
function direct(inputs,x,noise,balanced){
  const count=[2,6,30,218];
  let yes=0,total=0;
  for(let table=0;table<256;table++){
    const read=x=>(table>>x)&1;
    let degree=0;
    for(let j=0;j<3;j++)if(Array.from({length:8},(_,k)=>read(k)!==read(k^(1<<j))).some(Boolean))degree++;
    let w=balanced?1/count[degree]:1;
    for(const [input,y]of inputs)w*=read(input)===y?1-noise:noise;
    yes+=w*read(x);total+=w;
  }
  return total?yes/total:undefined;
}
test('all 256 small tables predict the same as the factored model, including contradictions',()=>{
  for(const balanced of [false,true])for(const noise of [0,.15]){
    const space=new ConditionalPosterior({width:3,balanced,noise}),evidence=[];
    const add=()=>{
      for(let x=0;x<8;x++){
        const value=direct(evidence,x,noise,balanced);
        if(value===undefined)assert.equal(space.forecast(x),undefined);
        else equal(space.forecast(x).probability,value);
      }
    };
    add();
    for(const [x,y] of [[2,1],[5,0],[6,0],[2,1],[7,1],[5,1],[4,0]]){
      space.observe(x,y);evidence.push([x,y]);add();
    }
  }
});
test('the old six-predicate pairwise space embeds exactly once in the broader family',()=>{
  assert.equal(basis(6,2).count,164);
  const b=basis(),t=new ConditionalPosterior({noise:0});
  assert.equal(b.size,2048);
  assert.equal(b.sets.length,232);
  assert.deepEqual(b.sizes,[2,22,550,35970]);
  assert.equal(b.count,36544);
  const first=t.forecast(4);assert.equal(first.remaining,36544);
  equal(first.probability,.5);
  t.observe(4,1);assert.equal(t.forecast(9).remaining,18272);
  equal(t.forecast(4).probability,1);
  assert.equal(t.question([{context:2048,cost:2},{context:4,cost:2}],2),undefined);
  const q=t.question([{context:3,cost:8},{context:9,cost:2}],3);
  assert.equal(q.choice.context,9);
});
test('an unseen conjunction of three different properties can defeat every pairwise explanation',()=>{
  const exact=new ConditionalPosterior({noise:0,balanced:false});
  const limited=new ConditionalPosterior({noise:0,degree:2});
  const f=x=>((x>>2)^(x>>6)^(x>>9))&1;
  for(let i=0;i<8;i++){
    const x=(i&1)<<2|(i&2)<<5|(i&4)<<7;
    for(const m of [exact,limited])m.observe(x,f(x));
  }
  assert.equal(limited.forecast(13),undefined);
  assert.equal(exact.forecast(13).remaining,1);
  for(let k=0;k<2048;k++)equal(exact.forecast(k).probability,f(k));
});
test('only binary observations count, eviction removes evidence exactly',()=>{
  const q=new ConditionalPosterior({capacity:2,noise:0});
  for(const x of [-1,2048,1.2,undefined])assert.equal(q.observe(x,1),false);
  assert.equal(q.observe(7,true),false);assert.equal(q.observe(7,null),false);
  q.observe(7,1);q.observe(7,0);assert.equal(q.forecast(7),undefined);
  q.observe(2,0);assert.equal(q.forecast(7).observed,1);equal(q.forecast(7).probability,0);
  assert.equal(encodeTests([true,false,true]),5);
  assert.equal(encodeTests([true,undefined]),undefined);
  assert.throws(()=>basis(20));assert.throws(()=>new ConditionalPosterior({capacity:0}));
});
