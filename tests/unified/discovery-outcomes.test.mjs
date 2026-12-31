import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {read} from '../../scripts/unified/harness.mjs';
import {table,totals} from '../../scripts/unified/discovery-outcomes.mjs';

const result=read('docs/unified/evidence/U687c-breaks.json.gz');
test('The episode report and the groups of exclusion cover all forty authorized openings',()=>{
  assert.equal(result.source,'04df38cbcf574e440669d2051123aa429faf3316');
  assert.equal(readFileSync('docs/unified/U687-ruptures.md','utf8').replaceAll('\r\n','\n'),table(result));
  for(const mode of ['prefix','solo'])for(const population of ['A','B']){
    const p=result.panels[mode][population];
    const selected=result.rows.filter(t=>t.origin.population===population&&t.mode===mode);
    assert.equal(p.directAgreement,selected.length);
    assert.deepEqual(p.arms.adaptive,totals(selected,'adaptive'));
    assert.deepEqual(p.arms.adaptive.byTime,p.arms.direct.byTime);
  }
});
test('On common prefixes an additional offer can be late. No new free trajectory is obtained',()=>{
  const {prefix,solo}=result.panels;
  assert.deepEqual([prefix.A.arms.adaptive.byTime[0].proposals,prefix.B.arms.adaptive.byTime[0].proposals],[75,8]);
  assert.equal(prefix.B.arms.stable.offers,121);
  assert.equal(prefix.B.arms.adaptive.offers,161);
  assert.equal(prefix.B.arms.adaptive.align-prefix.B.arms.stable.align,2);
  for(const {origin,arms,mode}of result.rows){
    if(mode==='solo')assert.equal(arms.stable.hash,arms.adaptive.hash);
    if(origin.population!=='B'||origin.fold===42)continue;
    if(mode==='solo')assert.equal(arms.adaptive.steps.length,0);
    assert(arms.adaptive.chronology.every(t=>t.points[0].prior.reason==='unrecognized-scene'));
  }
  assert.deepEqual(['A','B'].map(k=>[solo[k].arms.adaptive.won,solo[k].arms.adaptive.actions]),[[59,2848],[2,68]]);
});

const joint=read('docs/unified/evidence/U693b-breaks.json.gz');
test('U693: shared perception preserves historical behavior and the fixed archive',()=>{
  assert.equal(joint.source,'cece497e4c5bc7c6024448c7a9e700175013dda6');
  assert.equal(readFileSync('docs/unified/U693-ruptures.md','utf8').replaceAll('\r\n','\n'),table(joint));
  assert.equal(joint.rows.length,80);
  for(const t of joint.rows){
    const old=result.rows.find(r=>r.mode===t.mode&&r.origin.code===t.origin.code);
    assert.equal(t.arms.stable.signature,old.arms.adaptive.signature);
    assert.equal(t.arms.stable.hash,old.arms.adaptive.hash);
    assert.equal(t.arms.direct.signature,t.arms.adaptive.signature);
    assert.equal(t.arms.direct.hash,t.arms.adaptive.hash);
    for(const a of Object.values(t.arms))assert(a.peak<=32);
    if(t.mode==='prefix'||t.origin.population==='A')assert.equal(t.arms.stable.hash,t.arms.adaptive.hash);
  }
  const {prefix,solo}=joint.panels;
  for(const k of ['A','B']){
    for(const m of ['prefix','solo']){
      const subset=joint.rows.filter(t=>t.mode===m&&t.origin.population===k);
      for(const a of ['stable','adaptive','direct'])
        assert.deepEqual(totals(subset,a),joint.panels[m][k].arms[a]);
    }
  }
  const fields=prefix.B.arms;
  assert.equal(prefix.A.arms.adaptive.actions+fields.adaptive.actions,7144);
  assert.deepEqual([fields.stable.offers,fields.adaptive.offers,fields.stable.align,
    fields.adaptive.align,fields.stable.byTime[0].proposals,fields.adaptive.byTime[0].proposals],[161,311,110,205,8,21]);
  for(const k of ['stable','adaptive','direct']){
    const v=solo.A.arms[k],b=solo.B.arms[k];
    assert.deepEqual([v.complete,v.won,v.actions],[4,59,2848]);
    assert.deepEqual([b.complete,b.won,b.actions],k==='stable'?[0,2,68]:[2,14,205]);
  }
  const separate=read('docs/unified/evidence/U692c-fields.json.gz').rows;
  const changed=joint.rows.filter(t=>t.mode==='solo'&&t.arms.stable.hash!==t.arms.adaptive.hash);
  assert.deepEqual(changed.map(t=>t.origin.code),['DNOI','SYME']);
  for(const t of changed){
    const individual=separate.find(r=>r.k==='reconstruct'&&r.code===t.origin.code);
    assert.equal(individual.row.hash,t.arms.adaptive.hash);
  }
});
