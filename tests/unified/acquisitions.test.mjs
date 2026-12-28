import test from 'node:test';
import assert from 'node:assert/strict';
import {readiness,considerSharing,checkAcquisition} from '../../src/gsa/factors/acquisitions.mjs';

test('only two independent sightings across a setting change support sequential use',()=>{
  const item={contact:'a'};
  const offer=()=>considerSharing(item,{modifies:true,retarget:true,visible:true,observable:true});
  assert.equal(offer().status,'covered');
  assert(offer().gain<0);
  assert.equal(checkAcquisition(item,'b',{vacant:true,changed:false}).event,'vacated');
  assert(offer().probe);
  assert.equal(checkAcquisition(item,'b',{vacant:true,changed:true}),undefined);
  assert.equal(checkAcquisition(item,'c',{vacant:false,changed:true}),undefined);
  assert.equal(checkAcquisition(item,'d',{vacant:true,changed:true}).event,'retained');
  assert(!offer().probe);
  assert.equal(offer().status,'retained');
  assert.equal(checkAcquisition(item,'e',{requested:true}).revoked,'d');
});
test('simultaneous release and reconfiguration leave the causal order open',()=>{
  const item={contact:'a'};
  checkAcquisition(item,'b',{vacant:true,changed:true});
  checkAcquisition(item,'c',{vacant:true,changed:true});
  assert.equal(readiness(item),'released');
  checkAcquisition(item,'d',{vacant:true,changed:false});
  checkAcquisition(item,'e',{vacant:true,changed:true});
  assert.equal(readiness(item),'retained');
});

import {ReturnPaths} from '../../src/gsa/factors/return-paths.mjs';
test('a visible suggestion can complete a return without overwriting a contrary effect',()=>{
  const facts=new ReturnPaths(),scene=new ReturnPaths();
  scene.record('here','start','left','end','looks adjacent');
  scene.record('here','via','left','end','untried');
  facts.record('here','start','left','via','observed');
  const q=facts.plan('here','start',['end'],2,scene);
  assert.deepEqual(q.commands,['left','left']);
  assert.deepEqual(q.assumed,[false,true]);
  assert.equal(facts.plan('here','start',['end']),undefined);
  assert.equal(scene.plan('here','start',['end']).cost,1);
  facts.record('here','start','left','elsewhere','counterexample');
  assert.equal(facts.plan('here','start',['end'],3,scene),undefined);
});
