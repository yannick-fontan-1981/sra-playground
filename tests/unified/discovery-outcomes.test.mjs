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
