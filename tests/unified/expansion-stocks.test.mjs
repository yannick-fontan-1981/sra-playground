import assert from 'node:assert/strict';
import test from 'node:test';
import {configuration} from '../../src/gsa/factors/agent.mjs';
import {custody,netProducts,predictBalance,reserveRoles,multiset} from '../../src/gsa/factors/material-flow.mjs';
import {obligations,provision as produce} from '../../src/gsa/factors/material-study.mjs';
import {reduceFront,addUnit,provision,eligible,optimizeQueues,examineSuffix,separation} from '../../src/gsa/factors/ordered-resources.mjs';
const ledger={stock:[{kind:'u',owner:'A',count:2},{kind:'u',owner:'B',count:0}],held:null};
const take={op:'select',account:'A',kind:'u'},pass={op:'transfer',owner:'B'};
const chain=(...ops)=>debit=>ops.reduce((s,op)=>custody(s,op,{debit}),ledger);
test('W029 M · separate reservation, change of custody and actual consumption',()=>{
  const readings=['select','transfer','consume'].map(debit=>[
    chain(take)(debit),chain(take,pass)(debit),chain(take,pass,{op:'consume'})(debit)
  ].map(s=>s.stock[0].count));
  assert.deepEqual(readings,[[1,1,1],[2,1,1],[2,2,1]]);
  assert.equal(chain(take,pass)('transfer').held.owner,'B');
  assert.equal(custody(ledger,{...take,account:'B'}),undefined);
});
test('W029 P · cancellation restores the original owner and never mints a second unit',()=>{
  for(const debit of ['select','transfer','consume']){
    const q=chain(take,pass,{op:'transfer',owner:'C'},{op:'return'})(debit);
    assert.deepEqual(q,ledger);assert.equal(custody(q,{op:'return'}),undefined);
  }
});
const rules=[{from:['r'],to:['u','w'],price:3,slots:0},
  {from:['r'],to:['u','t'],price:3,slots:0},{from:['w'],to:['v'],price:3,slots:0}];
