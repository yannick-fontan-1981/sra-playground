import {test} from 'node:test';
import assert from 'node:assert/strict';
import {read,check,sum} from '../../scripts/unified/harness.mjs';
import {game} from '../../scripts/unified/harness.mjs';

test('public replies attest a complete decision sequence and expose failed forecasts',()=>{
  const {entries,details}=read('docs/unified/evidence/U49b-displays.json.gz');
  assert.equal(entries.length,8);
  const control=entries.filter(g=>g.policy.endsWith('-remedial'));
  assert.equal(sum(control,g=>g.selected),0);
  assert.equal(sum(control,g=>g.won),6);
  for(const [index,g] of entries.entries()){
    const {trajectory,replay,witnesses}=details[index];
    check(trajectory);
    assert.equal(replay.hash,trajectory.hash);
    assert.equal(replay.count,trajectory.steps.length);
    assert.equal(g.code,replay.code);
    assert.equal(g.view,replay.view);
    assert.equal(g.won,replay.won);
    if(control.includes(g))continue;
    const c=details.find(x=>x.trajectory.code===g.code&&x.trajectory.policy.endsWith('-remedial'));
    assert.equal(c.trajectory.seed,trajectory.seed);
    if(g.view==='native')assert.equal(trajectory.opening,c.trajectory.opening);
    assert.equal(g.won,game.get(g.code).levels);
    assert.equal(g.selected,g.cost);
    assert(g.reviews.every(r=>r.remaining.length===0));
    assert(g.levels.every(t=>t.won&&t.checks.yes>0));
    assert(g.levels.some(t=>t.checks.no>0));
    assert(g.levels.some(t=>t.reused>0));
    for(const [i,t] of witnesses.entries()){
      assert.equal(t.ticket,'solo/'+(i+1));
      assert.notEqual(t.source,t.after);
      assert.equal(t.strategy,'remote-display');
      assert(t.issued[0].questions.length);
      assert.deepEqual(t.issued[0].questions.map(q=>q.claim),t.reviews[0].results.map(a=>a.claim));
    }
  }
});
