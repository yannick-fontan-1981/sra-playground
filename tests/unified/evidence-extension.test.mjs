import test from 'node:test';
import assert from 'node:assert/strict';
import {Reasoner,configuration} from '../../src/gsa/factors/agent.mjs';
import {extendsEvidence} from '../../src/gsa/factors/evidence-extension.mjs';
import {consistentSupport} from '../../src/gsa/factors/surface-memory.mjs';
import {navigate} from '../../scripts/unified/material-lab.mjs';

test('retain every success, add an explanation, preserve required operations',()=>{
  const run=(a,b,ok=[true])=>extendsEvidence(a.keys(),a,b,(x,j)=>x[j],()=>ok);
  assert.ok(run([true,null],[true,true]).allowed);
  assert.ok(!run([true,true],[true,true]).allowed);
  assert.ok(!run([true,true,null,null],[true,false,true,true]).allowed);
  assert.ok(!run([true,null,null],[true,false,true]).allowed);
  assert.ok(!run([true,null],[true,true],[true,false]).allowed);
  assert.ok(!run([false,null],[true,true]).allowed);
  assert.ok(!run([true,null],[true,true],[]).allowed);
  assert.ok(!run([true,null],[true,null]).allowed);
});
test('a broader substrate cannot discard an observed direction or use a conflicting vector',()=>{
  const r={d:1,vector:[0,-1],observed:true},a={rules:[r],ground:7};
  const b={rules:[r],materials:new Set([7,5]),fits:(p,v)=>v===7||v===5};
  const known={...r,from:[[[0,0],7]],to:[[[0,0],7]]};
  const plus={...known,to:[[[0,0],5]]};
  const check=x=>consistentSupport([known,plus],[a],[x]);
  assert.ok(check(b).allowed);
  assert.ok(!check({...b,rules:[{...r,observed:false}]}).allowed);
  assert.ok(!check({...b,rules:[{...r,vector:[0,-2]}]}).allowed);
  assert.ok(!check({...b,rules:[]}).allowed);
  assert.ok(!check({...b,materials:new Set([5])}).allowed);
  assert.ok(!check({...b,fits:(p,v)=>v===5}).allowed);
});
test('a freshly observed constant no longer displaces a route explaining two materials',()=>{
  for(const tr of [0,1,5,7])for(const size of [1,2]){
    const t={shape:1,style:1,size,tr,layout:1,signal:'distinct'};
    const fixed=navigate(t,'bands','extend');
    assert.equal(fixed.win,1);
    assert.equal(fixed.actions,6);
    assert.equal(fixed.stayed+fixed.other,0);
    assert.equal(navigate(t,'bands',true).win,0);
    assert.deepEqual(navigate(t,'plain','extend'),navigate(t,'plain',true));
  }
});
test('support extension has a separate counter and switch',()=>{
  const options=configuration('factoredextendsupport');
  assert.ok(options.extendSupport&&options.surfaceInquiry);
  assert.ok(!configuration('factoredextendsupportwithoutextendsupport').extendSupport);
  const a=new Reasoner([],{inferences:true,contactExperiments:true,surfaceInquiry:true,extendSupport:true});
  a.boundary();
  assert.equal(a.stats.extensions.allowed,0);assert.equal(a.stats.surfaces.selected,0);
});
