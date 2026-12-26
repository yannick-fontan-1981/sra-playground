import test from 'node:test';
import assert from 'node:assert/strict';
import {compositionRule,combineFields,superposition} from '../../src/gsa/factors/phrases.mjs';
import {read,digest,evidence} from '../../scripts/unified/harness.mjs';

const mask=n=>Array.from({length:4},(_,i)=>(n>>i)&1);
const tile=tokens=>({patch:{a:2,b:2,tokens}});
const [a,b,c]=[12,10,6].map(mask);

test('the same four input combinations can support different two-input laws',()=>{
  for(const [op,table] of [
    [(x,y)=>x^y,[0,1,1,0]],[(x,y)=>x|y,[0,1,1,1]],
    [(x,y)=>x&y,[0,0,0,1]],[(x,y)=>x&~y,[0,0,1,0]]
  ]){
    const input=[a,b,mask(op(12,10)),mask(op(10,op(12,10)))];
    const inferred=compositionRule(input);
    assert.deepEqual(inferred.table,table);
    for(let i=0;i<16;i++)for(let j=0;j<16;j++)
      assert.deepEqual(combineFields(mask(i),mask(j),inferred.table),mask(op(i,j)));
  }
});

test('require a witnessed relation that uses both arguments and predicts a held-out position',()=>{
  for(const bad of [[a,b,c],[a,b,a,b],[a,b,b,b],[a,b,mask(0),mask(0)],
      [a,b,c,b],[a,b,c,mask(2).slice(1)],[a,c,undefined,b],[a,a,a,a]]){
    assert.equal(compositionRule(bad),undefined);
  }
  const terms=[a,b,c,a,b,c,a,b].map(tile);
  const choices=[a,b,c,mask(0),mask(15)].map(tile);
  for(let k=0;k<terms.length;k++){
    const probe=terms.with(k,undefined);
    assert.deepEqual(superposition(probe,choices).allowed,[k%3]);
    assert.equal(superposition(probe.with((k+1)%terms.length,undefined),choices),undefined);
    assert.equal(superposition(probe,[...choices,{patch:{a:4,b:1,tokens:a}}]),undefined);
  }
});

test('one correct proposition per gap from identical native prefixes',()=>{
  const e=read(evidence+'U149b-series.json.gz');
  assert.equal(e.proof,digest(e.rows));
  assert.equal(e.rows.length,25);
  const xs=e.rows.filter(r=>r.applied!==null);
  const trials=xs.flatMap(t=>t.queries);
  assert.equal(xs.length,24);
  assert.equal(trials.length,112);
  assert.equal(trials.filter(q=>q.copied).length,18);
  assert.equal(trials.filter(q=>q.credited).length,6);
  for(const {model,applied,queries} of e.rows){
    assert.deepEqual(queries.filter(t=>t.copied||t.credited).map(t=>t.j),[model.index]);
    if(applied!==null){
      assert.equal(applied,model.index);
      assert.ok(queries[applied].same);
    }
  }
  const redirect=e.rows.find(t=>t.redirected);
  assert.equal(redirect.applied,null);
  assert.equal(redirect.model.remaining,redirect.redirected.remaining);
  assert.notDeepEqual(redirect.model.box,redirect.redirected.box);
  const [other]=xs.filter(t=>t.level===redirect.level&&t.model.box.join()==redirect.model.box.join());
  assert.deepEqual(redirect.model.order,other.model.order);
  const f=other.model.facts.find(t=>t.rule==='composition');
  assert.deepEqual(f.table,[0,1,1,0]);
  assert.ok(f.support.every(v=>v>0));
  assert.ok(other.model.facts.some(t=>t.rule==='period'&&t.allowed.includes(other.applied)));
  assert.equal(xs.filter(t=>!t.model.facts.some(f=>f.allowed.length===1)).length,5);
  const middle=xs.filter(t=>t.model.position);
  assert.equal(middle.length,2);
  assert.ok(middle.every(t=>t.model.compact!=null&&t.model.compact!==t.applied));
  for(const [flag,n] of Object.entries({noFactor:11,noCardinality:4,noTurns:8,noRing:2})){
    assert.equal(xs.filter(t=>t.model.tests[flag]===null).length,n);
  }
  assert.equal(xs.filter(t=>t.model.whole===null).length,17);
});
