import test from 'node:test';
import assert from 'node:assert/strict';
import {measure} from '../../src/gsa/knowledge/atlas/address-effort.mjs';
import {initialEffort} from '../../src/gsa/knowledge/atlas/projects.mjs';
import {accounts,discrimination,survivors} from '../../src/gsa/knowledge/common/competing-accounts.mjs';
import {agenda,resolve} from '../../src/gsa/knowledge/common/agenda.mjs';
import {packet} from '../../src/gsa/knowledge/common/relations.mjs';
import {geometry} from '../../src/gsa/knowledge/common/surface-facts.mjs';
import {explore,meter} from '../../src/gsa/knowledge/common/surface-search.mjs';
import {verifyPricing} from '../../scripts/unified/transmission/room.mjs';
import {detached} from '../../scripts/unified/detached-model.mjs';

test('only complete explanations have a projection and an independent consumer',()=>{
  const m={g:{conditions:[{plates:[3],linked:[{}]}]},state:{agents:[1]}};
  const fit=(extra,q,pay=()=>true)=>accounts(m,extra,q,pay);
  assert.equal(fit([3,4],[{from:1,to:4}]),true);
  assert.equal(fit([3,4],[{from:9,to:4}]),false);
  assert.equal(fit([3,4,8],[{from:1,to:4}]),false);
  assert.equal(fit([3],[{from:1,to:3}]),false);
  assert.equal(fit([3,4],[{from:1,to:4}],()=>false),undefined);
});
test('opposite accounts are separated by a reading and not by order',()=>{
  const views=[{agents:[2,4]},{agents:[2,7]}];
  for(const a of [views,views.toReversed()]){
    const tests=discrimination(a,[4,9],2);
    assert.equal(tests.length,1);
    assert.deepEqual(survivors(tests,[],2),[0,1]);
    const refusal=[{site:4,active:2}];
    assert.deepEqual(a[survivors(tests,refusal,2)[0]].agents,[2,7]);
    assert.deepEqual(survivors(tests,[...refusal,{site:4,active:4}],2),[]);
  }
});
const report=()=>({
  relation:'mobility',places:Array.from({length:12},(_,i)=>[i,0]),
  pool:{w:12,walls:[],water:[],conditions:[],gates:[],reflectors:[{incline:1}],
    simultaneous:false,disproved:[]},
  marks:[{site:10,role:'agent',layer:null},{site:11,role:'agent',layer:null}],
  state:{turn:0,agents:[0,3],crates:[],threats:[],mirrors:[4],bridges:[]},
  laws:[[{}],[{}]],appearance:{pairs:[[3,5]],readings:[{from:0,site:5,active:0}],
    derivations:[{source:3,target:5,instrument:4}]}
});
function subjects(x){
  const {book,requests}=agenda({menu:[1,2,3,4,6],remaining:12,frame:[x.places.map(()=>0)]},packet([x]),{});
  return requests.map(t=>resolve(book,t).law.identity?.site).filter(k=>k!=null);
}
test('confirm a proposed producer after its dependent appearance refused transfer',()=>{
  const x=report();
  assert.deepEqual(subjects(x),[3]);
  delete x.appearance.derivations;
  assert.deepEqual(subjects(x),[]);
  const done=report();done.appearance.readings.push({from:0,site:3,active:3});
  assert.deepEqual(subjects(done),[]);
});
test('the evidence port accepts neither nominations nor ungrounded triples',()=>{
  for(const item of [{command:1},{source:8},{target:6},{instrument:9}]){
    const x=report();
    Object.assign(x.appearance.derivations[0],item);
    assert.throws(()=>packet([x]));
  }
});
function attempt(laws,guard,go=2,threats=[2]){
  const x=report();x.state.agents=[0];x.state.threats=threats;
  x.state.mirrors=[];x.pool.reflectors=[];x.laws=[laws];
  const g=geometry(x),cost=measure(initialEffort()),ledger=meter(cost);
  assert(ledger.open());
  const result=explore(g,x,x.laws,{menu:[4],remaining:1},ledger,{guard},()=>0,s=>s.agents[0]===go);
  return {result,stats:ledger.stats,cost:cost.report()};
}
test('a surviving swap does not erase a fatal contact in a rival transition',()=>{
  const choices=[{}, {permute:true}];
  for(const laws of [choices,choices.toReversed()]){
    const observed=attempt(laws,'measure'),veto=attempt(laws,'protect');
    assert.equal(observed.result.legs.length,1);assert(!veto.result);
    assert.equal(veto.stats.mixed.contact,1);
    assert.deepEqual(observed.cost,veto.cost);
    assert.deepEqual(observed.result,attempt(laws).result);
  }
});
test('a proved exchange or a simple disagreement without a threat remains admissible',()=>{
  assert(attempt([{permute:true}],'protect').result);
  assert(attempt([{}, {permute:true}],'protect',1,[4]).result);
});
test('retain all earlier kernel checks under the optional evidence and hazard contract',async()=>{
  const {receipt}=await detached('term-inquiry');
  verifyPricing(receipt);
  const fake=structuredClone(receipt);
  fake['gsa/knowledge/common/agenda.mjs'].hash='other';
  assert.throws(()=>verifyPricing(fake));
});
