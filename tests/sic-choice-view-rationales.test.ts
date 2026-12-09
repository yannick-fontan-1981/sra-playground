import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { stableViewChoice, outlineChoiceRationale, periodicChoiceRationale, edgeChoiceRationale,
  type StableViewFacts, type OutlineChoiceFacts, type PeriodicChoiceFacts, type EdgeChoiceFacts } from '../src/sic/choice-view-rationales.ts';
import { captureChoiceRationale, type ChoiceRationale } from '../src/sic/choice-rationale.ts';
import { resolutionSentence } from '../src/sic/resolution-language-en.ts';
import { createSicOutlineService } from '../src/sic/outline-service.ts';
import { measureNativeObservation, ObservedInputDomain } from '../src/logos-engine/v6-native-observer.ts';

const prior='views:epoch:1:revision:3:frame:abcdef03', current='views:epoch:2:revision:14:frame:abcdef14';
const evidence=[current,prior];
function render(choice:ChoiceRationale){
  const captured=captureChoiceRationale(choice,{observationRef:current,sequence:14,level:2,stepIndex:0});
  assert.ok(captured,JSON.stringify(choice));
  const text=resolutionSentence(captured.clause,[],captured);assert.ok(text);return text;
}
const view:StableViewFacts={width:4,height:5,examined:140,window:null,repeat:false,command:'ACTION3',options:['ACTION3','ACTION4'],
  reference:[1,1,6,7],image:[8,1,30,25],checked:[{key:'a',matches:0,ref:prior}]};
const outline:OutlineChoiceFacts={strategy:'approach_framed_locus',input:'ACTION1',origin:[10,18,13,21],landing:[10,14,13,17],
  target:[26,6,29,9],locus:[6,6,9,9],bound:true,opened:false,turned:false,continuation:'ACTION1',marker:null,body:null,merged:false,index:0,
  selection:{basis:'continue_direction',beforeDistance:16,afterDistance:12,options:[
    {input:'ACTION1',landing:[10,14,13,17],distance:12,axisGap:8,continuation:true},
    {input:'ACTION3',landing:[6,18,9,21],distance:12,axisGap:12,continuation:false}]},priorities:[]};
const periodic:PeriodicChoiceFacts={strategy:'align_profile_sums',input:'ACTION4',selected:0,previousSelected:0,shifts:[1,0],gain:[1,2],
  profiles:[[2,5,1],[1,3,4]],totals:[3,8],targets:[6,6],predicted:[4,6],beforeGap:5,afterGap:2,routeLength:2,left:false,
  reverseConfirmed:false,conditionalReverse:false,directions:{ACTION3:-1,ACTION4:1},followUp:[],alternatives:[]};
const edges:EdgeChoiceFacts={kind:'slide',input:'ACTION4',direction:3,known:true,attached:true,beforeContacts:1,afterContacts:2,fixed:1,moved:2,
  total:3,remaining:2,refuted:[],before:[{x:1,y:0,ink:4}],after:[{x:4,y:0,ink:4}],blockers:[],edges:[4,7,2,9],
  omissionContacts:1,finalContacts:3,conditionalSwitch:false,nextContact:{ink:9,side:3,inMoves:1}};

