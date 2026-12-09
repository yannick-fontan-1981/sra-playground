import assert from 'node:assert/strict';
import test from 'node:test';
import { deliveryChoiceRationale,contactChoiceRationale,crossingChoiceRationale,receptionChoiceRationale,
  type DeliveryChoiceFacts,type ContactChoiceFacts,type CrossingChoiceFacts,type ReceptionChoiceFacts } from '../src/sic/choice-delivery-rationales.ts';
import {captureChoiceRationale,type ChoiceRationale} from '../src/sic/choice-rationale.ts';
import {resolutionSentence} from '../src/sic/resolution-language-en.ts';
const before='delivery-choice:epoch:1:revision:2:frame:abcdef01',current='delivery-choice:epoch:1:revision:8:frame:abcdef08';
const evidence=[current,before];
function rendered(choice:ChoiceRationale){
  const capture=captureChoiceRationale(choice,{observationRef:current,sequence:8,level:1,stepIndex:0});
  assert.ok(capture,'Every constructor supplies a finite typed pre-command certificate');
  const text=resolutionSentence(capture.clause,[],capture);assert.ok(text);return {text,choice:capture};
}
const delivery:DeliveryChoiceFacts={command:'ACTION4',intent:'motion',index:0,pose:[1,2],face:[1,0],held:null,
  targets:[[7,2]],pending:[[7,2]],measured:true,knownInteraction:true,invitation:false};
const contact:ContactChoiceFacts={phase:'order_components_by_contact',command:'ACTION4',index:0,remaining:4,order:['a','b','c'],
  measured:['ACTION4'],prefixBefore:1,prefixAfter:1,predicted:true,moved:0,rootBefore:[0,2,3,5],rootAfter:[0,2,3,5],
  reachBefore:5,reachAfter:6,guides:0,receivers:false,counterexample:[],transferred:[],probeOrder:['ACTION1','ACTION4'],rejectedPhases:[]};
const crossing:CrossingChoiceFacts={command:'ACTION1',axis:0,lane:1,cell:[2,1],color:7,desired:7,selecting:false,measured:false,
  progress:2,length:5,order:['ACTION1','ACTION2'],tried:[],preferred:[],contrary:[]};
const reception:ReceptionChoiceFacts={command:'ACTION4',actor:[1,2],kind:'trial',direction:[1,0],measured:false,
  target:{pos:[3,2],color:7},receiver:{pos:[7,2],color:8}};

test('complete delivery retains real cost comparisons and distinguishes board-order from facing ties',()=>{
  const route={part:[3,2] as const,receiver:[7,2] as const,approach:[2,2] as const,actions:8,count:2,
    alternatives:[{part:[4,2] as const,receiver:[7,2] as const,approach:[3,2] as const,actions:8}]};
  const part=rendered(deliveryChoiceRationale({...delivery,delivery:route},evidence));
  const facing=rendered(deliveryChoiceRationale({...delivery,delivery:{...route,alternatives:[{...route,approach:[3,1]}]}},evidence));
  assert.match(part.text,/minimizes.*command.*column-then-row order resolves the tie.*attachment requires/);
  assert.match(facing.text,/order of the orientations resolves the tie/);
  const unique=rendered(deliveryChoiceRationale({...delivery,delivery:{...route,count:1,alternatives:[]}},evidence));
  assert.doesNotMatch(unique.text,/minimizes|tie/);
  assert.equal((part.choice.facts.delivery as any).actions,8);
});

test('release at a receiver and staging for another carrier expose different prerequisites',()=>{
  const released=rendered(deliveryChoiceRationale({...delivery,intent:'release',held:[7,2],delivery:{part:[7,2],receiver:[7,2],approach:null,actions:1,count:1,alternatives:[]}},evidence));
  const handoff=rendered(deliveryChoiceRationale({...delivery,transfer:{part:[3,2],contact:[2,2],landing:[5,2],handoff:true,moves:3,count:2,alternatives:[]}},evidence));
  assert.match(released.text,/cargo occupies the receiver.*check whether.*stays.*after the detachment/i);
  assert.match(handoff.text,/delivery of the other carrier requires.*attachment requires/);
  assert.notEqual(released.choice.criterion,handoff.choice.criterion);
});

test('rendezvous waiting keeps the bounded hypothesis and time-to-contact changes the preparation',()=>{
  const waiting=rendered(deliveryChoiceRationale({...delivery,rendezvous:{carrier:[4,2],contact:[3,2],part:[5,2],turn:1,limit:2}},evidence));
  assert.match(waiting.text,/check whether the other carrier reaches.*1 waiting turn is at most 2 allowed turns/i);
  const soon=rendered(deliveryChoiceRationale({...delivery,goal:[4,2],interceptApproach:{stance:[3,2],forecastTurns:1}},evidence));
  const later=rendered(deliveryChoiceRationale({...delivery,goal:[4,2],interceptApproach:{stance:[3,2],forecastTurns:3}},evidence));
  assert.match(soon.text,/predict.*after 1 turn/);assert.match(later.text,/after 3 turns/);
  assert.doesNotMatch(soon.text,/carrier reached/);
});

