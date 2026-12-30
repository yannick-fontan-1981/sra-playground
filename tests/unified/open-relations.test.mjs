import test from 'node:test';
import assert from 'node:assert/strict';
import {relationTable,checkQuestion,question,cross,facts} from '../../src/gsa/factors/open-relations.mjs';
import {neighbours} from '../../src/gsa/factors/relation-neighbours.mjs';
import {derive} from '../../src/gsa/factors/finite-relations.mjs';
import {audit} from '../../scripts/unified/independent-arguments.mjs';
import {evidence,read,digest} from '../../scripts/unified/harness.mjs';
test('a rival rule and a rival input can be individually invisible but jointly decisive',()=>{
  const t=relationTable([[1],[2]],[{actions:[2]},{actions:[2],toggle:true}],
    (v,l)=>derive('selection',v,l));
  assert.deepEqual(t.solve({effect:[2]}).known,[[0,0],[0,1],[1,0]]);
  assert.deepEqual(t.solve({effect:[]}).known,[[1,1]]);
  assert.deepEqual(t.solve({input:0,rule:1,effect:[]}).known,[]);
  const q=question(t,'probe',1);
  assert.equal(q.status,'asked');assert.equal(q.i,1);
  assert.equal(checkQuestion(q,[2]),'stationary');assert.equal(checkQuestion(q,[]),'changed');
  assert.equal(checkQuestion(q,[3]),'other');assert.equal(checkQuestion(q,undefined),'unknown');
  assert.notEqual(question(t,'probe',1,{left:0}).status,'asked');
  const v=cross(t,true);
  assert.equal(v.interactions.length,1);assert(v.interactions[0].silent);
  assert.deepEqual(v.interactions[0].unanticipated,['size/0']);
});
test('an unknown measurement cannot complete a square or eliminate a compatible input',()=>{
  const t=relationTable([0,1,2],[0,1],(i,j)=>i===1&&j===1?undefined:[i+j*i]);
  assert.deepEqual(t.solve({effect:[4]}),{known:[[2,1]],unresolved:[[1,1]]});
  assert.deepEqual(t.solve({input:0,effect:[4]}),{known:[],unresolved:[]});
  assert.equal(cross(t).checked,1);assert.equal(cross(t).openCells,1);
  assert.equal(question(t,'separate',1).i,2);
  assert.equal(question(t,'separate',1,{available:i=>i!==2}).status,'unavailable');
  assert.deepEqual(facts(undefined),[]);assert.deepEqual(facts([]),['size/0']);
});
test('membership, multiplicity, sequence and quantity support different transformations',()=>{
  const v=(values,law)=>[{values,law}];
  const set=neighbours('reach',v([1],{edges:[[1,2]]}),0);
  assert(set.values.every(t=>new Set(t).size===t.length));
  assert(set.values.some(t=>t.includes(2)));
  assert(!set.values.some(t=>t.includes(0)));
  assert(neighbours('count',v([1],{classes:[[1]]}),0).values.some(t=>t.length===2));
  const quantity=neighbours('balance',v([0],{changes:[[1]]}),0);
  assert(quantity.values.some(q=>q[0]===-1));
  assert(quantity.values.every(t=>t.length===1));
  assert(neighbours('order',v([],{events:[{add:[1]},{add:[2]}]}),0)
    .rules.some(t=>t.events[0]?.add?.[0]===2&&t.events[1]?.add?.[0]===1));
});
test('rebuild all four controls and separate elementary effects from novel combinations',()=>{
  const {summary,records}=audit();
  assert.deepEqual(summary,read(evidence+'U456b-interactions.json'));
  assert.equal(digest(records),summary.proof);
  assert.equal(records.length,226);assert.equal(Object.keys(summary.formulas).length,22);
  assert.equal(Object.keys(summary.methods).length,16);
  for(const r of records)for(const t of r.novel){
    const {rules,values}=r.anchors[t.anchor],f=(i,j)=>derive(r.formula,values[i],rules[j]);
    assert.deepEqual(f(t.i,t.j),t.effect);
    if(t.silent){
      assert.deepEqual(f(0,t.j),f(0,0));assert.deepEqual(f(t.i,0),f(0,0));
    }
    for(const a of r.anchors){
      for(const x of a.values)assert.notDeepEqual(derive(r.formula,x,a.rules[0]),t.effect);
      for(const h of a.rules)assert.notDeepEqual(derive(r.formula,a.values[0],h),t.effect);
    }
  }
});