test('a unique exact window and an unsuccessful search cause different choices',()=>{
  const absent=render(stableViewChoice(view,evidence));
  const present=render(stableViewChoice({...view,window:[10,5,13,9],checked:[...view.checked,{key:'b',matches:1,ref:current}]},evidence));
  assert.match(absent,/0 of 140 windows match.*first.*2 untried directions.*check whether/i);
  assert.match(present,/1 of 140 windows match.*check whether the selection.*satisfies.*level/i);
  assert.doesNotMatch(present,/untried directions|level completed/);
});
test('a verified view change preserves the sample and displaces a fixed-order trial',()=>{
  const trial=render(stableViewChoice(view,evidence));
  const repeated=render(stableViewChoice({...view,repeat:true,checked:[...view.checked,{key:'b',matches:0,ref:current}]},evidence));
  assert.match(repeated,/changed the view while.*sample.*remained unchanged.*2 searched views do not contain/i);
  assert.doesNotMatch(repeated,/ranks first/);assert.notEqual(trial,repeated);
});
test('outline motion remains a control experiment until a displacement is observed',()=>{
  const testReason=render(outlineChoiceRationale({...outline,strategy:'test_outline_motion',bound:false,continuation:null},evidence));
  const measured=render(outlineChoiceRationale(outline,evidence));
  const nominal=render(outlineChoiceRationale({...outline,input:'ACTION3',continuation:'ACTION1',selection:{...outline.selection!,basis:'minimum_axis_gap'}},evidence));
  assert.match(testReason,/dimensions.*match.*check whether.*moves the outline/i);
  assert.match(measured,/measured direction.*can move.*from 16 pixels to 12 pixels.*priority.*earlier direction/i);
  assert.match(nominal,/nominal direction.*may move.*minimizes the largest gap/i);
  assert.doesNotMatch(nominal,/measured direction/);
});
test('overlapping outlines make the continuation a contact experiment rather than another approach',()=>{
  const approach=render(outlineChoiceRationale(outline,evidence));
  const overlap=render(outlineChoiceRationale({...outline,strategy:'accompany_marked_body',opened:true,
    selection:{...outline.selection!,basis:'continue_past_match',beforeDistance:0,afterDistance:4}},evidence));
  assert.match(overlap,/2 outlines share the position.*check whether the continuation brings.*into the contact/i);
  assert.doesNotMatch(overlap,/minimizes|reduces/);assert.notEqual(approach,overlap);
});
test('operator tests distinguish an exact fit, an external turn marker and a merged contact',()=>{
  const fit=render(outlineChoiceRationale({...outline,strategy:'test_framed_operator',input:'ACTION5',landing:null},evidence));
  const turn=render(outlineChoiceRationale({...outline,strategy:'test_marker_turn',input:'ACTION5',landing:null,opened:true,
    marker:[9,1,12,4],body:[5,1,8,4]},evidence));
  const contact=render(outlineChoiceRationale({...outline,strategy:'verify_outline_contact',input:'ACTION5',landing:null,opened:true,merged:true},evidence));
  assert.match(fit,/controlled outline fits.*check whether.*opens/i);
  assert.match(turn,/mark occupies.*outside.*piece.*beside.*check whether/i);assert.doesNotMatch(turn,/mark left/);
  assert.match(contact,/form 1 shape.*opened the frame.*check whether/i);assert.doesNotMatch(fit,/opened the frame/);
});
test('a shared profile control is first an experiment and later a measured contributor',()=>{
  const unknown=render(periodicChoiceRationale({...periodic,strategy:'measure_collective_shift',input:'ACTION6',shifts:null,gain:null,afterGap:null,predicted:null,routeLength:undefined},evidence));
  const known=render(periodicChoiceRationale(periodic,evidence));
  assert.match(unknown,/2 gauges have.*5 pixels.*measured directions moved.*2 buttons match.*check whether.*may shift/i);
  assert.match(known,/earlier returns supported.*projects the gap of 2 pixels.*shortest route of 2 commands/i);
  assert.doesNotMatch(unknown,/shortest route|returns supported/);
});
test('a required profile selection explains which later shift becomes possible',()=>{
  const selected=render(periodicChoiceRationale({...periodic,strategy:'select_profile_for_residual',input:'ACTION6',selected:1,shifts:[0,0],afterGap:5},evidence));
  const shifted=render(periodicChoiceRationale(periodic,evidence));
  assert.match(selected,/selected profile differs.*following shift requires the selection/i);
  assert.doesNotMatch(shifted,/following shift requires the selection/);
});
test('an inverse shared shift stays conditional until its own returned effect is retained',()=>{
  const hypothesis=render(periodicChoiceRationale({...periodic,left:true,input:'ACTION6',shifts:[-1,-2],conditionalReverse:true},evidence));
  const confirmed=render(periodicChoiceRationale({...periodic,left:true,input:'ACTION6',shifts:[-1,-2],reverseConfirmed:true},evidence));
  assert.match(hypothesis,/rightmost button shifted.*check whether the leftmost button reverses.*forecast requires the hypothesis/i);
  assert.doesNotMatch(hypothesis,/earlier returns supported the shift/);
  assert.match(confirmed,/earlier returns supported.*shortest route/i);assert.doesNotMatch(confirmed,/check whether|hypothesis/);
});
test('a temporary gauge detour and an equal-length route expose their different comparison facts',()=>{
  const detour=render(periodicChoiceRationale({...periodic,afterGap:8,predicted:[1,9],alternatives:[{action:{action_ref:'ACTION3'},predicted:[2,7],routeLength:2,exhausted:false,equalLength:true}]},evidence));
  const improving=render(periodicChoiceRationale(periodic,evidence));
  assert.match(detour,/projects the gap of 8 pixels.*current step may increase.*enable.*shortest route.*search resolves the tie/i);
  assert.doesNotMatch(improving,/may increase|resolves the tie/);
});
test('an edge slide states the new contacts, preserved contacts and causal omission check',()=>{
  const contact=render(edgeChoiceRationale(edges,evidence));
  const preparation=render(edgeChoiceRationale({...edges,afterContacts:1,nextContact:{ink:9,side:3,inMoves:2},omissionContacts:0},evidence));
  assert.match(contact,/modeled gravity.*moves 2 pieces.*preserves 1 matching contact.*projects 1 new contact/i);
  assert.match(preparation,/projects 0 of 3 matching contacts without the current step.*shortest route of 2 commands/i);
  assert.doesNotMatch(preparation,/new contact/);assert.notEqual(contact,preparation);
});
test('attachment and release retain their uncertainty before the specific switch effect is measured',()=>{
  for(const kind of ['attach','release'] as const){
    const trial=render(edgeChoiceRationale({...edges,kind,input:'ACTION5',direction:null,known:false,conditionalSwitch:true},evidence));
    const measured=render(edgeChoiceRationale({...edges,kind,input:'ACTION5',direction:null,known:true},evidence));
    assert.match(trial,/check whether.*forecast requires the hypothesis/i);
    assert.match(measured,/measured.*can/);assert.doesNotMatch(measured,/check whether|hypothesis/);
  }
});
test('refuted transitions remain an explicit constraint of a revised gravity route',()=>{
  const original=render(edgeChoiceRationale(edges,evidence));
  const revised=render(edgeChoiceRationale({...edges,refuted:['state-a/ACTION5','state-b/ACTION3']},evidence));
  assert.match(revised,/search excludes 2 refuted transitions/);assert.doesNotMatch(original,/refuted/);
});
test('all four source constructions reject hindsight evidence',()=>{
  const future='views:epoch:2:revision:15:frame:abcdef15';
  for(const choice of [stableViewChoice(view,[future]),outlineChoiceRationale(outline,[future]),periodicChoiceRationale(periodic,[future]),edgeChoiceRationale(edges,[future])]){
    assert.equal(captureChoiceRationale(choice,{observationRef:current,sequence:14,level:2,stepIndex:0}),undefined);
  }
});

