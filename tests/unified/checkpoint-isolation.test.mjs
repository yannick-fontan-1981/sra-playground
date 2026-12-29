import assert from 'node:assert/strict';
import test from 'node:test';
import ts from 'typescript';
import {readFileSync} from 'node:fs';
import {series} from '../../scripts/unified/success-paired.mjs';
import {switches,checkpointNames,withdrawals} from '../../src/gsa/factors/editions.mjs';
import {configuration} from '../../src/gsa/factors/agent.mjs';

test('the same object property cannot silently overwrite a withdrawal or activation',()=>{
  for(const file of ['agent','editions']){
    const src=readFileSync('src/gsa/factors/'+file+'.mjs','utf8');
    const tree=ts.createSourceFile(file,src,ts.ScriptTarget.Latest,true,ts.ScriptKind.JS);
    function visit(node){
      if(ts.isObjectLiteralExpression(node)){
        const keys=new Set();
        for(const p of node.properties){
          if(!p.name)continue;
          const name=p.name.text??p.name.getText(tree);
          assert(!keys.has(name),file+' '+name);keys.add(name);
        }
      }
      ts.forEachChild(node,visit);
    }
    visit(tree);
  }
  assert.equal(switches.length,new Set(switches).size);
  for(const flag of switches)assert.deepEqual(withdrawals('without'+flag),[flag]);
});
test('each registered ablation reconstructs exactly its reference configuration',()=>{
  for(const [tag,[policy,cut]]of Object.entries(series)){
    const at=checkpointNames.indexOf(policy);
    assert(at>0,tag);
    const parents={U211e:'factoredexclusions',U216f:'factoredresidualtests',U217e:'factoredresidualtests',U220a:'factoredcontingent',U220e:'factoredcontingent',U221d:'factoredcontingent',U224c:'factoredcontingent',U225f:'factoredcontingent',
      // U228c retired sparseInputs after a native regression. U230a
      // resumed from the previous strict reading of observed contents.
      U230a:'factoredcontents'};
    const before=parents[tag]??checkpointNames[at-1];
    assert.deepEqual(configuration(policy+'without'+cut),configuration(before),tag);
    assert.notDeepEqual(configuration(policy),configuration(before),tag);
  }
});
test('earlier and later uses can be withdrawn independently on the same agent',()=>{
  const name='factoredresidualtests';
  const full=configuration(name);
  for(const [cut,changed]of Object.entries({
    suffixproof:['flowStudy','residualTests'],residualtests:['attritionTests'],additionalinputs:['correctionTests'],
    returnproof:['sight','returnTests'],afterdetour:['detourTests'],readagain:['reentryTests'],
    uncovered:['uncoverTests'],pathtarget:['channelTests'],commonprobe:['sharedChannelTests']
  })){
    const trial=configuration(name+'without'+cut);
    const actual=Object.keys(full).filter(k=>JSON.stringify(full[k])!==JSON.stringify(trial[k]));
    assert.deepEqual(actual,changed,cut);
  }
});

test('the sparse historical arm remains reproducible only at its own checkpoint',()=>{
  assert.equal(configuration('factoredsparseinputs').sparseInputs,true);
  for(const name of ['factoredcontents','factoredwidescope','factoredwidescopewithoutbroadscope'])
    assert.equal(configuration(name).sparseInputs,false);
});
test('each family wave can be removed individually from the complete edition',()=>{
  const waves=['serviceconditions','episodetests','timeconditions','scopedprograms','sequencetrials',
    'mobilitytrials','tapetrials','tabletrials'];
  const original=configuration('factoredvisibleprofiles');
  const all=configuration('factoredtabletrials');
  let prior=original;
  for(const wave of waves){
    const next=configuration('factored'+wave);
    const reverted=configuration('factored'+wave+'without'+wave);
    assert.deepEqual(reverted,prior);
    const changed=Object.keys(next).filter(k=>next[k]===true&&prior[k]===false);
    assert.equal(changed.length,1);
    assert.deepEqual(configuration('factoredtabletrialswithout'+wave),{...all,[changed[0]]:false});
    prior=next;
  }
  assert.deepEqual(configuration('factoredtabletrialswithout'+waves.join('')),original);
});
