import test from 'node:test';
import assert from 'node:assert/strict';
import {circuitCounts,circuits,uniqueCircuits} from '../../src/gsa/factors/condition-circuit.mjs';
import {indexWorld,configure,identify,transition} from '../../src/gsa/factors/processes.mjs';
import {askToOpen,roundTrips,testCounts} from '../../src/gsa/factors/condition-travel.mjs';
import {returnStats} from '../../src/gsa/factors/condition-return.mjs';

function example(){
  const base={agents:[0],turn:0,crates:[],threats:[],mirrors:[],bridges:[]};
  const step=[[],...[-3,3,-1,1].map(d=>Array.from({length:9},(_,i)=>
    i+d<0||i+d>=9||Math.abs(d)===1&&Math.floor(i/3)!==Math.floor((i+d)/3)?-1:i+d))];
  const gate={i:5,open:false};
  const g=indexWorld({base,step,w:3,h:3,count:9,sites:[8],gates:[gate],wall:[],water:[],
    conditions:[{plates:[3,4],linked:[gate]}]});
  configure(g,base,{op:'all'});
  return g;
}
const commands=[1,2,3,4];
test('only the two paid cycles around the open square pass the four corner comparison',()=>{
  const g=example(),s=g.base,rules=[{}],t=circuitCounts();
  const paths=roundTrips(g,s,commands,rules,new Set(),5);
  const ok=circuits(g,s,rules,paths,5,t);
  assert.equal(t.viable,2);
  assert.deepEqual(ok.map(q=>q.path.map(t=>t.edge.state.agents[0])),[[3,4,1,0],[1,4,3,0]]);
  assert.equal(circuits(g,s,rules,paths,4,t).length,0);
  for(const q of ok){
    let before=s;
    for(const item of q.path){
      before=transition(g,before,item.command,rules);
      assert.equal(identify(before),identify(item.edge.state));
    }
    assert.equal(identify(before),identify(s));
  }
  assert.equal(uniqueCircuits(ok,()=>({any:0})).length,0);
  assert.equal(uniqueCircuits(ok,s=>({any:Number(s.agents[0]===4)})).length,1);
  assert.equal(uniqueCircuits(ok,s=>({any:Number(s.agents[0]===3)})).length,2);
  g.wall[4]=true;
  assert.equal(circuits(g,s,rules,paths,5,t).length,0);
});
test('a forbidden first move, an occupied corner and a disputed gate prevent the experiment',()=>{
  const g=example(),s=g.base,t=circuitCounts(),rules=[{}];
  const paths=roundTrips(g,s,commands,rules,new Set([4]),5);
  assert.equal(circuits(g,s,rules,paths,5,t).length,0);
  const all=roundTrips(g,s,commands,rules,new Set(),5);
  assert.equal(circuits(g,{...s,crates:[4]},rules,all,5,t).length,0);
  g.barrier[4]={i:4,open:true};
  assert.equal(circuits(g,s,rules,all,5,t).length,0);
});
test('a reachable cycle does not automatically displace a shorter observation',()=>{
  const g=example(),counts=circuitCounts();
  const q=askToOpen(g,g.base,commands,[{}],new Set(),5,undefined,testCounts(),returnStats(),counts);
  assert.equal(counts.offered,2);assert.equal(counts.preferred,0);
  if(q)assert(q.proof.cost<=4);
});