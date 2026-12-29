import test from 'node:test';
import assert from 'node:assert/strict';
import {lab,contrastReferences} from '../../scripts/unified/occurrence-controls.mjs';
import {referenceTest} from '../../src/gsa/factors/episode-reference.mjs';

const candidates=text=>Array.from(text,identity=>({identity}));
const frame=(text,index)=>{const items=candidates(text);return {items,chosen:items[index]}};

test('compulsory actions support neither inclusion nor exclusion',()=>{
  const h=[frame('a',0),frame('a',0)],options=candidates('ab');
  assert.equal(referenceTest(h,options).unique,0);
  const r=contrastReferences(h,options);
  assert.equal(r.confirmed,0);
  assert.equal(r.unique,undefined);
  assert(r.laws.every(t=>!t.yes&&!t.no));
});
test('a repeated alternative supports a switch of role without binding to position',()=>{
  const h=[frame('ab',0),frame('ba',0),frame('ab',0)];
  assert.equal(referenceTest(h,candidates('ab')).unique,undefined);
  for(const word of ['ab','ba']){
    const t=contrastReferences(h,candidates(word));
    assert.equal(word[t.unique],'b');
    assert(t.laws.some(l=>l.scope==='chosen'&&l.avoid&&l.yes===2&&!l.no));
  }
  assert.equal(contrastReferences(h,candidates('abb')).unique,undefined);
  assert.equal(contrastReferences(h,[{identity:'a'},{}]).unique,undefined);
  assert.equal(contrastReferences(h.map(t=>({...t,compelled:true})),candidates('ba')).unique,undefined);
});
test('different live references with the same history cannot settle the next choice',()=>{
  const h=[frame('a',0),frame('ab',1),frame('bc',1)];
  const r=contrastReferences(h,candidates('ac'));
  assert(r.confirmed);assert.equal(r.choices.length,2);assert.equal(r.unique,undefined);
});
test('a held rule with no unique prediction is outside both compatibility counts',()=>{
  const t=lab(3,3);
  assert.equal(t.histories,12**3);assert.equal(t.scenes,t.histories*4);
  assert.equal(t.raw.offered,627);assert.equal(t.contrast.offered,312);
  for(const kind of ['signed','raw','double','contrast'])
    assert.equal(t[kind].offered,t[kind].evidence+t[kind].alternative+t[kind].alone);
});
