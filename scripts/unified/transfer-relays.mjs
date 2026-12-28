import assert from 'node:assert/strict';
import {closingGraph,requirements} from '../../src/gsa/factors/closing-graph.mjs';
import {encoded,indices} from '../../src/gsa/factors/collections.mjs';

// Two independent jobs contend for three single-use permits. A closed
// station can become usable after the other job has been carried out.
// Enumerate all pairs and both job orders independently of the search.
export function relayTrials(){
  let trials=0,possible=0,obligatory=0,substitutable=0,opened=0,rerouted=0,partial=0;
  for(let a=1;a<=7;a++)for(let b=1;b<=7;b++)for(let unlock=-1;unlock<3;unlock++)
    for(let shut=-1;shut<3;shut++)for(const must of [-1,0,1,2]){
      const rights=[a,b],allows=(actor,i,prior)=>(rights[actor]&(1<<i))!==0||
        prior!=null&&prior===unlock&&shut===i;
      const ways=[];
      for(const [x,y]of [[0,1],[1,0]])for(let i=0;i<3;i++)for(let j=0;j<3;j++){
        if(i===j||!allows(x,i)||!allows(y,j,i)||must===i||must===j)continue;
        ways.push({keys:[x*3+i,y*3+j],survivor:3-i-j,
          open:!(rights[y]&(1<<j))});
      }
      const problem={initial:[-1,-1],key:encoded,accept:t=>!t.includes(-1)&&(must<0||!t.includes(must)),
        *successors(s){
          for(const r of [0,1])if(s[r]<0)for(const i of indices(3)){
            if(i===s[1-r]||!allows(r,i,s[1-r]===-1?undefined:s[1-r]))continue;
            const k=r*3+i;
            yield {command:k,state:s.with(r,i),uses:[k]};
          }
        }};
      const graph=closingGraph(problem);
      trials++;assert(graph.complete);assert.equal(graph.goals.length>0,!!ways.length);
      if(!ways.length)continue;
      possible++;if(ways.every(t=>t.open))opened++;
      const left=requirements(graph,s=>indices(3).filter(i=>!s.includes(i)))();
      const survivors=[...new Set(ways.map(t=>t.survivor))].sort();
      assert.deepEqual(left.possible.sort(),survivors);
      assert.deepEqual(left.needed,survivors.length===1?survivors:[]);
      const selected=graph.route().map(t=>t.command);
      const results=graph.exclude(selected,selected.map(k=>({members:[k]})));
      for(const [i,t]of results.entries()){
        const k=selected[i],without=ways.filter(z=>!z.keys.includes(k));
        if(without.length){
          assert.equal(t.status,'avoidable');substitutable++;
          assert(without.some(z=>encoded(z.keys)===encoded(t.witness)));
          if(without.every(z=>z.keys.some(y=>k%3===y%3)))rerouted++;
        }else{
          assert.equal(t.status,'required in model');obligatory++;
        }
      }
      if(!closingGraph(problem,2).complete)partial++;
    }
  return {trials,possible,obligatory,substitutable,opened,rerouted,partial};
}
