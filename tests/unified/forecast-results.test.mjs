import assert from 'node:assert/strict';
import test from 'node:test';
import {calibration} from '../../scripts/unified/forecast-results.mjs';
function trial(key,prior,truth,yes=0,no=0,ref){
  const value=(prior+yes)/(1+yes+no),expect=value>.5;
  const estimate={key,prior,yes,no,value,ref};
  const hypotheses=[{id:'claim',relation:'change',estimate,expect}];
  return {after:'next',modeling:{question:{hypotheses}},
    modelReceipt:{observed:[{id:'claim',actual:truth,matched:truth===null?null:truth===expect}]}};
}
const a={action:4,level:1};
test('past observations may revise the next forecast, not the first prediction',()=>{
  const miss=trial('x',.9,false);
  const hit=trial('x',.9,false,0,1,'next');
  const {paired}=calibration([a,a],[miss,hit]);
  assert.equal(paired.priorMiss,2);
  assert.equal(paired.miss,1);
  assert(paired.loss<paired.priorLoss);
  assert.throws(()=>calibration([a],[hit]));
  assert.throws(()=>calibration([a,a],[trial('x',.9,null),hit]));
  assert.throws(()=>calibration([a,{...a,level:2}],[miss,hit]));
  assert.throws(()=>calibration([a,{action:'undo',level:1},a],[miss,{},hit]));
});
