import test from 'node:test';
import assert from 'node:assert/strict';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {fillPlan,increment} from '../../src/gsa/factors/interventions.mjs';
import {combine,forecastInventory,reviseInventory} from '../../src/gsa/factors/inventory.mjs';
import {bindIntervention} from '../../src/gsa/factors/insets.mjs';
import {configuration} from '../../src/gsa/factors/agent.mjs';
import {trainingPacket} from '../../scripts/unified/panel.mjs';

test('bounded additive plans agree with independent enumeration including repeated marks',()=>{
  const columns=[[0,2],[1,0],[1,1],[2,0],[0,1]];
  for(const law of ['cycle','clip'])for(let a=1;a<=3;a++)for(let b=1;b<=3;b++){
    for(let x=0;x<=a;x++)for(let y=0;y<=b;y++)for(let n=1;n<=columns.length;n++){
      const initial=[x,y],capacity=[a,b],costs=columns.slice(0,n);
      const result=fillPlan(initial,capacity,costs,law);
      const reaches=path=>capacity.every((c,i)=>{
        const z=path.reduce((v,j)=>v+costs[j][i],initial[i]);
        return (law==='clip'?Math.min(c,z):z%(1+c))===c;
      });
      let best=Infinity;
      for(let j=0;j<2**n;j++){
        const use=costs.flatMap((_,i)=>(1<<i)&j?[i]:[]);
        if(reaches(use))best=Math.min(best,use.length);
      }
      assert.equal(result?.path.length??Infinity,best);
      if(!result)continue;
      assert.equal(new Set(result.path).size,best);
      assert(reaches(result.path));
    }
  }
  assert.equal(fillPlan([1],[3],[[1],[1]],'clip',1),undefined);
  assert.equal(fillPlan([1],[0],[[0]],'cycle'),undefined);
  assert.equal(fillPlan([0],[1],[[-1]],'clip'),undefined);
  assert.deepEqual(increment([1],[2],[2],'cycle'),[0]);
  assert.deepEqual(increment([1],[2],[2],'clip'),[2]);
});

// A synthetic three-column vocabulary with differently sized collections.
// The second column of each control supplies the effect. No interpreter
// sees this construction or its intended channel.
const table=[[[8],[9],[7]],[[7],[8,8],[9]],[[9],[7],[8]],[[7],[9],[7]]];
function drawing(values=[0,0,0],gone=[],solo=false){
  const rows=Array.from({length:54},()=>Array(76).fill(0));
  function rect(x,y,w,h,color){
    for(let j=y;j<y+h;j++)rows[j].fill(color,x,x+w);
  }
  for(const [i,n] of [1,2,1].entries()){
    for(let j=0;j<n;j++){
      const x=3+8*j,y=3+9*i;
      rect(x,y,5,5,7+i);
      if(j<values[i])rect(x+2,y+2,1,1,0);
      else rect(x+1,y+1,3,3,0);
    }
  }
  for(const [i,parts] of table.entries()){
    const y=3+i*12;
    if(gone.includes(i))continue;
    if(!solo)rect(30,y,29,9,3);
    for(const [j,sign] of parts.entries()){
      if(solo&&j!==1)continue;
      const x=32+j*9;
      rect(x,y+1,7,7,1);
      sign.forEach((k,h)=>rect(x+2+2*h,y+4,1,1,k));
    }
  }
  return scan(rows);
}
function probe(s,point=[43,7]){
  const e={},plans=[];
  combine(e,s,plans,{});
  assert.deepEqual(plans,[]);
  const inventory=forecastInventory(e,s,{d:6,p:point});
  assert(inventory);
  return {e,p:{plan:{relation:'responseTo'},inventory}};
}
test('a passive observation removes false channels before the next move',()=>{
  for(const solo of [false,true]){
    const s=drawing(undefined,[],solo);
    const {e,p}=probe(s);
    const captured=JSON.stringify(p.inventory.receipt);
    const next=drawing([0,0,1],[0],solo);
    const r=reviseInventory(p,next,false,'later',false);
    assert(r.results.some(t=>t.changed&&!t.chosen));
    assert.equal(JSON.stringify(p.inventory.receipt),captured);
    const plans=[];
    combine(e,next,plans,{});
    assert.equal(plans.length,1);
    const chosen=plans[0],proof=chosen.reconcile.proof;
    assert.deepEqual(proof.evidence,['later']);
    assert.equal(proof.model.selected[0],solo?0:1);
    assert.deepEqual(proof.path.slice().sort(),[1,2]);
    assert(!proof.active.includes(0));
    const facts=[];
    bindIntervention(chosen,(relation,t,expected,other,read)=>facts.push({relation,expected,read}));
    assert.deepEqual(facts.map(t=>t.relation),['sitesAffected','nextValues']);
    const after=drawing(proof.prediction,[0,proof.index],solo);
    for(const fact of facts)assert.deepEqual(fact.read(after),fact.expected);
    const last=[];
    combine(e,after,last,{});
    const claims=[];
    bindIntervention(last[0],name=>claims.push(name));
    assert(claims.includes('allObligations'));
  }
});
test('unrelated effects and an insufficient goal refute the relation',()=>{
  for(const observed of [[1,1,0],[1,2,1]]){
    const s=drawing(),{e,p}=probe(s);
    const next=drawing(observed,[0]);
    const evidence=reviseInventory(p,next,false,'contradiction',false);
    assert(evidence.results.every(t=>t.refuted));
    const plans=[];
    combine(e,next,plans,{});
    assert.deepEqual(plans,[]);
  }
});
test('experiments may justify a return but cannot trigger an endless retry',()=>{
  const s=drawing(),{e,p}=probe(s),next=drawing([0,0,1],[0]);
  assert(reviseInventory(p,next,false,'a',true).restart>0);
  const second=forecastInventory(e,s,{d:6,p:[43,7]});
  const trial=reviseInventory({plan:{},inventory:second},next,false,'b',true);
  assert(!trial.restart&&!trial.recover);
  const plans=[];
  combine(e,s,plans,{});
  assert.deepEqual(plans,[]);
});
test('the new checkpoint keeps the same teaching, with independent removals',async()=>{
  assert(!configuration('factoredtracking').tally);
  assert(configuration('factoredcapacity').tally);
  assert(!configuration('factoredcapacitywithouttally').tally);
  for(const key of ['rollover','multiplicity','returns'])assert(configuration('factoredcapacitywithout'+key).tally);
  for(const prefix of ['factored','factoredneutralallat']){
    const a=await trainingPacket(prefix+'tracking','LS20');
    const b=await trainingPacket(prefix+'capacity','LS20');
    assert.deepEqual(a,b);
  }
});
import {consistentMaps} from '../../src/gsa/factors/permutation.mjs';

