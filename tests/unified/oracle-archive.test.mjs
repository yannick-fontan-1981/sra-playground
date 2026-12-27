import test from 'node:test';
import assert from 'node:assert/strict';
import { read, digest, evidence } from '../../scripts/unified/harness.mjs';
import { checkPair, demonstrated, teaching, variant, folder } from '../../scripts/unified/oracle-archive.mjs';

test('interventions refer to the original coordinates and keep public recovery distinct',()=>{
  const a=[1,7,[6,4],3,2];
  assert.deepEqual(variant(a,[[2,0,'undo'],[3,2,'reset'],[5,0,[3,2]]]),[1,'undo',7,'reset',[3,2],2]);
  assert.deepEqual(a,[1,7,[6,4],3,2]);
  for(const e of [[[1,5],[2,1]],[[5,2]],[[1,1,6]],[[1,1,[8,-1]]],[[2,1,7]]])assert.throws(()=>variant(a,e));
});
test('a missing victory is not treated as a teacher demonstration',()=>{
  const lesson={probes:[]},tape=[{won:false,steps:[{id:5}]}];
  assert.throws(()=>demonstrated('example',1,lesson,null,tape));
  const control=[3,[2,2]];
  assert.deepEqual(demonstrated('example',1,lesson,{probes:[{level:1,control}]},tape),control);
  tape[0].won=true;
  assert.deepEqual(demonstrated('example',1,lesson,null,tape),[5]);
});
test('the extension covers the previously missing reviews without rewriting earlier outcomes',()=>{
  const prior=read(folder+'trials.json'),addition=read(folder+'contrasts.json');
  const frozen=read(evidence+'U169-contrasts.json.gz');
  assert.equal(addition.prior,digest(prior));
  assert.equal(frozen.proposals,digest(addition));
  assert.equal(frozen.interpretations,digest(read(folder+'inferences.json')));
  const {records}=frozen;
  for(const code of Object.keys(prior.records)){
    const lesson=teaching(code);
    const probes=addition.plans[code]?.probes??[];
    for(const [i,p]of probes.entries()){
      assert(!lesson.probes.some(t=>t.review===p.review));
      const row=records[code].rows[i];
      checkPair(row,p,i,code);
      assert.throws(()=>checkPair(row,{...p,predict:!p.predict},i,code));
      assert.throws(()=>checkPair({...row,prefix:row.prefix+1},p,i,code));
    }
    assert.equal(new Set([...lesson.probes,...probes].map(p=>p.review)).size,lesson.reviews.length);
  }
});
