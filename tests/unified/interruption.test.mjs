import test from 'node:test';
import assert from 'node:assert/strict';
import {configuration} from '../../src/gsa/factors/agent.mjs';
import {interruption,shortestInterruption} from '../../src/gsa/factors/interruption.mjs';
import {indices} from '../../src/gsa/factors/collections.mjs';
import {stream} from '../../scripts/unified/transfer-networks.mjs';

test('length of an interruption is not its frequency or total duration',()=>{
  const path=[0,0,1,0,1,0,0].map(state=>({edge:{state}}));
  assert.deepEqual(interruption(path,Boolean),{peak:2,intervals:[[0,2],[3,4],[5,7]]});
});
test('the state after reconvergence must retain the age of an unpaid obligation',()=>{
  const links=[[0,1],[0,2],[1,3],[2,3],[3,4],[4,5]];
  const operators=s=>links.flatMap(([a,b],i)=>s===a?[{command:i,project:()=>({state:b})}]:[]);
  const witness=[0,2,4,5].map(command=>({command,edge:{state:links[command][1]}}));
  const request={identify:String,operators,goal:s=>s===5,holds:s=>[0,2,5].includes(s)};
  const q=shortestInterruption(0,witness,request);
  assert.equal(q.proof.lower,2);assert(q.proof.proven);
  assert.deepEqual(q.path.map(t=>t.command),[1,3,4,5]);
  const expired=shortestInterruption(0,witness,{...request,limit:1});
  assert.equal(expired.proof.proven,false);assert.equal(expired.proof.lower,0);
  assert.throws(()=>shortestInterruption(0,witness.slice(1,-1),request));
});
test('nonspatial processes with cycles, repeatable and one-way transitions match exhaustive enumeration',()=>{
  let improved=0,forced=0;
  for(const seed of indices(1024)){
    const draw=stream(770000+seed),n=3+draw(6);
    const links=indices(n).map(i=>[i+1,draw(n+1),draw(n+1)]);
    const stable=indices(n+1).map(i=>!i||i===n||!!draw(2));
    const witness=indices(n).map(i=>({command:0,edge:{state:i+1}}));
    // Independently enumerate all words, including cycles.
    let best=Infinity;
    const walk=(s,steps,current,peak)=>{
      if(s===n){best=Math.min(peak,best);return}
      if(steps===n)return;
      for(const t of links[s]){
        const age=stable[t]?0:current+1;
        walk(t,steps+1,age,Math.max(age,peak));
      }
    };
    walk(0,0,0,0);
    const request={goal:v=>v===n,holds:v=>stable[v],identify:String,
      operators:s=>(links[s]??[]).map((state,command)=>({command,project:()=>({state})}))};
    const q=shortestInterruption(0,witness,request);
    assert(q.proof.proven);
    assert.equal(q.proof.upper,best);
    let state=0;
    for(const p of q.path){state=links[state][p.command];assert.equal(p.edge.state,state)}
    assert.equal(state,n);assert(q.path.length<=n);
    if(best<q.proof.before.peak)improved++;
    if(best>0)forced++;
  }
  assert(improved>200&&forced>5);
});
test('the previous reference can be reconstructed by withdrawing the duration study',()=>{
  const a=configuration('factoredintervals'),b=configuration('factoredrelays');
  assert(a.cellField.intervals);
  assert.deepEqual(configuration('factoredintervalswithoutintervalproof'),b);
});
