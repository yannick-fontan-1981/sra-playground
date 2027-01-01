import test from 'node:test';
import assert from 'node:assert/strict';
import {apart,verifyPage} from '../../scripts/unified/distillation-cycle.mjs';
import {rule,glossary,describeTerm} from '../../scripts/unified/distillation-symbols.mjs';

test('compare the whole residual project including click positions, with an empty case',()=>{
  const p=[{d:6,p:[1,5]},{d:2}];
  assert.equal(apart([],p).description,'nouveau projet');
  assert.equal(apart(p,structuredClone(p)).description,'suite identique');
  assert.equal(apart(p,[{d:6,p:[1,4]}]).common,0);
  assert.equal(apart(p,p.slice(0,1)).common,1);
  assert.notEqual(apart(p,p.slice(0,1)).description,'suite identique');
  assert.equal(apart(p,[...p,{d:1}]).common,2);
});
test('a repeated or skipped gesture and a ragged row break the rendered page',()=>{
  const md='# Exemple\n\n## Niveau 1\n\n| Geste | Sens |\n|---:|---|\n| 1 (1) | a |\n| 2 | b |\n';
  const a={steps:2,levels:1};
  verifyPage(md,a);
  for(const replacement of ['1','3','1 | 2','undefined'])
    assert.throws(()=>verifyPage(md.replace(' 2 ', ' '+replacement+' '),a));
});
test('the display dictionary distinguishes the palettes and keeps unknowns unknown',()=>{
  const {pages,name}=glossary();
  assert.equal(name(undefined),'?');
  const x={patch:{a:2,b:1,tokens:[1,0]},colors:[7]};
  assert.equal(name(x),name(structuredClone(x)));
  assert.notEqual(name(x),name({...x,colors:[8]}));
  assert.equal(pages.filter(t=>t==='1·').length,2);
  assert.throws(()=>name('2x2/0,1'));
  assert.match(rule({field:'joint-occupancy',rule:'two-input',table:[0,1,1,0]}),/0110/);
  assert.throws(()=>rule({field:'palette',rule:'imagined'}));
});
test('an unknown substitution is not an exact prediction, even when the probe succeeds',()=>{
  const f={width:4,change:'experiment-on-term',partial:true,before:['1x1/1'],predictions:[null]};
  const proof={forecasts:[f],command:{d:1},decision:{chosen:0,rows:[{index:0}]},
    project:{basis:[{theme:'discover-change',focus:0,unresolved:[0]}]}};
  const feedback={relation:'expression',status:'confirmed',actual:['1x1/2']};
  const row=describeTerm({proof,review:{reads:[feedback]}},{index:3,proposed:true},glossary().name);
  assert.equal(row[2],'f1 → ?');
  assert.equal(row[4],'f2');
  assert.match(row[5],/changement seulement/);
});
