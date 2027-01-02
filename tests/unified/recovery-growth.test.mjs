import {test} from 'node:test';
import assert from 'node:assert/strict';
import {read} from '../../scripts/unified/harness.mjs';
import {asset} from '../../scripts/unified/transmission/recovery-growth.mjs';
import {trajectory,mark} from '../../scripts/unified/transmission/recovery-results.mjs';

const base='docs/unified/evidence/U920b-';
const {links,comparison,extra,inverse}=read(asset);
const matrix=read(base+'levels.json.gz'),batch=read(base+'cases.json.gz');
const {diagnostic,links:rows,interaction}=batch.report.combined;
const home=rows.SS10;
const run=(k,c='SS10')=>batch.items.find(q=>q.arm===k&&q.result.code===c).result;

test('one changed trajectory, one early crossing and one dependent credit',()=>{
  assert.equal(comparison.same,39);
  assert.equal(comparison.totals.complete,35);
  assert.equal(comparison.totals.reached,248);
  assert.equal(comparison.totals.steps,6296);
  assert.equal(extra.declarations.length,67);
  assert.equal(inverse.filter(t=>!t.closed).length,5);
  assert.equal(inverse.find(t=>t.code==='SS10').at,6);
  assert.equal(matrix.table.length,270);
  assert.deepEqual(matrix.table.filter(t=>t.code==='SS10').map(t=>t.attribution),
    [...Array(3).fill('preserved'),'first-addition','later-enabled','open','unseen','unseen']);
  assert.deepEqual(links.map(t=>t.id),Array.from({length:121},(_,i)=>'L'+(785+i)));
  assert(links.every(t=>!t.independent&&t.circumstance&&t.provided==='explicit'));
  assert.deepEqual(comparison.added.map(t=>t.label).sort(),['explanation/distinguish','recoverability/guard']);
  assert.deepEqual(comparison.addressed.filter(t=>t.hits.length||t.risks.length).map(t=>t.code).sort(),['SS06','SS10']);
  assert.equal(interaction.SS10.levels,2);
  assert.equal(interaction.SS10.complete,0);
  for(const [c,v] of Object.entries(interaction))if(c!=='SS10')assert.equal(v.levels,0);
});

test('the distinguishing forecast precedes its measurement and the new selection',()=>{
  const c=run('combined'),proof=trajectory(c);
  assert.deepEqual(proof,diagnostic.checked);
  assert.deepEqual(proof.prior.tests,[{site:164,recipients:[164,144]}]);
  assert.deepEqual([proof.read.at,proof.read.measured.active],[199,144]);
  assert.deepEqual(proof.probe,{source:185,target:164,instrument:184});
  assert.deepEqual([proof.revision.at,proof.revision.measured.active],[200,185]);
  assert.deepEqual(c.steps.slice(0,199),run('previous').steps.slice(0,199));
  assert.deepEqual([run('previous').steps[199].action,c.steps[199].action],[2,6]);
  assert.equal(proof.calibrated.at,201);
  assert.equal(proof.search.at,202);
  for(const key of ['noconfirmation','immediate','withheld','guard','roles','observe','previous'])
    assert.equal(home[key].won,3);
  for(const key of ['reverse','simple','flat','direct','fresh'])assert.deepEqual(run(key).steps,c.steps);
  assert.deepEqual(mark(c).credits,[71,137,198,242,264]);
});

test('four dangerous siblings matter before the loss, a second occasion has no effect',()=>{
  const c=run('combined'),weak=run('observe');
  assert.deepEqual(weak.steps,run('roles').steps);
  assert.deepEqual(weak.steps.slice(0,203),c.steps.slice(0,203));
  assert.deepEqual([mark(c).risks[0].at,diagnostic.first,diagnostic.loss.at],[202,204,207]);
  assert.deepEqual([weak.steps[203].action,c.steps[203].action],[5,1]);
  assert.equal(weak.state,'GAME_OVER');
  assert.deepEqual(diagnostic.risks,[0,1,2,4]);
  assert.deepEqual(mark(run('combined','SS06')).risks.map(t=>t.at),[41,45]);
  for(const c of Object.keys(rows))if(c!=='SS10'){
    for(const arm of ['roles','guard','observe','withheld','combined'])
      assert.deepEqual(run(arm,c).steps,run('previous',c).steps);
  }
  assert.equal(rows.SS09.combined.won-rows.SS09.simple.won,4);
  assert.equal(rows.SS18.combined.won-rows.SS18.simple.won,8);
});
