import assert from 'node:assert/strict';
import test from 'node:test';
import {channelChoiceRationale,supportChoiceRationale,carryChoiceRationale,gridChoiceRationale,
  type ChannelChoiceFacts,type SupportChoiceFacts,type CarryChoiceFacts,type GridChoiceFacts} from '../src/sic/choice-navigation-rationales.ts';
import {captureChoiceRationale,type ChoiceRationale} from '../src/sic/choice-rationale.ts';
import {resolutionSentence} from '../src/sic/resolution-language-en.ts';

const earlier='navigation-choice:epoch:1:revision:2:frame:abcdef02';
const current='navigation-choice:epoch:2:revision:15:frame:abcdef15';
const evidence=[current,earlier];
function rendered(choice:ChoiceRationale){
  const captured=captureChoiceRationale(choice,{observationRef:current,sequence:15,level:2,stepIndex:0});
  assert.ok(captured,'A choice must be valid before its command or return exists');
  const text=resolutionSentence(captured.clause,[],captured);assert.ok(text);return {text,choice:captured};
}
const channel:ChannelChoiceFacts={point:[7,8],sources:[{point:[1,8],color:3}],outlets:[{point:[16,8],color:3}],
  remaining:3,total:3,merging:false,result:3,tested:false,otherChannels:2};
const support:SupportChoiceFacts={kind:'simple',command:'ACTION4',from:[1,4],target:[9,4],to:[5,4],stage:'trial',
  controls:{},tried:[],alternatives:[{command:'ACTION4',distance:4},{command:'ACTION1',distance:12}]};
const carry:CarryChoiceFacts={phase:'approach_matching_object',command:'ACTION4',actor:[1,2,3,4],object:[8,2,10,4],frame:[20,1,24,6],held:null,movedTogether:false,
  beforeDistance:7,afterDistance:3,alternatives:[{command:'ACTION4',distance:3},{command:'ACTION1',distance:9}]};
const grid:GridChoiceFacts={branch:'weighted_route',command:'ACTION4',kind:'move',from:[1,1],target:[2,1],destination:[7,4],uncertain:false,
  charges:2,unknown:0,blocked:false,predictedDanger:false,currentSafe:true,waits:0,riskCells:2,patrolCells:1,failedEntrances:0,
  path:[{target:[2,1],cost:1},{target:[3,1],cost:2}],openingEvidence:earlier};

test('channel opening distinguishes the initial interaction question from a confirmed partial path',()=>{
  const first=rendered(channelChoiceRationale(channel,evidence));
  const extended=rendered(channelChoiceRationale({...channel,remaining:1,tested:true},evidence));
  assert.match(first.text,/requires 3 openings.*check whether the click opens/i);
  assert.match(extended.text,/requires 1 opening.*earlier selections opened 2 cells/);
  assert.notEqual(first.choice.criterion,extended.choice.criterion);
  assert.match(extended.text,/preserves the separation of 2 other channels/);
});

test('a channel mixture stays hypothetical until the source pair has a retained experiment',()=>{
  const mixed={...channel,merging:true,sources:[...channel.sources,{point:[7,1] as const,color:6}],result:9};
  const trial=rendered(channelChoiceRationale(mixed,evidence));
  const measured=rendered(channelChoiceRationale({...mixed,recipe:{from:3,other:6,result:9,evidence:earlier}},evidence));
  assert.match(trial.text,/mixture of 2 sources requires.*check whether.*produces/i);
  assert.doesNotMatch(trial.text,/produced|sources meet/);
  assert.match(measured.text,/pigment.*pigment produced/);assert.doesNotMatch(measured.text,/check whether/);
  assert.equal((measured.choice.facts.recipe as any).evidence,earlier);
});

