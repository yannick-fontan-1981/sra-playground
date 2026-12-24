import { test } from 'node:test';
import assert from 'node:assert/strict';
import { read,evidence,digest } from '../../scripts/unified/harness.mjs';
import { evidenceForSites, projectSites, registrations, reliable } from '../../scripts/unified/reliability.mjs';
import { refitted } from '../../scripts/unified/refit.mjs';
import { bankKeys as keys,guarded } from '../../scripts/unified/restrict.mjs';
import { SilentSites } from '../../src/gsa/taught-inquiry.mjs';

test('hundreds of repeats from one family cannot corroborate a site preference',()=>{
  const record=(family,k,n)=>({family,sites:{[k]:{observations:n},'*':{observations:n}}});
  const counts=evidenceForSites([record(1,'a',200),record(1,'a',25),record(1,'b',1),record(2,'b',1)]);
  assert.deepEqual(counts.a,{groups:1,gestures:225});
  const prior={sites:{'*':{},a:{},b:{}},effects:{},support:{},actions:{}};
  const packet={[keys.effects]:prior};
  const get=m=>projectSites(packet,counts,m)[keys.effects];
  assert.deepEqual(Object.keys(get('reliable').sites),['*','b']);
  assert.deepEqual(Object.keys(get('pooledsites').sites),['*']);
  assert.deepEqual(Object.keys(get('nositesprior').sites),[]);
  assert.deepEqual(get('contrasting'),{...prior,contrastWhenStill:true});
  assert.deepEqual(get('prudent'),{...get('reliable'),contrastWhenStill:true});
  assert.throws(()=>projectSites(packet,{},'prudent'));
});

test('contrast against rejected regions is local to the unchanged observation',()=>{
  const scene=new SilentSites();
  const a={features:['open','many','interior']},b={features:['open','few','interior']};
  assert.equal(scene.similarity(a),0);
  scene.observed(false,a);
  assert.equal(scene.similarity(b),2/3);
  scene.observed(false,b);
  assert.equal(scene.similarity(a),1);
  assert.equal(scene.similarity(undefined),0);
  scene.observed(true);
  assert.equal(scene.similarity(a),0);
  assert.equal(scene.similarity(b),0);
});

test('site interventions preserve the other banks, admissible groups, actions and effects',()=>{
  const all=registrations();
  assert.deepEqual(all,read(evidence+'U59h-register.json'));
  for(const {test,origins,base,arms}of all){
    assert(test.every(x=>!origins.includes(x)));
    const original=refitted('selftaught',test[0]);
    assert.equal(digest(original),base);
    for(const mode of guarded){
      const packet=reliable(mode,test.at(-1));
      assert.equal(digest(packet),arms[mode].digest);
      for(const k of Object.keys(packet)){
        if(k===keys.effects){
          for(const key of ['effects','support','actions'])assert.deepEqual(packet[k][key],original[k][key]);
        }else assert.deepEqual(packet[k],original[k]);
      }
    }
  }
});