test('W030 M · identical deliveries leave residues with different utility',()=>{
  const initial=multiset(['r']),left=netProducts(initial,[0],rules,['u'],rules),right=netProducts(initial,[1],rules,['u'],rules);
  assert.equal(left.cost,right.cost);assert.notDeepEqual(left.remaining,right.remaining);
  assert.deepEqual(left.usable,[false,false,true]);assert(!right.usable.some(Boolean));
  assert(!netProducts(initial,[1,2],rules,['u','v']));
});
test('W030 P · verify recycling of byproducts and price the complete chain before offering production',()=>{
  const b=multiset(['r']),q=multiset(['u','v']);
  assert(!produce(b,q,rules,5));
  const chosen=produce(b,q,rules,6);
  assert.deepEqual(chosen.route,[0,2]);
  assert(netProducts(b,chosen.route,rules,['u','v']).remaining.every(([,n])=>n===0));
  assert(!netProducts(b,chosen.route,rules,['u','v','w']));
});
test('W031 M · identity, multiplicity and interchangeable uses are separate obligations',()=>{
  const compatible=(unit,roles)=>roles.includes(unit);
  assert.equal(reserveRoles(['r'],[['r'],['r']],compatible).status,'infeasible');
  assert.equal(reserveRoles(['r','r'],[['r'],['r']],compatible).status,'reserved');
  const q=reserveRoles(['r','v'],[['r','v'],['r']],compatible);
  assert.deepEqual(q.assigned,[1,0]);assert.deepEqual(q.order,[1,0]);
  assert.equal(reserveRoles([1],[1],undefined,0).status,'unknown');
});
test('W031 P · resume a half-loaded process and pay only for absent inputs and the final commitment',()=>{
  const g={rules:[{from:[1,2],to:[3,4],price:5,slots:0}],goals:[{c:3},{c:4}]};
  const s={stock:[[1,0],[2,1],[3,0],[4,0]],given:[false,false],loads:[[1,null]],hand:null};
  assert(!obligations(g,s,12));
  const r=obligations(g,s,7,{stockLaws:true});
  assert.equal(r.path.length,7);assert.equal(r.search.resumed,3);
  assert(!obligations(g,s,6,{stockLaws:true}));
  const first=predictBalance(g,s,{op:'take',c:2});
  const suffix=obligations(g,first,6,{stockLaws:true});
  assert.deepEqual(suffix.path,r.path.slice(1));
  assert(!obligations({...g,goals:[{c:3},{c:3}]},s,22,{stockLaws:true}));
});
const rel=[[1,2],[2,3],[3,1]];
test('W121 M · consumption from either end preserves the physical order of all surviving units',()=>{
  const a=[1,2,3],b=[3,1];
  assert.deepEqual(reduceFront(a,[3],rel).left,[2,3]);
  assert.deepEqual(reduceFront(a,[3],rel,{tail:true}).left,[1,2]);
  assert.deepEqual(reduceFront([1],b,rel,{otherTail:true}).right,[3]);
  assert.deepEqual(addUnit(a,[4,5],{supplyFirst:true}),[5,4,1,2,3]);
  assert.deepEqual(a,[1,2,3]);assert.deepEqual(b,[3,1]);
});
test('W121 P · choose an end then simulate future consumers through exhaustion',()=>{
  const stages=[{left:[1,2,3],right:[3],supply:0},{right:[1],supply:0}];
  assert(provision(stages,rel,[2]));
  const other=provision(stages,rel,[2],{tail:true});
  assert(!other);
  assert.deepEqual(provision(stages,rel,[2]).plan.at(-1).survivors,[3]);
});
test('W122 M · two histories converge only once the residual dependency disappears',()=>{
  const a=[1,2,3],b=[2,1,3];
  assert.equal(separation(a,b,[{right:[]}],rel).open,true);
  const different=separation(a,b,[{right:[]},{right:[1,2]}],rel);
  assert.equal(different.different,1);
  const q=separation(a,b,[{right:[]},{right:[1,1]}],rel);
  assert.equal(q.rejoined,2);
  const unknown=separation(a,b,[{right:[4]}],rel);
  assert.equal(unknown.unknown,0);
});
test('W122 P · an adjacent swap preserving the multiset still has a later distinguishing continuation',()=>{
  const plan=[{queue:[1,2],right:[],add:[]},{queue:[1,2],right:[1],add:[]}];
  const r=examineSuffix(plan,rel,{},1);
  assert.equal(r.tests[0].different,1);assert.equal(r.cut,true);
  assert.equal(r.tests[0].compared,2);
});
test('W123 M · capacity cannot replace the one required survivor or let it serve twice',()=>{
  const t={minimum:2,roles:[[1,2],1]};
  assert.equal(eligible([1,2],t),true);assert.equal(eligible([2,2],t),false);
  assert.equal(eligible([1,3],t),false);
  assert.equal(eligible([1,2],{minimum:3}),false);
});
test('W123 P · choose replenishment by remaining role even at equal count',()=>{
  const stages=[{left:[1],right:[],supply:1},{right:[],supply:0,roles:[1,2],minimum:2}];
  const r=provision(stages,rel,[3,2,1]);
  assert.deepEqual(r.plan[0].add,[2]);
  const v=optimizeQueues(stages,rel,[3,2,1],{},r);
  assert.deepEqual(v.plan[1].survivors,[1,2]);assert.equal(v.analysis.successes,'1');
  assert(!provision(stages,rel,[1,3]));
});
test('stock and queue extensions have a single removal switch',()=>{
  assert(configuration('factoredstocklaws').stockLaws);
  assert.deepEqual(configuration('factoredstocklawswithoutstocklaws'),configuration('factoredrounds'));
});
