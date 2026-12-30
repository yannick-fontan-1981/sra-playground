import assert from 'node:assert/strict';
import test from 'node:test';
import {criteria,tokens,unmetCriteria,matchCriteria,criterionLimits} from '../../src/gsa/factors/effect-criteria.mjs';
import {hypothesisSets} from '../../src/gsa/factors/demand-sets.mjs';
const desc=(role=[],delta=[],relation=[])=>({role,delta,relation});
const episode=(positive,...other)=>({positive,other});

test('The effect is distinguishable by a conjunction although neither observed feature suffices',()=>{
  const a=desc(['common','aligned'],['released']);
  const examples=[episode(a,desc(['common','aligned']),desc(['common'],['released']))];
  const m=criteria(examples);
  assert.deepEqual(m.rules,[['delta/released','role/aligned']]);
  assert.deepEqual(criteria(examples,{literals:1}).rules,[]);
  const missing=[...unmetCriteria(m,desc(['aligned']))];
  assert.deepEqual(missing,[{i:0,missing:['delta/released'],preserve:['role/aligned']}]);
  assert(matchCriteria(m,a).unanimous);
  assert(!matchCriteria(m,desc(['aligned'])).possible);
});

test('Rival descriptions are not interchangeable. Later credit can distinguish them',()=>{
  const a=episode(desc(['one'],[],['right']),desc());
  const b=episode(desc(['new'],[],['right']),desc(['one']));
  const h=criteria([a]);
  assert.equal(h.rules.length,2);
  assert.equal(matchCriteria(h,b.positive).unanimous,false);
  assert.deepEqual(criteria([a,b]).rules,[['relation/right']]);
  assert.deepEqual(criteria([b,a]).rules,[['relation/right']]);
  assert.equal(matchCriteria(h,undefined),undefined);
  assert.equal(tokens({role:[]}),undefined);
});

test('A missing reading, an empty contrast or a contradictory outcome never certifies a rule',()=>{
  const a=desc(['x']);
  assert.equal(criteria([episode(a)]).rules.length,0);
  assert.equal(criteria([episode(a,a)]).log.ambiguous,true);
  assert.equal(criteria([episode(a,undefined)]).rules.length,0);
  assert.equal(criteria([episode(undefined,a)]).rules.length,0);
  const many=desc(Array.from({length:criterionLimits.hypotheses+1},(_,i)=>String(i)));
  const m=criteria([episode(many,desc())]);
  assert(m.log.cut);
  assert.equal(matchCriteria(m,many),undefined);
  assert.deepEqual([...unmetCriteria(m,many)],[]);
});

test('For small domains compare the lazy search against enumeration by a separate induction method',()=>{
  const vocabulary=['a','b','c','d'];
  const set=i=>vocabulary.filter((_,j)=>i&(1<<j));
  for(let i=0;i<16;i++)for(let j=0;j<16;j++)for(let k=0;k<16;k++){
    const negatives=[i,j,k].map(set);
    const reference=hypothesisSets(vocabulary,negatives.map(yes=>({effect:false,yes})));
    const expected=reference.list.filter(t=>t.n<=3&&!reference.list.some(q=>q.mask!==t.mask&&(q.mask&t.mask)===q.mask))
      .map(t=>set(t.mask).join('')).sort();
    const result=criteria([episode(desc(vocabulary),...negatives.map(a=>desc(a)))]);
    assert(!result.log.cut);
    assert.deepEqual(result.rules.map(r=>r.map(f=>f.slice(5)).join('')).sort(),expected);
  }
});
