import {test} from 'node:test';
import assert from 'node:assert/strict';
import {read} from '../../scripts/unified/harness.mjs';
import {asset} from '../../scripts/unified/transmission/multiplicity-growth.mjs';
import {prospective,visits} from '../../scripts/unified/transmission/multiplicity-results.mjs';
const base='docs/unified/evidence/U917b-';
const {links,comparison,extra,inverse}=read(asset);
const matrix=read(base+'levels.json.gz'),batch=read(base+'cases.json.gz');
const {evidence,effects,interaction,opportunity}=batch.report.combined;
const home=effects.SKBN;
const run=k=>batch.items.find(q=>q.arm===k&&q.result.code==='SKBN').result;

test('one complete development case, four dependent credits, five unfinished cases',()=>{
  assert.equal(comparison.same,39);
  assert.equal(comparison.totals.complete,35);
  assert.equal(comparison.totals.reached,246);
  assert.equal(comparison.totals.steps,6167);
  assert.equal(extra.declarations.length,65);
  assert.equal(extra.proofs.length,23);
  assert.equal(inverse.filter(t=>!t.closed).length,5);
  assert.equal(inverse.find(t=>t.code==='SKBN').at,null);
  assert.equal(matrix.table.length,270);
  assert.deepEqual(matrix.table.filter(t=>t.code==='SKBN').map(t=>t.attribution),
    ['preserved','first-addition',...Array(4).fill('later-enabled')]);
  assert.deepEqual(links.map(t=>t.id),Array.from({length:133},(_,i)=>'L'+(652+i)));
  assert(links.every(t=>!t.independent&&t.circumstance&&t.provided==='explicit'));
  assert.deepEqual(comparison.added.map(t=>t.label),['multiplicity/rebind']);
  assert.deepEqual(comparison.addressed.filter(t=>t.decisions).map(t=>t.code),['SKBN']);
  assert.deepEqual(interaction.SKBN,{neither:1,only:6,previous:1,combined:6,levels:0});
  for(const t of Object.values(interaction))assert.equal(t.levels,0);
});

test('every opening project predates its commands and every observable intermediate reply is checked',()=>{
  const r=run('combined');
  assert.deepEqual(prospective(r),evidence);
  assert.deepEqual(visits(r),home.combined.calls);
  assert.deepEqual(r.cost,[24,10,21,18,21,19]);
  assert.deepEqual(r.steps,run('only').steps);
  assert.equal(r.steps[1].action,7);
  assert.equal(evidence.jobs.candidate,8);
  assert.equal(evidence.credits,5);
  assert.equal(evidence.matched,84);
  assert.equal(evidence.charged,3050);
  assert.equal(evidence.max,27);
  assert.deepEqual(evidence.claims.map(t=>t.opening.size),[8,8,7,9,8]);
  assert.deepEqual(evidence.claims.map(t=>t.opening.roles),[2,3,4,3,4]);
  for(const t of evidence.claims){
    assert(t.exact&&t.terminalPrediction&&!t.terminalReading);
    assert.equal(t.n,t.confirmed+1);
    assert.equal(t.sanctioned,t.n);
    assert.equal(t.held,t.n-1);
    assert.equal(t.opening.status,'compatible');
    assert.equal(t.rejection.length,2);
    assert.equal(t.opening.live.length,3);
  }
});

test('a lost opportunity is measured before the next decision and no prior fallback is claimed',()=>{
  assert.deepEqual(run('previous').steps,run('withheld').steps);
  assert.equal(opportunity.at,25);
  const s=opportunity.entries;
  assert.deepEqual(s.slice(0,3).map(t=>t.predicted.remaining),[10,9,9]);
  assert.deepEqual(s[1].positions,s[2].positions);
  assert.deepEqual(s[2].actual,s[3].positions);
  assert.equal(s[3].shortage.deficit,1);
  assert.deepEqual(s[3].available,[[0],[0]]);
  assert.equal(opportunity.closure.protected,false);
  assert.equal(opportunity.closure.lastOpportunity,27);
  assert.equal(opportunity.closure.firstProof,28);
  assert.equal(home.withheld.firstBill,25);
  assert.deepEqual(run('combined').events[24].proof.acquisition.distribution,
    run('withheld').events[24].proof.acquisition.distribution);
});

test('the cost of retaining a continuation and the contribution of a prior capacity bound differ',()=>{
  for(const k of ['unpaid','single','rigid','fresh','withheld'])assert.equal(home[k].won,1);
  for(const k of ['separate','visibility','fixed'])assert.equal(home[k].won,3);
  assert.equal(home.fixed.first,56);
  assert.equal(home.visibility.first,60);
  assert.equal(home.fresh.first,31);
  assert.equal(run('fresh').events.at(-1).proof.cost.left.walks,0);
  assert.equal(run('fresh').events.at(-1).proof.acquisition.stop,'unavailable');
  for(const k of ['direct','plain','shortage','reverse','parent','frozen','nocapacity']){
    assert.deepEqual(run(k).steps,run('combined').steps);
  }
  assert.equal(home.combined.callsOfHall,5);
  assert.equal(home.nocapacity.callsOfHall,0);
  assert.equal(home.combined.spent.edges-home.nocapacity.spent.edges,2311);
  assert.equal(home.unit.n,111);
  assert.ok(home.combined.spent.search<home.unit.spent.search);
});
