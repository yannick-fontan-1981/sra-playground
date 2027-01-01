import {test} from 'node:test';
import assert from 'node:assert/strict';
import {read} from '../../scripts/unified/referential-study.mjs';
import {corpora,confirm} from '../../scripts/unified/scope-transfer.mjs';
import {asset,results,source} from '../../scripts/unified/scope-transfer-verdict.mjs';
import {delta,summarize,interaction,both} from '../../scripts/unified/referential-results.mjs';
import {digest} from '../../scripts/unified/redistribution-trial.mjs';

for(const [key,v]of Object.entries({
  twins:{prior:138,full:60,gain:11,partial:6,walks:24,trials:56,opened:50,commands:20456,other:0},
  trios:{prior:64,full:29,gain:14,partial:6,walks:25,trials:164,opened:107,commands:10781,other:4}
})){
  const data=confirm(key,read(corpora[key].archive));
  const {grouped:g,rows,budgets:b}=summarize(data);
  const s=g.all.scores,log=data.runs.model.rows.flat(2).flatMap(t=>t.log);
  const compare=(a,c)=>delta(rows,a,c);
  test(key+' only exposed laws with an otherwise unaffordable twin receive new credits',()=>{
    assert.equal(data.sha,source);
    assert.equal(Object.values(s).reduce((n,x)=>n+x.commands,0),v.commands);
    const wins=v.prior+v.gain;
    assert.deepEqual([s.prior.robust,s.model.robust],[v.prior,wins]);
    assert.deepEqual([s.prior.full,s.model.full,s.model.partial],[v.full,v.full,v.partial]);
    const gains=rows.filter(t=>both(t.arms.model)&&!both(t.arms.prior));
    assert.equal(gains.length,v.gain);
    assert.equal(new Set(gains.map(t=>t.id)).size,v.gain);
    assert(gains.every(t=>t.j===0&&data.groups[t.id-1].bound.affordable===1));
    assert.equal(gains.filter(t=>data.groups[t.id-1].rules[t.j].scope==='remote').length,v.other);
    for(const name of ['prior','inspect','paid']){
      const q=compare('model',name);
      assert.deepEqual([q.gain,q.loss],[v.gain,0]);
    }
    for(const a of ['permuted','direct'])assert.equal(compare(a,'model').different,0);
    assert.deepEqual(interaction(rows,['prior','inspect','laws','model']).wins,[v.prior,v.prior,wins,wins]);
  });
  test(key+' predictions govern useful revalidation at equal score',()=>{
    const attempts=log.filter(t=>t.reopening);
    assert.equal(attempts.length,v.trials);
    assert(attempts.every(t=>t.reopening.primary===0));
    assert(attempts.every(t=>!t.reopening.cut||!t.effect?.assumption));
    assert.equal(log.filter(t=>t.effect?.assumption).length,v.opened);
    assert.equal(b.laws.effort.walks-b.model.effort.walks,v.walks);
    assert.equal(b.laws.effort.search-b.model.effort.search,v.walks);
    assert.equal(s.laws.robust,s.model.robust);
    assert.equal(s.laws.commands,s.model.commands);
    assert.equal(log.filter(t=>t.effect?.check==='confirmed'&&t.effect.first==='contradicted').length,v.walks);
    assert(log.filter(t=>t.effect?.resumed).every(t=>t.effect.project==='matched'));
    if(key==='twins')assert.equal(compare('always','model').loss,1);
    else{
      const c=compare('noOther','model');
      assert.deepEqual([c.gain,c.loss],[3,2]);
    }
  });
}
test('forty native starts have no additional activation or score',()=>{
  const data=read(asset),v=results(data);
  assert.equal(digest(v),digest(data.report));
  assert.equal(v.total,6646);
  assert.deepEqual(v.joint,[]);
  assert.deepEqual(v.differences.model,{});
  assert.deepEqual(Object.keys(v.reads.model),['FT09']);
  const holds=v.reads.model.FT09;
  assert.deepEqual(holds.reopened,[]);
  assert.equal(holds.checked.length,75);
  assert(holds.checked.every(t=>t.nominal===t.outcome));
  assert.equal(holds.checked.filter(t=>t.reused).length,69);
  assert(v.audit.every(t=>t.direct&&t.stable));
  const {prior,model}=v.data;
  assert.equal(model.all.spent.edges-prior.all.spent.edges,448);
  assert.deepEqual([model.all.complete,model.all.won,model.all.steps],[8,52,852]);
});
