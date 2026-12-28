import assert from 'node:assert/strict';
import test from 'node:test';
import {configuration} from '../../src/gsa/factors/agent.mjs';
import {journey,planJourney,debit,prices,ceiling,blocks} from '../../src/gsa/factors/journey.mjs';
import {journeyCounts,readOffers,rebindRoute,alternateJourney,bindRoute,JourneyStudy} from '../../src/gsa/factors/journey-study.mjs';
import {Traversals} from '../../src/gsa/factors/traversals.mjs';
import {tour} from '../../src/gsa/factors/itinerary.mjs';
const graph=(lists,extra={})=>{
  const sites=lists.map((_,i)=>[i,0]);
  const edges=lists.map(row=>row.map(t=>{
    const e=typeof t==='number'?{to:t}:t;
    return {command:{d:6,p:sites[e.to]},...e};
  }));
  return {start:0,edges,sites,support:lists.length,step:1,required:[],...extra};
};
function walk(w,targets,from=w.initial){
  for(const k of targets){
    const e=w.options(from).find(t=>t.to===k&&!t.address);
    if(!e)return;
    from=w.advance(from,e).state;
  }
  return from;
}
const point=i=>({d:6,p:[i,0]});
const history=(...steps)=>steps.map(to=>({input:{to},at:to}));
const junction=()=>graph([[1],[0,2,3],[1],[4],[0]],{sites:[[0,0],[1,0],[2,0],[1,1],[0,1]],goal:2});
test('travelling laws can be withdrawn independently',()=>{
  assert.deepEqual(configuration('factoredjourneyswithoutjourneys'),configuration('factoredrolesets'));
});
test('W001 M · two arrivals at the same site support different continuations',()=>{
  const w=journey(junction(),{entry:'across'});
  const left=walk(w,[1]),below={...left,prev:3};
  assert.notEqual(w.key(left),w.key(below));
  assert.deepEqual(w.options(left).map(t=>t.to),[3]);
  assert.deepEqual(w.options(below).map(t=>t.to),[0,2]);
});
test('W001 P · infer a relative option using positive and negative prompts on approach',()=>{
  const records=history(1,3);
  records[0].offers={seen:[3],blank:[0,2]};
  records[1].offers={seen:[4]};
  const q=rebindRoute(junction(),records,{keep:80,limit:80});
  assert(q.accepted.length);assert(q.accepted.every(r=>['turn','across'].includes(r.model.entry)));
  assert(q.stats.refuted>0);
});
test('W002 M · batch fees for effects, distance, time and distinct novelties disagree',()=>{
  const descriptor={distance:4,effects:2,duration:6,fresh:0};
  assert.deepEqual(['decision','distance','effects','duration','fresh'].map(unit=>
    debit({unit,width:2,fee:1},descriptor)),[2,3,2,4,1]);
  assert.throws(()=>debit({width:0}));
  assert.equal(ceiling([],[]),undefined);
});
test('W002 P · separate prices with crossed evidence and reserve the last part of a return',()=>{
  const readings=[[1,2,1,2],[4,2,5,4],[2,1,4,3],[1,3,2,2]];
  const q=prices(readings.map(([distance,effects,duration,paid])=>({input:{distance,effects,duration},paid})));
  assert.deepEqual(q.choices,[{unit:'duration',width:2,fee:1}]);
  const w=journey(graph([[{to:2,duration:9},1],[2],[]],{goal:2}),q.choices[0]);
  const choice=planJourney(w,{reserve:2,funds:6});
  assert.deepEqual(choice.path.map(t=>t.to),[1,2]);assert.equal(choice.cost,4);
  assert(!planJourney(w,{reserve:3,funds:6}).path);
});
test('W003 M · a hidden offer, a genuine absence and an observed refusal remain distinct',()=>{
  const w=journey(junction()),s=walk(w,[1]);
  assert(readOffers(w,s,{blank:[0],masked:[0]}).agrees);
  assert(!readOffers(w,s,{blank:[0]}).agrees);
  assert(!readOffers(w,s,{masked:[0],refused:[0]}).agrees);
  assert(!readOffers(w,s,{seen:[4]}).agrees);
});
test('W003 P · uncover a matching site before eliminating a putative option',()=>{
  const trials=history(1);
  trials[0].offers={seen:[3],masked:[2],blank:[2]};
  const q=()=>rebindRoute(junction(),trials,{keep:80,limit:80}).accepted;
  assert(q().some(r=>!r.model.entry));
  trials[0].offers.masked=[];
  assert(q().length);assert(q().every(r=>r.model.entry));
  trials[0].offers.refused=[3];assert(!q().length);
});
test('W004 M · a one-way edge has a predecessor but no physical inverse',()=>{
  const w=journey(graph([[1],[2],[3],[0]],{start:1,goal:0}));
  assert.equal(w.bound(w.initial).lower,3);
  assert(!walk(w,[0]));assert.deepEqual(planJourney(w).path.map(e=>e.to),[2,3,0]);
});
test('W004 P · price the return on the directed graph with obligations and resources',()=>{
  const m=graph([[1,2],[3],[3],[0]],{goal:0,required:[1,2]});
  const a=journey(m),b=journey(m,{visits:'fresh'});
  assert.equal(planJourney(a,{remaining:6}).cost,6);
  assert(!planJourney(a,{remaining:5}).path);
  assert(!planJourney(b,{remaining:6}).path);
  assert(!planJourney(a,{funds:6,reserve:1}).path);
});
test('W020 M · the swept prefix and initial state can independently grant several properties',()=>{
  const m=bindRoute(graph([[3],[],[],[]],{required:[0,1,2,3]}));
  assert.deepEqual(m.edges[0][0].via,[1,2]);
  for(const swept of [true,false])for(const initial of [true,false]){
    const w=journey(m,{swept,initial});
    assert.equal(w.done(walk(w,[3])),initial&&swept);
  }
});
test('W020 P · equal lengths can yield different union sizes and preserve prior evidence on a return',()=>{
  const w=journey(graph([[1,2],[0],[0]],{required:[0,1,2]}));
  assert(w.done(walk(w,[1,0,2,0])));assert(!w.done(walk(w,[1,0,1,0])));
  const t=history(1,0,2);t[2].have=[0,1,2];t[2].credit=true;
  const q=rebindRoute(graph([[1,2],[0],[0]],{required:[0,1,2]}),t);
  assert(q.accepted.length);assert(q.accepted.every(t=>!t.model.visits||t.model.visits==='carry'));
});
function changing(){
  const by=(to,factor)=>({to,factor});
  return graph([[by(1,0)],[by(2,1)],[by(3,0)],[by(4,2)],[by(5,0)],[]],
    {required:[0,1,2,3,4,5],domains:[2,2,2]});
}
test('W021 M · two layer transitions need different connectors between identical blocks',()=>{
  const w=journey(changing(),{visits:'fresh'});
  assert(!blocks(w,[0],[[1]]));
  const b=blocks(w,[0],[[1],[2]]);
  assert.deepEqual(b.starts,[0,2,4]);
  assert.deepEqual(b.links,[[],[1],[2]]);
});
test('W021 P · a transferred word is checked at every new exit before reusing it',()=>{
  const lib=new Traversals(true),m=changing();
  lib.accept([2],[0],'example');
  assert.equal(lib.recall(m,5).path.length,5);
  assert(!lib.recall(m,4));m.edges[4]=[];
  assert(!lib.recall(m,5));
});
test('W022 M · producing more than one result per edge lowers the optimistic bound',()=>{
  const m=graph([[{to:1,gives:[7,9]}],[{to:2,gives:[8,9]}],[]],{required:[7,8,9]});
  const w=journey(m);
  assert.equal(w.bound(w.initial).lower,2);
  assert.equal(planJourney(w).cost,2);
});
test('W022 P · charge a proven connector only once and keep incomplete searches open',()=>{
  const w=journey(graph([[1],[{to:2,gives:[2,3]}],[3],[]],{goal:3,required:[2,3]}));
  assert.equal(w.bound(w.initial).lower,3);
  assert.equal(planJourney(w).cost,3);
  assert(planJourney(w,{limit:1}).cut);
  assert(!planJourney(w,{remaining:2}).path);
});
test('W205 M · one address can edit an inaccessible prefix without traversing an edge',()=>{
  const m=graph([[1],[2],[3],[]]);
  const w=journey(m,{visits:'edit',address:point});
  const s=walk(w,[1,2,3]);assert(!walk(w,[0],s));
  const a=w.options(s).find(t=>t.to===0);
  const r=w.advance(s,a);
  assert(r.rewind);assert.deepEqual(r.state.have,[0]);assert.equal(r.state.paid,4);
  assert.deepEqual(r.state.trail,w.initial.trail);
});
test('W205 P · an addressed return distinguishes editing from traversing an old site',()=>{
  const m=graph([[1],[2],[3],[]]);
  const events=history(1,2,3,1);
  const last=events.at(-1);last.have=[0,1];last.input.address=true;
  const r=rebindRoute(m,events);
  assert(r.accepted.length);assert(r.accepted.every(t=>t.model.visits==='edit'));
  last.input.address=false;assert(!rebindRoute(m,events).accepted.length);
});
test('W206 M · equal counts and equal endpoint need not imply equal retraction',()=>{
  const w=journey(graph([[1,2],[2,3],[1,3],[]]),{visits:'edit',address:point});
  const a=walk(w,[1,2,3]),b=walk(w,[2,1,3]);
  assert.deepEqual(a.have,b.have);assert.notEqual(w.key(a),w.key(b));
  const shorten=s=>w.advance(s,w.options(s).find(t=>t.to===1)).state.have;
  assert.deepEqual(shorten(a),[0,1]);assert.deepEqual(shorten(b),[0,1,2]);
});
test('W206 P · a click outside the offer only restores a plan after an independent marker',()=>{
  const m=graph([[1],[2,4],[3],[],[]],{goal:4});
  const stats=journeyCounts(),p={steps:[],expected:{path:[0,1,2,3],mark:{kind:'tip',sites:m.sites}},confirmed:0};
  const j=new JourneyStudy(m,p.expected,stats);
  j.records=history(1,2,3);j.state=walk(j.world,[1,2,3]);
  assert(!j.redirect(p,point(1),{kinds:new Map()},2,'now'));
  const marker={kinds:new Map([['tip',[{p:[1,0]}]]])};
  assert(j.redirect(p,point(1),marker,2,'now'));
  assert.deepEqual(p.expected.path,[0,1]);assert.equal(p.steps[0].to,4);
});
test('W207 M · taking an articulation can remove access to multiple unfinished regions',()=>{
  const m=graph([[1,2],[3],[1],[]],{goal:3,required:[1,2,3]});
  const w=journey(m,{visits:'fresh',terminal:true});
  assert(w.bound(walk(w,[1])).stranded);
  const r=planJourney(w,{remaining:3});
  assert.equal(r.eliminated,1);
  assert.deepEqual(r.path.map(t=>t.to),[2,1,3]);
});
test('W207 P · constrained coverage can be reconsidered using a necessary revisit',()=>{
  const m=graph([[1,2,3],[0],[0],[]],{goal:3,required:[0,1,2,3]});
  assert(!tour(m));assert(!alternateJourney(m,4,journeyCounts()));
  const plan=alternateJourney(m,5,journeyCounts());
  assert.deepEqual(plan.steps.map(e=>e.to),[1,0,2,0,3]);
});

test('a costly suffix is replaced only with an independently identified, affordable route',()=>{
  const m=graph([[{to:2,duration:10},1],[2],[]],{goal:2});
  const stats=journeyCounts();
  const h=new JourneyStudy(m,{meters:[{left:4}]},stats);
  const p={steps:[m.edges[0][0]]};
  assert(!h.reprice(p,h.forecast(p.steps),6,[6]));
  h.meters[0].rows=[[1,2,1,2],[4,2,5,4],[2,1,4,3],[1,3,2,2]].map(([distance,effects,duration,paid])=>
    ({input:{distance,effects,duration},paid}));
  const q=h.reprice(p,h.forecast(p.steps),6,[6]);
  assert.equal(q.revision.instead,4);
  assert.deepEqual(p.steps.map(t=>t.to),[1,2]);assert.equal(stats.repriced,1);
});
