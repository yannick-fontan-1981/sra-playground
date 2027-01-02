import {test} from 'node:test';
import assert from 'node:assert/strict';
import {read} from '../../scripts/unified/harness.mjs';
import {asset} from '../../scripts/unified/transmission/expiry-growth.mjs';

const root='docs/unified/evidence/U902b-';
const {links,comparison,extra,inverse}=read(asset);
const matrix=read(root+'levels.json.gz');
const batch=read(root+'cases.json.gz');
const {evidence,effects,interaction,challenge}=batch.report.combined;
const home=effects.SS18;
const run=k=>batch.items.find(q=>q.arm===k&&q.result.code==='SS18').result;
test('extension of one service, not an extra game nor an independent transfer',()=>{
  assert.equal(comparison.same,39);
  assert.equal(comparison.totals.complete,33);
  assert.equal(comparison.totals.reached,232);
  assert.equal(comparison.totals.steps,5673);
  assert.equal(extra.declarations.length,53);
  assert.equal(extra.proofs.length,22);
  assert.equal(inverse.filter(x=>!x.closed).length,7);
  assert.equal(inverse.find(x=>x.code==='SS18').at,4);
  assert.equal(matrix.table.length,270);
  assert.equal(links.length,21);
  assert(links.every(t=>!t.independent&&t.provided==='explicit'));
  assert.deepEqual(comparison.added.map(t=>t.label),['discharge/remaining']);
  assert.deepEqual(interaction.SS18,{neither:0,only:0,previous:2,combined:3,levels:1});
  assert.deepEqual(comparison.availability,{both:3,current:3,release:3,neither:2,interaction:-1});
  const rows=matrix.table.flatMap(t=>t.trained.ranking?.filter(x=>x.mechanism==='duration')??[]);
  assert.equal(rows.length,1);
  assert.equal(rows[0].preferred,null);
  assert.equal(rows[0].charged,153);
});
test('two supports released, one cleared before use, credit without receipt',()=>{
  const {trace,path,calls:[t]}=evidence;
  assert.equal(path.length,33);
  assert.equal(path.filter(r=>r.revalidated).length,32);
  assert.equal(path.filter(r=>r.actual).length,32);
  assert.equal(path.at(-1).status,'unmeasured');
  assert(path.at(-1).credit);
  assert.deepEqual(trace.map(q=>[q.atSite,q.switches[1].at]),[[146,148],[null,165],[155,158]]);
  assert.equal(t.at,136);
  assert.equal(t.branches,16);
  assert.equal(t.expanded,35);
  assert.equal(t.evaluated,153);
  assert.equal(t.notDue,161);
  assert.equal(t.dependent,11);
  assert.deepEqual(t.selected,['population','present','withdraw','exposure','live']);
});
test('same planned commands, different time of consultation and remaining resources',()=>{
  const early=run('combined'),later=run('late');
  assert.deepEqual(early.events[135].proof.project.steps,later.events[135].proof.project.steps);
  assert.deepEqual(early.steps.slice(0,154),later.steps);
  assert.equal(home.late.first,155);
  assert.equal(home.previous.first,136);
  const m=Object.fromEntries(challenge.map(q=>[q.arm,q]));
  assert.equal(m.combined.spent.search,36);
  assert.equal(m.previous.spent.search,9921);
  assert.equal(m.late.spent.search,2953);
  assert.equal(m.withoutrelease.spent.search,37);
  assert.deepEqual(m.combined.remaining,m.late.remaining);
  assert.equal(m.combined.spent.edges-m.direct.spent.edges,143);
  assert.deepEqual(run('combined').steps,run('direct').steps);
  assert.deepEqual(run('combined').steps,run('reduced').steps);
  for(const key of ['persistent','neither','uncharged','unused','parent','withheld'])
    assert.deepEqual(run('previous').steps,run(key).steps);
});
test('wider screening can be harmful before a complete service query',()=>{
  const v=effects.SS05.indiscriminate;
  assert.equal(v.calls.length,0);
  assert.equal(v.won,6);
  assert.equal(v.first,344);
  assert.equal(v.n,343);
  assert.deepEqual(v.left.map(t=>t.edges),[7691,100]);
  for(const [code,r]of Object.entries(effects))if(code!=='SS18'){
    assert.equal(r.combined.calls.length,0);
    assert.equal(r.previous.first,null);
  }
});