test('channel cost comparison is expressed only when the selector actually retained candidates',()=>{
  const selected=rendered(channelChoiceRationale({...channel,selection:{cost:6,support:2,compared:[{cost:8,support:2},{cost:6,support:2}],seedLimit:120}},evidence));
  const unranked=rendered(channelChoiceRationale(channel,evidence));
  assert.match(selected.text,/minimizes.*among the compared layouts.*requires 6 openings/);
  assert.doesNotMatch(unranked.text,/minimizes|compared/);
  assert.equal(((selected.choice.facts.selection as any).compared as unknown[]).length,2);
});

test('reception uses a measured route or a nominal experiment according to the knowledge actually available',()=>{
  const experiment=rendered(supportChoiceRationale(support,evidence));
  const route=rendered(supportChoiceRationale({...support,stage:'route',controls:{ACTION4:[4,0]},routeLength:2,routeEnd:[9,4],knownTarget:true},evidence));
  const frontier=rendered(supportChoiceRationale({...support,stage:'route',controls:{ACTION4:[4,0]},routeLength:1,routeEnd:[5,4],knownTarget:false},evidence));
  assert.match(experiment.text,/lacks the measured displacement.*nominal direction.*ranks first among the unmeasured directions of Right and Up to minimize/);
  assert.match(route.text,/measured displacements support.*2 moves.*reception requires/);
  assert.doesNotMatch(route.text,/nominal|minimizes/);
  assert.match(frontier.text,/reachable position.*minimizes the distance/);
});

test('an unidentified carrier selects either a first trial or the reverse of its unsuccessful prior direction',()=>{
  const first=rendered(supportChoiceRationale({...support,from:null},evidence));
  const reversed=rendered(supportChoiceRationale({...support,from:null,stage:'recover',previousCommand:'ACTION3'},evidence));
  assert.match(first.text,/ranks first among.*untried directions/);
  assert.match(reversed.text,/earlier return did not identify.*nominal direction.*reverses.*check whether/i);
  assert.notEqual(first.choice.criterion,reversed.choice.criterion);
});

test('holding for a request and choosing an unserved support explain different preconditions',()=>{
  const hold=rendered(supportChoiceRationale({...support,kind:'sequence',stage:'hold',from:[9,4],to:[9,4],remainingRequests:2,receipts:1},evidence));
  const route=rendered(supportChoiceRationale({...support,kind:'sequence',stage:'route',remainingRequests:1,receipts:2,distance:3},evidence));
  assert.match(hold.text,/2 requests lack.*piece at pixel \(10, 5\) occupies.*check whether.*request changes/i);
  assert.match(route.text,/1 request lacks.*support.*lacks the recorded receipt.*3 commands.*minimizes/);
  assert.match(route.text,/preserves 2 observed receipts/);
});

test('activation reasons retain the color contrast before contact and the observed marking afterwards',()=>{
  for(const stage of ['approach','contact'] as const){
    const trial=rendered(supportChoiceRationale({...support,kind:'activation',stage,activeColor:9,inactiveColor:4},evidence));
    assert.match(trial.text,/color.*differs from.*check whether the enclosed mark at pixel \(10, 5\) moves or a candidate support changes/i);
    assert.doesNotMatch(trial.text,/activates the support at pixel \(10, 5\)/);
    assert.doesNotMatch(trial.text,/matched|received/);
  }
  for(const stage of ['route','hold'] as const){
    const retained=rendered(supportChoiceRationale({...support,kind:'activation',stage,activationEvidence:earlier,activeColor:9,inactiveColor:4},evidence));
    assert.match(retained.text,/mark.*matched.*check whether.*receives/i);
    assert.doesNotMatch(retained.text,/received/);
  }
});

test('a failed crossing is attached to the replacement reception decision before a new attempt',()=>{
  const clean=rendered(supportChoiceRationale({...support,kind:'sequence',stage:'route',remainingRequests:2,receipts:0,distance:4},evidence));
  const revised=rendered(supportChoiceRationale({...support,kind:'sequence',stage:'route',remainingRequests:2,receipts:0,distance:4,
    failure:{evidence:earlier,site:[5,4],turn:3}},evidence));
  assert.doesNotMatch(clean.text,/restored/);assert.match(revised.text,/earlier crossing restored the initial arrangement/);
  assert.deepEqual((revised.choice.facts.failure as any).site,[5,4]);
});

