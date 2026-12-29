import test from 'node:test';
import assert from 'node:assert/strict';
import {configuration} from '../../src/gsa/factors/agent.mjs';
import {unit,key} from '../../src/gsa/factors/scene.mjs';
import {plan} from '../../src/gsa/factors/arrangements.mjs';
import {maneuver,denyOne,freedom,afterDeposit,pinnedUses,alternativeExit} from '../../src/gsa/factors/maneuver-tests.mjs';
import {indexWorld,configure,transition} from '../../src/gsa/factors/processes.mjs';
import {conversionDelta,newUse,following,turnAway,firstReceiver,jointLanding,boundary,varyRecipients,
  affected,jointOrder,deposits,takeover,permutation,capability} from '../../src/gsa/factors/contact-trials.mjs';
import {cascade,varyMediator,meeting,delaySupply,carriers,replacement,alternatives,substitutions,
  supports,departure,passengers,finalExit} from '../../src/gsa/factors/relay-trials.mjs';
import {testMotion,contactQuestion} from '../../src/gsa/factors/motion-study.mjs';

const all=(n,f)=>Array.from({length:n},(_,k)=>f(k));
const state=(agents,crates=[],other={})=>({turn:0,agents,crates,mirrors:[],bridges:[],threats:[],...other});
function world(base,{w=5,h=4,wet=[],conditions=[],walls=[],reflectors=[]}={}){
  const cells=all(w*h,i=>({p:[i%w,Math.floor(i/w)]}));
  const step=unit.map(([a,b])=>cells.map(({p:[x,y]},i)=>
    x+a<0||x+a>=w||y+b<0||y+b>=h?-1:i+w*b+a));
  const g=indexWorld({w,h,count:w*h,cells,step,base,conditions,reflectors,
    gates:conditions.flatMap(t=>t.linked),water:all(w*h,i=>wet.includes(i)),wall:all(w*h,i=>walls.includes(i))});
  configure(g,base,{op:'all'});return g;
}
const push={translation:true,from:[1,0],chain:false},pull={translation:true,from:[-1,0]};
const nodes=[[1],[0,2],[1,3],[2,4],[3,5],[4]];
const exits=[[],[[0,1,2]],[[1,2,3],[3,2,1]],[[2,3,4]],[[3,4,5]],[]];
test('W164 M · one move must place both participants without a double occupation',()=>{
  const q=maneuver(2,[1,2,3],new Set([2]),new Set([1]));
  assert.deepEqual([q.actor,q.item],[2,3]);
  assert(!maneuver(2,[1,3,3],new Set([2]),new Set([1])).feasible);
});
test('W164 P · withdraw reachability or reception while keeping the other condition',()=>{
  const q=denyOne(2,[1,2,3],new Set([2]),new Set([1]));
  assert(q.normal.feasible);assert(!q.noAccess.contact&&q.noAccess.receiving);
  assert(!q.noReceipt.receiving&&q.noReceipt.contact);
});
test('W165 M · equal loads leave different numbers of accessible poses',()=>{
  assert.equal(freedom(0,[2],nodes,exits).accessible,2);
  assert.equal(freedom(0,[3],nodes,exits).accessible,3);
});
test('W165 P · equal immediate production can leave different opportunities to continue',()=>{
  const open=nodes.map((_,i)=>nodes.flatMap((_,j)=>j!==i?[j]:[]));
  const variants=exits.with(1,[]);
  const r=afterDeposit(0,[2],open,variants,[1,3]);
  assert.deepEqual(r.map(t=>t.held),[1,1]);assert.deepEqual(r.map(t=>t.restart),[true,false]);
});
test('W166 M · a terminal site may legitimately retain a trapped load',()=>{
  assert.deepEqual(pinnedUses(0,[5],nodes,exits,[5]),[{item:5,terminal:true}]);
  assert.equal(pinnedUses(0,[5],nodes,exits,[4])[0].terminal,false);
});
test('W166 P · a temporary blockage has an alternative release, a structural dead end has none',()=>{
  assert.deepEqual(alternativeExit(0,[2,3],nodes,exits,2),{coupled:0,alone:1,releases:[3]});
  assert.equal(alternativeExit(0,[5],nodes,exits,5).alone,0);
});
const river=world(state([5],[6,7]),{wet:[8]}),train=[{...push,chain:true}];
const converted=transition(river,river.base,4,train);
test('W167 M · distinguish a new support from a fabricated identity of the consumed object',()=>{
  assert.deepEqual(conversionDelta(river.base,converted),{loss:1,removed:[6],gained:[],surfaces:[8]});
});
test('W167 P · a bridge changes access only from a usable pose',()=>{
  assert.deepEqual(newUse(river,converted,8,train),[]);
  const t=newUse(river,state([7],[],{bridges:[8]}),8,train);
  assert.deepEqual(t,[{k:0,d:4,available:true,without:false}]);
});
const tow=world(state([6],[5])),towed=transition(tow,tow.base,4,[pull]);
test('W168 M · follow only from the rear into the newly vacated position',()=>{
  assert.deepEqual(following(tow,tow.base,towed,4),{k:'crates',rear:5,source:6,landing:7});
  assert.equal(following(tow,tow.base,towed,1),undefined);
});
test('W168 P · an orthogonal departure can leave the former passenger behind',()=>{
  const trials=turnAway(tow,towed,4,[pull],following(tow,tow.base,towed,4));
  assert(trials.every(t=>t.accessible&&t.kept&&!t.followed));
});
const bent=world(state([5],[17],{mirrors:[7]}),{reflectors:[{incline:1}]});
test('W169 M · a reflected path meets a body beyond the original axis',()=>{
  const q=firstReceiver(bent,bent.base,4);
  assert.equal(q.end,17);assert.equal(q.adjacent,false);assert.equal(firstReceiver(bent,bent.base,4,1),undefined);
});
test('W169 P · separate sight from the compatibility of the two receiving sites',()=>{
  const q=firstReceiver(bent,bent.base,4);
  assert(jointLanding(bent,bent.base,q).together);
  const wet={...bent,water:bent.water.with(17,true)};
  assert.deepEqual(jointLanding(wet,bent.base,q).legal,[false,true]);
});
const body=world(state([6],[7,12,13])),area={area:1};
test('W170 M · geometry of an influence zone need not match every recipient class',()=>{
  assert.deepEqual(boundary(body,body.base,1).map(t=>t.inside),[true,true,false]);
  assert.deepEqual(boundary(body,body.base,1,true).map(t=>t.inside),[true,false,false]);
});
test('W170 P · change one class of recipients and then the range separately',()=>{
  const q=varyRecipients(body,body.base,4,[area],area);
  assert(q.contrasts[0].changed);assert(q.wider);
});
test('W171 M · several simultaneous departures can look like one net change',()=>{
  const s=state([5],[6,7]),z=state([6],[7,8]);
  assert.deepEqual(affected(s,z),[{k:'agents',i:5},{k:'crates',i:6}]);
  assert.equal(affected(s,state([6],[6,7])).length,1);
});
test('W171 P · the rear participant can follow only if the leader departs first',()=>{
  const g=world(state([6,7]));
  const [t]=jointOrder(g,g.base,4,[{},{}]);
  assert(!t.forward&&t.reverse&&!t.commute);
});
const hand=world(state([5,8],[6])),sent=transition(hand,hand.base,4,[push,push]);
test('W172 M · identify the release point and the deposit as different places',()=>{
  const [t]=deposits(hand.base,sent);assert.deepEqual([t.from,t.retreat,t.i],[5,6,7]);
});
test('W172 P · a withdrawal makes room for the receiver to handle the load',()=>{
  const q=takeover(hand,sent,deposits(hand.base,sent)[0],[push,push]);
  assert(!q.direct.length);assert(q.delayed.some(t=>t.withdraw===1&&t.command===3));
});
const swap=world(state([5,7],[8])),roles=[{permute:true},{}],swapped=transition(swap,swap.base,4,roles);
test('W173 M · preserve signatures when the occupied sites do not change',()=>{
  assert.deepEqual(permutation(swap.base,swapped).map(t=>t.peer),[1,0]);
  assert.deepEqual(permutation(swap.base,state([5,7],[9])),[]);
});
test('W173 P · after an exchange test whether the capability follows the individual',()=>{
  const t=capability(swap,swapped,roles,permutation(swap.base,swapped)[0]);
  assert(t.some(t=>t.d===4&&t.individual===8&&t.site===undefined));
});
const gate=world(state([0],[3]),{wet:[4],conditions:[{plates:[1],linked:[
  {i:3,open:true,dir:4},{i:6,open:false}]}]});
