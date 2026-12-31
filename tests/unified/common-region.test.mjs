import test from 'node:test';
import assert from 'node:assert/strict';
import {reachableCauses} from '../../src/gsa/knowledge/common/availability.mjs';
import {measure} from '../../src/gsa/knowledge/atlas/address-effort.mjs';
import {initialEffort} from '../../src/gsa/knowledge/atlas/projects.mjs';

const meter=(options={})=>measure({...initialEffort(),...options},{direct:true});
function make(adj,where=0){
  return {where,field:{edges:adj.map(row=>row.map(to=>({to})))},forbidden:new Map()};
}
const first={closed:[3],opened:[0],controls:[0]},other={closed:[3],opened:[2],controls:[2]};
const both=[first,other];
const norm=({reuse,...result})=>result;
test('reuse in both directions preserves the movement budget but pays for validation',()=>{
  const x=make([[1],[0,2],[1,3],[2]]),r=new Map(),cost=meter();
  const query=()=>reachableCauses(x,both,cost,r);
  assert.deepEqual(query().active,other);
  const work=cost.report().spent;
  assert.equal(work.walks,1);
  x.where=1;
  const again=query();
  assert.equal(again.reuse.hits,1);
  assert.equal(again.status,'several');
  assert.equal(work.search,cost.report().spent.search);
  assert.equal(work.walks,cost.report().spent.walks);
  assert(cost.report().spent.edges>work.edges);
  x.where=2;
  assert.deepEqual(query().active,first);
  x.forbidden.set(1,new Set([0]));
  const denied=query();
  assert.equal(denied.status,'deferred');
  assert.deepEqual(denied.reuse,{hits:0,fresh:1,invalidated:1});
  x.field.edges[1][0].to=3;
  x.field.edges[2][0].barrier=true;
  assert.equal(query().reuse.invalidated,1);
});
test('no reverse path, no proof, and truncated computations have no negative authority',()=>{
  const x=make([[1],[2],[3],[2]]),m=new Map();
  const query=(b,p=both)=>reachableCauses(x,p,meter(b),m);
  assert.equal(query({search:1}).status,'limited');
  assert.equal(m.size,0);
  assert.equal(query().considered[0].count,3);
  x.where=1;
  assert.equal(query({walks:0}).status,'limited');
  assert.equal(m.size,0);
  const fresh=query();
  assert.equal(fresh.considered[0].count,2);
  assert.equal(fresh.active,other);
  assert.equal(query({edges:0}).status,'limited');
  assert.equal(query({walks:0}).reuse.hits,1);
  assert.equal(query({walks:0},[{...other,closed:[2]}]).status,'limited');
  x.forbidden.set(1,new Set([2]));
  assert.equal(query().status,'deferred');
  x.forbidden.clear();
  assert.equal(query().active,other);
});
test('on all three-site directed graphs, reuse and exhaustive search agree after every single-edge change',()=>{
  let trials=0;
  for(let bits=0;bits<64;bits++)for(let previous=0;previous<3;previous++){
    let b=0;
    const ids=[0,1,2];
    const field=make(ids.map(i=>ids.filter(j=>j!==i&&(bits&(1<<b++)))),previous);
    const m=new Map();
    reachableCauses(field,both,meter(),m);
    for(const here of ids)for(const from of ids)for(const target of ids){
      if(target===from)continue;
      const x=structuredClone(field);
      x.where=here;
      const row=x.field.edges[from];
      if(row.some(t=>t.to===target))x.forbidden.set(from,new Set([target]));
      else row.push({to:target});
      const cached=reachableCauses(x,both,meter(),structuredClone(m));
      assert.deepEqual(norm(cached),reachableCauses(x,both,meter()));
      trials++;
    }
  }
  assert.equal(trials,3456);
});
