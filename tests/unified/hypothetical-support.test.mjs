import test from 'node:test';
import assert from 'node:assert/strict';
import {attempt} from '../../scripts/unified/hypothetical-support.mjs';
import {configuration,Reasoner} from '../../src/gsa/factors/agent.mjs';
import {situation} from '../../scripts/unified/translation-lab.mjs';
import {depends} from '../../src/gsa/factors/speculative-surface.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';

test('a successful entry becomes a confirmed support and an observed refusal retracts the guess',()=>{
  for(const tr of [0,1,6,7]){
    const task={shape:0,style:1,size:1,tr,layout:1,signal:'distinct'};
    const a=attempt(task,true),b=attempt(task,true,true);
    assert.deepEqual(a.actions.slice(0,b.first.length),b.first);
    assert.equal(a.credit,1);assert.equal(b.credit,0);
    assert.equal(a.actions.length,situation(task).shortest(30).length);
    assert.equal(a.counts.passed,1);assert.equal(a.counts.contradicted,0);
    assert.equal(b.counts.passed,0);assert.equal(b.counts.contradicted,1);
    assert.equal(b.again,0);
    assert.equal(b.rejections,1);
  }
});
test('entering an unknown material and attempting a contact are separate predictions',()=>{
  const s=scan(Array.from({length:6},()=>[0,0,0,2,2,2,2,2]));
  const r={rules:[{d:4,vector:[1,0]}],fits:(p,v)=>v===0};
  const a={mask:[[0,0]],x:1,y:3};
  const allowed=new Set([s.label([3,3]).i]);
  assert.equal(depends(s,a,r,{commands:[4,4]},allowed),undefined);
  assert.equal(depends(s,a,r,{commands:[4,4,4]},new Set()),undefined);
  const t=depends(s,a,r,{commands:[4,4,4]},allowed);
  assert.equal(t.index,1);assert.deepEqual(t.where,[3,3]);
  assert.equal(depends(s,a,r,{commands:[1,1]},allowed),undefined);
});
test('extrapolation can be withheld independently of evidence extension',()=>{
  const opts=configuration('factoredimaginesurfacewithoutimaginesurface');
  assert.ok(opts.extendSupport&&!opts.imagineSurface);
  const p=new Reasoner([],{inferences:true,contactExperiments:true,imagineSurface:true,surfaceInquiry:true});
  p.boundary();
  assert.equal(p.stats.terrain.imagined,0);
  p.inferences.contactExperiments.denied.push({tone:0,point:[2,2]});
  p.boundary();
  assert.equal(p.inferences.contactExperiments.denied.length,0);
});