test('holding reception uses the outward measured command and keeps the request change open',()=>{
  const hold=rendered(supportChoiceRationale({...support,stage:'hold',from:[9,4],to:[9,4],outward:[4,0],controls:{ACTION4:[4,0]}},evidence));
  const elsewhere=rendered(supportChoiceRationale(support,evidence));
  assert.match(hold.text,/piece at pixel \(10, 5\) occupies.*measured direction.*points outside the field.*check whether/i);
  assert.doesNotMatch(elsewhere.text,/occupies|outside/);
});

test('the first transport move tests attachment while later moves can use that observed relation',()=>{
  const first=rendered(carryChoiceRationale({...carry,phase:'carry_toward_frame',held:[3,2,5,4]},evidence));
  const confirmed=rendered(carryChoiceRationale({...carry,phase:'carry_toward_frame',held:[3,2,5,4],movedTogether:true},evidence));
  assert.match(first.text,/from 7 pixels to 3 pixels.*minimizes.*check whether.*follows/i);
  assert.doesNotMatch(confirmed.text,/check whether/);assert.notEqual(first.choice.criterion,confirmed.choice.criterion);
});

test('unmeasured transport compares nominal progress but never calls it a measured displacement',()=>{
  const promising=rendered(carryChoiceRationale({...carry,phase:'measure_transport_control',beforeDistance:undefined,afterDistance:undefined,nominalCloser:true},evidence));
  const tied=rendered(carryChoiceRationale({...carry,phase:'measure_transport_control',beforeDistance:undefined,afterDistance:undefined,nominalCloser:false},evidence));
  assert.match(promising.text,/lacks the measured effect.*nominal direction.*reduces/);
  assert.match(tied.text,/order of the commands resolves the tie/);
  assert.doesNotMatch(promising.text,/measured displacement/);
});

test('pickup is an interaction hypothesis and delivery requires a prior transport return',()=>{
  const pickup=rendered(carryChoiceRationale({...carry,phase:'test_transport_interaction'},evidence));
  const release=rendered(carryChoiceRationale({...carry,phase:'test_delivery_at_frame',held:[20,2,22,4],movedTogether:true},evidence));
  assert.match(pickup.text,/overlaps.*fits.*check whether.*attaches/i);
  assert.match(release.text,/followed.*reached.*check whether.*release preserves/i);
  assert.doesNotMatch(pickup.text,/followed|reached/);
});

test('sequential transfer distinguishes setup for another pickup from crossing and preserved deposits',()=>{
  const next=rendered(carryChoiceRationale({...carry,phase:'align',nextPickup:[8,8,10,10],alignment:{axis:'row',target:8,returnOverlap:true}},evidence));
  const departure=rendered(carryChoiceRationale({...carry,phase:'align',crossing:{from:3,to:15,forward:'ACTION4',back:'ACTION3'}},evidence));
  assert.match(next.text,/next pickup requires/);assert.match(departure.text,/next crossing requires/);
  assert.match(next.text,/projected return of the carrier overlaps the footprint of the next object.*preserves the attachment/);
  assert.match(departure.text,/observed crossing begins.*current position.*differs from the departure/);
  const crossed=rendered(carryChoiceRationale({...carry,phase:'cross',crossing:{from:3,to:15,forward:'ACTION4',back:'ACTION3'}},evidence));
  const returned=rendered(carryChoiceRationale({...carry,phase:'return',delivered:2,remainingPickups:1,crossing:{from:3,to:15,forward:'ACTION4',back:'ACTION3'}},evidence));
  assert.match(crossed.text,/observed crossing connects 2 regions/);
  assert.match(returned.text,/2 deliveries remain complete/);
  assert.match(returned.text,/1 remaining object needs the pickup from the initial region/);
});

