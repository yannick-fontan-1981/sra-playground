import test from 'node:test';
import assert from 'node:assert/strict';
import {transfer,evidence,nextLinkedTest,demonstrate} from '../../src/gsa/factors/variation-links.mjs';
import {mechanisms} from '../../src/gsa/factors/variation-programs.mjs';
import {catalogue,shortlist,unpack,roles,proofKey,describePair,apportion,LIMIT,loadTransmission,destination} from '../../scripts/unified/variation-selection.mjs';

test('absent, contradictory, unusable or over-budget input cannot produce a decision',()=>{
  const read=[0,1,0,1].map((observed,input)=>({input,observed}));
  assert.equal(evidence(read,1),1);
  assert.equal(evidence(read.slice(1),0),undefined);
  assert.equal(evidence([...read,{input:0,observed:1}],1),undefined);
  assert.equal(transfer({value:undefined,negative:true}),undefined);
  assert.equal(transfer({value:1,usable:false}),undefined);
  assert.equal(transfer({value:1,negative:true}),0);
  assert.throws(()=>transfer({value:'0'}));
  assert.equal(nextLinkedTest({condition:1,remaining:1}),undefined);
  assert.equal(nextLinkedTest({condition:1,observations:read}),undefined);
  assert.equal(nextLinkedTest({condition:0,observations:read.slice(0,2)}).input,2);
  assert.equal(demonstrate({source:'0001',target:'1001',leftB:0}),undefined);
  assert.equal(demonstrate({source:'1001',target:'0001',rightB:0}),undefined);
});
test('all ten coupled laws, signs and roles change a decision only through their explicit mediator',()=>{
  for(const source of Object.keys(mechanisms))for(const target of Object.keys(mechanisms))
    for(const role of roles)for(const negative of [false,true]){
      const result=demonstrate({source,target,role,negative});
      const {runs,fixed,boundary,right}=result;
      assert.notEqual(runs[0].outcome,runs[1].outcome);
      assert.equal(fixed[0].outcome,fixed[1].outcome);
      assert.equal(fixed[1].value,runs[1].value);
      for(const [j,t] of runs.entries()){
        assert.equal(t.value,Number(source[t.input]));
        assert.equal(t.condition,t.value^Number(negative));
        assert.equal(t.forecast,Number(target[t.condition+2*right]));
        assert.equal(boundary[j],Number(target[t.condition+2*(1-right)]));
        if(role[1]==='P'){
          assert.equal(t.test.input,t.condition+2*right);
          assert.equal(t.test.possible,4);
          assert.equal(t.test.worst,2);
        }else assert.equal(t.outcome,t.forecast);
      }
      assert.notEqual(result.delta,result.other);
    }
});
test('water filling respects all finite caps even when a channel runs out',()=>{
  const edges=[{capacity:3,weight:5},{capacity:0,weight:1},{capacity:10,weight:1}];
  assert.deepEqual(apportion(edges,0),[0,0,0]);
  assert.deepEqual(apportion(edges,12),[3,0,9]);
  assert.deepEqual(apportion(edges,150),[3,0,10]);
  assert.throws(()=>apportion(edges,LIMIT+1));
  assert.throws(()=>apportion(edges,-1));
  assert.throws(()=>apportion([{capacity:5,weight:0}],3));
});
test('the catalogue rejects an edited assumption, a nonexistent group or repeated intervention',()=>{
  const transmission=loadTransmission(),f=()=>catalogue({transmission});
  const one=transmission.bindings.W001,two=transmission.bindings.W002;
  one.challenge=two.challenge;assert.throws(f,/repeated/);
  one.group='Z1';one.challenge='Éprouver une autre destination depuis le même point.';
  assert.throws(f,/Invalid family/);
  one.contract='stale';assert.throws(f,/Unreviewed/);
});
test('every retained composition has a matching channel, an independent contrast, a unique signature and a retrievable trial',()=>{
  const catalog=catalogue(),result=shortlist({catalog});
  const {blocks,summary:{stats},proofs}=result;
  assert.equal(stats.retained,LIMIT);
  assert.equal(stats.retained+stats.beyondBudget+stats.aliased+stats.duplicates,stats.examined);
  assert.equal(stats.vanishes+stats.reverses,stats.retained);
  for(const n of Object.values(stats.directions))assert.equal(n,LIMIT/4);
  assert.equal(stats.rolesAsSource,catalog.book.length*2);
  assert.equal(stats.rolesAsTarget,catalog.book.length*2);
  assert.equal(stats.coveredLinks,stats.linkedPairs);
  assert.equal(stats.saturated+stats.unvisited,stats.beyondBudget);
  assert.equal(stats.uniqueVariants,stats.retained);
  assert.equal(stats.receivingContracts,3020);
  assert.equal(stats.targetBindings,stats.candidateTargetBindings);
  const seenGlobal=new Uint8Array(1400**2);
  const sets=Object.fromEntries(roles.map(role=>[role,{source:new Set(),target:new Set(),cells:Array(196).fill(0)}]));
  const group=t=>t.key+'-'+t.group;
  let pair='',seen=new Set(),total=0;
  for(const block of blocks){
    const {w,z,role,start,codes}=block;
    const from=catalog.entries[w],to=catalog.entries[z];
    assert.equal(start,total);
    assert.equal(from.p.out,to.p.accept);
    if(pair!==w+'-'+z){pair=w+'-'+z;seen=new Set()}
    const aSet=new Set(from.source),bSet=new Set(to.receiver);
    for(const code of codes){
      const [a,b]=unpack(code),left=catalog.map.get(a),right=catalog.map.get(b);
      const key=group(left)+'/'+left.bits+'/'+group(right)+'/'+right.bits;
      assert(aSet.has(a)&&bSet.has(b));
      assert.notEqual(group(left),group(right));
      assert(!seen.has(key));seen.add(key);
      assert.equal(seenGlobal[code],0);seenGlobal[code]=1;
      sets[role].source.add(a);sets[role].target.add(b);
      const k=left.axis*14+right.axis;
      if(!sets[role].cells[k])assert.equal(result.summary.questions[role].sample[k],total);
      sets[role].cells[k]++;
      const rule=destination(to.p,b);
      assert.equal(rule.group,String.fromCharCode(65+right.axis)+(Math.floor(b%100/10)+1));
      assert(rule.allowed.includes(String((b+1)%10)));
      assert(proofs[proofKey(left.bits,right.bits,from.p.neg,role)]);
      total++;
    }
    const sample=describePair(catalog,result,start);
    assert.equal(sample.role,role);
    assert.notEqual(sample.arms[0].expectedTargetCriterion,sample.arms[1].expectedTargetCriterion);
  }
  for(const [role,{source,target,cells}] of Object.entries(sets)){
    assert.equal(source.size,1400);
    assert.equal(target.size,1400);
    assert(cells.every(n=>n>0));
    assert.deepEqual(cells,result.summary.questions[role].counts);
  }
  assert.equal(total,LIMIT);
  assert.throws(()=>describePair(catalog,result,total),/outside/);
});
