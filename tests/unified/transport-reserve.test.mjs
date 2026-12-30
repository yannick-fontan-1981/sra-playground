import assert from 'node:assert/strict';
import test from 'node:test';
import {read,digest} from '../../scripts/unified/harness.mjs';
import {experiment} from '../../scripts/unified/transport-reserve.mjs';
import {reservePrefixes} from '../../src/gsa/factors/reserved-prefixes.mjs';
import {marginalPlan,prefixDomain} from '../../src/gsa/factors/marginal-plan.mjs';
import {tour} from '../../src/gsa/factors/itinerary.mjs';

const archive=read('docs/unified/transport/reserve.json.gz');

test('the reserved experiment reproduces its original observation with the frozen sources and seed',()=>{
  assert.equal(archive.seed,'bdc635e1c6925c3bb23d09e20b0b0ce37c67e0e5');
  assert.equal(digest(archive),'f0bf2334d346d8fa0a3016af16616dbdb956350486970d87c7f5d6471bdf5126');
  assert.equal(digest(experiment(archive.seed)),digest(archive));
  assert.equal(archive.representations.count,512);
  assert.equal(archive.representations.distinct,509);
  for(const rows of Object.values(archive.cases))assert.equal(rows.length,128);
});

// These are post-measurement regression checks against the same situations,
// not new reserved trials. A matching alone cannot trigger a real command.
test('the complete planner refuses disconnected cycles and preserves every feasible graph',()=>{
  let ambiguous=0;
  for(const {input:{edges,start,goal},paths,unresolved} of archive.cases.route){
    const model={edges:edges.map(row=>row.map(to=>({to}))),start,goal,required:edges.map((_,i)=>i),
      limit:edges.length-1,propagate:true};
    for(const exclusive of [undefined,{}, {rankRoute:true}]){
      const answer=tour({...model,exclusive});
      assert.equal(!!answer,paths>0);
      if(!answer)continue;
      const walk=[start,...answer.path.map(e=>e.to)];
      assert.equal(walk.at(-1),goal);
      assert.equal(new Set(walk).size,edges.length);
      assert.equal(walk.length,edges.length);
      assert(walk.slice(1).every((v,i)=>edges[walk[i]].includes(v)));
      assert.equal(tour({...model,exclusive,limit:model.limit-1}),undefined);
    }
    if(unresolved)ambiguous++;
  }
  assert.equal(ambiguous,35);
});
test('a suggested first intervention is executed only after a feasible joint prefix plan',()=>{
  let rejectedPriority=0;
  for(const {input:{coords,domains,x,y},solutions,unresolved} of archive.cases.prefix){
    const rows=domains.map(row=>prefixDomain(row.at(-1).prefix,i=>[
      [coords[i][0],1],[coords[i][1]+x.length,1]],{allowed:row.map(t=>t.end)}));
    const limits=x.concat(y).map(k=>[k]);
    const reduced=reservePrefixes(rows,i=>coords[i],x,y);
    const before=marginalPlan(rows,limits,rows.length);
    const after=!reduced.impossible&&marginalPlan(reduced.open,limits,rows.length);
    assert.equal(!!before.choice,solutions>0);
    assert.equal(!!after.choice,solutions>0);
    if(before.choice)assert.equal(before.cost,after.cost);
    if(after.choice&&reduced.proof.priority){
      const {k,expect}=reduced.proof.priority;
      assert.deepEqual(after.choice[k].prefix,expect);
    }
    if(unresolved&&reduced.proof.priority&&!after.choice)rejectedPriority++;
  }
  assert.equal(rejectedPriority,1);
});
test('after a missing reply, require fresh evidence and rebind the replacement carrier before resuming',()=>{
  for(const {trial,masked,conflict,response,substitute:q,input,counts} of archive.cases.distribution){
    assert.equal(trial.identified,'0001');
    assert.equal(masked.length,2);
    assert(conflict);
    assert.equal(response,trial.identified);
    assert.deepEqual(q.effect,counts);
    assert.equal(q.price,input.cost);
    assert.equal(q.binding.length,new Set(q.binding).size);
    assert(q.binding.every((p,i)=>q.demand[i].includes(p)));
  }
});
