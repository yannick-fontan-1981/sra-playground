import test from 'node:test';
import assert from 'node:assert/strict';
import {trainingPacket} from '../../scripts/unified/panel.mjs';
import {agent,configuration} from '../../src/gsa/factors/agent.mjs';

// Exercise the actual anonymous lesson packet. Checking the option
// names alone cannot detect an out-of-order constructor or a stray else.
test('The pilot starts twice on the same frozen packet with all active and withdrawn counters',async()=>{
  const packet=await trainingPacket('counted-factoredframecomparisons','CAVA');
  for(const [suffix,expected]of [
    ['operatorvisits',[false,false,false]],
    ['framecomparisons',[true,false,true]],
    ['latticeviews',[true,true,true]],
    ['consumers',[true,true,true]],
    ['needstudy',[true,true,true]],
    ['needchoice',[true,true,true]],
    ['needchoicewithoutneedchoice',[true,true,true]],
    ['consumerswithoutconsumers',[true,true,true]],
    ['latticeviewswithouteffortnet',[false,true,true]],
    ['latticeviewswithoutframecomparisonslatticeviews',[true,false,false]],
    ['latticeviewswithouteffortnetframecomparisonslatticeviews',[false,false,false]]
  ]){
    const a=agent(configuration('factored'+suffix),packet);
    let prior;
    for(let round=0;round<2;round++){
      a.boundary();
      const stats=a.report().factored;
      assert.deepEqual([!!stats.jointEffort,!!stats.latticeViews,!!stats.frameSeries],expected);
      assert.equal(!!stats.consumerCounts,suffix==='consumers'||suffix.startsWith('need'));
      assert.equal(!!stats.needs,suffix.startsWith('need'));
      if(prior&&expected[0])assert.equal(prior,stats.jointEffort);
      prior=stats.jointEffort;
    }
  }
});
