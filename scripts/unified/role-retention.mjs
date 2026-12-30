import assert from 'node:assert/strict';
import {read,sum,digest,check} from './harness.mjs';
import {cohort} from './coupling-comparison.mjs';
import {studies} from './isolated-roles.mjs';

export function examine(group,study){
  assert.deepEqual(group.roster,cohort);
  assert.deepEqual(group.summaries.map(t=>t.name),Object.keys(studies[study]));
  return Object.fromEntries(group.summaries.map(t=>{
    assert.deepEqual(t.settings,studies[study][t.name]);
    assert.deepEqual(t.records.map(x=>x.code),cohort);
    for(const r of t.records){
      check(r);
      assert.equal(r.proof.hash,digest(r.steps));
      assert.equal(r.proof.count,r.steps.length);assert.equal(r.proof.won,r.won);
      assert.equal(r.proof.state,r.state);
      assert.equal(r.steps.length,r.decisions.length);
      assert.equal(r.stats.foreign,0);
      if(!t.settings.carry||t.settings.freshLaws)assert.equal(r.stats.inherited,0);
      if(!t.settings.carry||t.settings.freshLayout)assert.equal(r.stats.restored,0);
      if(!t.settings.rebind)assert.equal(r.stats.replaced,0);
      if(t.settings.noProbe)assert.equal(r.stats.tests,0);
      for(const [i,d]of r.decisions.entries()){
        assert.equal(d.q.ref,i);
        assert.equal(d.credit,r.proof.reached.includes(i+1));
      }
    }
    assert.equal(t.won,sum(t.records,r=>r.won));
    assert.equal(t.moves,sum(t.records,r=>r.steps.length));
    return [t.name,t];
  }));
}
export function memoryEffect(first,second){
  const groups={...examine(first,'layers'),...examine(second,'retention')};
  const arms=['rebind','layout','laws','carry'];
  const rows=cohort.map((code,i)=>{
    const copies=arms.map(key=>groups[key].records[i]);
    const [base,layout,laws,both]=copies;
    for(const r of copies){
      assert.equal(r.opening,base.opening);
      assert.equal(r.seed,base.seed);
      const first=t=>digest(t.steps.filter(s=>s.level===1));
      assert.equal(first(r),first(base));
    }
    const effect=(a,b)=>b.won-a.won;
    const interaction=effect(layout,both)-effect(base,laws);
    return {code,score:copies.map(x=>x.won),interaction,delta:effect(base,both),
      challenged:both.stats.reopened,restored:both.stats.restored,transferred:both.stats.inherited};
  });
  return {rows,interaction:sum(rows,t=>t.interaction),delta:sum(rows,t=>t.delta),
    total:sum(Object.values(groups),t=>t.moves)};
}
if(import.meta.main)console.log(memoryEffect(
  read('docs/unified/evidence/U609b-isolated.json.gz'),read('docs/unified/evidence/U609c-isolated.json.gz')));
