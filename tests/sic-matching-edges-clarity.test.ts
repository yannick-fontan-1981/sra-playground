import assert from 'node:assert/strict';
import test from 'node:test';
import { matchingEdgesChoiceRationale, matchingEdgesReturnFacts, composeMatchingEdgesReturn, readMatchingEdgesReturn,
  matchingEdgesReturnRegions, type MatchingEdgesChoiceFacts } from '../src/sic/settle-matching-edges-clarity.ts';
import { captureChoiceRationale } from '../src/sic/choice-rationale.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';
import { measureNativeObservation } from '../src/logos-engine/v6-native-observer.ts';
import { createSicSettleMatchingEdges } from '../src/sic/settle-matching-edges.ts';
import { readFileSync } from 'node:fs';

const beforeRef = 'edge-test:epoch:6:revision:80:frame:abcd1234';
const afterRef = 'edge-test:epoch:6:revision:81:frame:1234abcd';
const colors = ['#FFFFFF','#CCCCCC','#999999','#666666','#333333','#000000','#E53AA3','#FF7BCC','#F93C31','#1E93FF','#88D8F1','#FFDC00','#FF851B','#921231','#4FCC30','#A356D6'];
const preparation = JSON.parse(readFileSync(new URL('./fixtures/sic-matching-edges-preparation.json', import.meta.url), 'utf8'));
const recorded = (action: number) => preparation.cases.find((item: { action: number }) => item.action === action);

test('preparation names the future contact actor and a cleared corridor only when the measured geometry permits it', () => {
  for (const action of [53, 64, 74, 75]) {
    const row = recorded(action), f = row.choiceFacts as MatchingEdgesChoiceFacts;
    const choice = matchingEdgesChoiceRationale(f, row.evidence.cited);
    assert.equal(choice.facts.clarityFocus.index, f.nextContact!.index);
  }
  const row = recorded(66), f = row.choiceFacts as MatchingEdgesChoiceFacts;
  const why = renderSentence(matchingEdgesChoiceRationale(f, row.evidence.cited).clause, colors);
  assert.match(why, /yellow piece at pixel \(13, 49\).*clear the route of the blue piece at pixel \(9, 49\)/);
  const result = renderSentence(composeMatchingEdgesReturn(row.returnFacts), colors);
  assert.match(result, /movement of the yellow piece at pixel \(13, 49\) cleared the route of the blue piece at pixel \(9, 49\)/);
  const corridor = matchingEdgesReturnRegions(f).find(region => region.label === 'Corridor for the following slide');
  assert.deepEqual(corridor?.box, [8, 48, 55, 51]);
  const blocked = { ...f, after: f.after.map((piece, index) => index === 3 ? f.before[3]! : piece) };
  assert.doesNotMatch(renderSentence(matchingEdgesChoiceRationale(blocked, row.evidence.cited).clause, colors), /clear the route/);
  const obstacle = { ...f, blockers: [{ x: 4, y: 10 }] };
  assert.doesNotMatch(renderSentence(matchingEdgesChoiceRationale(obstacle, row.evidence.cited).clause, colors), /clear the route/);
});

test('a decisive contact and its crop survive the legacy two-motion summary', () => {
  for (const [action, expectedColor] of [[44, 'red'], [45, 'blue'], [71, 'red'], [72, 'blue']] as const) {
    const row = recorded(action), f = row.choiceFacts as MatchingEdgesChoiceFacts;
    const returned = readMatchingEdgesReturn(row.returnFacts, row.returnFacts.beforeRef, row.returnFacts.afterRef);
    assert.ok(returned);
    const text = renderSentence(composeMatchingEdgesReturn(returned), colors);
    assert.match(text, new RegExp(`${expectedColor} piece.*touches the ${expectedColor}`));
    const target = f.after[f.nextContact!.index]!;
    const x = f.grid.x + target.x * f.grid.pitch, y = f.grid.y + target.y * f.grid.pitch;
    assert.ok(matchingEdgesReturnRegions(f).some(region => region.label === 'Observed piece position'
      && region.box[0] === x && region.box[1] === y));
    assert.equal((text.match(/ moved to pixel /g) ?? []).length, 3, 'both legacy movements remain before the decisive third');
  }
});

