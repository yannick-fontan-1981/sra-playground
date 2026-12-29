import test from 'node:test';
import assert from 'node:assert/strict';
import {pairedCounts,exposure,certify,arbitrate,resolveRoutes} from '../../src/gsa/factors/paired-routes.mjs';
import {configuration} from '../../src/gsa/factors/agent.mjs';

const model=(id,blocked=false)=>({makeModel:goal=>({state:null,advance:(_,n)=>blocked?undefined:n===goal.id?n:id,complete:n=>n===goal.id,visible:x=>x})});
const paths=[{id:1},{id:4}];
const trial=(base=[model(3)],other=[model(3)],exposure=0)=>{
  const view=rows=>certify(rows,paths[1],paths,4);
  return {base:view(base),other:view(other),length:paths.length,exposure};
};
test('Agree on the sequence of arrivals, even with redundant or partially invalid views',()=>{
  const base=trial([model(3),model(3)]);
  assert.equal(base.base.results.length,1);
  assert.equal(base.base.accepted,2);
  assert.equal(arbitrate({...base,length:3},base).result,'shorter');
  assert.equal(arbitrate(base,trial([model(1)],[model(2)])).result,'unconfirmed');
  assert.equal(arbitrate(base,trial([model(1),model(2)],[model(2)])).result,'unconfirmed');
  assert.equal(arbitrate(base,trial([model(3),model(3,true)])).result,'unconfirmed');
  assert.equal(arbitrate(base,{...base,length:3}).result,'overlong');
  assert.equal(arbitrate(base,base).result,'equal');
  assert.equal(arbitrate({...base,exposure:1},base).result,'clearer');
});
test('A repeated intermediate receiver counts once unless its role is explained',()=>{
  const site={id:1},other={id:4},mark={id:7,pattern:'indirect',peers:[1,2]};
  const role={reading:{targets:[],related:[]}};
  const count=()=>exposure(role,[site,site,other],{relays:new Map([[site,mark]])});
  assert.equal(count(),1);
  mark.plain=true;assert.equal(count(),0);
  mark.plain=false;role.reading.related.push(mark);
  assert.equal(count(),0);
});
test('The active offer keeps its objective, cost comparison with other goals and review hooks',()=>{
  for(const passive of [true,false]){
    const counts=pairedCounts();
    const goal={id:4},other={id:2},start={id:3};
    const prior={goal,commands:[1,4,2],steps:[other,other,goal],value:5,resubmit:path=>({review:()=>path})};
    const change={goal,commands:[3,2],steps:[start,goal],raw:'chosen',
      extrapolation:[{status:'transferred',index:0}]};
    const view=t=>({paths:[t],relays:new Map(),models:[{...model(start.id),relays:new Map()}]});
    resolveRoutes({reading:{related:[],targets:[]}},view(prior),view(change),10,counts,passive);
    assert.equal(counts.shorter,1);
    assert.equal(prior.comparison.switched,!passive);
    assert.equal(prior.goal,goal);assert.equal(prior.value,5);
    assert.equal(prior.commands[0],passive?1:3);
    if(!passive)assert.equal(prior.review(),'chosen');
  }
});
test('The new comparison can be stopped without turning off either source of predictions',()=>{
  assert(configuration('factoredpairedroutes').compareRoutes);
  assert(configuration('factoredpairedrouteswithoutpairchoice').passivePairs);
  assert(!configuration('factoredpairedrouteswithoutpairedroutes').compareRoutes);
  assert(configuration('factoredpairedrouteswithoutpairedroutes').revisitRules);
  assert(!configuration('factoredsampling').compareRoutes);
});
