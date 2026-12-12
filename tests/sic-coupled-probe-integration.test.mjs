import assert from 'node:assert/strict';
import test from 'node:test';
import { coupledClarityRationale } from '../src/sic/choice-coupled-clarity.ts';
import { captureChoiceRationale } from '../src/sic/choice-rationale.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';
import { isolatedReading } from '../src/sic/isolated-readings.ts';
import { probeReading } from '../src/sic/probe-reading.ts';
import { createHash } from 'node:crypto';
import { patternFinding } from '../src/sic/pattern-finding.ts';

const observationRef='comparison:epoch:3:revision:11:frame:1234567890abcdef';
const at={level:3,sequence:10,stepIndex:0,observationRef};
const commands=['ACTION1','ACTION2','ACTION3','ACTION4'];
function probe(sites, extra={}) {
  const facts={kind:'probe',input:commands[0],untested:commands,samples:[],remaining:1,route:null,
    sites:{matchingAppearance:true,projected:null,meeting:null,changes:[],occupied:[],crossings:[],...sites},...extra};
  return captureChoiceRationale(coupledClarityRationale(facts,[observationRef]),at);
}

test('New probes separate an unaligned pair, an aligned pair and recorded stationary responses',()=>{
  const pieces=[[2,4],[11,4]];
  const initial=probe({unit:'pixel',pieces});
  assert.match(renderSentence(initial.clause),/measure the movement of each piece/);
  const other=probe({unit:'pixel',pieces:[[2,4],[11,9]]});
  assert.match(renderSentence(other.clause),/whether both pieces move together/);
  assert.equal(renderSentence(other.expected).match(/pixel/g).length,2);
  const prior={input:commands[0],first:[0,0],second:[0,0]};
  const again=probe({unit:'pixel',pieces},{previous:[[4,2,6,4],[4,11,6,13]],gapBefore:9,
    input:commands[1],untested:commands.slice(1),samples:[prior]});
  assert.match(isolatedReading(again,'reason'),/Up left both matching squares in place/);
  assert.match(isolatedReading(again,'expectation'),/3×3/);
  again.facts.samples[0].first[0]++;
  assert.equal(isolatedReading(again,'reason'),undefined);
});

test('A fresh pressure probe retains the occupancy check and a separately verifiable order',()=>{
  const gateOf=Array(30).fill(-1);
  gateOf[24]=0;
  const field={width:6,height:5,unit:3,origin:[1,1],paint:7,floor:1,terrain:Array(30).fill(1),
    gateOf,relations:[{plates:[6],gates:[24],ink:3}]};
  const c=probe({unit:'cell',pieces:[[1,2],[4,2]]},{samples:{},field,previous:[13,16],remaining:0,route:[]});
  assert.match(renderSentence(c.expected),/occupancy.*plate/);
  assert.match(probeReading(c,'reason'),/Up comes first/);
  assert.match(probeReading(c,'expectation'),/columns 2 and 5 on row 3/);
  c.facts.untested.reverse();
  assert.equal(probeReading(c,'reason'),undefined);
});


test('Only the first probe adds a separately verified translation to the two stationary squares',()=>{
  const rows=()=>Array.from({length:16},()=>Array(20).fill(2));
  const before=rows();
  for (const [x,y] of [[1,2],[9,6]])for(let i=0;i<3;i++)before[y+i].fill(7,x,x+3);
  before[12][1]=before[12][2]=before[13][2]=5;
  const after=structuredClone(before);
  after[12][1]=after[12][2]=after[13][2]=2;
  after[12][4]=after[12][5]=after[13][5]=5;
  const digest=b=>createHash('sha256').update(JSON.stringify(b)).digest('hex').slice(0,16);
  const ref=(n,b)=>'sample:epoch:3:revision:'+n+':frame:'+digest(b);
  const family='sic_verify_coupled_route';
  const r={sessionId:'sample',sequence:11,command:2,fromLevel:3,toLevel:3,frameCount:1,
    nativeCheck:{family,reason:'compare_both_piece_returns',matched:null,observationRef:ref(12,after),boardFingerprint:digest(after)},
    translation:{from:[1,12,2,13],to:[4,12,5,13],sprite:[[5,5],[2,5]],targetBefore:[[2,2],[2,2]]}};
  const compare=samples=>{
    const facts={kind:'probe',input:'ACTION2',untested:commands.slice(1),samples,previous:[[2,1,4,3],[6,9,8,11]],
      route:null,remaining:1,sites:{unit:'pixel',pieces:[[1,2],[9,6]],matchingAppearance:true,projected:null,
        meeting:null,changes:[],occupied:[],crossings:[]}};
    const observationRef=ref(11,before);
    const choice=captureChoiceRationale(coupledClarityRationale(facts,[observationRef]),{...at,observationRef});
    return renderSentence(patternFinding(r,{family,resolutionEvidence:{choice}},false,{before,after,frames:[after]}));
  };
  assert.match(compare([]),/stayed in place.*separate pattern moved/);
  assert.doesNotMatch(compare([{input:'ACTION1',first:[0,0],second:[0,0]}]),/separate pattern/);
  r.translation.sprite[0][0]=1;
  assert.doesNotMatch(compare([]),/separate pattern/);
});
