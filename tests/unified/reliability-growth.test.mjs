import {test} from 'node:test';
import assert from 'node:assert/strict';
import {read} from '../../scripts/unified/harness.mjs';
import {asset} from '../../scripts/unified/transmission/reliability-growth.mjs';

const root='docs/unified/evidence/U910b-';
const {links,comparison,extra,inverse}=read(asset);
const matrix=read(root+'levels.json.gz');
const batch=read(root+'cases.json.gz');
const {evidence,effects,interaction,reach,adverse,specialization}=batch.report.combined;
const home=effects.SS18;
const run=k=>batch.items.find(q=>q.arm===k&&q.result.code==='SS18').result;
test('the extra credited level is conditional on earlier teaching',()=>{
  assert.equal(comparison.same,39);
  assert.equal(comparison.totals.complete,33);
  assert.equal(comparison.totals.reached,236);
  assert.equal(comparison.totals.steps,5832);
  assert.equal(extra.declarations.length,59);
  assert.equal(extra.proofs.length,22);
  assert.equal(inverse.filter(x=>!x.closed).length,7);
  assert.equal(inverse.find(x=>x.code==='SS18').at,8);
  assert.equal(matrix.table.length,270);
  assert.equal(links.length,59);
  assert(links.every(t=>!t.independent&&t.provided==='explicit'));
  assert.deepEqual(comparison.added.map(t=>t.label),['reliability/compare']);
  assert.deepEqual(interaction.SS18,{neither:0,only:0,previous:6,combined:7,levels:1});
  assert.deepEqual(specialization.SS18,{neither:6,price:6,deferral:7,both:7,levels:0});
  const rows=matrix.table.flatMap(t=>t.trained.ranking?.filter(x=>x.mechanism==='reliability')??[]);
  assert.equal(rows.length,25);
  assert.deepEqual(rows.filter(t=>t.applied).map(t=>[t.at,t.charged,t.queries]),[[297,787,5]]);
});
test('common prefix and advance plan checked against every subsequent command',()=>{
  assert.equal(evidence.timeline.length,24);
  assert.equal(evidence.timeline.filter(t=>t.status==='confirmed').length,23);
  assert.equal(evidence.timeline.at(-1).status,'unmeasured');
  assert(evidence.timeline.at(-1).credit);
  assert.deepEqual(run('combined').steps.slice(0,299),run('previous').steps.slice(0,299));
  assert.deepEqual(evidence.timeline.map(t=>t.command),evidence.project);
  const actual=i=>evidence.timeline[i-297].actual;
  assert.deepEqual(actual(301).agents,[132,108,268]);
  assert.deepEqual(actual(302).agents,[132,268,108]);
  assert.equal(actual(313).agents[2],evidence.held);
  assert.equal(actual(314).agents[2],169);
  assert(evidence.timeline.slice(17,-1).every(x=>x.actual.crates.includes(evidence.held)));
  assert.equal(evidence.calls[1].forecasts,868);
  assert.deepEqual(evidence.calls[1].price,[0,4,0]);
  assert.deepEqual(evidence.calls[1].selected,['absence','replacement','contrast','lifetime','reserve']);
});
test('isolating the time of search from the cost of relying on an uncertain carrier',()=>{
  const get=k=>reach.find(q=>q.arm===k);
  assert.deepEqual(['combined','deferred','unit','inverted'].map(k=>get(k).seventh),[24,28,35,29]);
  assert.deepEqual(['previous','deferred','combined'].map(k=>get(k).spent.search),[37963,3838,360]);
  assert.deepEqual(['previous','deferred','combined'].map(k=>get(k).spent.edges),[300000,107771,48271]);
  for(const arm of ['unpaid','isolated','immediate','parent','withheld','price'])
    assert.deepEqual(run(arm).steps,run('previous').steps);
  for(const arm of ['direct','reverse','plain','flat','reduced'])
    assert.deepEqual(run(arm).steps,run('combined').steps);
  assert.equal(home.combined.branches,29);
});
test('outside source no incremental level and an unjustified intervention can cause losses',()=>{
  const outside=comparison.addressed.filter(x=>x.code!=='SS18');
  assert.equal(outside.reduce((z,x)=>z+x.projections,0),15888);
  assert(outside.every(t=>!t.supported));
  assert.deepEqual(adverse.filter(t=>t.arm==='broad'&&t.baseline.won>t.alternative.won)
    .map(t=>[t.code,t.baseline.won,t.alternative.won]).sort(),
    [['SS06',1,0],['SS08',3,1],['SS18',7,0]]);
  for(const [id,s]of Object.entries(effects))
    assert.equal(s.combined.won-s.previous.won,id==='SS18'?1:0);
});
