import test from 'node:test';
import assert from 'node:assert/strict';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {align,dimensions,prototype} from '../../src/gsa/factors/similarity.mjs';
import {agent,configuration} from '../../src/gsa/factors/agent.mjs';
import {digest,evidence,read} from '../../scripts/unified/harness.mjs';
import {trainingPacket} from '../../scripts/unified/panel.mjs';
import {enlarged,verify} from '../../scripts/unified/teach-invariance.mjs';

const rectangle=(k,defect=false)=>{
  const r=Array.from({length:18},()=>Array(22).fill(0));
  for(let j=5;j<5+2*k;j++)r[j].fill(4,3,3+3*k);
  r[12][13]=2;
  if(defect)r[5][3]=0;
  return scan(r);
};
test('the same dilation law preserves a solid, a hole and the role comparison',()=>{
  const a=rectangle(1),b=rectangle(2),c=rectangle(2,true);
  const first=t=>t.objects.find(x=>x.color===4);
  assert.notEqual(first(a).shape,first(b).shape);
  assert.equal(prototype(first(a)).contour,prototype(first(b)).contour);
  assert.notEqual(prototype(first(c)).contour,prototype(first(b)).contour);
  const larger=enlarged(c);
  assert.equal(prototype(first(c)).contour,prototype(first(larger)).contour);
  assert.equal(align(first(a),first(c)),align(first(a),first(larger)));
  assert.equal(new Set(dimensions).size,dimensions.length);
  assert(dimensions.length<=30);
});
test('the scene relation is invariant for all paired samples, with group exclusions retained',async()=>{
  const data=read(evidence+'U86-invariance.json.gz');
  verify(data);
  for(const [policy,k] of [['factoredinvariant','invariant'],['factoredinvariantwithoutink','withoutInk']]){
    const [packet]=await trainingPacket(policy,'VC33');
    const target=data.folds.find(t=>t.test.includes('VC33'));
    assert.equal(digest(packet.layout),digest(target.models[k]));
    assert(!target.donors.includes('VC33'));
    assert(agent(configuration(policy),[packet]).predictor.analogy);
  }
});
