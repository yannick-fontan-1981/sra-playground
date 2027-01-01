import assert from 'node:assert/strict';
import test from 'node:test';
import {account,undertake} from '../../src/gsa/knowledge/common/service-network.mjs';
import {compile,induce} from '../../src/gsa/knowledge/common/temporal-induction.mjs';
import {createRecourseGraph} from '../../src/gsa/knowledge/common/recovery-graph.mjs';
import {opening,alternative,reunion} from '../../scripts/unified/continuity-examples.mjs';
import {chamber} from '../../scripts/unified/continuity-chamber.mjs';

function direct(edges,goals,root,signal){
  const todo=[[root,[]]],seen=new Set([root]);
  for(const [site,path]of todo){
    const hit=goals.find(t=>t.node===site&&t.signal===signal);
    if(hit)return [...path,hit.op];
    for(const {from,to,op}of edges)if(from===site&&!seen.has(to)){
      todo.push([to,[...path,op]]);seen.add(to);
    }
  }
}
test('all shortest conditional paths respect forward order on cyclic and disconnected graphs',()=>{
  let n=0;
  for(let size=2;size<=18;size++){
    const g=createRecourseGraph(),edges=[],goals=[];
    for(let node=0;node<size;node++){
      for(let op=0;op<3;op++){
        const to=(node*(op+2)+7*op+1)%size;
        g.edge(node,to,op);
        edges.push({from:node,to,op});
      }
      for(let signal=0;signal<4;signal++)if((node+signal*2)%5===0){
        goals.push({node,op:signal+3,signal});g.add(node,signal,signal+3);
      }
    }
    const paid=account(),{complete,table}=g.distances(paid);
    assert(complete);
    for(let node=0;node<size;node++)for(let signal=0;signal<4;signal++){
      const path=direct(edges,goals,node,signal);
      assert.equal(table.get(node)?.get(signal),path?.length);
      assert.deepEqual(g.path(table,node,signal,paid),path);
      n++;
    }
  }
  assert.equal(n,680);
});
test('unfinished reverse calculations remain explicitly unavailable',()=>{
  const graph=createRecourseGraph();
  graph.edge(1,2,0);graph.add(2,'q',1);
  for(const cap of [{expansions:1},{edges:0},{branches:0},{searches:0}]){
    const meter=account(cap);
    const unfinished=graph.distances(meter);
    assert.equal(unfinished.complete,false);
    assert.equal(unfinished.table,undefined);
    assert.ok(meter.used.limits);
  }
});
function run(view,law,store,settings){
  const env=chamber(view,law),reader=undertake(view,store,settings),ops=[];
  for(let op;(op=reader.next())!==undefined;){
    ops.push(op);
    reader.feedback(env.apply(op));
  }
  return {ops,...reader.report()};
}
test('same surface implies the same proposal and a single observable contingency before use',()=>{
  const origin=run(opening,'steady',compile(),{});
  const memory=compile(induce(origin.receipts.map(r=>({...r,group:0})),1));
  let promises=0;
  for(const view of [opening,alternative,reunion]){
    for(const preview of ['defer','shared','agree','original']){
      const options={preview,recourse:{open:true}};
      const successes=run(view,'present',memory,options);
      for(const law of ['steady','identity','reestablish','sole','recharge','overlap']){
        const t=run(view,law,memory,options);
        const offer=t.proposals[0].preview.options[preview];
        assert.deepEqual(t.proposals[0],successes.proposals[0]);
        if(t.receipts[0].success)continue;
        if(offer.follow){
          assert.deepEqual(offer.follow.ops,t.proposals[1].inferred.ops);
          assert.equal(offer.follow.restart,t.proposals[1].restart);
          promises++;
        }else assert(!t.proposals[1]?.inferred?.ops);
      }
    }
  }
  assert(promises>=12);
});
