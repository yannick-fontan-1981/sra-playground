import test from 'node:test';
import assert from 'node:assert/strict';
import {inputs,prepare,results} from '../../scripts/unified/graduate-identifications.mjs';
import {read,evidence} from '../../scripts/unified/harness.mjs';
import {anchorRows} from '../../scripts/unified/graduate-depth.mjs';

test('each recorded answer is compared with every rival in its deck, including those the last view permits',()=>{
  const cases=inputs('U180g');
  assert.equal(cases.length,1);
  const [item]=cases;
  const f=read(evidence+'U180g-'+item.code+'-answers.json.gz');
  const review=read('docs/unified/distillation/graduates/'+item.code+'.json');
  assert.equal(anchorRows(item,review).length,item.source.levels);
  const p=prepare(item);
  assert.deepEqual(p,f.plan);
  const summary=results(item.source,p,f.experiment);
  assert.deepEqual(summary,f.summary);
  assert.equal(summary.positives,19);
  assert.equal(summary.alternatives,72);
  assert.equal(summary.changed,72);
  assert.equal(summary.refuted,0);
  assert.equal(summary.initiallyCompatible,3);
  assert.equal(summary.measured,summary.undo);
  assert.deepEqual(summary.memory,[48,55]);
  for(const t of f.experiment.rows){
    const q=p.find(u=>u.i===t.i&&u.j===t.alternative);
    assert.equal(t.receipts.length,q.end-q.i);
    assert.equal(t.credit,false);
    assert.equal(t.restored.length,t.receipts.length);
    assert(t.restored.every(v=>v==='undo'));
  }
  const swapped=p.slice();swapped[0]={...swapped[0],retain:!swapped[0].retain};
  assert.throws(()=>results(item.source,swapped,f.experiment));
});