test('released movement, physical contact and enabling attachment are distinct questions', () => {
  for (const action of [75, 76]) {
    const row = recorded(action), choice = matchingEdgesChoiceRationale(row.choiceFacts, row.evidence.cited);
    assert.match(renderSentence(choice.expected!, colors), /attachment is not active/);
    assert.match(renderSentence(composeMatchingEdgesReturn(row.returnFacts), colors), /attachment was not active/);
  }
  const arriving = recorded(76), why = renderSentence(matchingEdgesChoiceRationale(arriving.choiceFacts, arriving.evidence.cited).clause, colors);
  assert.match(why, /red piece at pixel \(41, 9\) touches the red top edge/);
  assert.match(why, /plan requires the attachment to preserve the matching contact/);
  assert.doesNotMatch(why, /touches.*after 2 moves/);
  const attaching = recorded(77), attachWhy = renderSentence(matchingEdgesChoiceRationale(attaching.choiceFacts, attaching.evidence.cited).clause, colors);
  assert.doesNotMatch(attachWhy, /after 1 move/);
  assert.match(renderSentence(composeMatchingEdgesReturn(arriving.returnFacts), colors), /SIC can enable the attachment to preserve the matching contact/);
  const invalid = { ...arriving.returnFacts, choice: { ...arriving.choiceFacts, nextContact: { ...arriving.choiceFacts.nextContact, index: 900 } } };
  assert.equal(readMatchingEdgesReturn(invalid, invalid.beforeRef, invalid.afterRef), undefined);
});

test('the native propose-to-record path publishes measured facts under the runtime observation contract',async()=>{
  const hues=[8,11,14,9] as const;
  const render=(attached:boolean)=>{
    const rows=Array.from({length:32},()=>Array<number>(32).fill(5));
    for(let p=8;p<24;p++){
      rows[6]![p]=rows[7]![p]=hues[0];rows[24]![p]=rows[25]![p]=hues[1];
      rows[p]![6]=rows[p]![7]=hues[2];rows[p]![24]=rows[p]![25]=hues[3];
    }
    for(const [x,y,ink] of [[12,8,hues[0]],[16,20,hues[1]]] as const){
      for(let dy=0;dy<4;dy++)rows[y+dy]!.fill(ink,x,x+4);
      rows[y+1]![x+1]=attached?0:5;
    }
    for(const [i,[cx,cy]] of [[15,2],[15,29],[2,15],[29,15]].entries())
      for(let y=-2;y<=2;y++)for(let x=-2;x<=2;x++)
        if(Number(Math.abs(x)===2)+Number(Math.abs(y)===2)===1)rows[cy!+y]![cx!+x]=hues[i]!;
    for(let y=27;y<=30;y++)for(let x=27;x<=31;x++)
      if(x===27||x===31||y===30)rows[y]![x]=attached?0:2;
    if(attached)rows[28]![29]=14;
    return rows;
  };
  const directions=['ACTION1','ACTION2','ACTION3','ACTION4'];
  const inputs=[...directions,'ACTION5'].map(action_ref=>({action_ref,data:{}}));
  const observe=(rows:number[][],revision:number)=>measureNativeObservation({frame_rows:rows,frame_hash:String(revision),
    level:1,levels_completed:0,available_action_refs:inputs.map(x=>x.action_ref),state:'NOT_FINISHED'},revision);
  const first=render(false),second=render(true),before=await observe(first,1),after=await observe(second,2);
  const prior=before.observation_ref.replace(':revision:1:',':revision:0:');
  const family=createSicSettleMatchingEdges();
  family.restore!({memory:{wins:2,fit:hues.join(','),blockedEpoch:null,switchVerifiedAt:1,
    switchRefs:{attach:{input:'ACTION5',refs:[prior,prior]},release:{input:'ACTION5',refs:[prior,prior]}},
    controls:Object.fromEntries(directions.map((input,direction)=>[input,{direction,refs:[prior,prior]}]))}});
  const proposal=await family.propose(before,first,inputs,12);
  assert.ok(proposal);assert.equal(proposal.actions[0]!.action_ref,'ACTION5');
  assert.equal((await family.after(proposal,0,before,after,first,second)).matched,true);
  const result=await family.record(before,after,proposal.actions[0]!,first,second,proposal,0,[second]);
  assert.ok(result.resolutionObservation,'the native runtime only carries resolutionObservation');
  const facts=readMatchingEdgesReturn(result.resolutionObservation,before.observation_ref,after.observation_ref);
  assert.ok(facts);assert.equal(facts.attachmentEnabled,true);assert.equal(facts.contacts,2);
  assert.equal(readMatchingEdgesReturn(result.resolutionObservation,before.observation_ref,before.observation_ref),undefined);
});
function facts(shift = 0, remap = false): MatchingEdgesChoiceFacts {
  const ink = (n: number) => remap ? ({8:11,11:9,14:8,9:14} as Record<number,number>)[n]! : n;
  const before = [[10,11,9],[8,0,8],[0,0,14],[9,11,11],[1,11,11],[11,0,8],[0,1,14],[11,2,9]]
    .map(([x,y,color]) => ({x:x!,y:y!,ink:ink(color!)}));
  const after = before.map((p,index) => index ? p : {...p,x:11});
  return { kind:'slide',input:'ACTION4',direction:3,known:true,attached:true,
    beforeContacts:7,afterContacts:8,fixed:7,moved:1,total:8,remaining:1,refuted:[],
    before,after,blockers:[],edges:[8,11,14,9].map(ink),omissionContacts:7,finalContacts:8,conditionalSwitch:false,
    nextContact:{ink:ink(9),side:3,inMoves:1,point:[11,11],index:0},
    grid:{x:8+shift,y:8+shift,pitch:4,rows:12,cols:12,edges:[8,11,14,9].map(ink)}};
}

