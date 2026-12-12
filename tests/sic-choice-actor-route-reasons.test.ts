import assert from 'node:assert/strict';
import test from 'node:test';
import { actorChoiceRationale, type ActorChoiceFacts } from '../src/sic/choice-actor-rationales.ts';
import { resolutionSentence } from '../src/sic/resolution-language-en.ts';

const refs = ['direction','after','before'];
const base: ActorChoiceFacts = {
  kind: 'cross_while_the_observed_platforms_are_held', actor: 2, command: 'ACTION4', from: [2,4], to: [3,4],
  actors: [{ink:2,cell:[2,4]},{ink:5,cell:[8,3]}], index: 0, planned: 3,
  goals: [[5,4]], unoccupied: [[5,4]], role: {moved:true,contact:false,capacity:0},
  selection: {method:'ordered_admissible',selectedRank:0,alternatives:[],excluded:[]},
  directions: [{action:'ACTION4',axis:[1,0],evidence:refs[0]!}],
  relay: {held:{before:true,after:true,control:[8,3]}, remaining:3, goals:[[5,4]], finalActors:[[5,4],[8,3]],
    addedSupports:[],movedLoads:[],future:{kind:'destination',remaining:3,at:[5,4]}},
  relayStep: {pieces:[{ink:2,from:[2,4],to:[3,4]},{ink:5,from:[8,3],to:[8,3]}],remaining:{goal:[5,4],moves:2}}
};
function reason(f: ActorChoiceFacts, evidence = refs) {
  const r = actorChoiceRationale(f,evidence)!;
  return resolutionSentence(r.clause,[],r) ?? '';
}
test('A partner is a condition only when its current step holds the control', () => {
  assert.match(reason(base),/Right should move.*2 more moves.*crossing may stay open if.*holds.*row 4, column 9/);
  const moving: ActorChoiceFacts = {...base,relayStep:{...base.relayStep!,
    pieces:[base.relayStep!.pieces[0]!,{ink:5,from:[8,3],to:[8,4]}]}};
  assert.doesNotMatch(reason(moving),/crossing may stay open if/);
  assert.doesNotMatch(reason(base,[]),/Right should move/);
  assert.doesNotMatch(reason({...base,relay:{...base.relay!,held:{control:[8,3],before:true,after:false}}}),/Right should move/);
});
test('A platform transfer can move a load without moving its operator', () => {
  const single: ActorChoiceFacts = {...base,kind:'compose_reflection_and_conditional_platform_access',
    actors:base.actors.slice(0,1),relayStep:{...base.relayStep!,pieces:base.relayStep!.pieces.slice(0,1)},
    relay:{...base.relay!,finalActors:[[5,4]],future:{kind:'transfer',command:'ACTION5',remaining:1,
      at:[3,4],target:[3,4],objectFrom:[[8,3]],objectTo:[[7,3]],evidence:refs[2]}}};
  assert.match(reason(single),/if the marked control.*stays occupied.*Space may transfer the load.*row 4, column 8/);
  assert.doesNotMatch(reason(single,refs.slice(0,1)),/Space|holds the marked/);
});
const contact: ActorChoiceFacts = {...base,kind:'test_observed_object_interaction',relay:undefined,relayStep:undefined,
  target:[4,4], planned:2, actors:[{ink:2,cell:[2,4]}],next:{actor:2,from:[3,4],command:'ACTION5',contact:[4,4]},
  contact:{stance:[3,4],at:[4,4],rowLength:1,unknownCommand:true,observedCapacity:0,withdrawal:false}};
