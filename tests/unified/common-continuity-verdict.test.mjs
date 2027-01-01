import test from 'node:test';
import assert from 'node:assert/strict';
import {catalog,compatible,truth} from '../../scripts/unified/continuity-contrasts.mjs';
import {permit} from '../../scripts/unified/continuity-chamber.mjs';
import {menus} from '../../scripts/unified/continuity-draw.mjs';
import {divergence,compareSubset} from '../../scripts/unified/continuity-verdict.mjs';
import {readFileSync} from 'node:fs';
import {scores} from '../../scripts/unified/continuity-schedule.mjs';

const {arms}=JSON.parse(readFileSync('docs/unified/evidence/U799-intervals.json','utf8'));
const v=arms.use.episodes[0],b=arms.withdraw.episodes[0];
test('a paired gain requires an action under a contrasted rule and an identical calculation',()=>{
  const d=divergence(v,b);
  assert.deepEqual([d.move,d.current,d.before,d.computed,d.earned],[1,1,0,true,true]);
  const damaged=structuredClone(v);
  damaged.report.proposals[0].charge.edges++;
  assert.equal(divergence(damaged,b).earned,false);
  const runs=Object.fromEntries(scores.map(t=>[t,['M0','withdraw','collapse','neither'].includes(t)?[b,b]:[v,v]]));
  const first={name:'paired',runs,bound:{possible:true}};
  const data=compareSubset([first]);
  assert.deepEqual(data.attributed,['paired']);
  assert.deepEqual(data.exclusive,['paired']);
  assert.equal(data.interaction,1);
  assert.deepEqual(compareSubset([{...first,runs:{...runs,kept:[v,damaged]}}]).attributed,[]);
  assert.equal(compareSubset([{...first,runs:{...runs,kept:[v,b]}}]).table.kept.both,0);
});
test('all twelve hidden acceptance conditions have a representative, and the full truth table identifies each',()=>{
  const all=catalog();
  assert.equal(all.length,16);
  assert.equal(new Set(menus.flat().map(truth)).size,12);
  assert.equal(compatible([]).signatures.length,55);
  for(const law of menus.flat()){
    const rows=all.map(t=>({features:t.features,success:permit(t.series,law)}));
    assert.deepEqual(compatible(rows).signatures,[truth(law)]);
  }
});