const forced=transition(gate,gate.base,4,[{}]);
test('W174 M · a single condition opens one gate, closes another and forces a conversion',()=>{
  const q=cascade(gate,gate.base,forced);
  assert.deepEqual(q.opened,[6]);assert.deepEqual(q.closed,[3]);assert.deepEqual(q.produced,[4]);
});
test('W174 P · removing a mediator does not remove the trigger or the gate change',()=>{
  const t=varyMediator(gate,gate.base,4,[{}],3);
  assert(t.sameSource);assert.deepEqual(t.response.opened,[6]);assert.deepEqual(t.response.produced,[]);
});
const needs=[{support:[3],free:[4]}],provided=[{provided:[3],occupied:[4],at:1},{provided:[3],occupied:[],at:2}];
test('W175 M · an interface between two actions requires both supply and free space',()=>{
  assert.deepEqual(meeting(provided,needs).map(t=>t.j),[1]);
});
test('W175 P · the same transformation a turn later can miss the receiving window',()=>{
  const [q]=delaySupply(provided,needs,2);assert(q.ready&&!q.canDelay);
  assert(!delaySupply(provided,needs,1)[0].ready);
});
const demand={plates:[5,7],op:'all'};
const early=state([5],[7]),late=state([6],[5,7]);
test('W176 M · an active relation can survive a change of bearer',()=>{
  const a=carriers(demand,early),b=carriers(demand,late);
  assert(a.active&&b.active);assert.notEqual(a.at[0][0].k,b.at[0][0].k);
});
test('W176 P · locate the interruption explicitly for a staggered substitution',()=>{
  const q=replacement(demand,early,late);
  assert.deepEqual(q.simultaneous,[true,true]);assert.deepEqual(q.delayed,[true,false,true]);assert.equal(q.lostAt,1);
});
test('W177 M · a constrained participant remains a possible source of support',()=>{
  const q=alternatives(demand,state([1],[],{threats:[3]}));
  assert.equal(q.filter(t=>t.k==='threats').length,2);
});
test('W177 P · no candidate can provide two simultaneous sites by itself',()=>{
  const q=substitutions(demand,state([1],[],{threats:[3]}));
  assert.equal(q.answers.length,2);assert(!q.cut);
  assert.equal(substitutions(demand,state([1])).answers.length,0);
  assert.equal(substitutions(demand,state([1],[],{threats:[3]}),t=>t.k==='agents').answers.length,0);
});
const plate=world(state([6],[7]),{conditions:[{plates:[7,8],linked:[]}]}),moved=transition(plate,plate.base,4,[area]);
test('W178 M · a collective move creates simultaneous support at multiple sites',()=>{
  assert.deepEqual(supports(plate,plate.base,moved).additions,[0]);
});
test('W178 P · reaching both sites does not imply the mover can leave them active',()=>{
  const q=departure(plate,moved,[area],supports(plate,plate.base,moved));
  assert(q.some(t=>t.leaves));assert(!q.some(t=>t.ready));
});
const convoy=world(state([5,6])),arrived=transition(convoy,convoy.base,4,[push,{}]);
test('W179 M · a second actor can become a passenger of the first',()=>{
  assert.deepEqual(passengers(convoy.base,arrived),[{j:1,p:7,by:0,from:6}]);
});
test('W179 P · require a legal independent departure of the last actor in each order',()=>{
  const pair=passengers(convoy.base,arrived)[0];
  assert(finalExit(convoy,arrived,[push,{}],pair).every(t=>t.success));
  const chamber=world(state([0,1]),{w:3,h:1});
  const result=finalExit(chamber,chamber.base,[{},{}],pair);
  assert(!result[0].success&&result[1].success);
});
test('an executable contact inquiry requires a real distinction on the present action menu',()=>{
  const g=world(state([6],[7]));
  assert.equal(contactQuestion(g,g.base,[1,4],new Set(),['passive','push']).d,4);
  assert.equal(contactQuestion(g,g.base,[1,4],new Set([4]),['passive','push']),undefined);
  const report=testMotion(gate,gate.base,4,[{}],forced);
  assert.equal(report.causes.length,1);assert.deepEqual(report.count.surfaces,[4]);
});
test('the arrangement planner tests the initial maneuver and every deposit in a two-item plan',()=>{
  const {cells}=world(state([0]));
  const model={actor:5,places:[6,11],target:[7,12],floors:cells.map(()=>true),m:{cells},
    ids:new Map(cells.map((t,i)=>[key(t.p),i])),contract:{h:[1,0],k:[2,0]}};
  const t=plan(model,[1,2,3,4],10,new Set(),{mobilityTrials:true});
  assert(t.path.length);assert.equal(t.maneuver.length,3);
  assert.deepEqual(configuration('factoredmobilitytrialswithoutmobilitytrials'),configuration('factoredsequencetrials'));
});