test('sequential pickup retains the original competing distances and the change to reachable-row ranking',()=>{
  const pickupOrder={basis:'center' as const,from:[1,2,3,4] as const,selected:0,distance:4,evidence:earlier,
    options:[{object:[8,2,10,4] as const,distance:4},{object:[8,12,10,14] as const,distance:10}]};
  const centers=rendered(carryChoiceRationale({...carry,phase:'approach',beforeDistance:undefined,afterDistance:undefined,pickupOrder},evidence));
  const rows=rendered(carryChoiceRationale({...carry,phase:'approach',beforeDistance:undefined,afterDistance:undefined,
    pickupOrder:{...pickupOrder,basis:'reachable_row',distance:2}},evidence));
  assert.match(centers.text,/ranks first among the remaining objects.*initial center.*requires 4 pixels/);
  assert.match(rows.text,/initial row.*requires 2 pixels/);
  assert.equal(((centers.choice.facts.pickupOrder as any).options as unknown[]).length,2);
});

test('guarded delivery changes its reason when a retained conflict requires proximity instead of separation',()=>{
  const guarded:NonNullable<CarryChoiceFacts['guarded']>={bank:0,afterBank:0,held:null,afterHeld:null,banks:[0,0,1],afterBanks:[0,0,1],
    hazards:[[0,2],[1,2]],protectedPairs:0,separatedPairs:2,radius:12,remaining:8,next:{role:'take',after:2,at:[4,8]},revised:false,rejected:0};
  for(const phase of ['move','take','cross','release']){
    const apart=rendered(carryChoiceRationale({...carry,phase,guarded:{...guarded,...(phase==='take'?{pickupDistances:[2,5]}:{})}},evidence));
    const nearby=rendered(carryChoiceRationale({...carry,phase,guarded:{...guarded,protectedPairs:1,separatedPairs:1,revised:true,rejected:1}},evidence));
    assert.match(apart.text,/preserves the separation of 2 retained pairs/);
    assert.match(nearby.text,/pairing preceded the reset.*within 12 pixels.*protect 1 retained pair/);
    assert.doesNotMatch(nearby.text,/pairing caused|pairing reset/);
    assert.notEqual(apart.text,nearby.text);
  }
});

test('navigation pulses explain a closed passage, an unmeasured marker or undisclosed cells',()=>{
  const closed=rendered(gridChoiceRationale({...grid,kind:'pulse',command:'ACTION5',branch:'pulse_closed_passage',blocked:true},evidence));
  const unknown=rendered(gridChoiceRationale({...grid,kind:'pulse',command:'ACTION5',branch:'scan_before_unknown_step',unknown:3},evidence));
  const marker=rendered(gridChoiceRationale({...grid,kind:'pulse',command:'ACTION5',branch:'scan_unmeasured_marker',marker:[2,1]},evidence));
  assert.match(closed.text,/closed passage blocks.*2 pulses.*check whether.*opens/i);
  assert.match(unknown.text,/3 unverified cells.*check whether.*reveals/i);
  assert.match(marker.text,/landing of the directional mark.*lacks the measurement/);
  assert.doesNotMatch(marker.text,/0 unverified/);
});

test('navigation waiting distinguishes an exhausted reserve, a protected reserve and a measured period',()=>{
  const empty=rendered(gridChoiceRationale({...grid,kind:'wait',command:'ACTION5',branch:'wait_exhausted_reserve',charges:0,predictedDanger:true},evidence));
  const preserve=rendered(gridChoiceRationale({...grid,kind:'wait',command:'ACTION1',branch:'preserve_pulse_reserve',blocked:true},evidence));
  const periodic=rendered(gridChoiceRationale({...grid,kind:'wait',command:'ACTION1',branch:'hold_observed_period',hold:{period:3,count:2,proof:earlier}},evidence));
  assert.match(empty.text,/projected obstacle threatens.*check whether.*changes/i);
  assert.match(empty.text,/reserve has 0 pulses/);
  assert.match(preserve.text,/closed passage blocks.*preserves.*reserve/);
  assert.match(periodic.text,/preserved the position.*model predicts.*every 3 turns/);
});

