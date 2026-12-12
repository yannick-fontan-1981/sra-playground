import assert from 'node:assert/strict';
import test from 'node:test';
import {createHash} from 'node:crypto';
import {captureChoiceRationale} from '../../../../src/sic/choice-rationale.ts';
import {coupledClarityRationale} from '../../../../src/sic/choice-coupled-clarity.ts';
import {sequentialCarryChoice} from '../../../../src/sic/choice-sequential-carry-clarity.ts';
import {routeReading,routeReturn,routeResultText} from '../../../../src/sic/object-route-reading.ts';
import {isReasoningClause} from '../../../../src/sic/reasoning-english.ts';

const hash=b=>createHash('sha256').update(JSON.stringify(b)).digest('hex').slice(0,16);
const ref=(n,b)=>'trial:epoch:2:revision:'+n+':frame:'+hash(b);
const board=()=>Array.from({length:20},()=>Array(27).fill(0));
const paint=(r,x,y,w,h,v)=>{for(let j=y;j<y+h;j++)r[j].fill(v,x,x+w);};
const receipt=(family,reason,frames,command=4)=>({
  sessionId:'trial',sequence:9,fromLevel:2,toLevel:2,command,frameCount:frames.length,
  nativeCheck:{family,reason,matched:true,boardFingerprint:hash(frames.at(-1)),observationRef:ref(10,frames.at(-1))}
});
function check(c,b,r,why,result){
  assert.match(routeReading(c,'reason'),why);
  assert.equal(routeReading(c,'expectation'),undefined);
  const obs=routeReturn(c,r,b);
  assert.ok(obs && isReasoningClause(obs));
  assert.match(routeResultText(c,obs),result);
  assert.equal(routeResultText(c,c.expected),undefined);
  assert.equal(routeReturn(c,{...r,command:1},b),undefined);
  assert.equal(routeReturn(c,{...r,nativeCheck:{...r.nativeCheck,matched:false}},b),undefined);
  assert.equal(routeReturn(c,r,{...b,frames:[]}),undefined);
}

test('Adjacent squares are two footprints. The retained route must actually hold one of them next',()=>{
  const before=board(),after=board();
  paint(before,7,6,3,6,4);
  paint(after,10,6,3,3,4);paint(after,4,9,3,3,4);
  const observationRef=ref(9,before);
  const previous=[[6,7,8,9],[9,7,11,9]], projected=[[6,10,8,12],[9,4,11,6]];
  const route={actions:['ACTION4','ACTION4','ACTION1','ACTION3'],
    expected:[previous,projected,[projected[0],[6,4,8,6]],[previous[0],previous[0]]]};
  const f={kind:'pair',input:'ACTION4',retained:true,previous,projected,route,remaining:3,gapBefore:3,gapAfter:9,approachAfter:3,
    sites:{pieces:[[7,6],[7,9]],projected:[[10,6],[4,9]],unit:'pixel',matchingAppearance:true,meeting:[7,6],
      changes:[],crossings:[],occupied:[],laterHold:{piece:[10,6],member:0,commands:2}}};
  const c=captureChoiceRationale(coupledClarityRationale(f,[ref(8,board())]),{sequence:8,level:2,stepIndex:1,observationRef},
    {action:8,matched:true,observationRef,guard:'coupled',reason:'still aligned'});
  const make=()=>receipt('sic_verify_coupled_route','observed_joint_displacement',[after]);
  const b={before,after,frames:[after]};
  check(c,b,make(),/split.*Up.*\(11, 7\)/,/separated/);
  after[6][10]=0;
  assert.equal(routeReturn(c,make(),b),undefined);
  c.facts.route.expected[2][0][0]++;
  assert.equal(routeReading(c,'reason'),undefined);
});

test('A transported shape can touch the receiver rim before delivery. A missing intermediate shape defeats the reading',()=>{
  const rows=(x,y,ax,ay)=>{
    const r=board();
    paint(r,18,5,1,7,4);paint(r,26,5,1,7,4);paint(r,19,4,7,1,4);paint(r,19,12,7,1,4);
    paint(r,x,y,4,3,4);paint(r,ax,ay,3,3,6);
    return r;
  };
  const before=rows(2,11,6,16),after=rows(16,11,12,16);
  const frames=[rows(8,7,4,7),rows(10,7,6,7),after],observationRef=ref(9,before);
  const f={phase:'cross',actor:[6,16,8,18],command:'ACTION4',object:[1,6,4,8],frame:[18,4,26,12],held:[2,11,5,13],
    movedTogether:true,delivered:0,remainingPickups:2,crossing:{from:6,to:12,forward:'ACTION4',back:'ACTION3'},
    pickupOrder:{basis:'center',from:[4,7,6,9],selected:0,distance:1,options:[{object:[1,6,4,8],distance:1},
      {object:[1,15,4,17],distance:8}],evidence:observationRef}};
  const d={ink:4,expectedActor:[12,16,14,18],nextPickup:{ink:3,box:[1,15,4,17]},total:2,finalDelivery:false};
  const c=captureChoiceRationale(sequentialCarryChoice(f,d,[observationRef]),{sequence:8,level:2,stepIndex:0,observationRef});
  const make=()=>receipt('sic_carry_to_frame','carrier_crossed_and_object_appeared_at_receiver',frames);
  const b={before,after,frames};
  check(c,b,make(),/cross the gap/,/extends outside/);
  frames[1][7][10]=0;
  assert.equal(routeReturn(c,make(),b),undefined);
  frames[1][7][10]=4;after[12][16]=0;
  assert.equal(routeReturn(c,make(),b),undefined);
});
