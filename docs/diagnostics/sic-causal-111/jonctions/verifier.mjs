import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {transitions} from './transitions.mjs';
const file=name=>readFileSync(new URL(name,import.meta.url),'utf8');
const list=name=>file(name+'.jsonl').trim().split(/\r?\n/).map(line=>JSON.parse(line));
const stats=list('corpus'), prior=list('origine');
assert.equal(stats.length,111);
assert.equal(new Set(stats.map(r=>r.code)).size,111);
assert.equal(stats.reduce((s,r)=>s+r.actions,0),19650);
assert.equal(stats.reduce((s,r)=>s+r.levels,0),720);
assert.deepEqual(prior.filter(r=>r.opportunities.length).map(r=>r.code).sort(),['CATR','UPST']);
assert.deepEqual(stats.filter(r=>r.opportunities.length).map(r=>r.code),['UPST']);
const catr=stats.find(r=>r.code==='CATR');
assert.equal(catr.contrary.length,53);
assert.equal(catr.joins.length,0);
assert.deepEqual(prior.map(r=>r.code==='CATR'?{...r,opportunities:[]}:r),stats);
assert.equal(stats.flatMap(r=>r.joins).length,2);

function witness(name,levels) {
  const [run]=list(name+'-run');
  const receipts=list(name==='catr'?'catr-live':name);
  assert.equal(receipts.length,run.actions);
  assert.equal(run.levels,levels);
  assert.equal(run.mode,'sic');
  assert.equal(run.parallelWorkers,1);
  assert.equal(run.effects.length,run.actions);
  assert.deepEqual(run.recoveries,{reset:0,undo:0});
  assert.equal(receipts.filter(r=>r.credit).length,levels);
  for(const [i,r] of receipts.entries()){
    assert.equal(r.index,i+1);
    assert.deepEqual(r.key,run.effects[i][1]??{});
    if(r.test){
      assert.ok([r.test.ref,r.test.evidence,r.ref].every(ref=>r.proof.includes(ref)));
      assert.equal(r.test.action,'ACTION6:'+r.key.x+','+r.key.y);
    }
  }
  return {run,receipts};
}
const direct=witness('direct',1), masked=witness('masque',0), full=witness('temoin',6);
assert.equal(full.run.levelStats[0].prefixHash,direct.run.trace);
assert.deepEqual(direct.receipts.slice(0,6),masked.receipts.slice(0,6));
assert.equal(direct.receipts[6].test.evidence,direct.receipts[2].after);
assert.notDeepEqual(direct.receipts[6].key,masked.receipts[6].key);
assert.equal(masked.run.reason,'session_action_budget');
assert.deepEqual(direct.run.levelStats[0].budget,masked.run.levelStats[0].budget);
const early=witness('catr',4), final=witness('catr-final',6);
assert.equal(early.run.reason,'level_action_budget');
assert.deepEqual(early.receipts.filter(r=>r.test).map(r=>r.index),[10]);
assert.ok(!final.receipts.some(r=>r.test));
assert.equal(final.run.trace,catr.trace);
const fifth=r=>r.receipts.filter(x=>x.level===5).map(x=>[x.key,x.after.split(':').at(-1)]);
assert.deepEqual(fifth(early).slice(0,22),fifth(final).slice(0,22));
assert.notDeepEqual(fifth(early)[22][0],fifth(final)[22][0]);

const surface=JSON.parse(file('surface.json'));
assert.equal(surface.length,3);
assert.equal(surface.flatMap(c=>c.trials).length,27);
for(const c of surface){
  assert.equal(new Set(c.trials.map(t=>t.before)).size,1);
  assert.equal(new Set(c.trials.map(t=>t.after)).size,1);
  assert.ok(c.trials.every(t=>t.changed>0 && t.connected===(c.code==='UPST')));
}
assert.equal(list('transferts').length,6);
const record=transitions();
assert.equal(record('a','click','b',1),undefined);
assert.equal(record('a','click','b',2),undefined);
assert.equal(record('a','other','a',3),undefined);
assert.equal(record('a','other','b',4).earlier,1);
const tests=list('equivalences');
assert.equal(tests.length,15);
assert.deepEqual(tests.map(t=>[t.code,t.earlier,t.now]),stats.flatMap(s=>s.repeated.map(t=>[s.code,t.earlier,t.now])));
console.log('111 jeux, 720 niveaux, 19 650 actions. Reçus natifs et 27 clics localisés vérifiés.');
assert.ok(tests.every(t=>t.firstView===null && t.credits===t.levels));
assert.equal(tests.filter(t=>t.firstPacket===t.now).length,13);
console.log('15 substitutions sur trois jeux. Les images intermédiaires diffèrent dans 13 essais.');