test('An earlier proposed command with both frames is distinct from the current walk and a possible next test',()=>{
  const f: ActorChoiceFacts = {...contact,replacedContact:{at:[2,3],command:'ACTION1',evidence:refs.slice(1)}};
  assert.match(reason(f),/earlier plan included Up.*row 4, column 3.*Right should move.*Space may test.*row 5, column 5/);
  assert.doesNotMatch(reason(f,refs.slice(0,2)),/earlier plan/);
});
test('An adjacent partner can move even if the subject also enters the vacated square',()=>{
  const f: ActorChoiceFacts = {...contact,index:1,from:[3,4],to:undefined,next:undefined,
    actors:[{ink:2,cell:[2,4]},{ink:5,cell:[4,4]}]};
  assert.match(reason(f),/beside the piece.*Check whether Right moves the piece. Check whether the piece enters/);
  assert.doesNotMatch(reason(f),/object| or /);
});
test('An alternative alignment needs three distinct return references to justify revision',()=>{
  const f: ActorChoiceFacts = {...base,kind:'approach_a_visible_transfer_alignment',planned:1,
    relay:undefined,relayStep:undefined,alignment:{stance:[3,4],mirror:[3,3],destination:[4,3],gain:2},
    selection:{method:'revise_repeated_return',selectedRank:1,cause:refs,excluded:[],
      alternatives:['other','approach_a_visible_transfer_alignment'].map(kind=>({kind,commands:1,score:1,actor:2}))}};
  assert.match(reason(f),/3 earlier returns.*SIC revised the plan.*Right should move/);
  assert.doesNotMatch(reason(f,refs.slice(0,2)),/revised/);
});
test('Only the two measured versions of the same pattern justify cancelling the old test',()=>{
  const prior={at:[2,3] as const,command:'ACTION1',evidence:refs.slice(1),previousPattern:'1,2',currentPattern:'2,1'};
  const f={...contact,replacedContact:prior};
  assert.match(reason(f),/pattern changed, so SIC cancelled the planned test/);
  assert.doesNotMatch(reason({...f,replacedContact:{...prior,currentPattern:'1,2'}}),/cancelled/);
  assert.doesNotMatch(reason(f,refs.slice(0,2)),/cancelled/);
});
test('A renewed route requires the return of the predicted pattern, not just another visit',()=>{
  const f: ActorChoiceFacts = {...base,kind:'approach_a_visible_transfer_alignment',planned:1,
    relay:undefined,relayStep:undefined,alignment:{stance:[3,4],mirror:[3,3],destination:[4,3],gain:2},
    routeChange:{retry:true,at:[3,4],expected:'5,4',observed:'4,5',current:'5,4',evidence:refs}};
  assert.match(reason(f),/matches the earlier prediction, so SIC can retry/);
  assert.doesNotMatch(reason({...f,routeChange:{...f.routeChange!,current:'4,5'}}),/retry/);
  assert.doesNotMatch(reason(f,refs.slice(0,2)),/retry/);
});
test('Moving away and using Space pose distinct questions about an identified neighbour',()=>{
  const f:ActorChoiceFacts={...contact,index:1,from:[3,4],to:undefined,next:undefined,
    actors:[{ink:2,cell:[3,4]},{ink:5,cell:[4,4]}],command:'ACTION3',directions:[{action:'ACTION3',axis:[-1,0],evidence:refs[0]!}]};
  assert.match(reason(f),/away.*follows/);
  assert.doesNotMatch(reason(f,[]),/follows/);
  assert.match(reason({...f,command:'ACTION5'}),/Space moves.*Space moves/);
});
test('A projected load can move beyond the next landing without exchanging positions', () => {
  const approach: ActorChoiceFacts = {...base,kind:'compose_reflection_and_support_access',
    next:{actor:2,from:[3,4],to:[3,5],command:'ACTION2'},
    relay:{...base.relay!,held:undefined,future:{kind:'contact',remaining:1,command:'ACTION2',
      at:[3,4],target:[3,5],objectFrom:[[3,6]],objectTo:[[3,7]]}}};
  assert.match(reason(approach),/Right should move.*2 more moves.*Down may move the load from row 7, column 4 to row 8, column 4/);
  const returning: ActorChoiceFacts = {...approach,relay:{...approach.relay!,
    future:{...approach.relay!.future!,objectTo:[[3,4]]}}};
  assert.doesNotMatch(reason(returning),/exchange/);
  const inverse: ActorChoiceFacts = {...returning,relay:{...returning.relay!,
    future:{...returning.relay!.future!,objectFrom:[[3,5]]}}};
  assert.match(reason(inverse),/may exchange their positions with Down/);
});
test('A new pattern test can follow an invalidated approach, without identifying a partner',()=>{
  const f: ActorChoiceFacts={...contact,routeChange:{retry:false,at:[2,5],expected:'3,4',observed:'3,3',current:'3,3',evidence:['before','after','after']}};
  assert.match(reason(f),/pattern at row 6, column 3 changed, so SIC revised the route.*Space may test/);
  assert.doesNotMatch(reason({...f,routeChange:{...f.routeChange!,current:'3,4'}}),/revised/);
});
