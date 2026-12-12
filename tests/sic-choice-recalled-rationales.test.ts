import assert from 'node:assert/strict';
import test from 'node:test';
import { serviceRecallRationale, outletRecallRationale, catalogueRecallRationale, compartmentRecallRationale, displayRecallRationale,
  type ServiceRecallFacts, type OutletRecallFacts, type CatalogueRecallFacts, type CompartmentRecallFacts, type DisplayRecallFacts } from '../src/sic/choice-recalled-rationales.ts';
import { captureChoiceRationale, type ChoiceRationale } from '../src/sic/choice-rationale.ts';
import { resolutionSentence } from '../src/sic/resolution-language-en.ts';

const earlier='recalled-choice:epoch:1:revision:2:frame:abcdef02';
const current='recalled-choice:epoch:2:revision:15:frame:abcdef15';
const evidence=[current,earlier];
function rendered(choice:ChoiceRationale){
  const captured=captureChoiceRationale(choice,{observationRef:current,sequence:15,level:2,stepIndex:0});
  assert.ok(captured,'The facts and their sources exist before the command is issued');
  const text=resolutionSentence(captured.clause,[],captured);assert.ok(text);return {text,choice:captured};
}
const service:ServiceRecallFacts={selecting:true,selected:0,jobs:[
  {material:3,input:3,kind:'displayed_receiver',selected:false,direct:1,compatible:1},
  {material:7,input:7,output:4,kind:'displayed_rewrite',selected:true,direct:0,compatible:1},
]};
const outlet:OutletRecallFacts={filled:18,outlet:true,release:true,box:[10,2,15,12],knownOutlet:[10,2,15,12],rank:5,directional:true,
  candidates:[{box:[10,2,15,12],filled:18,outlet:true,rank:5,order:2},{box:[2,2,6,12],filled:4,outlet:false,rank:1,order:1}],
  examined:[{box:[10,2,15,12],admitted:true}]};
const catalogue:CatalogueRecallFacts={visited:1,total:4,distance:1,ties:2,factor:0,from:0,to:1,cycle:[3,8],known:false,
  current:[3,7],expected:[8,7],target:[8,7]};
const compartment:CompartmentRecallFacts={phase:'feed',areas:[4,5],reference:16,gate:[8,12],rooms:[0,1],food:3,grower:8,
  feeding:[{participants:2,resources:3,links:1,score:6},{participants:1,resources:4,links:1,score:4}]};
const display:DisplayRecallFacts={period:3,offset:1,fromRight:true,reversed:false,preferred:true,index:4,distance:0,
  controls:[0,1,0,0,0],receivers:[2,2,5,2,2],wanted:true,
  options:[{index:4,preferred:true,distance:0},{index:1,preferred:true,distance:3},{index:3,preferred:false,distance:1}]};

test('a service preparation explains the direct match or the conversion that makes reception possible',()=>{
  const direct=rendered(serviceRecallRationale(service,evidence));
  const rewrite=rendered(serviceRecallRationale({...service,selected:1},evidence));
  assert.match(direct.text,/material matches 1 displayed receiver.*application requires the selection/i);
  assert.match(rewrite.text,/material does not match.*rewrite may supply.*to match/i);
  assert.doesNotMatch(direct.text,/may supply/);
  assert.deepEqual((rewrite.choice.facts.jobs as unknown[])[1],service.jobs[1]);
});

test('application follows complete preparation and retains earlier success as support for a fresh check',()=>{
  const unprepared=rendered(serviceRecallRationale(service,evidence));
  const prepared=rendered(serviceRecallRationale({...service,selecting:false,selected:undefined,
    jobs:service.jobs.map(job=>({...job,selected:true}))},evidence));
  assert.match(prepared.text,/both selected activities match.*earlier application completed the level.*check whether/i);
  assert.doesNotMatch(unprepared.text,/earlier application completed/);
  assert.notEqual(prepared.choice.criterion,unprepared.choice.criterion);
});

test('outlet reuse distinguishes retained scoring evidence from an empty marked experiment',()=>{
  const scoring=rendered(outletRecallRationale(outlet,evidence));
  const empty=rendered(outletRecallRationale({...outlet,filled:0,outlet:false,release:false,rank:0},evidence));
  assert.match(scoring.text,/18 material pixels occupy.*same outlet produced the official progress.*matches the recorded pattern/);
  assert.match(empty.text,/marked compartment.*lacks the material.*check whether/i);
  assert.doesNotMatch(empty.text,/produced|matches the recorded pattern/);
  assert.notEqual(scoring.choice.criterion,empty.choice.criterion);
});

test('an unmatched remembered outlet control explains selection of another ready compartment',()=>{
  const ready=rendered(outletRecallRationale({...outlet,filled:4,outlet:false,release:false,rank:1,box:[2,2,6,12],
    examined:[{box:outlet.box,admitted:false},{box:[2,2,6,12],admitted:true}]},evidence));
  assert.match(ready.text,/contains 4 material pixels.*filled compartments rank before.*1 earlier candidate does not satisfy.*matching control/);
  assert.doesNotMatch(ready.text,/same outlet produced/);
  assert.equal((ready.choice.facts.examined as unknown[]).length,2);
});

