import assert from 'node:assert/strict';
import test from 'node:test';
import {coupledClarityRationale} from '../../../../src/sic/choice-coupled-clarity.ts';
import {gravityClarityRationale} from '../../../../src/sic/choice-gravity-clarity.ts';
import {captureChoiceRationale} from '../../../../src/sic/choice-rationale.ts';
import {pairReading, pairReturn, pairResultText} from '../../../../src/sic/gravity-pair-reading.ts';
import {planReading} from '../../../../src/sic/resolution-explanation-migration.ts';

const ref=n=>'pair:epoch:2:revision:'+n+':frame:abcdef1234567890';
function capture(make,facts,n=12) {
  const observationRef=ref(n);
  return captureChoiceRationale(make(facts,[observationRef,ref(n-1),ref(n-2)]),
    {observationRef,level:2,sequence:n-1,stepIndex:0});
}
test('Two stationary squares leave a final direction to test. A changed sample defeats that explanation',()=>{
  const sites={unit:'pixel',pieces:[[2,3],[8,3]],matchingAppearance:true,projected:null,meeting:null,changes:[],crossings:[],occupied:[]};
  const facts={kind:'probe',input:'ACTION4',untested:['ACTION4'],samples:['ACTION1','ACTION2','ACTION3'].map(input=>({input,first:[0,0],second:[0,0]})),
    previous:[[3,2,5,4],[3,8,5,10]],route:null,remaining:1,retained:true,gapBefore:6,alternatives:[],sites};
  const choice=capture(coupledClarityRationale,facts), knownEvidence=new Set(choice.evidence);
  const input={gameCode:'PAIR',choice,knownEvidence,field:'reason',clause:choice.clause};
  assert.match(planReading(input).text,/Up, Down and Left.*Right is the last untested direction/);
  assert.match(planReading({...input,field:'expectation',clause:choice.expected}).text,/3×3.*\(3, 4\).*\(9, 4\).*gap/);
  assert.equal(planReading({...input,knownEvidence:new Set([ref(12)])}),undefined);
  choice.facts.samples[1].first[0]++;
  assert.equal(pairReading(choice,'reason'),undefined);
});
