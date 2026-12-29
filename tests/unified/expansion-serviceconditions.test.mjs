import test from 'node:test';
import assert from 'node:assert/strict';
import * as e from '../../src/gsa/factors/service-evidence.mjs';
import * as p from '../../src/gsa/factors/service-paths.mjs';
import {ServiceEvidence,forecastServices,checkOrders,investigateView} from '../../src/gsa/factors/service-study.mjs';
import {Accord} from '../../src/gsa/factors/accord.mjs';
import {configuration} from '../../src/gsa/factors/agent.mjs';

const base={before:'a',after:'b',ref:1,context:'fixed'};
const sample=(actor,source,ref=1,after='b')=>e.relationRecord(actor,4,source,8,{...base,ref,after});
test('W088 M · the moving carrier is distinct from both the stimulus and the readable variable',()=>{
  assert.equal(sample(1,7).remote,true);
  assert.equal(sample(2,4).remote,false);
  assert.equal(sample(1,undefined),undefined);
  assert.equal(sample(1,5,2,'a').changed,false);
});
test('W088 P · vary carrier and legend separately while the surface and receiver stay fixed',()=>{
  const tests=e.separateRoles([sample(1,2,2,'c'),sample(3,5,3),sample(2,2,4),sample(1,5)],sample(1,5));
  assert.deepEqual(tests.map(t=>[t.key,t.independent]),[['source',true],['actor',false]]);
});
test('W089 M · a rearming loop includes the exit and every secondary switch',()=>{
  const loop=p.rearmingLoops([{contact:'a',site:0,setting:0},{site:1,contact:'b'},
    {contact:'a',site:0,setting:2},{site:1,contact:'b',setting:0,amount:3}]);
  assert.equal(loop[0].cost,3);
  assert.equal(loop[0].beforeExit,2);assert.equal(loop[0].after,0);
  assert.deepEqual(loop[0].side,['b','b']);assert.equal(loop[1].exit,-1);
});
test('W089 P · compare equal duration loops with an adverse exit, an exhausted arrival and a useful continuation',()=>{
  const t={exit:3,cost:3,remaining:2,after:0,beforeExit:2};
  const r=p.cycleComparison([t,{...t,after:2,remaining:0},{...t,after:2},{...t,after:2,exit:-1}],x=>x===2);
  assert.equal(r.closed,3);assert.equal(r.lost,1);assert.equal(r.winner.remaining,2);
});
test('W090 M · the same nominal debit, collection and refill depend on their relative order',()=>{
  const s={amount:1,capacity:6,grant:2,refill:true};
  assert.equal(p.resolveDeadline(s,['pay','refill','collect']).amount,8);
  assert.equal(p.resolveDeadline(s,['pay','collect','refill']).amount,6);
  assert.equal(p.resolveDeadline(s,['pay','expire','collect','refill']).blocked,'expire');
});
test('W090 P · expose a deadline at exact exhaustion and hold the terminal signal distinct',()=>{
  const s={amount:1,capacity:3,refill:false};
  assert(p.deadlineTests(s,true).sensitive);
  assert(!p.deadlineTests(s,false).sensitive);
  assert(!p.deadlineTests({...s,amount:2},true).sensitive);
});
test('W091 M · initial placement, occupation, entry, departure and missing information are not interchangeable',()=>{
  const phases=[[null,0],[0,0],[1,0],[0,2],[0,null]].map(([a,b])=>e.encounter(a,b,0,4,7,1).phase);
  assert.deepEqual(phases,['initial','stay','enter','depart','unknown']);
});
test('W091 P · two approaches with a quiet exit and stay isolate an entry trigger',()=>{
  const events=[[0,1,false],[1,0,true],[0,0,false],[0,2,false],[2,0,true]]
    .map(([a,b,hit],k)=>e.encounter(a,b,0,0,+hit,k));
  const r=e.dateTrigger(events);
  assert(r.tested);assert.equal(r.approaches,2);assert.deepEqual(r.possible,['enter']);
  assert(e.dateTrigger(events.slice(0,2)).possible.includes('occupancy'));
});
test('W092 M · a shared tool may invalidate an earlier acquisition even with an unchanged final pose',()=>{
  const r=p.serviceCosts([{settle:['a']},{lost:['a'],cost:2},{settle:['b']}],['a','b']);
  assert(!r.done);assert.deepEqual(r.lost,['a']);assert.equal(r.spent,4);
});
test('W092 P · account for setup costs and repeated obligations when choosing the first beneficiary',()=>{
  const s=(a,b,k)=>p.serviceCosts([{cost:k},{settle:[a]},{settle:[b]}],['a','b']);
  const r=p.bestOrder([s('a','b',4),s('b','a',2),s('a','b',8)],6);
  assert.equal(r.shortest.timing[0].recipient,'b');assert.equal(r.other.spent,6);assert.equal(r.rejected,1);
  const plan=checkOrders({results:[{commands:[1,3],events:[{i:0,settled:'a'},{i:1,settled:'b'}]}]},['a','b'],4);
  assert.equal(plan.shortest.spent,2);
});
test('W093 M · retain a goal with provenance while its possible supports remain out of view',()=>{
  assert.equal(e.rememberedNeed('x',{},[1]),undefined);
  const t=e.rememberedNeed('x',{last:0},[1,1,2]);
  assert.deepEqual(t.alternatives,[1,2]);assert.equal(t.ref,0);assert(!t.resolved);
});
test('W093 P · information requires a feasible return, and incomplete coverage cannot establish absence',()=>{
  const t=e.rememberedNeed('x',{last:1},[1,2]);
  const sites=[{site:1,out:2,test:1,back:5,information:4},{site:2,out:2,test:1,back:1,information:1}];
  const r=e.inspectNeed(t,sites,5);assert.equal(r.choice.site,2);assert(!r.exhausted);
  assert(!e.inspectNeed(t,sites,9,4).choice);t.inspected=[1,2];
  assert(e.inspectNeed(t,sites,20).exhausted);
});
const figure=(tokens,scale=1)=>({a:2,b:2,tokens,scale,p:[0,0]});
const x=figure([1,2,3,4]),y=figure([3,1,4,2],2);
test('W094 M · the inverse pose and scale remain available after recognizing the same figure',()=>{
  const d=e.visualDifference(x,y);
  assert.deepEqual(d.poses,[{turns:1,undo:3}]);assert(!d.strict&&!d.scale);
  const t=figure([0,0,0,0]);assert.equal(e.visualDifference(t,t).poses.length,4);
});
test('W094 P · isolate the feature needed for credit and withhold conclusions if both features vary',()=>{
  const r=(ref,held,accepted)=>({ref,difference:e.visualDifference(held,y),accepted});
  const contrasts=e.creditContrast([r(2,x,false),r(3,{...x,scale:2},false),r(4,{...y,scale:1},true)],r(1,y,true));
  assert.deepEqual(contrasts.map(t=>[t.feature,t.sensitive]),[['turn',true],['size',false]]);
});