test('navigation preserves the distinction between a hypothesized forced landing and its observed endpoint',()=>{
  const trial=rendered(gridChoiceRationale({...grid,branch:'pending_scanned_pad',uncertain:true,marker:[2,1]},evidence));
  const known=rendered(gridChoiceRationale({...grid,branch:'timed_route',marker:[2,1],knownLanding:[5,1]},evidence));
  assert.match(trial.text,/check whether.*redirects/i);assert.doesNotMatch(trial.text,/delivered/);
  assert.match(known.text,/delivered.*row 2, column 6/);
});

test('a protected refuge uses risk and distance, while an uncertain route exposes the weighted comparison',()=>{
  const refuge=rendered(gridChoiceRationale({...grid,branch:'safe_refuge',predictedDanger:true},evidence));
  const route=rendered(gridChoiceRationale({...grid,uncertain:true,unknown:2},evidence));
  const known=rendered(gridChoiceRationale(grid,evidence));
  assert.match(refuge.text,/minimizes the recorded risk and the distance/);
  assert.match(route.text,/minimizes the cost.*missing knowledge.*2 unverified cells.*check whether/i);
  assert.match(known.text,/measured opening.*allows/);assert.doesNotMatch(known.text,/check whether/);
});

test('a revised grid route cites the closed passage or predicted hazard which rejected its predecessor',()=>{
  const closed=rendered(gridChoiceRationale({...grid,branch:'protected_alternate',avoided:{target:[2,1],blocked:true,threatened:false}},evidence));
  const hazard=rendered(gridChoiceRationale({...grid,branch:'protected_alternate',avoided:{target:[2,1],blocked:false,threatened:true}},evidence));
  const timed=rendered(gridChoiceRationale({...grid,branch:'timed_route',avoided:{target:[2,1],blocked:false,threatened:true}},evidence));
  assert.match(closed.text,/closed passage.*blocks the earlier route.*first move avoids the closed passage/);
  assert.match(hazard.text,/projected obstacle threatens the earlier landing.*first move avoids the projected hazards/);
  assert.doesNotMatch(hazard.text,/closed passage/);
  assert.match(timed.text,/earlier landing.*minimizes the cost/);
});

test('grid waits distinguish a protected current position from a visible approaching obstacle',()=>{
  const predicted=rendered(gridChoiceRationale({...grid,branch:'wait_predicted_hazard',kind:'wait',command:'ACTION5',predictedDanger:true,currentSafe:true},evidence));
  const approaching=rendered(gridChoiceRationale({...grid,branch:'wait_approaching_obstacle',kind:'wait',command:'ACTION5',predictedDanger:false},evidence));
  assert.match(predicted.text,/projected obstacle threatens.*does not threaten the current position/);
  assert.match(approaching.text,/visible obstacle threatens.*check whether.*changes/i);
  assert.doesNotMatch(approaching.text,/does not threaten the current position/);
});

test('a safe weighted step, a route continuation and a deliberate new scan retain their distinct premises',()=>{
  const safe=rendered(gridChoiceRationale({...grid,branch:'weighted_safe_route'},evidence));
  const continued=rendered(gridChoiceRationale({...grid,branch:'continue_guarded_route'},evidence));
  const scan=rendered(gridChoiceRationale({...grid,branch:'reveal_unmapped_route',kind:'pulse',command:'ACTION5',unknown:4},evidence));
  assert.match(safe.text,/minimizes the cost.*does not threaten the next landing/);
  assert.match(continued.text,/measured opening.*allows/);
  assert.doesNotMatch(continued.text,/check whether/);
  assert.match(scan.text,/4 unverified cells.*reserve has 2 pulses.*check whether.*reveals/i);
});

test('the choice certificate refuses future proof instead of retroactively explaining the current command',()=>{
  const future=current.replace('revision:15','revision:16');
  const choice=gridChoiceRationale({...grid,openingEvidence:future},[current,future]);
  assert.equal(captureChoiceRationale(choice,{observationRef:current,sequence:15,level:2,stepIndex:0}),undefined);
});