const source=JSON.parse(readFileSync(new URL('./fixtures/sic-choice-outline-decisions.json',import.meta.url),'utf8'));
for(const row of source.cases.filter((value:any)=>value.index===0))test(`real pre-command outline ${row.game} L${row.level} action ${row.sequence} preserves its selected command`,async()=>{
  const parts=/^(.*):epoch:(\d+):revision:(\d+):frame:(.+)$/.exec(row.ref)!;
  const before=row.before;
  const observation=await measureNativeObservation({frame_rows:before.frame,frame_hash:parts[4],level:before.level,
    levels_completed:before.levelsCompleted,state:before.state,available_action_refs:before.availableActionIds.map((id:number)=>'ACTION'+id),palette:before.palette},Number(parts[3]),parts[1]);
  const family=createSicOutlineService();family.restore!({state:row.state});
  const proposal=await family.propose(observation,before.frame,new ObservedInputDomain(4096).candidates(observation),row.actions.length);
  assert.ok(proposal);assert.deepEqual(proposal.actions,row.actions);
  for(const [index,step] of proposal.steps!.entries()){
    const choice=captureChoiceRationale(step.resolutionExplanation!.choice,{observationRef:row.ref,sequence:row.sequence,level:row.level,stepIndex:index});
    assert.ok(choice);assert.ok(resolutionSentence(choice.clause,before.palette,choice));
  }
});