test('space for another delivery uses the actual distance ranking, while a stationary wait retains uncertainty',()=>{
  const wait={moves:true,reserved:[{box:[5,2] as const,sources:[before]}],source:'reserved' as const,waits:1,stalled:0,
    room:{distance:5,alternatives:[{command:'ACTION3',distance:2}]}};
  const room=rendered(deliveryChoiceRationale({...delivery,wait},evidence));
  const still=rendered(deliveryChoiceRationale({...delivery,wait:{...wait,moves:false,room:undefined}},evidence));
  assert.match(room.text,/maximizes.*distance.*leaves 5 cells/);
  assert.doesNotMatch(still.text,/maximizes/);assert.match(still.text,/check whether the other carrier advances/i);
  const revised=rendered(deliveryChoiceRationale({...delivery,wait,revision:{observationRef:before,cause:'cargo',expected:[4,2],actual:null}},evidence));
  assert.match(revised.text,/earlier return contradicted the projected attachment/);
});

test('an invitation, a carried offset and a new free contact position remain distinct questions',()=>{
  const invite=rendered(deliveryChoiceRationale({...delivery,intent:'attach',goal:[2,2],invitation:true},evidence));
  const loaded=rendered(deliveryChoiceRationale({...delivery,held:[2,2],measured:false},evidence));
  const next=rendered(deliveryChoiceRationale({...delivery,selection:{kind:'interception',mode:'free_space',rank:-1,alternatives:[],tried:['ACTION5']},prediction:{pose:[1,3],face:[0,1],cargo:null}},evidence));
  assert.match(invite.text,/border.*changed.*check whether.*attaches/i);
  assert.match(loaded.text,/check whether.*preserves the offset/i);
  assert.match(next.text,/lacks the untested approach.*free cell.*allows the new arrangement/);
});

test('contact calibration names the unanswered support question rather than asserting movement',()=>{
  const calibration=rendered(contactChoiceRationale({...contact,predicted:false},evidence));
  const crossed=rendered(contactChoiceRationale({...contact,predicted:false,crossed:{axis:1,select:false,knownSelection:false,active:null,possible:2,progressBefore:[],progressAfter:[]}},evidence));
  assert.match(calibration.text,/lacks the measured effect.*check whether.*changes/i);
  assert.match(crossed.text,/2 feasible landings.*identifies the active support/);
  assert.notEqual(calibration.choice.criterion,crossed.choice.criterion);
});

test('a selected support is hypothetical until its highlighting change was observed',()=>{
  const crossed={axis:1 as const,select:true,knownSelection:false,active:0,possible:1,progressBefore:[],progressAfter:[]};
  const trial=rendered(contactChoiceRationale({...contact,crossed},evidence));
  const known=rendered(contactChoiceRationale({...contact,crossed:{...crossed,knownSelection:true}},evidence));
  assert.match(trial.text,/next contact requires.*vertical support.*check whether/i);
  assert.match(known.text,/same selection changed the highlights/);
  assert.doesNotMatch(trial.text,/selection changed/);
});

test('a contact which gains a prefix and one which releases it express opposite consequences',()=>{
  const gains=rendered(contactChoiceRationale({...contact,prefixAfter:3},evidence));
  const clears=rendered(contactChoiceRationale({...contact,prefixBefore:3,prefixAfter:1,phase:'revise_contact_chain',counterexample:[before]},evidence));
  assert.match(gains.text,/extends the matching prefix from 1 piece to 3 pieces/);
  assert.match(clears.text,/observed contact contradicted.*removes 2 current matches.*can restore/);
  assert.notEqual(gains.choice.criterion,clears.choice.criterion);
});

test('an intermediate support preparation points to the next contact in the retained route',()=>{
  const first=rendered(contactChoiceRationale({...contact,nextContact:{after:2,moved:3,root:[0,2,3,5],reach:12}},evidence));
  const second=rendered(contactChoiceRationale({...contact,nextContact:{after:4,moved:1,root:[0,8,3,11],reach:6}},evidence));
  assert.match(first.text,/later contact of 3 pieces requires.*2 commands before the next contact/);
  assert.match(second.text,/later contact of 1 piece requires.*4 commands/);
});

