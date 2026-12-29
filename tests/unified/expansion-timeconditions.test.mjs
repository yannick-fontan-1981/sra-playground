import test from 'node:test';
import assert from 'node:assert/strict';
import * as s from '../../src/gsa/factors/sign-experiments.mjs';
import * as t from '../../src/gsa/factors/time-experiments.mjs';
import {Rates,Reserves} from '../../src/gsa/factors/rates.mjs';
import {configuration} from '../../src/gsa/factors/agent.mjs';
const forms=[{form:'a',roles:[1,0]},{form:'b',roles:[0]}];
const resolve=t=>t.form==='a'?{kept:true,effect:[2,-1]}:{kept:false,effect:[3]};
test('W124 M · one choice may bind independent immediate and persistent parts to two recipients',()=>{
  const r=s.groupMeaning(forms,resolve,2);
  assert.deepEqual(r.impulse,[3,0]);assert.deepEqual(r.rate,[-1,2]);assert.equal(r.terms.length,3);
  assert.equal(s.groupMeaning(forms,resolve,1),undefined);
});
test('W124 P · exchanging groups and exchanging arguments have distinct effects without advancing time',()=>{
  const q=s.exchangeGroups([forms,[forms[1]]],0,resolve,2,{before:2,after:2});
  assert.equal(q.consumes,false);assert.equal(q.readdressed,1);
  assert.deepEqual(q.rival.rate,[0,0]);assert.deepEqual(q.inverted.rate,[2,-1]);
});
test('W125 M · account for the unexplained residual after instant and known delayed effects',()=>{
  assert.deepEqual(s.carriedEffect([5,7],[9,8],[2,0],[1,2]),[1,-1]);
  assert(!s.carriedEffect([5],undefined,[4],[1]));
});
test('W125 P · isolate a prior installation with identical present input and conditions',()=>{
  const old={command:'x',ref:1,context:4,rest:[1,2],installed:false},trial={...old,ref:2,rest:[1,4],installed:true};
  const tests=s.isolateCarry([old,{...old,command:'y'},{...old,context:6}],trial);
  assert.deepEqual(tests,[{ref:1,effect:[0,2],absent:false}]);
});
const rule={form:'transfer',roles:[2,3],effect:[-1,1],retained:true};
test('W126 M · retain operator structure, ordered arguments, duration and disconnected parts',()=>{
  const r=s.signParts({...rule,reading:{shape:'q',slots:[{parts:[2,4]}]}});
  assert.deepEqual(r.parts,[[2,4]]);assert.equal(r.duration,'recurring');
  assert.deepEqual(r.order,[2,3]);assert.equal(r.operator,'q');
  assert(!s.signParts({...rule,effect:[3]}));
});
test('W126 P · change arguments and orientation independently and test the third tick',()=>{
  const a=s.transplant(s.signParts(rule),[4,8]);
  assert.equal(a.length,4);assert.deepEqual(a[0].readings[2].values,[[4,-3],[8,3]]);
  assert.deepEqual(a[1].readings[2].values,[[8,-3],[4,3]]);
  assert.deepEqual(a[2].readings[2].values,[[4,3],[8,-3]]);
  assert.deepEqual(s.transplant(s.signParts(rule),[5,5])[0].readings[2].values,[[5,0]]);
});
const transient=[{time:1,holds:false},{time:2,holds:true,stable:true,terminal:true}];
test('W127 M · a transient violation can be repaired by the end of a turn',()=>{
  const a=t.verdictWindows(transient,false);
  assert.equal(a.step.first,1);assert.equal(a.turn.holds,true);assert.equal(a.final.holds,null);
});
test('W127 P · incomplete positive samples cannot refute a rule that checks every intermediate state',()=>{
  assert.deepEqual(t.firstRefutation(transient,true,true,true).refuted,[{k:'step',at:1}]);
  assert.deepEqual(t.firstRefutation(transient.slice(1),true,false,false).refuted,[]);
});
const start={values:[1],rate:[0],limits:[[0,2]]};
test('W128 M · equal readings can hide different continuations and prerequisites',()=>{
  for(const change of [{rate:[1]},{preconditions:[1]},{queued:[0]},{closed:true}])
    assert.notEqual(t.futureSignature(start),t.futureSignature({...start,...change}));
});
test('W128 P · compare the earliest divergent outcome or permission on the same suffix',()=>{
  assert.equal(t.distinguishFuture(start,{...start,rate:[1]},[{}]).reason,'effect');
  assert.deepEqual(t.distinguishFuture(start,{...start,preconditions:['ready']},[{}, {requires:['ready']}]),
    {step:2,reason:'access'});
  assert(!t.distinguishFuture(start,start,[{}]));
});
const seq=[[{i:0,impulse:[1]},{i:1,impulse:[-1]}],[{i:0,impulse:[1]}]];
test('W129 M · both immediate results are legal, only one admits a suffix',()=>{
  const g=t.futureLayers(start,seq);
  assert.deepEqual(g.layers.map(z=>z.size),[1,2,1]);
  assert.equal(t.futureLayers(start,seq,1).cut,true);
});
test('W129 P · inverse reachability separates a cutoff and a missing operator from an impossible plan',()=>{
  assert.deepEqual(t.viableFirst(t.futureLayers(start,seq)).choices,[1]);
  assert.equal(t.viableFirst(t.futureLayers(start,seq,1)).status,'limit');
  assert.equal(t.viableFirst(t.futureLayers(start,[[]])).status,'unknown');
  assert.equal(t.viableFirst(t.futureLayers(start,[[{i:0,impulse:[5]}]])).status,'impossible');
});
const b={canUndo:true,canReset:true,left:6,o:{frame_hash:'lost'}},initial={hash:'entry'},last={hash:'prepared'};
test('W130 M · resetting may require reconstruction of a useful preparation even at identical command price',()=>{
  const r=t.retryOptions(b,initial,last,6,3,2);
  assert.deepEqual(r.map(x=>x.cost),[4,6]);
  assert.deepEqual(t.retryOptions(b,initial,last,4,3,2).map(x=>x.host),['undo']);
});
test('W130 P · require confirmation and allow a complete restart when the same preparation is available',()=>{
  const r=t.retryOptions(b,initial,last,6,3,2);
  assert.equal(t.recoverPlan(r,x=>x.host==='reset').host,'reset');
  assert(!t.recoverPlan(r,()=>undefined));
  const book=new Reserves({timeTests:true});book.retry=3;
  assert.equal(book.recovery({...b,canUndo:false},initial,initial).host,'reset');
  book.retry=3;assert(!book.recovery({...b,canUndo:false},initial,last));
});
test('W131 M · an identical endpoint does not cancel an installed effect without terminal credit',()=>{
  const a={...start,rate:[2]};
  assert.deepEqual(t.terminalObligations(a,false).rate,[2]);
  assert.deepEqual(t.terminalObligations(a,true).rate,[0]);assert.deepEqual(a.rate,[2]);
});
test('W131 P · only an observed closure can drop the cost and danger of a pending action',()=>{
  const a={...start,rate:[2]};
  assert.equal(t.priceRemainder(a,undefined,[{}]).violation,1);
  assert.equal(t.priceRemainder(a,true,[{}]).paid,0);
});
test('The GSA reserve planner carries the group contrasts alongside its candidate',()=>{
  const config=configuration('factoredtimeconditions');
  assert.deepEqual(configuration('factoredtimeconditionswithouttimeconditions'),configuration('factoredepisodetests'));
  const controller=new Reserves({timeTests:config.timeTests});
  const book=controller.book;
  assert(book instanceof Rates);
  book.law=()=>({kept:false,effect:[1]});
  const screen={...start,stock:[],directions:[1,2],choices:[[[forms[1]],[forms[1]]]]};
  const pick=controller.propose(null,[1,2],3,screen);
  assert.equal(pick.proof.inquiry.backward.status,'feasible');
  const feedback=book.inquiry.measure(screen,book,0,[],[2],true,undefined,true);
  assert(feedback.remainder.closed);
});
