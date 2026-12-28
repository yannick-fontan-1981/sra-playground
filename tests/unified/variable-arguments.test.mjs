import test from 'node:test';
import assert from 'node:assert/strict';
import {bindings,interfaces,pairs,lift} from '../../src/gsa/factors/variable-arguments.mjs';
import {invent,compatible,consensus,diagnose,rename,certificates,higherOrder} from '../../src/gsa/factors/contrast-laws.mjs';
import {formulas} from '../../src/gsa/factors/finite-relations.mjs';
import {methods} from '../../src/gsa/factors/inquiry-methods.mjs';
import {recover} from '../../src/gsa/factors/inquiry.mjs';
import {prior} from '../../scripts/unified/widening-prior.mjs';
import {variations} from '../../scripts/unified/widening-arguments.mjs';

const definitions=interfaces();
function declared(fn){
  const p=fn.toString().split('{')[1];
  return p?.split('}')[0].split(',').map(t=>t.split('=')[0].trim());
}
test('the declared variables agree with every live operator, including forwarded arguments',()=>{
  assert.deepEqual(Object.keys(definitions.models).sort(),Object.keys(formulas).sort());
  assert.deepEqual(Object.keys(definitions.principles).sort(),Object.keys(methods).sort());
  for(const [k,v] of Object.entries(formulas))assert.deepEqual(declared(v),definitions.models[k],k);
  for(const [k,v] of Object.entries(methods)){
    if(k==='calibrate'||k==='restore')continue;
    assert.deepEqual(declared(v),definitions.principles[k],k);
  }
  const pass=[...new Set([...declared(methods.revise),...declared(methods.probe)])];
  assert.deepEqual(pass.sort(),definitions.principles.calibrate.slice().sort());
  assert.deepEqual(['entries',...declared(recover)],definitions.principles.restore);
});
test('order of equality classes is immaterial and every two-factor structure is generated once',()=>{
  const forms=invent();
  const input=new Set();
  for(let code=0;code<256;code++){
    const values=[0,1,2,3].map(i=>['u','t','k','q'][(code>>(i*2))&3]);
    const id=rename(values).join('');
    input.add(id);
    assert.deepEqual(compatible(values).map(t=>t.id),[id]);
    assert.deepEqual(diagnose(values),forms.find(t=>t.id===id).properties);
  }
  assert.equal(input.size,forms.length);
  assert.equal(new Set(forms.map(t=>t.canonical)).size,11);
  for(const t of forms)assert.equal(forms.find(x=>x.id===t.exchange).exchange,t.id);
  assert.deepEqual(compatible([null,null,undefined,NaN]),forms);
  assert.equal(consensus(['u','u','v',null],'x'),null);
  assert.equal(consensus(['u','u','v','w'],'x'),'enabled');
  assert.throws(()=>diagnose([1,null,1,1]));
});
test('all proposed certificates imply their conclusion and each comparison is necessary in that certificate',()=>{
  const forms=invent();
  const fits=(h,terms)=>terms.every(({a,b,same})=>(h.row[a]===h.row[b])===same);
  for(const form of forms)for(const [name,value] of Object.entries(form.properties)){
    const cs=certificates(form,name);
    assert(cs.length);
    const rivals=forms.filter(t=>t.properties[name]!==value);
    for(const terms of cs){
      assert(fits(form,terms));
      assert(!rivals.some(t=>fits(t,terms)));
      for(let i=0;i<terms.length;i++)assert(rivals.some(t=>fits(t,terms.toSpliced(i,1))));
    }
  }
});
test('higher order differences operate on relations between responses, not response names',()=>{
  const pairs=higherOrder();
  assert.equal(pairs.length,225);assert.equal(pairs.reduce((n,r)=>n+r.realizations,0),4140);
  for(const t of pairs){
    const reverse=pairs.find(k=>t.left===k.right&&t.right===k.left);
    assert.equal(t.realizations,reverse.realizations);
  }
});
test('two versions differ only in the declared variable and cannot relax any limit or alter a record',()=>{
  const {contracts}=prior();
  for(const t of bindings(contracts)){
    const all=pairs(t);
    for(const pair of all){
      const q=lift(t,pair);
      const positions=q.terms.map(v=>[v.x.version,v.y.version]);
      assert.deepEqual(positions,[[0,0],[1,0],[0,1],[1,1]]);
      for(const k of q.common)assert(![pair.x,pair.y].includes(k));
      if(q.domain==='principle')for(const v of t.inquiry)if(v.kind!=='reasoning')
        assert(q.common.includes(v.argument));
    }
    for(const v of t.inquiry)if(v.kind!=='reasoning')assert.throws(()=>
      lift(t,{task:'principle',x:v.argument,y:'left'}));
  }
  const {all,masked}=variations(contracts);
  assert.equal(all.report.independentModel,contracts.length);
  assert.deepEqual(all.report.blocked,{verify:8,isolate:12});
  assert.equal(masked.rows,179);
});