test('the final slide names its actual piece, target edge and preserved contacts under translation and recoloring', () => {
  for (const [shift, remap] of [[0,false],[5,true]] as const) {
    const f=facts(shift,remap), raw=matchingEdgesChoiceRationale(f,[beforeRef]);
    const captured=captureChoiceRationale(raw,{observationRef:beforeRef,sequence:79,level:6,stepIndex:0});
    assert.ok(captured);
    const why=renderSentence(captured.clause,colors), expected=renderSentence(captured.expected!,colors);
    assert.ok(why.includes(`pixel (${49+shift}, ${53+shift})`));
    assert.ok(why.includes(`pixel (${53+shift}, ${53+shift})`));
    assert.match(why,remap?/green rightmost edge/:/blue rightmost edge/);
    assert.match(why,/7 matching contacts/);
    assert.match(expected,/all 8 pieces touch the matching edges/);
    assert.match(expected,/7 earlier contacts stay in place/);
    const result=matchingEdgesReturnFacts(f,beforeRef,afterRef,{pieces:f.after,attached:true},true,2,6);
    assert.equal(readMatchingEdgesReturn(result,beforeRef,afterRef),result);
    const text=renderSentence(composeMatchingEdgesReturn(result),colors);
    assert.match(text,/frame 3/);
    assert.match(text,/7 earlier contacts stayed in place/);
    assert.match(text,/All 8 pieces touch/);
    assert.match(text,/completed level 6/);
  }
});

test('official progress without the captured physical return cannot certify eight matching contacts', () => {
  const f=facts();
  const noFrame=matchingEdgesReturnFacts(f,beforeRef,afterRef,null,false,null,6);
  assert.equal(noFrame.observed,'unverified_completion');
  const text=renderSentence(composeMatchingEdgesReturn(noFrame));
  assert.match(text,/matching contacts remain unconfirmed/);
  assert.match(text,/completed level 6/);
  assert.doesNotMatch(text,/8 pieces touch|moved/);
  const falselyLabeled={...noFrame,observed:'matched_positions'};
  assert.equal(readMatchingEdgesReturn(falselyLabeled,beforeRef,afterRef),undefined);
});

test('a mismatched position and released attachment remain distinct from a preserved contact', () => {
  const f=facts();
  const mismatch=matchingEdgesReturnFacts(f,beforeRef,afterRef,{pieces:f.before,attached:true},false,null,null);
  assert.equal(mismatch.observed,'contradicted');
  assert.match(renderSentence(composeMatchingEdgesReturn(mismatch)),/did not verify the projected positions/);
  assert.doesNotMatch(renderSentence(composeMatchingEdgesReturn(mismatch)),/contacts stayed/);
  const released={...f,kind:'release' as const,attached:false};
  const result=matchingEdgesReturnFacts(released,beforeRef,afterRef,{pieces:released.after,attached:false},true,null,null);
  assert.equal(result.preservedContacts,null);
  assert.match(renderSentence(composeMatchingEdgesReturn(result)),/released the attachment/);
  assert.doesNotMatch(renderSentence(composeMatchingEdgesReturn(result)),/contacts stayed/);
});

test('return parsing rejects altered counts, missing positions and foreign proofs', () => {
  const f=facts();
  const valid=matchingEdgesReturnFacts(f,beforeRef,afterRef,{pieces:f.after,attached:true},true,2,6);
  assert.equal(readMatchingEdgesReturn({...valid,contacts:7},beforeRef,afterRef),undefined);
  assert.equal(readMatchingEdgesReturn({...valid,preservedContacts:8},beforeRef,afterRef),undefined);
  assert.equal(readMatchingEdgesReturn({...valid,positions:[]},beforeRef,afterRef),undefined);
  assert.equal(readMatchingEdgesReturn({...valid,frameIndex:NaN},beforeRef,afterRef),undefined);
  assert.equal(readMatchingEdgesReturn({...valid,choice:{...f,grid:null}},beforeRef,afterRef),undefined);
  assert.equal(readMatchingEdgesReturn(valid,beforeRef,'foreign:epoch:6:revision:81:frame:1234abcd'),undefined);
});
