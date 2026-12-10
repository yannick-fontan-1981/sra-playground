import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createHash } from 'node:crypto';
import { displayPhysicalReturn } from '../../../../../src/sic/display-physical-return.ts';
import { renderSentence } from '../../../../../src/sic/reasoning-english.ts';

const hash=frame=>createHash('sha256').update(JSON.stringify(frame)).digest('hex').slice(0,16);
const blank=(w,h)=>Array.from({length:h},()=>Array(w).fill(0));
function sample(family,command,criterion,facts,before,after,reason,matched){
  const stamp=(n,frame)=>'probe:epoch:1:revision:'+n+':frame:'+hash(frame);
  const capturedAt={level:1,sequence:0,observationRef:stamp(1,before)};
  const nativeCheck={family,reason,matched,boardFingerprint:hash(after),observationRef:stamp(2,after)};
  const receipt={sessionId:'probe',fromLevel:1,toLevel:1,sequence:1,command,nativeCheck};
  return {choice:{criterion,facts,capturedAt},receipt,boards:{before,after}};
}
const palette=['#FFFFFF','#CCCCCC','#999999','#666666','#333333','#000000','#E53AA3','#FF7BCC','#F93C31','#1E93FF','#88D8F1','#FFDC00','#FF851B','#921231','#4FCC30','#A356D6'];
const phrase=(e,won=false)=>{
  const result=displayPhysicalReturn(e.receipt,e.choice,won,e.boards);
  return result && renderSentence(result,palette);
};
const point=(x,y)=>[x,y,x,y];

test('The displayed value is read independently from the clicked position',()=>{
  const before=blank(12,9);
  before[7][2]=before[7][8]=3;
  before[1][2]=11; before[1][8]=3;
  const facts={index:1,initial:3,controls:[point(2,7),point(8,7)],controlInks:[3,3],
    receivers:[point(2,1),point(8,1)],receiverInks:[11,3]};
  const build=(after,won=false)=>{
    const e=sample('sic_display_coupling',6,'display_detail.test_nearest_rare_indicator',facts,before,after,
      won?'official_boundary':'measure_switch_and_remote_indicators',won?true:null);
    e.receipt.clickPosition=[8,7];
    return e;
  };
  const clicked=structuredClone(before);
  clicked[7][8]=14;
  const e=build(clicked);
  assert.match(phrase(e),/pixel \(9, 8\) changed from gray to green.*remained yellow.*remained gray/);
  const altered=structuredClone(clicked);
  altered[1][8]=11;
  assert.match(phrase(build(altered)),/1 of 2 separate indicators.*pixel \(9, 2\)/);
  assert.equal(phrase({...e,boards:{before,after:altered}}),undefined);
  const next=build(altered,true);
  assert.equal(phrase(next,true),undefined);
  next.boards.frames=[clicked,altered];
  assert.match(phrase(next,true),/Frame 2.*both separate indicators were yellow.*completed level 1/i);
  next.receipt.clickPosition=[2,7];
  assert.equal(phrase(next,true),undefined);
});

test('The setting can match while the indicator stays dark. Only the animation can establish final activation',()=>{
  const before=blank(13,12);
  before[0][6]=before[10][2]=before[10][9]=3;
  before[7][1]=before[3][6]=8;
  before[8][1]=before[4][6]=10;
  const facts={index:0,initial:3,setting:1,controls:[point(2,10),point(9,10)],parallel:false,
    signals:[{cell:[1,7],ports:[[1,8]]},{cell:[6,3],ports:[[6,4]]}],
    current:{active:[false,false],ports:[[10],[10]],lamp:3,setting:0,controlInks:[3,3]},
    indicators:[{box:point(6,0),ink:3}]};
  const build=(after,won)=>{
    const e=sample('sic_display_coupling',6,'display_detail.projected_activation_and_next_control',
      facts,before,after,won?'official_boundary':'cascade_switch_changed_as_projected',true);
    e.receipt.clickPosition=[2,10];
    return e;
  };
  const changed=structuredClone(before);
  changed[10][2]=14;changed[7][1]=9;
  assert.match(phrase(build(changed,false)),/intermediate signal at pixel \(2, 8\) changed.*final indicator at pixel \(7, 1\) remained gray/);
  const missing=build(changed,true);
  missing.boards.frames=[changed];
  assert.equal(phrase(missing,true),undefined);
  const activated=structuredClone(changed);
  activated[0][6]=11;activated[3][6]=9;
  const win=build(blank(13,12),true);
  win.boards.frames=[changed,activated];
  assert.match(phrase(win,true),/Frame 2.*final indicator at pixel \(7, 1\) was active.*completed level 1/);
  win.choice.facts.setting=3;
  assert.equal(phrase(win,true),undefined);
});
