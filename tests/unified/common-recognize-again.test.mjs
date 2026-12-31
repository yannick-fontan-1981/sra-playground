import test from 'node:test';
import assert from 'node:assert/strict';
import {measure} from '../../src/gsa/knowledge/atlas/address-effort.mjs';
import {initialEffort} from '../../src/gsa/knowledge/atlas/projects.mjs';
import {recognizeAgain} from '../../src/gsa/knowledge/common/recognize-again.mjs';
import {createAssociations} from '../../src/gsa/knowledge/common/role-evidence.mjs';
import {acceptToken} from '../../src/gsa/knowledge/common/role-token.mjs';
import {createInquiry} from '../../src/gsa/knowledge/common/conditioned.mjs';

const earlier={base:3,inks:[1,2],pattern:'2x2/0,0=1;1,0=2'};
const visible={...earlier,base:4,inks:[7,2]};
const occurrence={...visible,source:[9,5]};
const other={...occurrence,source:[4,5]};
const match=(cells,fee={},tokens=[earlier])=>recognizeAgain(tokens,[{cells}],
  measure({...initialEffort(),...fee},{direct:true}));

test('recognize a changed attribute without substituting the current reading for the prior',()=>{
  const u=match([occurrence,occurrence]);
  assert.equal(u.status,'present');
  assert.deepEqual(u.earlier,earlier);
  assert.deepEqual(u.visible,visible);
  assert.deepEqual(u.contrast,{base:true,channels:[0]});
  assert.throws(()=>acceptToken(u));
  assert.throws(()=>acceptToken({...u.visible,source:[9,5]}));
  assert.deepEqual(match([{...occurrence,...earlier}]).contrast,{base:false,channels:[]});
  assert.equal(match([occurrence,other]).status,'ambiguous');
  assert.equal(match([occurrence,{...occurrence,base:8}]).status,'ambiguous');
  assert.equal(match([{pattern:''}]).status,'absent');
});
test('an unexamined second occurrence cannot be ruled out and two reports of one credit are one observation',()=>{
  const memory=createAssociations(),learn=(value,i)=>memory.learn({status:'associated',value,
    condition:'arrival-anticipated-credit-observed'},i);
  learn(earlier,0);learn(earlier,0);
  assert.equal(match([occurrence],{},memory.exportFacts()).status,'no-stable-evidence');
  learn(earlier,1);
  assert.equal(match([occurrence],{edges:1},memory.exportFacts()).status,'capacity');
  assert.equal(match([occurrence],{tests:0},memory.exportFacts()).status,'capacity');
  assert.equal(match([occurrence],{},memory.exportFacts()).status,'present');
  learn(visible,2);
  assert.equal(match([occurrence],{},memory.exportFacts()).status,'no-stable-evidence');
  assert.throws(()=>createInquiry({roles:{preserve:'path'}}));
});