test('an ambiguous observation preserves every compatible assignment or abstains',()=>{
  const domains=[[true,true,false],[true,true,false],[false,false,true]];
  assert.deepEqual(consistentMaps(domains),[[0,1,2],[1,0,2]]);
  assert.equal(consistentMaps(domains,1),undefined);
  assert.deepEqual(consistentMaps([[true,false],[true,false]]),[]);
  assert.throws(()=>consistentMaps([[true],[true]]));
});
test('a revised correspondence cannot claim a hit on its own training observation',()=>{
  const s=drawing(undefined,[],true),e={},plans=[];
  combine(e,s,plans,{reinterpret:true,consensus:true});
  const inventory=forecastInventory(e,s,{d:6,p:[43,7]});
  const next=drawing([1,0,0],[0],true);
  assert(inventory.receipt.every(r=>r.tests.every(([,forecast])=>forecast.join()!=='1,0,0')));
  const r=reviseInventory({plan:{},inventory},next,false,'x',false).results[0];
  assert.deepEqual(r.kept,[]);
  assert(r.revised.length>1);
  assert(r.revised.every(([, , ,map])=>map[2]===0));
  const later=forecastInventory(e,next,{d:6,p:[43,19]});
  assert(later.receipt.every(r=>r.tests.every(([z])=>z[3][2]===0)));
  const third=drawing([1,2,0],[0,1],true);
  const v=reviseInventory({plan:{},inventory:later},third,false,'y',false).results[0];
  assert(!v.revised&&v.kept.length>0);
  assert(v.kept.every(([, , ,map])=>map.join()==='2,1,0'));
  combine(e,third,plans,{});
  const final=plans[0].reconcile.proof;
  assert.deepEqual(final.path,[2]);
  assert.equal(final.supported,final.model.alternatives.length);
  assert.deepEqual(final.prediction,[1,2,1]);
});
test('changes outside the chosen control cannot justify renaming the vocabulary',()=>{
  const s=drawing(undefined,[],true),e={};
  combine(e,s,[],{reinterpret:true});
  const inventory=forecastInventory(e,s,{d:6,p:[43,7]});
  const t=drawing([1,0,0],[0,1],true);
  const outcome=reviseInventory({plan:{},inventory},t,false,'x',false).results;
  assert(outcome.every(t=>t.refuted&&!t.revised));
});
test('withdrawing agreement across plans changes no other kind of agreement',()=>{
  const base=configuration('factoredcapacity'),both=configuration('factoredremap');
  assert.deepEqual(both,{...base,consensus:true,reinterpret:true});
  assert.deepEqual(configuration('factoredremapwithoutplanvote'),{...base,reinterpret:true});
  assert.deepEqual(configuration('factoredremapwithoutrebind'),{...base,consensus:true});
  assert.deepEqual(configuration('factoredremapwithoutrebindplanvote'),base);
  assert.equal(configuration('factoredremapwithoutconsensus').consensus,true);
});