test('the crossing experiment changes when its first color is already in place',()=>{
  const experiment={cell:[2,1] as const,peerReady:false,peerColor:8,other:[3,3] as const};
  const setup=rendered(crossingChoiceRationale({...crossing,selecting:true,experiment},evidence));
  const ready=rendered(crossingChoiceRationale({...crossing,selecting:true,experiment:{...experiment,peerReady:true}},evidence));
  assert.match(setup.text,/different colors.*comparison requires the first contribution/);
  assert.match(ready.text,/color.*occupies.*check whether the crossing preserves/i);
  assert.doesNotMatch(ready.text,/first contribution/);
});

test('the same crossing input retains a known color owner only after an earlier pair return',()=>{
  const interaction={peerColor:8,command:'ACTION3',expected:7,known:false};
  const trial=rendered(crossingChoiceRationale({...crossing,interaction},evidence));
  const known=rendered(crossingChoiceRationale({...crossing,interaction:{...interaction,known:true,owner:0}},evidence));
  assert.match(trial.text,/check whether Up preserves/i);
  assert.match(known.text,/measured pair.*preserved/);
  assert.notEqual(trial.choice.criterion,known.choice.criterion);
  const measured=rendered(crossingChoiceRationale({...crossing,measured:true},evidence));
  assert.match(measured.text,/Up advanced/);assert.doesNotMatch(rendered(crossingChoiceRationale(crossing,evidence)).text,/advanced/);
});

test('a swatch supplying cells and a swatch whose peers supply them have different explanations',()=>{
  const own=rendered(crossingChoiceRationale({...crossing,selecting:true,swatch:{supplied:[[2,1],[3,1]],original:8,selected:7,changes:2}},evidence));
  const peers=rendered(crossingChoiceRationale({...crossing,selecting:true,swatch:{supplied:[],original:8,selected:8,changes:0}},evidence));
  assert.match(own.text,/supplies 2 matching cells/);assert.match(peers.text,/other lines supply the reference colors/);
});

test('receiver trials and measured directions differ in certainty',()=>{
  const trial=rendered(receptionChoiceRationale(reception,evidence));
  const known=rendered(receptionChoiceRationale({...reception,kind:'route',measured:true},evidence));
  assert.match(trial.text,/check whether Right produces the required displacement/i);
  assert.match(known.text,/Right produced the required displacement/);
  const follow=rendered(receptionChoiceRationale({...reception,kind:'follow'},evidence));
  const beam=rendered(receptionChoiceRationale({...reception,kind:'continue',distance:4,beamEvidence:before},evidence));
  assert.match(follow.text,/beside the actor.*does not occupy the beam.*check whether/i);
  assert.match(beam.text,/beam moved.*4 cells.*check whether the beam repeats/i);
});

test('orientation compares the actual alignment and exposes a retained-order tie',()=>{
  const aimed:ReceptionChoiceFacts={...reception,kind:'dial',command:'ACTION6',dial:{point:[10,1],vector:[1,0]},score:2,alternatives:[{vector:[1,1],score:1.5}]};
  const unique=rendered(receptionChoiceRationale(aimed,evidence));
  const tied=rendered(receptionChoiceRationale({...aimed,alternatives:[{vector:[1,-1],score:2}]},evidence));
  assert.match(unique.text,/color.*differs.*ranks first by the alignment.*check whether/i);
  assert.doesNotMatch(unique.text,/tie/);assert.match(tied.text,/retained order resolves the tie/);
  const far=rendered(receptionChoiceRationale({...reception,kind:'orient',distance:5},evidence));
  const near=rendered(receptionChoiceRationale({...reception,kind:'orient',distance:1},evidence));
  assert.match(far.text,/5 cells/);assert.match(near.text,/1 cell/);
});

test('exposure preparation, a new match and a temporarily lost match give distinct reasons',()=>{
  const exposure={filledBefore:1,filledAfter:1,total:2,newMatches:[],lostMatches:[],moved:[[4,2] as const],recolored:[],
    next:{after:3,matches:[[7,2] as const]},restoresAll:true,beforeFacing:1,afterFacing:1,beforeActor:[1,2] as const,afterActor:[2,2] as const};
  const setup=rendered(receptionChoiceRationale({...reception,kind:'exposure',exposure},evidence));
  const gained=rendered(receptionChoiceRationale({...reception,kind:'exposure',exposure:{...exposure,newMatches:[[7,2]],filledAfter:2}},evidence));
  const cleared=rendered(receptionChoiceRationale({...reception,kind:'exposure',exposure:{...exposure,lostMatches:[[3,3]],filledAfter:0,continuedFrom:before}},evidence));
  assert.match(setup.text,/later match requires.*3 commands before the next match/);
  assert.match(gained.text,/matches the position and the color for 1 receiver/);
  assert.match(cleared.text,/earlier return confirmed.*removes 1 current match.*can restore 2 required matches/);
  assert.equal(new Set([setup.choice.criterion,gained.choice.criterion,cleared.choice.criterion]).size,3);
});
