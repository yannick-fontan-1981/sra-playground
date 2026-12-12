import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { renderSentence, isReasoningClause } from '../../../../../src/sic/reasoning-english.ts';
import { indicatorFinding } from '../../../../../src/sic/indicator-finding.ts';

const hash=rows=>createHash('sha256').update(JSON.stringify(rows)).digest('hex').slice(0,16);
const ref=(level,index,rows)=>'meter:epoch:'+level+':revision:'+index+':frame:'+hash(rows);
const family='sic_verify_occurrence_from_feedback';
const palette=['#FFFFFF','#CCCCCC','#999999','#666666','#333333','#000000','#E53AA3','#FF7BCC','#F93C31','#1E93FF','#88D8F1'];

function example({number=4,left=1,top=3,width=6,height=3,pitch=7,changed=2,initial=9,ink=10,won=false}={}) {
  const before=Array.from({length:32},()=>Array(64).fill(0));
  const boxes=Array.from({length:number},(_,i)=>[left+i*pitch,top,left+i*pitch+width-1,top+height-1]);
  const center=([l,t,r,b])=>[Math.floor((l+r)/2),Math.floor((t+b)/2)];
  const paint=(board,[l,t,r,b],color)=>{for(let y=t;y<=b;y++)board[y].fill(color,l,r+1);};
  for(const box of boxes)paint(before,box,initial);
  before[23][15]=6;
  const result=structuredClone(before);
  paint(result,boxes[changed],ink);
  const after=won?before.map(row=>row.map(()=>4)):result;
  const frames=[before,result,after];
  const display={chosen:{point:[15,23],color:6},total:3,indicatorCount:number,indicatorRange:[center(boxes[0]),center(boxes.at(-1))]};
  const facts={schema:'sic.indicator-observation.v1',changed,ink,boxes,colors:boxes.map(()=>initial),frame:won?1:null};
  const choice={criterion:'occurrence_detail.supported.unchosen',facts:{mode:'supported',display},evidence:[]};
  const receipt={sessionId:'meter',fromLevel:2,toLevel:won?3:2,command:6,clickPosition:[15,23],sequence:8,frameCount:frames.length};
  const run=()=>{
    facts.beforeRef=ref(2,8,before);
    facts.afterRef=ref(receipt.toLevel,9,after);
    choice.capturedAt={level:2,sequence:7,observationRef:facts.beforeRef};
    receipt.nativeCheck={family,boardFingerprint:hash(after),observationRef:facts.afterRef,observationFacts:facts,
      matched:!won?true:null,reason:won?'official_boundary':'one_visible_indicator_changed'};
    return indicatorFinding(receipt,{family,resolutionEvidence:{choice}},won,{before,after,frames});
  };
  return {receipt,choice,facts,run,frames,paint,before,result,boxes};
}

test('A different pitch, number of elements and colour use the measured range',()=>{
  const first=example().run(), second=example({left:8,top:7,width:5,pitch:9,number:6,changed:0,initial:8,ink:9}).run();
  assert.ok(isReasoningClause(first) && isReasoningClause(second));
  assert.match(renderSentence(first,palette),/Indicator 3 from the left changed from blue to cyan at pixel \(18, 5\).*3 other indicators kept their colors/);
  assert.match(renderSentence(second,palette),/Indicator 1 from the left changed from red to blue at pixel \(11, 9\).*5 other indicators/);
});
test('A stale range, another change, foreign click and misleading support do not qualify',()=>{
  for(const mutate of [
    e=>e.choice.facts.display.indicatorRange[1][0]++,
    e=>e.paint(e.result,e.boxes[1],10),
    e=>e.paint(e.before,e.boxes[1],10),
    e=>e.receipt.clickPosition=[16,23],
    e=>e.facts.changed=0,
    e=>e.facts.revision={key:'2:seen:false',kind:'supported',candidates:1,count:1},
    e=>e.facts.revision={key:'2:chosen:false',kind:'excluded',candidates:1},
    e=>e.boxes.reverse(),
  ]){const e=example();mutate(e);assert.equal(e.run(),undefined);}
});
test('A discovered rule and a rule with no candidate have distinct observations',()=>{
  const e=example();
  e.facts.revision={key:'2:seen:false',kind:'supported',candidates:1,count:2};
  assert.match(renderSentence(e.run(),palette),/remembered piece.*successful click on 2 boards/);
  e.facts.revision={key:'1:previous:true',kind:'excluded',candidates:0};
  assert.match(renderSentence(e.run(),palette),/No piece matched the shape and the color.*sequence advanced/);
});
test('A terminal claim needs the old scene, a visible change and official progress',()=>{
  const e=example({won:true});
  assert.match(renderSentence(e.run(),palette),/Frame 2 showed that indicator 3 from the left.*SIC completed level 2/);
  e.facts.frame=2;
  assert.equal(e.run(),undefined);
  e.facts.frame=0;
  assert.equal(e.run(),undefined);
  e.facts.frame=1;
  e.frames.length=0;
  assert.equal(e.run(),undefined);
});
