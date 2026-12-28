// Compare unit commands with an independent all-pairs relaxation and
// exhaustive ordering of the outstanding obligations, including exits.
import assert from 'node:assert/strict';
import {coveragePrice} from '../../src/gsa/factors/visit-costs.mjs';
import {product} from '../../src/gsa/factors/products.mjs';
import {slices} from '../../src/gsa/factors/continuations.mjs';
import {Traversals} from '../../src/gsa/factors/traversals.mjs';

export function auditPrice(){
  const ns=[0,1,2,3];
  let trials=0,unreachable=0,extra=0,paid=0;
  for(let mask=0;mask<4096;mask++){
    let j=0;
    const edges=ns.map(i=>ns.flatMap(to=>i!==to&&mask&(1<<j++)?[{to}]:[]));
    const dist=edges.map((row,i)=>ns.map(t=>t===i?0:row.some(e=>e.to===t)?1:Infinity));
    for(const m of ns)for(const i of ns)for(const k of ns)
      dist[i][k]=Math.min(dist[i][k],dist[i][m]+dist[m][k]);
    const min=(i,remaining,end)=>!remaining.length?end==null?0:dist[i][end]:
      Math.min(...remaining.map(v=>dist[i][v]+min(v,remaining.filter(u=>u!==v),end)));
    for(let set=0;set<8;set++)for(const goal of [undefined,0,3]){
      const required=ns.slice(1).filter(t=>set&(1<<(t-1)));
      const optimal=min(0,required,goal);
      const answer=coveragePrice({edges,required,goal},[0]);
      trials++;
      if(optimal===Infinity){assert.equal(answer.feasible,false);unreachable++;continue}
      assert.equal(answer.cost,optimal);
      let i=0;
      const seen=new Set();
      for(const e of answer.path){assert(edges[i].includes(e));i=e.to;seen.add(i)}
      assert(required.every(t=>seen.has(t)));
      assert(goal==null||i===goal);
      if(answer.connectors){extra++;paid+=answer.connectors}
    }
  }
  return {trials,unreachable,extra,paid};
}

export function auditReuse(){
  const graph=domains=>({...product(domains.map(n=>Array(n)),domains.map((n,i)=>({p:[9,i*4],bbox:[8,i*4,10,i*4]}))),domains});
  const memory=new Traversals(),example=graph([2,3]);
  memory.accept(example.domains,slices(example,5).path.map(t=>t.factor),'source');
  let trials=0,permuted=0,rejected=0;
  for(const [a,b]of [[4,5],[3,4],[2,3],[5,2]])for(const order of [[2,3,a,b],[3,a,2,b],[a,3,b,2]]){
    const m=graph(order),route=memory.recall(m,m.edges.length-1);
    assert.equal(route.construction.reused.steps,5);
    for(let sign=0;sign<16;sign++){
      const values=order.map((n,j)=>(n+j+sign)%n),seen=new Set([values.join()]);
      for(const {factor:j}of route.path){
        values[j]=(values[j]+(sign&(1<<j)?order[j]-1:1))%order[j];
        seen.add(values.join());
      }
      assert.equal(seen.size,m.edges.length);trials++;
      if(route.construction.reused.axes.join()!=='0,1')permuted++;
    }
    for(const e of m.edges[0])e.to=0;
    assert(!memory.recall(m,500));rejected++;
  }
  return {trials,permuted,rejected};
}
