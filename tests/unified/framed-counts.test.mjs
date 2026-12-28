import test from 'node:test';
import assert from 'node:assert/strict';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {coordinates} from '../../src/gsa/factors/cartesian.mjs';
import {framedCounts,matchesPopulation} from '../../src/gsa/factors/framed-counts.mjs';
import {captureSearch} from '../../src/gsa/factors/line-contact.mjs';
import {configuration} from '../../src/gsa/factors/agent.mjs';

function display(wanted,current=[2,1,2]){
  const rows=Array.from({length:36},()=>Array(36).fill(8));
  for(let y=2;y<=8;y++)for(let x=2;x<=14;x++)
    rows[y][x]=x===2||x===14||y===2||y===8?7:8;
  const paint=(x,v)=>{for(let y=3;y<8;y++)rows[y][x]=v;};
  if(Array.isArray(wanted))wanted.forEach((v,i)=>paint(5+3*i,v));
  else for(let x=3;x<=13;x++)paint(x,wanted);
  current.forEach((v,i)=>paint(18+3*i,v));
  return rows;
}
function guess(rows,list=[1,2,2],attrs=[0,1,2]){
  return framedCounts(scan(rows).objects,list,new Set(attrs));
}

test('a counted population is not just a test on the last colour or the number of survivors',()=>{
  const duo={exact:[0,2]};
  assert(matchesPopulation(duo,[2,0]));
  assert(!matchesPopulation(duo,[0,0]));
  assert(!matchesPopulation(duo,[0,2,2]));
  assert(!matchesPopulation({every:0},[]));
  assert(matchesPopulation({every:0},[0,0]));
  assert(!matchesPopulation({exact:[0]},[0,0]));
  assert(!matchesPopulation({exact:[0]},[1]));
});
test('the goal multiset and the external population are read through independent permutations',()=>{
  for(const swap of [true,false])for(const reverseX of [true,false])for(const reverseY of [true,false]){
    const m=coordinates({swap,reverseX,reverseY},36,36);
    for(const [w,expected]of [[[2,0],{exact:[0,2]}],[[1],{exact:[1]}],[0,{every:0}]]){
      const rows=m.raster(display(w));
      assert.deepEqual(guess(rows),expected);
      const change=x=>17-x;
      assert.deepEqual(guess(rows.map(r=>r.map(change)),[1,2,2].map(change),[0,1,2].map(change)),
        expected.exact?{exact:expected.exact.map(change).reverse()}:{every:change(expected.every)});
    }
  }
});
test('a broken or unsupported key cannot decide a goal',()=>{
  const damaged=display([1]);
  damaged[2][7]=8;
  assert(!guess(damaged));
  assert(!guess(display([1]),[2,1]));
  assert(!guess(display([1]),[1,1,2]));
  assert(!guess(display([0]),[2,1,2],[1,2]));
  assert(!guess(display([3,0])));
  assert(!guess(display([])));
});
test('planning must continue on a monochrome pair when a single occurrence is requested',()=>{
  const p=i=>JSON.stringify([i,0]);
  const cells=new Map([0,1,2,3,4].map(i=>[p(i),{}]));
  const law={rank:0,dirs:[[1,0],[-1,0]],paired:new Map(),goal:0};
  const bodies=new Map([[p(0),[0,0]],[p(1),[0,0]]]);
  const run=(population,left=3)=>captureSearch({cells},{...law,population},{bodies},new Set(),left);
  assert.equal(run().cost,0);
  assert.equal(run({every:0}).cost,0);
  assert.deepEqual(run({exact:[0]}).path.map(t=>t.end),[p(2)]);
  assert(!run({exact:[0]},1).path);
  assert(!run({exact:[1]}).path);
  assert.equal(run({exact:[0,0]}).cost,0);
});
test('the extra perceptual hypothesis is removable without replacing earlier checkpoints',()=>{
  const flags=x=>configuration(x).crossingStudy;
  assert(flags('factoredcontracts').contracts);
  assert.deepEqual(flags('factoredcontractswithoutframedcounts'),flags('factoredregisters'));
  assert(!configuration('factoredcontractswithoutcrossingplan').crossing);
});
