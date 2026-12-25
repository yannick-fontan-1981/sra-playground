import assert from 'node:assert/strict';
import test from 'node:test';
import {assign,checkTransport,displace,inverse,partition,geometry,propose,
  shifts,study,preferred,readSites,cells} from '../../src/gsa/factors/permutation.mjs';
import {arrange,positions,Permutations,predictions,bindDistribution} from '../../src/gsa/factors/allocation.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {agent,configuration} from '../../src/gsa/factors/agent.mjs';
import {mentors} from '../../scripts/unified/distill-records.mjs';
import {verify,transportFor} from '../../scripts/unified/teach-transport.mjs';
import {digest,evidence,read} from '../../scripts/unified/harness.mjs';
import {studentPolicy} from '../../scripts/unified/teaching-removals.mjs';
import {trainingPacket} from '../../scripts/unified/panel.mjs';

function permutations(a){
  if(a.length<2)return [a];
  return a.flatMap((x,i)=>permutations(a.filter((_,j)=>j!==i)).map(v=>[x,...v]));
}
test('transport minimizes the global cost even if the best individual choices collide',()=>{
  for(let n=1;n<=5;n++){
    const ids=Array.from({length:n},(_,i)=>i),all=permutations(ids);
    for(let seed=1;seed<=15;seed++){
      const costs=ids.map(i=>ids.map(j=>(seed*(i+j+1)*(j+1))%7-5));
      const cost=p=>p.reduce((s,t,i)=>s+costs[i][t],0);
      const a=assign(costs);
      assert.equal(cost(a),Math.min(...all.map(cost)));
      assert.deepEqual(inverse(inverse(a)),a);
      assert.deepEqual(displace(displace(ids,a),inverse(a)),ids);
    }
  }
  assert.throws(()=>assign([[1,2],[1,Infinity]]));
  assert.throws(()=>inverse([0,0]));
});
test('joint conservation cannot be inferred from separate histograms alone',()=>{
  const a={before:[1,2,1],after:[2,1,1]},b={before:[1,2,1],after:[1,1,2]};
  assert(partition([a]));assert(partition([b]));assert(!partition([a,b]));
  assert(!partition([{before:[1,2,1],after:[2,2,1]}]));
  assert(!partition([]));
  const g=geometry([[1,1],[1,2],[2,2]]),memory=new Map();
  const first=study(memory,5,g,a.before,a.after);
  assert(!first.predicted.length&&first.active);
  const second=study(memory,5,g,b.before,b.after);
  assert(second.predicted.every(x=>x.wrong>0));
  assert(second.refuted);
  assert.equal(memory.get(5).history.length,1);
  assert.deepEqual(memory.get(5).history[0],b);
});
test('observing a second arrangement disambiguates a correspondence without a prescribed path',()=>{
  const g=geometry([[1,4],[6,4],[10,1],[11,1]]);
  const p=[3,0,2,1];
  const samples=[[1,1,2,2],[2,3,2,3]].map(before=>({before,after:displace(before,p)}));
  assert(partition(samples).every(t=>t.origins.length===1));
  const matches=propose(g,samples);
  assert.equal(matches.length,1);
  assert.deepEqual(matches[0].p,p);
  assert.throws(()=>geometry([[1,1],[1,1]]));
});
test('an ordinal step can wrap per line or over a whole set of lines in any orientation',()=>{
  const points=[[0,0],[2,0],[7,0],[0,8],[2,8],[7,8]],before=[11,12,13,14,15,16];
  for(const p of [[1,2,0,4,5,3],[1,2,3,4,5,0],[5,0,1,2,3,4]]){
    const samples=[{before,after:displace(before,p)}];
    for(const coords of [points,points.map(([a,b])=>[-b,a]),points.map(([x,y])=>[3*x-y,x+3*y])]){
      const models=shifts(geometry(coords),samples);
      assert.equal(models.length,1);assert.deepEqual(models[0].p,p);
    }
  }
});
test('a plan may disturb one satisfied placement to reach a conjunction',()=>{
  const values=[1,2,3,4],roles=[{value:1},{value:2}],where=positions(values,roles);
  const ops=[{p:[1,0,2,3]},{p:[2,1,0,3]}];
  const target=[[0],[2]];
  assert(!arrange(where,ops,target,2));
  const plan=arrange(where,ops,target,3);
  assert.equal(plan.path.length,3);
  assert.notDeepEqual(plan.path[0].edge.state[0],[0]);
  assert.deepEqual(plan.path.at(-1).edge.state,target);
  assert(!arrange(where,ops,target,3,()=>true));
});
test('learning a law does not require the allocation planner to propose the action',()=>{
  const frame=values=>{
    const rows=Array.from({length:12},()=>Array(22).fill(0));
    for(const [i,z]of values.entries())rows[3][3+4*i]=z;
    return scan(rows);
  };
  const a=frame([1,2,3,4]),b=frame([4,1,2,3]),d=frame([3,4,1,2]),c={d:5};
  const [g]=cells(a);
  assert.deepEqual(readSites(g,b),[4,1,2,3]);
  const model=new Permutations(a);
  assert.equal(predictions(model,a,c,{}).length,0);
  model.observe(c,a,b,{});
  const [z]=predictions(model,b,c,{});
  assert.deepEqual(z.proof.value,[3,4,1,2]);
  const ask=[];
  bindDistribution(model,b,{command:c},(...args)=>ask.push(args),[]);
  assert.equal(ask[0][4](d),true);assert.equal(ask[0][4](a),false);
  assert(!predictions(model,b,{d:1},{}).length);
  const empty=new Permutations(a,null,{noDistributionSharing:true});
  empty.observe(c,a,b,{});assert(!predictions(empty,b,c,{}).length);
});
test('a learned preference counts competing accounts without imposing one obvious correspondence',()=>{
  const a=[{because:['sparse','short']},{because:['local']}];
  const values=[100,120,0,0,190,0];
  assert.equal(preferred(a)[0],a[0]);
  assert.equal(preferred(a,values,true)[0],a[0]);
  assert.equal(preferred(a,values)[0],a[1]);
  assert.throws(()=>checkTransport([1,2,3]));
  assert.throws(()=>checkTransport([...values,0]));
  assert.throws(()=>checkTransport([0,0,0,0,0,-1]));
});
test('the replayed transport study respects the original groups of exclusion',()=>{
  const study=read(evidence+'U109-estimates.json.gz');
  verify(study);
  for(const m of mentors)assert.equal(transportFor(m.code).length,6);
  for(const f of study.folds){
    assert(f.donors.every(c=>!f.test.includes(c)));
    assert.equal(digest(f.models),f.hash);
  }
});
test('a joint withdrawal keeps one student, neutralizes every prior and removes the recipient fingerprint',async()=>{
  const names=['all','early','recent','means'].map(k=>'factoredneutral'+k+'atpermutation');
  const full=await trainingPacket('factoredpermutation',mentors[0].code);
  const [all,early,recent,means]=await Promise.all(names.map(p=>trainingPacket(p,mentors[0].code)));
  for(const p of names)assert.equal(studentPolicy('counted-'+p),'counted-factoredpermutation');
  for(const q of [all,early,recent,means])agent(configuration('factoredpermutation'),q);
  assert.equal(all[0].roles.addressed.belief,.5);
  assert.deepEqual(all[0].transport,Array(6).fill(500));
  assert.deepEqual(all[0].discrimination,[]);
  assert.deepEqual(early[0].roles,all[0].roles);
  assert.deepEqual(early[0].mobility,full[0].mobility);
  assert.deepEqual(recent[0].roles,full[0].roles);
  assert.deepEqual(recent[0].mobility,all[0].mobility);
  assert.equal(means[0].roles.addressed.belief,full[0].roles.addressed.belief);
  assert(!JSON.stringify(means).includes('"then"'));
  assert.equal(digest(all),digest(await trainingPacket(names[0],mentors.at(-1).code)));
});
