import {test} from 'node:test';
import assert from 'node:assert/strict';
import {directService,service,statusOf,startService,sampleService,contracts} from '../../src/gsa/knowledge/common/service.mjs';
import {exclude} from '../../src/gsa/knowledge/common/service-claims.mjs';
import {measure} from '../../src/gsa/knowledge/atlas/address-effort.mjs';
import {initialEffort} from '../../src/gsa/knowledge/atlas/projects.mjs';

test('the active parent distinguishes three temporal quantifiers',()=>{
  const statuses=xs=>contracts.map(t=>service(xs,t).status);
  assert.deepEqual(statuses([['p'],['q']]),['covered','covered','replaced']);
  assert.deepEqual(statuses([['p'],[],['p']]),['covered','gap','gap']);
  assert.deepEqual(statuses([['p','q'],['q','r'],['r','p']]),['covered','covered','replaced']);
  assert.deepEqual(statuses([null,['p']]),['covered','unknown','unknown']);
  assert.deepEqual(statuses([['p'],null,['q']]),['covered','unknown','replaced']);
  assert.deepEqual(statuses([['p'],null,[]]),['gap','gap','gap']);
  assert.deepEqual(statuses([['p','q'],['q'],['q','r']]),['covered','covered','covered']);
  assert.equal(statusOf(startService(),'point',false),'pending');
  assert.throws(()=>sampleService(startService(),[1]));
  assert.throws(()=>statusOf(startService(),'universal'));
});
test('all prefixes, including missing observations, agree with the quantified direct control',()=>{
  const xs=[null,[],['left'],['right'],['left','right']];
  let n=0;
  function walk(tape,state){
    for(const due of [true,false])for(const mode of contracts){
      assert.equal(statusOf(state,mode,due),directService(tape,mode,due));
      n++;
    }
    if(tape.length<5)for(const x of xs)walk(tape.concat([x]),sampleService(state,x));
  }
  walk([],startService());
  assert.equal(n,23436);
});
test('withdrawal, resource limits and null information never turn into a negative premise',()=>{
  const modes=['personal','continuous','point'],absent=['personal','continuous'];
  const run=(a,init=initialEffort())=>exclude(modes,absent,measure(init,a),'conflict');
  assert.deepEqual(run({}),{live:['point'],excluded:absent});
  assert.deepEqual(run({}),run({direct:true}));
  assert.equal(run({withdraw:['reasoning.deduction.contrapose']}),undefined);
  assert.equal(run({},{...initialEffort(),tests:0}),undefined);
  assert.deepEqual(exclude(modes,[],measure(initialEffort()),'irrelevant'),{live:modes,excluded:[]});
});
