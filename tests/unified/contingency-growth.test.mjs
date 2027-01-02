import {test} from 'node:test';
import assert from 'node:assert/strict';
import {read} from '../../scripts/unified/harness.mjs';
import {asset} from '../../scripts/unified/transmission/contingency-growth.mjs';
import {trajectory,mark} from '../../scripts/unified/transmission/contingency-results.mjs';

const base='docs/unified/evidence/U922b-';
const {links,comparison,extra,inverse}=read(asset);
const matrix=read(base+'levels.json.gz'),batch=read(base+'cases.json.gz');
const {diagnostic,links:rows,interaction}=batch.report.combined;
const home=rows.SS10;
const run=(k,c='SS10')=>batch.items.find(q=>q.arm===k&&q.result.code===c).result;

test('regressions reopen the inverse audit even when absent at the first survey',()=>{
  assert.equal(comparison.same,37);
  assert.equal(comparison.totals.complete,33);
  assert.equal(comparison.totals.reached,245);
  assert.equal(comparison.totals.steps,6175);
  assert.equal(extra.declarations.length,69);
  assert.equal(inverse.filter(t=>!t.closed).length,7);
  for(const name of ['SS05','SS18','SS10'])assert.equal(inverse.find(t=>t.code===name).at,7);
  assert.equal(matrix.table.length,270);
  assert.equal(links.length,121);
  assert.equal(links.at(-1).id,'L1026');
});

test('one additional credit needs the role and a funded last support',()=>{
  const main=run('combined'),line=trajectory(main);
  assert.deepEqual(mark(main).credits,[71,137,198,242,264,361]);
  assert.equal(line.revision.at,266);
  assert.deepEqual(line.first.charges,[228,229,132]);
  assert.equal(line.first.risks,103);
  assert.deepEqual(line.plans.map(t=>t.at),[268,336,343]);
  assert.equal(line.revised.at,342);
  assert.equal(diagnostic.first,316);
  assert.equal(interaction.SS10.levels,1);
  assert.deepEqual([run('previous').steps[315].action,main.steps[315].action],[5,1]);
  for(const k of ['previous','recognition','reserve','withheld','observe','distance','early'])
    assert.equal(home[k].won,5);
  assert.equal(home.material.won,6);
  assert.equal(home.unbound.state,'GAME_OVER');
});

test('scope alone is not enough to justify competition or the work of a ranking term',()=>{
  const invoice=run('combined','SS05'),reference=run('previous','SS05');
  assert.deepEqual(invoice.steps,reference.steps.slice(0,342));
  assert.equal(invoice.events.at(-1).proof.cost.left.edges,145);
  const other=run('combined','SS18'),prior=run('previous','SS18');
  assert.deepEqual(other.steps.slice(0,310),prior.steps.slice(0,310));
  assert.notDeepEqual(other.steps[310],prior.steps[310]);
  assert(other.events[306].proof.attempts[0].replacement);
  assert(prior.events[306].proof.attempts[0].reliability);
  for(const name of ['SS05','SS18']){
    assert.equal(rows[name].previous.won,8);
    assert.equal(rows[name].combined.won,6);
    assert.equal(rows[name].observe.won,6);
    assert(mark(run('combined',name)).risks.every(t=>!t.risks));
  }
  for(const c of Object.keys(rows))
    assert.deepEqual(run('combined',c).steps,run('direct',c).steps);
});
