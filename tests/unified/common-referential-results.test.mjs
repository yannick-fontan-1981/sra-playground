import test from 'node:test';
import assert from 'node:assert/strict';
import {archive,read,verify} from '../../scripts/unified/referential-study.mjs';
import {summarize,delta,source} from '../../scripts/unified/referential-results.mjs';

const d=read(archive);
const {grouped:g,budgets,rows}=summarize(d);
const {scores:s,interaction}=g.all;
test('a single sealed draw, every twin verified, no silent exclusion of infeasible cases',()=>{
  assert.equal(d.sha,source);
  assert.equal(d.groups.length,112);
  assert.equal(rows.length,224);
  assert.equal(Object.keys(s).length,20);
  assert.equal(Object.values(s).reduce((n,a)=>n+a.commands,0),15344);
  verify(d);
  assert.deepEqual([g.all.phys,g.all.publicLimit],[207,191]);
  assert.equal(d.groups.filter(x=>x.bound.possible===2).length,79);
  for(const k of ['meaning','rare'])assert.deepEqual([g[k].phys,g[k].publicLimit],[32,24]);
});
test('pairs require two presentations and single-world gains are kept apart',()=>{
  assert.deepEqual([s.model.wins,s.model.robust,s.model.full,s.model.partial],[227,101,44,25]);
  for(const a of ['prior','direct','ranked','permuted','rebuild'])assert.equal(delta(rows,a,'model').different,0);
  assert.equal(s.disabled.robust+s.noSymbol.robust,0);
  assert.equal(budgets.model.effort.walks,361);
  assert.equal(budgets.rebuild.effort.walks,975);
  const miss=rows.filter(t=>t.arms.model[0].won&&!t.arms.model[1].won);
  assert.equal(miss.length,25);
  assert.equal(miss.filter(v=>v.arms.model[1].log[0].condition?.reason==='hypothesis-limit').length,21);
});
test('keeping observational ties is beneficial in some cases and harmful under delayed testing',()=>{
  const x=delta(rows,'first','drop');
  assert.deepEqual([x.gain,x.loss,x.first,x.appearGain,x.appearLoss],[5,2,0,13,5]);
  assert.deepEqual(x.changed.filter(t=>t.d<0).map(t=>t.id),[6,14]);
  assert.deepEqual(interaction.wins,[95,101,98,101]);
  assert.equal(interaction.net,-3);
  const t=rows.find(r=>r.id===6&&!r.j);
  assert.deepEqual(t.bound.steps,[5,6]);
  assert.equal(t.bound.joint,6);
  assert.equal(t.arms.first[0].log.at(-1).effect.project,'alternative');
  assert.equal(t.arms.first[0].stop,'horizon');
  assert(t.arms.model.every(p=>p.won));
});
test('the possibility of a silent return is distinguishable from an absent measurement',()=>{
  const x=delta(rows,'silent','model');
  assert.deepEqual([x.gain,x.loss,x.appearGain,x.appearLoss],[2,0,5,0]);
  assert.deepEqual(x.changed.filter(t=>t.d>0).map(t=>t.id),[56,64]);
  for(const t of rows.filter(t=>[56,64].includes(t.id)&&!t.j)){
    for(const p of t.arms.silent){
      const w=p.log.find(x=>x.effect?.held?.includes('remote')&&!x.effect.changed.length);
      assert(w);
      assert.equal(w.effect.project,'alternative');
      assert.deepEqual(w.effect.held,['remote']);
      assert.equal(p.log.length,3);
      assert(p.won);
    }
  }
});
