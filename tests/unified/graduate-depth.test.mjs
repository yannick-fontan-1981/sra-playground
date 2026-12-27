import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {depth,csv,anchorRows} from '../../scripts/unified/graduate-depth.mjs';
import {evidence,read,digest} from '../../scripts/unified/harness.mjs';
import {verifyBatches} from '../../scripts/unified/transfer-score.mjs';

test('the per-universe ledger is reproducible after enrollment of later graduates',async()=>{
 const a=read(evidence+'U156a-depth.json.gz');
 const built=await depth(a.tag,a.cohort,a.transforms,a.projections);
 assert.deepEqual(JSON.parse(JSON.stringify(built)),a);
 assert.equal(csv(built),readFileSync(evidence+'U156a-depth.csv','utf8').replaceAll('\r\n','\n'));
 const {totals:t,rows}=a;
 assert.deepEqual([t.cases,t.oracles,t.anchors,t.decisions,t.forks,t.unpaired],[31,17,210,6645,14324,1]);
 assert.deepEqual([t.fullNative,t.fullViews,t.allViews,t.won],[30,296,29,2074]);
 assert.deepEqual(rows.filter(r=>r.completeViews!==10).map(r=>r.code).sort(),['SS11','THER']);
 assert.deepEqual(rows.filter(r=>r.native.won<r.summary.levels).map(r=>r.code),['SS08']);
 assert.equal(rows.flatMap(r=>r.anchor).filter(t=>t.different>0).length,180);
 assert.equal(t.causal.length,6);
 const source=read('docs/unified/distillation/graduates/THER.json');
 assert.throws(()=>anchorRows({source:{hash:digest('wrong')}},source));
});
test('a perceptual replay cannot qualify a native performance',()=>{
 const a=read(evidence+'U156f-transforms.json.gz').arms[0];
 assert.throws(()=>verifyBatches(a,[a.rows.map(r=>r.code)]));
});