test('outlet ties name the retained directional comparison instead of an invented cost',()=>{
  const tied={...outlet,outlet:false,release:false,rank:1,candidates:[
    {box:[10,2,15,12] as const,filled:18,outlet:false,rank:1,order:2},
    {box:[2,2,6,12] as const,filled:4,outlet:false,rank:1,order:1}]};
  const directional=rendered(outletRecallRationale(tied,evidence));
  const board=rendered(outletRecallRationale({...tied,directional:false},evidence));
  assert.match(directional.text,/order of the direction of the measured outlet resolves the tie of 2 compartments/);
  assert.match(board.text,/column-then-row order resolves/);
  assert.doesNotMatch(directional.text,/minimiz|shortest/);
});

test('catalogue routing explains missing visits, actual click distance and an unresolved cycle',()=>{
  const trial=rendered(catalogueRecallRationale(catalogue,evidence));
  const known=rendered(catalogueRecallRationale({...catalogue,visited:2,distance:2,ties:1,known:true},evidence));
  assert.match(trial.text,/3 of 4 unvisited cards lack.*1 click.*minimizes.*rightward order.*check whether/i);
  assert.match(known.text,/2 of 4 unvisited cards lack.*2 clicks.*earlier returns supported/i);
  assert.doesNotMatch(known.text,/tie|check whether/);
  assert.notEqual(trial.choice.criterion,known.choice.criterion);
});

test('feeding records the compared participants and resources while protecting the larger reference',()=>{
  const first=rendered(compartmentRecallRationale(compartment,evidence));
  const changed=rendered(compartmentRecallRationale({...compartment,feeding:[{participants:1,resources:5,links:2,score:5}]},evidence));
  assert.match(first.text,/can connect 2 small pieces and 3 resources.*score of this passage exceeds.*1 small piece and 4 resources.*keeps the reference outside the group/);
  assert.match(changed.text,/can connect 1 piece and 5 resources.*among 1 compared passage/);
  assert.notEqual(first.text,changed.text);
});

test('growth stops being a preparation when the measured area reaches the isolated reference',()=>{
  const growing=rendered(compartmentRecallRationale({...compartment,phase:'grow'},evidence));
  const ready=rendered(compartmentRecallRationale({...compartment,phase:'connect',areas:[16,16]},evidence));
  const larger=rendered(compartmentRecallRationale({...compartment,phase:'connect',areas:[20,20]},evidence));
  assert.match(growing.text,/largest piece covers 5 pixels and the reference covers 16 pixels.*allows 1 additional turn.*check whether.*size.*increases/i);
  assert.match(ready.text,/Each piece covers 16 pixels.*connect 2 compartments to test the encounter/i);
  assert.ok(ready.choice.expected);
  assert.match(resolutionSentence(ready.choice.expected,[],ready.choice)!,/opens and.*share a compartment/);
  assert.match(larger.text,/20 pixels exceed 16 pixels/);
  assert.notEqual(growing.choice.criterion,ready.choice.criterion);
});

test('matching occupants justify testing the encounter but do not invent a resulting change',()=>{
  const encounter=rendered(compartmentRecallRationale({...compartment,phase:'encounter',areas:[16,16]},evidence));
  const growth=rendered(compartmentRecallRationale({...compartment,phase:'grow'},evidence));
  assert.match(encounter.text,/shape of the piece matches the shape of the reference.*check whether the encounter changes/i);
  assert.doesNotMatch(encounter.text,/changed|completed|allows/);
  assert.notEqual(encounter.text,growth.text);
});

test('display revalidation preserves an earlier spacing rule but selects by the current distinct indicator',()=>{
  const mismatch=rendered(displayRecallRationale(display,evidence));
  const experiment=rendered(displayRecallRationale({...display,preferred:false,index:3,distance:1,reversed:true},evidence));
  assert.match(mismatch.text,/successful return supported.*3 positions.*current setting differs.*minimizes the distance.*among 2 eligible controls/);
  assert.match(experiment.text,/reflection preserves.*check whether the untried setting changes.*among 1 eligible control/i);
  assert.doesNotMatch(mismatch.text,/check whether|reflection/);
  assert.notEqual(mismatch.text,experiment.text);
});

test('equally near display controls expose the actual right-to-left tiebreak only when it applies',()=>{
  const untied=rendered(displayRecallRationale(display,evidence));
  const tied=rendered(displayRecallRationale({...display,options:[...display.options,{index:2,preferred:true,distance:0}]},evidence));
  assert.doesNotMatch(untied.text,/resolves the tie/);
  assert.match(tied.text,/leftward order resolves the tie/);
});

test('recalled explanations reject a later observation and preserve detached decision facts',()=>{
  const choice=serviceRecallRationale(service,evidence), original=structuredClone(choice.facts);
  const captured=rendered(choice).choice;
  service.jobs[0]!.material=15;
  assert.deepEqual(captured.facts,original);
  service.jobs[0]!.material=3;
  const future='recalled-choice:epoch:2:revision:16:frame:abcdef16';
  assert.equal(captureChoiceRationale(serviceRecallRationale(service,[future]),{observationRef:current,sequence:15,level:2,stepIndex:0}),undefined);
});
