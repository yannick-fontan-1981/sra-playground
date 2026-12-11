import {createHash} from 'node:crypto';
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

test('A ceiling is prepared before crossing. Only the changed patch and exact return permit Observed',()=>{
  const board=Array.from({length:34},()=>Array(34).fill(0));
  // All blocks share a bright center except the two open squares and the actor.
  for(let j=0;j<5;j++)for(let i=0;i<5;i++)board[3+6*j][3+6*i]=1;
  board[15][9]=2;
  for(let j=19;j<23;j++)board[j][15]=4;
  board[20][16]=4;board[21][16]=4;
  const after=structuredClone(board);
  for(let j=13;j<=17;j++)for(let i=7;i<=11;i++)if(Math.abs(j-15)+Math.abs(i-9)<4)after[j][i]=2;
  const stamp=b=>createHash('sha256').update(JSON.stringify(b)).digest('hex').slice(0,16);
  const ref=(b,n)=>'ceiling:epoch:1:revision:'+n+':frame:'+stamp(b);
  const tiles=Array(25).fill('wall');
  tiles[6]='danger';tiles[11]='off';tiles[16]='air';tiles[17]='air';
  const scene={at:17,columns:5,actor:[15,19,16,22],layout:{phase:[3,3],pitch:6,actor:4,air:0,removable:5,toggle:2},tiles};
  const sites={selected:[1,2],landing:[2,3],support:[2,2],supportPresentBefore:true,newSupports:[],previousDirection:-1,
    danger:[1,1],higherOpening:[0,0],knownExit:false,visibleExit:null};
  const f={scene,sites,edit:'on',direction:-1,at:17,landing:17,solidVerified:true,routeBasis:{kind:'higher_outlet',moves:6}};
  const observationRef=ref(board,6);
  const c=captureChoiceRationale(gravityClarityRationale(f,[observationRef]),{observationRef,level:1,sequence:5,stepIndex:0});
  const g={family:'sic_protect_gravity_route',matched:true,reason:'protective_ceiling_solidified',observationRef:ref(after,7),boardFingerprint:stamp(after)};
  const r={sequence:6,fromLevel:1,toLevel:1,sessionId:'ceiling',command:6,clickPosition:[9,15],frameCount:1,nativeCheck:g};
  const b={before:board,after,frames:[after]};
  assert.match(pairReading(c,'reason'),/hazard at row 2, column 2/);
  assert.equal(pairReading(c,'expectation'),undefined);
  const clause=pairReturn(c,r,b);
  assert.match(pairResultText(c,clause),/row 3, column 2 turned solid.*left/);
  assert.equal(pairReturn(c,{...r,clickPosition:[15,15]},b),undefined);
  assert.equal(pairReturn(c,{...r,frameCount:2},b),undefined);
  assert.equal(pairReturn(c,{...r,nativeCheck:{...g,matched:false}},b),undefined);
  clause.clauses.pop();
  assert.equal(pairResultText(c,clause),undefined);
  after[15][9]=0;
  g.boardFingerprint=stamp(after);g.observationRef=ref(after,7);
  assert.equal(pairReturn(c,r,b),undefined);
});
