import {test} from 'node:test';
import assert from 'node:assert/strict';
import {read} from '../../scripts/unified/harness.mjs';
import {asset} from '../../scripts/unified/transmission/admission-growth.mjs';

const root='docs/unified/evidence/U908b-';
const {links,comparison,extra,inverse}=read(asset);
const matrix=read(root+'levels.json.gz');
const batch=read(root+'cases.json.gz');
const {evidence,effects,interaction,reach,adverse,specialization}=batch.report.combined;
const home=effects.SS18;
const run=k=>batch.items.find(q=>q.arm===k&&q.result.code==='SS18').result;
test('the extra credited level is conditional on earlier teaching',()=>{
  assert.equal(comparison.same,39);
  assert.equal(comparison.totals.complete,33);
  assert.equal(comparison.totals.reached,235);
  assert.equal(comparison.totals.steps,5812);
  assert.equal(extra.declarations.length,58);
  assert.equal(extra.proofs.length,22);
  assert.equal(inverse.filter(x=>!x.closed).length,7);
  assert.equal(inverse.find(x=>x.code==='SS18').at,7);
  assert.equal(matrix.table.length,270);
  assert.equal(links.length,48);
  assert(links.every(t=>!t.independent&&t.provided==='explicit'));
  assert.deepEqual(comparison.added.map(t=>t.label).sort(),['correspondenceAccess/stage','occupancy/disambiguate']);
  assert.deepEqual(interaction.SS18,{neither:0,only:0,previous:5,combined:6,levels:1});
  assert.deepEqual(specialization.SS18,{neither:5,membership:5,link:5,both:6,levels:1});
  const rows=matrix.table.flatMap(t=>t.trained.ranking?.filter(x=>
    ['occupancy','admission'].includes(x.mechanism))??[]);
  assert.deepEqual(rows.map(t=>[t.at,t.charged]),[[244,2],[244,183],[284,356]]);
});
test('two plans and one contradicted prediction, a change of holder preserves both receipts',()=>{
  assert.deepEqual(evidence.calls.map(t=>t.projection),[40,40,13]);
  assert.deepEqual(evidence.calls.map(t=>t.queries.length),[4,6,6]);
  assert.equal(evidence.timeline.length,53);
  assert.equal(evidence.timeline.filter(t=>t.status==='confirmed').length,51);
  assert.equal(evidence.timeline[39].status,'contradicted');
  assert.equal(evidence.timeline[39].revised,'revised-condition');
  assert.equal(evidence.timeline.at(-1).status,'unmeasured');
  assert(evidence.timeline.at(-1).credit);
  assert.deepEqual(evidence.needed.map(q=>q.project.length),[40,13]);
  assert.deepEqual(evidence.needed.map(q=>q.growth),[50,254]);
  const occupants=evidence.timeline.slice(29,-1).map(t=>t.actual.agents);
  assert(occupants.every(a=>a.includes(28)&&a.includes(237)));
  assert.deepEqual([...new Set(occupants.map(a=>a.indexOf(237)))],[0,2]);
  assert.equal(run('previous').steps[243].action,4);
  assert.equal(run('combined').steps[243].action,5);
  assert.equal(run('combined').steps[283].action,4);
  assert.equal(run('constant').steps[283].action,5);
  for(const k of ['reverse','direct','reduced','proximity','landing','discharged'])
    assert.deepEqual(run('combined').steps,run(k).steps);
  for(const k of ['parent','withheld','unpaid','uncounted','orientation'])
    assert.deepEqual(run('previous').steps,run(k).steps);
});
test('the basis of the preference, the update, and the provision for inquiry can fail separately',()=>{
  const get=k=>reach.find(q=>q.arm===k);
  assert.deepEqual(['combined','together','first','unit'].map(k=>get(k).sixth),[53,46,59,52]);
  assert.deepEqual(['palettes','unordered','unchanged','ordinary','inverse'].map(k=>get(k).sixth),[0,0,4,4,2]);
  assert.deepEqual(['combined','direct','landing','proximity','discharged'].map(k=>get(k).spent.edges),
    [167327,166935,199593,234246,165671]);
  assert.equal(evidence.usage.search,304);
  assert.equal(home.combined.branches,29);
  assert.equal(home.constant.first,284);
  assert.equal(home.constant.won,5);
  assert.equal(home.together.first,280);
  assert.equal(home.together.won,6);
  assert(get('unordered').spent.search>0);
  assert.equal(get('palettes').spent.search,0);
});
test('losses under a broader trigger are kept with the control for assessment cost alone',()=>{
  assert.deepEqual(adverse.map(t=>[t.code,t.baseline.at,t.baseline.won,t.broad.won,t.parent.won,t.priced.won])
    .sort(),[['SS05',351,8,7,8,8],['SS07',280,8,5,7,7],['SS09',2,1,0,1,0]]);
  for(const [id,s]of Object.entries(effects)){
    if(id!=='SS18')assert.deepEqual(s.combined.calls,[]);
    assert.equal(s.combined.won-s.previous.won,id==='SS18'?1:0);
  }
});
