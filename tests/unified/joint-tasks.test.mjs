import test from 'node:test';
import assert from 'node:assert/strict';
import {futures,predict,step,inverse,reconsider} from '../../src/gsa/factors/joint-tasks.mjs';
import {advance,finish} from '../../src/gsa/factors/prefixes.mjs';
import {configuration} from '../../src/gsa/factors/agent.mjs';
import {read,evidence,digest} from '../../scripts/unified/harness.mjs';
import {assess} from '../../scripts/unified/graduate-prefixes.mjs';
import {sources} from '../../scripts/unified/graduate-bench.mjs';

test('a common action can deliver a necessary but transient gain',()=>{
  const w=['ab','aab'];
  const g=futures(w),s=g.inspect([0,0]);
  assert.equal(s.cost,5);
  assert.equal(s.retained,null);
  assert.equal(futures(w,false).cost,3);
  assert.deepEqual(step(w,[1,1],'a').erased,[0]);
  assert.deepEqual(step(w,[1,1],'b').erased,[1]);
  assert.deepEqual(step(w,[1,1],'z').next,[1,1]);
  assert.deepEqual(step(w,[2,2],'b').secured,[0,1]);
  assert.deepEqual(step(['az','ab','ad'],[0,0,0],'a').gained,[0,1,2]);
  assert.equal(futures(w,true,2),undefined);
  assert.equal(g.inspect([2,8]),undefined);
});

test('joint costs agree with a forward search on relabeled unseen tasks and their branches',()=>{
  const alphabet=['p','q','z'];
  const codes=['pq','pp','pzp','zqp','qpq','qz','zzp','zpz'];
  let n=0;
  for(const x of codes)for(const y of codes)for(const interrupt of [false,true]){
    const words=[x,y],g=futures(words,interrupt);
    const seen=new Map([['0,0',[0,0]]]);
    for(const state of seen.values()){
      const path=finish(words,state,interrupt),p=g.inspect(state);
      assert.deepEqual(p.path,path);
      assert.equal(p.cost,path.length);
      for(const k of alphabet){
        const v=advance(words,state,k,interrupt);
        const edge=p.effects.find(t=>t.letter===k);
        if(String(v)!==String(state))assert.deepEqual(edge.after,v);
        if(!seen.has(String(v)))seen.set(String(v),v);
      }
      n++;
    }
    assert.equal(seen.size,g.states);
  }
  assert(n>1000);
});

test('a failed intention can identify the executed command or rule out multiple bindings',()=>{
  const words=['px','qz','pq'];
  assert.deepEqual(inverse(words,[0,0,0],[0,0,0]),{excluded:['p','q']});
  assert.deepEqual(inverse(words,[0,0,0],[1,0,1]),{letter:'p',interrupt:undefined});
  assert.deepEqual(inverse(words,[1,0,1],[0,1,2]),{letter:'q',interrupt:true});
  assert.deepEqual(inverse(words,[1,0,1],[1,1,2]),{letter:'q',interrupt:false});
  assert.equal(inverse(words,[1,0,1],[0,1,0]),undefined);
  assert.equal(inverse(words,[1,0,1],[1,undefined,2]),undefined);
});
test('last-unit credit beats depletion, and a cheaper verified undo can beat restart',()=>{
  const m={remaining:1,capacity:5},w=['xx','xy'];
  const yes=predict(w,[2,1],'y',true,m),no=predict(w,[2,1],'x',true,m);
  assert(yes.complete&&!yes.renewal);
  assert(no.renewal&&!no.complete);
  assert.deepEqual(no.next,[0,0]);
  assert.equal(no.remaining,m.capacity);
  const report={cost:3,startCost:5,allowance:m};
  assert.deepEqual(reconsider(report,{cost:2}),{host:'undo',cost:2});
  assert.deepEqual(reconsider(report,{cost:3}),{host:'reset',cost:5});
  assert.deepEqual(reconsider(report,{cost:1,allowance:m}),{host:'reset',cost:5});
  assert.equal(reconsider({...report,cost:1}),undefined);
  assert.equal(reconsider({...report,allowance:undefined}),undefined);
  assert.equal(reconsider({...report,startCost:6}),undefined);
  assert.deepEqual({...configuration('factoredrelative'),noJointTasks:true},configuration('factoredrelativewithoutjointtasks'));
});
test('a single inferred alphabet and a local ruler predict all the surveyed edges',()=>{
  const graph=read(evidence+'U154a-words.json.gz');
  const a=assess(graph,sources.find(v=>v.code===graph.code));
  assert.equal(a.proof,read(evidence+'U154b-joint.json.gz').proof);
  const total=k=>a.results.reduce((n,l)=>n+l.stats[k],0);
  assert.equal(total('trials'),3216);
  assert.equal(total('misses'),0);
  assert.equal(total('heldOut'),3113);
  assert.equal(total('retentionErrors'),552);
  assert.equal(total('credits'),total('supported'));
  assert.equal(total('joint'),239);
  assert.equal(total('automatic'),598);
  const replay=read(evidence+'U154b-schedules.json.gz');
  assert.equal(replay.proof,digest(replay.cases));
  assert.equal(replay.assessment,a.proof);
  assert.equal(replay.cost.undo,total('undoUseful'));
  assert.equal(replay.cost.reset+replay.cost.undo,total('short'));
  const paths=a.results.flatMap(l=>l.cases);
  assert.equal(replay.cases.length,paths.length);
  for(const [i,c]of replay.cases.entries()){
    assert.equal(c.restore,paths[i].restore);
    assert.equal(c.count,paths[i].schedule.length);
  }
});
