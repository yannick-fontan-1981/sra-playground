// Recheck compact results without running a solver or rewriting old archives.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {revise,inferScope} from './control.mjs';
import {labels} from '../iv03/common.mjs';
const [p,r,prior,ten,life]=await Promise.all(['prsm','protected','../iv03/prsm','../iv03/ss10','../iv03/life']
  .map(async f=>JSON.parse(await readFile(new URL(f+'.json',import.meta.url)))));
const on=(rows,mode)=>rows.find(a=>a.mode===mode);
assert.equal(new Set(p.report.map(t=>t.mode)).size,10);
for(const x of p.report) {
  const enabled=['active','restore','mute','induce'].includes(x.mode);
  const expected=prior.result.report[enabled?2:0];
  for(const key of ['trace','credits','costs','actions','different','summary'])assert.deepEqual(x[key],expected[key]);
  if(x.mode!=='base'){
    assert.equal(x.dialogue?.advisoryBefore===undefined,x.mode==='mute');
    assert.deepEqual(x.links.filter(l=>l.from===17).map(l=>[l.to,l.grade]),enabled?[[24,'changed']]:[]);
  }
  assert.ok(x.time.monitoring+x.time.probes<2000);
}
for(const row of [...p.reference,...p.active]) {
  assert.deepEqual(Object.keys(row.fields),labels);
  if(row.regulation)assert.deepEqual(revise(row.regulation.input),row.regulation.review);
}
for(const data of Object.values(p.training))assert.deepEqual(inferScope(data.episodes),data.learned);
assert.ok(p.training.complete.learned && !p.training.cut.learned);
assert.ok(p.reference.every(r=>!r.fields.usedAt.text));
assert.equal(p.active.find(r=>r.n===17).revision,'applied');
assert.equal(p.broad.regulation.action,'retire');
assert.equal(p.constructedRetirement.review.verdicts.initial,'contradicted');
for(const game of ['LIFE','SS10']){
  const runs=r.filter(x=>x.game===game),base=on(runs,'base');
  assert.deepEqual(runs.map(x=>x.mode).sort(),['active','base','mute','observe','restore','withdraw']);
  for(const run of runs) {
    assert.ok(run.directMs<2000);
    assert.deepEqual(run.caps,base.caps);
    if(game==='SS10'){
      const expected=ten.modes[run.mode==='withdraw'?'remove':'off'];
      for(const key of ['summary','trajectory','tickets','credits','prefixes','resets','actions'])
        assert.deepEqual(run[key],expected[key]);
      assert.equal(run.prefixThroughHandoff,base.prefixThroughHandoff);
      if(run.mode==='withdraw')assert.equal(run.decision.allow,false);
      else if(run.mode!=='base')assert.deepEqual([run.checked,run.quiet],[63,31]);
    }else{
      assert.equal(run.summary,life.fieldDigest);
      assert.equal(run.tickets,life.planDigest);
      assert.equal(run.trajectory,life.series.at(-1).hash);
      if(run.mode==='withdraw')assert.deepEqual(run.labReads,[[45,46]]);
      if(run.mode==='restore')assert.deepEqual(run.labReads,[[37,38],[45,46]]);
      assert.equal(run.solverEdits,0);
    }
  }
}
console.log('PRSM 10, LIFE 6, SS10 6 · independent sessions, costs, ablations, timelines and training checks OK');

// Same test, budget, view, and number of prior trials. The property actually
// observed in the earlier trial is deliberately different in each twin.
const reserved=await readFile(new URL('cases.json',import.meta.url),'utf8').then(JSON.parse);
const {compareTest}=await import('./control.mjs');
for(const family of ['Nef','Saline']){
  const [a,b,c,d,e]=reserved.filter(row=>row.name.startsWith(family+'-'));
  for(const [first,second] of [[a,b],[d,c]]){
    assert.deepEqual(first.test,second.test);
    assert.equal(first.history.length,second.history.length);
    assert.equal(compareTest(first.test,first.history).decision,'avoid');
    assert.equal(compareTest(first.test,second.history).decision,'keep');
  }
  assert.equal(d.test.command,e.test.command);
  assert.equal(compareTest(e.test,e.history).reason,'required-effect');
}
