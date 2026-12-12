import test from 'node:test';
import assert from 'node:assert/strict';
import { travelTrial } from '../src/sic/mark-approach.ts';
import { travelChoice } from '../src/sic/choice-transport-rationales.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';
import { travelReading } from '../src/sic/travel-reading.ts';
import { relaySelectionReturn } from '../src/sic/relay-selection.ts';
const grid={pitch:3,phase:[0,0] as const,ink:7,floor:4};
const ref='sample:epoch:1:revision:3:frame:face';
const capturedAt={sequence:2,level:1,observationRef:ref,stepIndex:0};
const r={sessionId:'sample',command:6,sequence:3,fromLevel:1,toLevel:1,frameCount:1,
  nativeCheck:{family:'sic_public_input_exploration',reason:'observed_public_input_return',
    observationRef:'sample:epoch:1:revision:4:frame:feed'},clickPosition:[4,1]};
test('the next position comes from the witnessed command, not the end of the route',()=>{
  const choice=travelChoice('rank_contact',{actor:'0,0',target:'6,0',command:'ACTION3',
    active:{cell:'6,0',cost:2,goal:false,switchBonus:0,near:3,score:14}},[ref]);
  const q=travelTrial(choice,grid,{ACTION3:{delta:[3,0],ref}})!;
  assert.match(renderSentence(q.expected!),/column 2/);
  assert.match(renderSentence(q.clause),/column 3/);
  assert.equal(travelTrial(choice,grid,{ACTION3:{delta:[3,0],ref:'lost'}})?.expected,undefined);
});
const a=[[4,7,4],[7,2,7],[4,7,4]],b=[[4,7,4],[7,7,7],[4,7,4]],c=[[6,6,6],[6,6,6],[6,6,6]];
const line=(...tiles:number[][][])=>a.map((_,i)=>tiles.flatMap(t=>t[i]!));
test('selection needs the corresponding accent on both cells',()=>{
  const q=travelTrial(travelChoice('select_cheaper_actor',{actor:'0,0',target:'3,0',command:'ACTION6:4,1',
    peer:{cell:'6,0',goal:true,score:1,cost:1,near:0,switchBonus:0}},[ref]),grid)!;
  const read=(after:number[][])=>travelReading({...q,capturedAt},r as never,false,{before:line(a,b),after,frames:[after]});
  assert.match(renderSentence(read(line(b,a))!),/mark moved/);
  assert.equal(read(line(a,a)),undefined);
});
test('a relay landing does not imply a selection change, even with a matching endpoint',()=>{
  const q={facts:{width:3,priorContact:ref,step:{from:0,to:2,peerFrom:1,peerTo:1,op:'ACTION5'},
    relaySelection:{width:3,ids:[0,1,2],boxes:[[0,0,2,2],[3,0,5,2],[6,0,8,2]]}},evidence:[ref]};
  const after=line(c,b,a);
  const read=(frame:number[][])=>relaySelectionReturn(q as never,{...r,frameCount:2,command:5,
    nativeCheck:{reason:'measure_prepared_return'}} as never,{before:line(a,b,c),after,frames:[frame,after]});
  assert.match(renderSentence(read(after)!),/marked piece moved/);
  assert.equal(read(line(c,a,b)),undefined);
});
