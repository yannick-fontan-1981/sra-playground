import assert from 'node:assert/strict';
import test from 'node:test';
import {read,digest,evidence} from '../../scripts/unified/harness.mjs';
import {plan} from '../../src/gsa/factors/arrangements.mjs';
import {immobile,accessFrom} from '../../src/gsa/factors/viability.mjs';

test('a cycle needs one possible first move, and an accessible support for it',()=>{
  const departures=[[],[[0,1,2]],[[3,2,1]],[]];
  assert.deepEqual(immobile([1,2],departures),[1,2]);
  departures[1].push([4,1,3]);
  assert.deepEqual(immobile([1,2],departures),[]);
  const path=[[1],[0,2],[1,3],[2,4],[3]];
  const left=held=>accessFrom(0,path,held),right=held=>accessFrom(4,path,held);
  assert.deepEqual(immobile([1,2],departures,left),[1,2]);
  assert.deepEqual(immobile([1,2],departures,right),[]);
});
test('filtering unsupported moves retains the full planner’s shortest routes on other contact laws',()=>{
  const menu=[1,2,3,4],n=20;
  const cells=Array.from({length:n},(_,i)=>({p:[i%5,Math.floor(i/5)]}));
  const ids=new Map(cells.map((t,i)=>[String(t.p),i]));
  const floors=cells.map(()=>true);
  let tested=0,solved=new Set();
  for(const [h,k] of [[[1,0],[2,0]],[[-1,0],[0,0]],[[0,1],[1,1]]]){
    for(const actor of [1,5,7,13])for(const places of [[6,8],[6,11],[2,12]])for(const target of [[1,4],[2,12],[8,13],[7,11]]){
      if(String(places)===String(target))continue;
      const model={actor,places,target,ids,floors,m:{cells},contract:{h,k}};
      const compare=release=>plan(model,menu,20,null,{release,limit:9000});
      const a=compare(false),b=compare(true);
      assert.deepEqual(b.path?.map(t=>t.command),a.path?.map(t=>t.command));
      if(b.path)solved.add(String(h));
      tested++;
    }
  }
  assert(tested>100);assert.equal(solved.size,3);
});
test('a complete model separates possible matches from attainable joint outcomes',()=>{
  const x=read(evidence+'U148j-transport.json.gz');
  assert.equal(x.proof,digest([x.levels,x.rows]));
  const paper=read('docs/unified/distillation/graduates/'+x.code+'.json');
  assert.equal(paper.source,x.source);assert.equal(x.levels.length,6);
  const sum=fn=>x.levels.reduce((s,t)=>s+fn(t),0);
  for(const t of x.levels){
    const {sample:g}=t;
    assert.equal(g.relaxed-g.solvable,g.missed);
    assert(g.unviable[0]>=g.detected&&g.unviable.at(-1)<=g.missed);
    assert.equal(t.before.length,t.after.length);
    for(const w of t.interventions){
      assert.equal(w.path.length,w.visited.length);
      assert(w.lower>=0&&w.blocked&&w.undone&&w.reset);
    }
  }
  assert.equal(sum(t=>t.sample.states),5908);
  assert.equal(sum(t=>t.sample.missed),588);
  assert.equal(sum(t=>t.sample.unviable[0]),411);
  assert.equal(sum(t=>t.interventions.length),10);
  assert(sum(t=>t.before.expanded)>sum(t=>t.after.expanded));
  assert(x.rows.filter(t=>t.motion).every(t=>t.motion.push&&t.proposed===t.d));
  const other=x.rows.flatMap(r=>r.other??[]);
  assert.equal(other.length,218);assert(other.every(t=>t.push));assert(other.some(t=>!t.train));
});