test('W095 M · distinguish an entry guard from a timer by observing maintained presence',()=>{
  const history=[{at:true,was:true,elapsed:3,fired:false}];
  assert.deepEqual(p.firingCandidates(history),['enter']);
  assert.deepEqual(p.firingCandidates([{at:true,fired:false}]),['enter','delay']);
});
test('W095 P · compare reentry and waiting and stop when the requested setting occurs',()=>{
  const a={at:true,was:true,elapsed:3,goal:true};
  const q=p.repeatExperiment(['present','enter'],[{name:'wait',steps:[a,a]},{name:'leave',steps:[{...a,at:false,goal:false},{...a,was:false}]}],s=>s.goal);
  assert.equal(q.name,'wait');assert.equal(q.steps.length,1);
});
test('W096 M · the same site can be exhaustible or renewable while the reserve itself can be filled again',()=>{
  const path=[{source:4},{},{source:4},{}];
  assert(!p.supplySegments(1,2,path).feasible);
  path[2].renewable=true;
  assert(p.supplySegments(1,2,path).feasible);
});
test('W096 P · check if a future exit relies on having an unused supply',()=>{
  const r=p.sourceDependence(2,3,[{},{source:'a'},{},{}]);
  assert(r.tests[0].essential);assert.equal(r.tests[0].other.blocked,2);
  assert(!p.sourceDependence(5,3,[{},{source:'a'},{}]).tests[0].essential);
});
test('W097 M · a chosen entry covers autonomous phases up to the first available decision',()=>{
  const t=p.delegatedStep({site:1},[{site:2,risk:3},{site:3,controlled:true},{site:4}]);
  assert.deepEqual(t.exposed,[1,2,3]);assert.equal(t.cost,1);assert.equal(t.risk,3);
});
test('W097 P · a short entry cannot replace a safe complete release',()=>{
  const trial=r=>p.delegatedStep({site:1},r);
  const q=p.releaseComparison([trial([]),trial([{site:2,controlled:true,risk:3}]),
    trial([{site:3},{site:2,risk:1,controlled:true}])],x=>x===2,1);
  assert.equal(q.risk,1);assert.equal(q.exposed.length,3);
});
test('W098 M · repeated transformations reach an orbit and a search cutoff is explicit',()=>{
  const a=p.closure(0,[x=>[(x+2)%8]],x=>x);
  assert.deepEqual(a.values,[0,2,4,6]);assert(a.complete);
  assert(!p.closure(1,[x=>[x+1]],x=>x,4).complete);
});
test('W098 P · challenge a preserving family with an operation that breaks one necessary invariant',()=>{
  const o=p.closure(0,[x=>[(x+2)%8]],x=>x);
  const props={parity:n=>n%2,small:n=>n<10};
  const trials=[{id:'a',before:0,after:1},{id:'b',before:0,after:13}];
  const r=p.missingChanges(o,1,props,trials);
  assert.deepEqual(r.missing,['parity']);assert.deepEqual(r.tests[1].side,['small']);
  assert(!p.missingChanges({...o,complete:false},1,props,trials));
});
test('W099 M · a moving contact may be crossed or vacated but only a simultaneous arrival counts',()=>{
  const q=[0,1,2,3].map(site=>({site}));
  assert.deepEqual(p.meetingAt(q,i=>[1,0,3,3][i]).map(t=>t.type),['cross','meet']);
  assert.equal(p.meetingAt(q,i=>[1,4,4,4][i])[0].type,'vacated');
});
test('W099 P · phase changes require a legal delay and a budgeted exit',()=>{
  const r=[0,1,2].map(site=>({site}));
  const choices=[{steps:r,name:'now'},{steps:r,name:'later',delay:2,offset:2}];
  const solve=n=>p.safeMeeting(choices,i=>[4,4,2,1,3][i],(t,i)=>i===2?undefined:1,n);
  assert.equal(solve(3),undefined);assert.equal(solve(4).route,'later');
});
test('W100 M · distinguish a retained credit after changing tools from an unobserved claim',()=>{
  const old={site:0,ref:1,agent:0,accepted:true,setting:'a',visible:true};
  const r=e.creditState(old,{...old,ref:2,agent:2,setting:'b'});
  assert(r.maintained);assert(!e.creditState(r,{ref:3,visible:false}).visible);
  assert(e.creditState(r,{...old,accepted:false,ref:4}).reopened);
});
test('W100 P · recheck the former recipient and restore precisely the invalidated obligations',()=>{
  const bank=new Map([['a',{visible:true,accepted:true,maintained:true}],['b',{visible:false,accepted:true}]]);
  assert.deepEqual(e.pendingTargets(['a','b','c'],bank),['b','c']);
  bank.get('a').accepted=false;assert.equal(e.pendingTargets(['a','b','c'],bank).length,3);
});
test('W101 M · a reliable frame and an uncertain registration support different rivals',()=>{
  assert.deepEqual(e.alternativesAt({},true,false),['obscured','obsolete']);
  assert.deepEqual(e.alternativesAt({},false,false),['obscured','frame']);
  assert.equal(e.alternativesAt({},undefined,false).length,3);
});
test('W101 P · distinguish a concealed target from stale memory without treating an unobservable view as evidence',()=>{
  const rivals=['a','b','c'],v={site:1,out:1,back:1,expected:{a:1,b:1,c:0}};
  const r=e.clarifyReference(rivals,[v,{...v,site:2,expected:{a:1}},{...v,site:3,back:6,expected:{a:1,b:2,c:3}}],4);
  assert.equal(r.site,1);assert.equal(r.gain,1);
  const q=investigateView({target:x,reference:{evidence:{last:2},compatible:true}},{through:[1],extra:1},3);
  assert(q.contrast.gain>0);
});
test('The shared prediction is passed to GSA and can be removed without disturbing the other modules',()=>{
  const config=configuration('factoredserviceconditions');
  const a=new Accord(config);
  assert(a.service instanceof ServiceEvidence);
  assert.deepEqual(configuration('factoredserviceconditionswithoutserviceconditions'),configuration('factoredvisibleprofiles'));
  const r=forecastServices({v:{display:x,target:y},paths:[[{p:[1,0],marker:{item:'op'},deposit:[1,0],state:{x:y,amount:2}}]],
    origin:[0,0],amount:1,capacity:2,refills:new Map([['1,0',1]]),remaining:5});
  assert.equal(r.deadlines.length,1);assert.equal(r.stocks[0].remaining,2);
  assert.equal(a.service.note({display:x,target:y},y,'body','0,0','1,1','1,1','f',1,true).phase,'enter');
});
