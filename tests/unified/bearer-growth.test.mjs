import {test} from 'node:test';
import assert from 'node:assert/strict';
import {read} from '../../scripts/unified/harness.mjs';
import {asset} from '../../scripts/unified/transmission/bearer-growth.mjs';

const root='docs/unified/evidence/U904b-';
const {links,comparison,extra,inverse}=read(asset);
const matrix=read(root+'levels.json.gz');
const batch=read(root+'cases.json.gz');
const {evidence,effects,interaction,challenge}=batch.report.combined;
const home=effects.SS18;
const run=k=>batch.items.find(q=>q.arm===k&&q.result.code==='SS18').result;
test('one additional level requires both changes and uses a new service',()=>{
  assert.equal(comparison.same,39);
  assert.equal(comparison.totals.complete,33);
  assert.equal(comparison.totals.reached,233);
  assert.equal(comparison.totals.steps,5731);
  assert.equal(extra.declarations.length,55);
  assert.equal(extra.proofs.length,22);
  assert.equal(inverse.filter(x=>!x.closed).length,7);
  assert.equal(inverse.find(x=>x.code==='SS18').at,5);
  assert.equal(matrix.table.length,270);
  assert.equal(links.length,32);
  assert(links.every(t=>!t.independent&&t.provided==='explicit'));
  assert.deepEqual(comparison.added.map(t=>t.label),['embodiment/relation','substitution/resource']);
  assert.deepEqual(interaction.SS18,{neither:0,only:0,previous:3,combined:4,levels:1});
  assert.deepEqual(comparison.components.SS18,
    {prior:3,embodiment:3,substitution:3,combined:4,effect:1});
  const rows=matrix.table.flatMap(t=>t.trained.ranking?.filter(x=>x.mechanism==='substitution')??[]);
  assert.equal(rows.length,1);
  assert.equal(rows[0].preferred,null);
  assert.equal(rows[0].charged,501);
});
test('the initial simulation covers both temporary uses and keeps a distinct bearer until the last transit',()=>{
  const {trace,path,calls:[t]}=evidence;
  assert.equal(path.length,44);
  assert.equal(path.filter(r=>r.revalidated).length,43);
  assert.equal(path.filter(r=>r.actual).length,43);
  assert.equal(path.at(-1).status,'unmeasured');
  assert(path.at(-1).credit);
  assert.deepEqual(t.selected,['deficit','push','replace','relief']);
  assert.deepEqual(t.changes.map(t=>t.selected),[['deficit','survival','loan','relief']]);
  assert.equal(t.evaluated,501);
  assert.equal(t.borrowed,465);
  assert.deepEqual(trace.map(q=>q.crossings.map(v=>v.at)),[[211],[189],[202,203]]);
  assert.equal(trace[0].switches.at(-1).at,175);
  assert(trace[0].switches.at(-1).independent);
  assert(trace.slice(1).every(t=>t.crossings.every(q=>q.borrower>=0&&q.on!==q.borrower)));
  assert.deepEqual(t.claims.map(t=>t.quota),[1,1,1]);
});
test('re-evaluating availability is causal and reordering the offers is neutral',()=>{
  for(const k of ['previous','parent','withheld','unused','nomaterial','nomembership','uncorrected',
    'withoutloan','withoutobject','nocontact','uniform','unreserved','constant','uncounted']){
    assert.equal(home[k].won,3,k);
  }
  for(const k of ['plain','direct','flat','reverse','appearance','one','together','temporary','reduced'])
    assert.deepEqual(run(k).steps,run('combined').steps,k);
  assert.equal(home.constant.first,180);
  assert.equal(home.previous.first,169);
  assert.equal(home.nomaterial.first,169);
  assert.equal(home.nomembership.first,170);
  assert.equal(home.withoutloan.first,180);
  assert(home.combined.all<home.together.all);
  assert(home.direct.edges<home.combined.edges);
  for(const [code,arms]of Object.entries(effects))if(code!=='SS18'){
    assert.equal(arms.combined.won,arms.previous.won);
    assert.equal(arms.combined.calls.length,0);
  }
});
test('a mistaken forecast does not necessarily change the next public command',()=>{
  const misses=k=>home[k].contradictions.filter(i=>169<=i&&i<=212);
  assert.deepEqual(misses('unordered'),[172]);
  assert.deepEqual(misses('moving'),[176]);
  assert.deepEqual(misses('combined'),[]);
  for(const k of ['moving','unordered']){
    assert.deepEqual(run(k).steps,run('combined').steps);
    assert(home[k].edges>home.combined.edges);
  }
  assert.equal(evidence.alignments.length,40);
});
