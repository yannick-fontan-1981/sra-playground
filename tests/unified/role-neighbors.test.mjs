import test from 'node:test';
import assert from 'node:assert/strict';
import {neighbors,signature} from '../../src/gsa/factors/role-neighbors.mjs';
import {retained} from '../../scripts/unified/role-neighbors.mjs';

const a={from:'pose',to:'access',formula:'projection',method:'probe'};
const b={from:'signal',to:'offer',formula:'phase',method:'calibrate'};
const c={from:'order',to:'offer',formula:'reach',method:'regress'};
const prompt=signature({...a,to:'offer'});
const pairs=view=>view.proposals.map(q=>[q.formula,q.method].join('/')).sort();
test('recompose only when the missing endpoints have independent support',()=>{
  assert.equal(neighbors(prompt,[a,b,c],{edits:0}).proposals.length,0);
  assert.equal(neighbors(prompt,[a,b,c]).proposals.length,2);
  assert.equal(neighbors(prompt,[a,a,a],{compose:true,paired:true}).proposals.length,0);
  const crossed=neighbors(prompt,[a,b,c],{compose:true,paired:true});
  assert.deepEqual(pairs(crossed),['phase/probe','projection/calibrate']);
  assert(crossed.proposals.every(q=>q.witnesses.every(t=>t.length===2)));
});
test('a method may compare two effects with different units but the transformation must be typed',()=>{
  const options={portable:true,compose:true};
  const first=neighbors(prompt,[a,b,c],options);
  assert(!first.models.includes('reach'));
  assert(first.principles.includes('regress'));
  assert(pairs(first).includes('projection/regress'));
  assert.deepEqual(neighbors({...prompt,formula:'reach',method:'minimize'},[a,a,b,b,c,c],options),first);
  assert.deepEqual(pairs(neighbors(prompt,[c,b,a],options)),pairs(first));
});
test('exclude every associated source before retrieving a partial parent',()=>{
  const xs=[a,b,c].map((contract,i)=>({source:{code:i},contract}));
  assert.deepEqual(retained(xs,[{train:[2],test:[0,1]}],1),[c]);
  assert.throws(()=>retained(xs,[{train:[0,2],test:[0,1]}],1));
  assert.throws(()=>retained(xs,[],1));
});