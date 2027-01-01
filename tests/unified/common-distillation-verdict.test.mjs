import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {read,digest} from '../../scripts/unified/harness.mjs';
import {asset,examine} from '../../scripts/unified/distillation-verdict.mjs';
import {render} from '../../scripts/unified/distillation-actions.mjs';

const data=read(asset);
const r=data.report.register;
const result=(game,arm='model')=>data.items.find(t=>t.origin.code===game&&t.arm===arm).result;
const at=(code,n,arm)=>result(code,arm).events[n-1];

test('22 policies on the same 40 authorized starts, including unchanged past decisions',()=>{
  assert.equal(data.items.length,880);
  assert.equal(digest(examine(data)),digest(data.report));
  assert(data.report.audit.every(x=>x.direct&&x.stable));
  assert.equal(data.report.total,15320);
  assert.equal(data.report.data.model.all.complete,7);
  assert.equal(data.report.data.model.all.won,46);
  assert.equal(data.report.data.model.all.steps,777);
  assert.equal(data.report.data.model.all.maxBranches,29);
});
test('the ledger distinguishes an ending from a visible effect and from a parallel observer',()=>{
  const rows=Object.values(r).flatMap(v=>v.levels);
  const total=k=>rows.reduce((s,x)=>s+x[k],0);
  assert.deepEqual([rows.length,total('length'),total('reads'),total('unseen')],[46,777,731,46]);
  assert.deepEqual([total('confirmed'),total('contradicted'),total('unmeasured')],[726,5,0]);
  assert.deepEqual(rows.flatMap(v=>v.parallel.map(t=>[t.at,t.status])),
    [[47,'contradicted'],[48,'unmeasured'],[212,'unmeasured']]);
  const text=render(data);
  assert.equal(text,readFileSync('docs/unified/distillation/gestes.md','utf8').replaceAll('\r\n','\n'));
  assert.equal(text.match(/^\| \d+ \|/gm).length,777);
});
test('different geometric parents and a shared inference with a third use under occlusion',()=>{
  const {DNOI:d,SYME:s,DIM6:i}=r;
  assert.deepEqual([d.controls.translation.levels,s.controls.translation.levels,
    d.controls.reflection.levels,s.controls.reflection.levels],[0,6,6,0]);
  assert.deepEqual([d.controls.mask.levels,s.controls.mask.levels,s.controls.composition.at],[6,0,37]);
  assert.deepEqual(s.levels.slice(3).map(x=>x.formation.versions[0].operation.symmetry),[[2,4],[2,4],[2,4]]);
  assert.deepEqual([d,s,i].map(x=>x.controls.induction.levels),[0,0,7]);
  const prior=at('DIM6',259),other=at('DIM6',259,'induction');
  assert.deepEqual(prior.applied.actual,other.applied.actual);
  assert.deepEqual(prior.proof.forecasts[0].ways.find(v=>v.under).under.neighbors,[4,4]);
  assert.equal(prior.review.reads[0].revision,'disputed-underlay');
  assert.equal(other.review.reads[0].revision,undefined);
  assert.equal(i.controls.induction.at,260);
  assert.deepEqual(i.controls.induction.own,[59,53]);
});
test('a competing intention is causal in two arrivals but not the third',()=>{
  assert.deepEqual([r.AMZE,r.CAVA,r.ZIPP].map(x=>x.controls.first.levels),[6,1,0]);
  assert.deepEqual([r.AMZE,r.CAVA,r.ZIPP].map(x=>x.controls.trail.levels),[6,6,0]);
  assert.deepEqual([r.AMZE,r.CAVA,r.ZIPP].map(x=>x.controls.release.levels),[6,1,6]);
  assert.equal(at('AMZE',1).review.reads[0].residue,'restored');
  assert.equal(at('ZIPP',1).review.reads[0].residue,'trail');
  assert.deepEqual(r.CAVA.controls.release.other,[30,52]);
  assert.deepEqual(r.ZIPP.controls.first.other,[16,28]);
});
test('the placement control needs both effects but the expensive measurement is dispensable here',()=>{
  const {controls:q}=r.SB26;
  assert.deepEqual([q.binding.at,q.completion.at],[1,9]);
  assert.deepEqual([q.model.gestures,q.first.gestures,q.first.levels],[125,124,8]);
  assert.equal(at('SB26',108).review.reads[0].revision,'no-end-measured');
  assert.equal(at('SB26',109).proof.requests.length,2);
});
