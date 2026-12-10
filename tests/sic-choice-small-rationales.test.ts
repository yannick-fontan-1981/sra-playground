import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { pointReachChoice, gaugeChoice, pairedOrientationChoice, cursorReuseChoice } from '../src/sic/choice-small-rationales.ts';
import { operandCompositionChoice } from '../src/sic/choice-composition-rationales.ts';
import { captureChoiceRationale, type ChoiceRationale } from '../src/sic/choice-rationale.ts';
import { resolutionSentence } from '../src/sic/resolution-language-en.ts';
import { measureNativeObservation, ObservedInputDomain } from '../src/logos-engine/v6-native-observer.ts';
import { NativeKnowledgeStore } from '../src/logos-engine/v6-knowledge-store.ts';
import { createSicVerifyPointAccess } from '../src/sic/point-reach.ts';
import { createSicVerifyGaugeEffect } from '../src/sic/marked-gauge.ts';
import { createSicPairedReorientation } from '../src/sic/paired-reorientation.ts';

const fixtures=JSON.parse(readFileSync(new URL('./fixtures/sic-choice-small-decisions.json',import.meta.url),'utf8'));
const current='small-choice:epoch:2:revision:8:frame:abcdef08', prior='small-choice:epoch:1:revision:3:frame:abcdef03';
function rendered(choice:ChoiceRationale,ref=current,level=2,index=0) {
  const captured=captureChoiceRationale(choice,{observationRef:ref,sequence:8,level,stepIndex:index});
  assert.ok(captured,JSON.stringify(choice));
  const why=resolutionSentence(captured.clause,[],captured);assert.ok(why);
  assert.notEqual(why,resolutionSentence(captured.goal,[],captured));
  assert.doesNotMatch(why,/unavailable|undefined|NaN/);return why;
}
const build=(row:any)=>row.kind==='point'?pointReachChoice(row.facts,row.evidence)
  :row.kind==='gauge'?gaugeChoice(row.facts,row.evidence)
  :row.kind==='orientation'?pairedOrientationChoice(row.facts,row.evidence)
  :row.kind==='cursor'?cursorReuseChoice(row.facts,row.evidence)
  :operandCompositionChoice(row.facts,row.evidence);
for(const row of fixtures.decisions)test(`real pre-command ${row.game} L${row.level} action ${row.sequence}: ${row.kind}`,()=>{
  assert.ok(rendered(build(row),row.ref,row.level,row.index));
});
for(const row of fixtures.native)test(`native source ${row.game} action ${row.sequence} retains the actual command and premises`,async()=>{
  const p=row.before,parts=/^(.*):epoch:(\d+):revision:(\d+):frame:(.+)$/.exec(row.ref)!;
  const observation=await measureNativeObservation({frame_rows:p.frame,frame_hash:parts[4]!,level:p.level,
    levels_completed:p.levelsCompleted,state:p.state,available_action_refs:p.availableActionIds.map((n:number)=>'ACTION'+n),palette:p.palette},Number(parts[3]),parts[1]);
  const family=row.kind==='point'?createSicVerifyPointAccess():row.kind==='gauge'?createSicVerifyGaugeEffect():createSicPairedReorientation();
  await family.attachPrograms?.(new NativeKnowledgeStore('small-source-test',parts[1]!));
  if(row.memory)family.restore(row.memory);
  const proposal=await family.propose(observation,p.frame,new ObservedInputDomain(4096).candidates(observation),row.actions.length);
  assert.ok(proposal);
  assert.deepEqual(proposal.actions,row.actions,'Capturing the criterion must preserve the selected commands');
  for(const [index,step] of proposal.steps!.entries()){
    const choice=step.resolutionExplanation!.choice!;assert.ok(choice);
    assert.ok(rendered(choice,row.ref,row.level,index));
  }
});
test('point movement remains a range experiment until a return measures its reach and cost',()=>{
  const row=fixtures.decisions.find((r:any)=>r.kind==='point');
  const unmeasured=pointReachChoice(row.facts,[current]);
  const measured=pointReachChoice({...row.facts,radius:8,cost:2},[current,prior]);
  assert.equal(unmeasured.criterion,'point.measure_range_and_cost');
  assert.match(rendered(unmeasured),/require a measurement/);
  assert.match(rendered(measured),/measured range limits/);
  assert.match(rendered(measured),/measured cost of 2 pixels/);
  assert.notEqual(rendered(unmeasured),rendered(measured));
});
test('the same gauge control moves from an ordered comparison to reuse after its actual positive increment',()=>{
  const row=fixtures.decisions.find((r:any)=>r.kind==='gauge');
  const unknown=gaugeChoice({...row.facts,alternatives:[],old:undefined},[current]);
  const known=gaugeChoice({...row.facts,old:{delta:3,evidence:prior},alternatives:[]},[current,prior]);
  assert.match(rendered(unknown),/2 untested controls/);
  assert.match(rendered(known),/earlier press increased.*3 pixels/);
  assert.notEqual(unknown.criterion,known.criterion);
  const last=gaugeChoice({...row.facts,old:undefined,untested:1,alternatives:[{delta:0,evidence:prior}]},[current]);
  assert.match(rendered(last),/other control did not increase/);
  assert.ok(last.evidence.includes(prior));
});
test('an orientation hypothesis is not promoted to a measured rotation by the projected final position',()=>{
  const row=fixtures.decisions.find((r:any)=>r.kind==='orientation'&&r.index===1);
  const guess=pairedOrientationChoice(row.facts,[current]);
  const known=pairedOrientationChoice({...row.facts,learned:true,measurement:{command:'ACTION4',clockwise:true,refs:[prior]}},[current,prior]);
  assert.match(rendered(guess),/may match/);assert.doesNotMatch(rendered(guess),/changed the orientation/);
  assert.match(rendered(known),/changed the orientation/);
  assert.match(rendered(known),/initial pair had opposite faces/);
});
test('multiple matching cursors require an identifying observation before unique-role reuse',()=>{
  const row=fixtures.decisions.find((r:any)=>r.kind==='cursor');
  const one=cursorReuseChoice({...row.facts,effect:{...row.facts.effect,evidence:[prior]}},[current,prior]);
  const two=cursorReuseChoice({...row.facts,unique:false,candidates:[{from:[1,1],to:[2,1]},{from:[6,3],to:[7,3]}],move:null,
    effect:{...row.facts.effect,evidence:[prior]}},[current,prior]);
  assert.match(rendered(one),/projected landing/);assert.match(rendered(two),/2 matching pieces/);
  assert.match(rendered(two),/can distinguish the active piece/);assert.notEqual(one.criterion,two.criterion);
});
