import {test} from 'node:test';
import assert from 'node:assert/strict';
import {read} from '../../scripts/unified/referential-study.mjs';
import {archive,validate} from '../../scripts/unified/trio-study.mjs';
import {generate} from '../../scripts/unified/trio-draw.mjs';
import {delta,summarize,interaction,both} from '../../scripts/unified/referential-results.mjs';

const data=validate(read(archive));
const {grouped:g,rows}=summarize(data),s=g.all.scores;
const side=(a,b,l=rows)=>{
  const t=delta(l,a,b);
  return [t.gain,t.loss,t.baseGains,t.different];
};
const log=(i,name,j=0,k=1)=>data.runs[name].rows[i-1][k][j].log;
test('the only draw is replayable under its original module and option seals',()=>{
  assert.equal(data.sha,'71ef99241d4bc7ee9f67216c556e2a004fe4fe03');
  assert.deepEqual(generate(data.sha),data.groups);
  assert.equal(data.groups.length,120);
  assert.equal(rows.length,240);
  assert.equal(Object.values(s).reduce((n,v)=>n+v.commands,0),8091);
  assert.deepEqual([g.all.phys,g.all.publicLimit],[204,184]);
  assert.equal(rows.filter(t=>t.feasible&&!both(t.arms.model)).length,140);
});
test('appearance totals, robust laws and bases are not interchangeable',()=>{
  assert.deepEqual([s.model.wins,s.model.robust,s.model.full,s.model.partial],[130,64,29,2]);
  assert.deepEqual([s.explicit.wins,s.explicit.robust,s.explicit.full],[90,44,20]);
  assert.deepEqual(side('model','explicit'),[20,0,11,56]);
  assert.deepEqual(side('model','paid'),[20,0,11,58]);
  assert.deepEqual(side('model','direct'),[0,0,0,0]);
  assert.deepEqual(side('model','permuted'),[0,0,0,0]);
  const square=interaction(rows,['prior','explicit','lazy','model']);
  assert.deepEqual(square.wins,[44,44,64,64]);
  assert.deepEqual(square.details,[]);
});
test('a budget-limited rival abstains while the selected consequence is revised on return',()=>{
  const a=log(12,'model');
  for(const arm of ['explicit','paid'])assert.equal(log(12,arm)[0].condition.reason,'hypothesis-limit');
  assert.deepEqual(a.map(t=>t.at),[14,1,3,4]);
  assert.equal(a[0].condition.activation.skipped,20);
  assert.equal(a[0].effect.project,'alternative');
  assert.deepEqual(a[0].effect.held,['contact']);
  assert.equal(a.at(-1).effect.credit,true);
  const q=data.runs.model.rows.flat(2).map(t=>t.log[0].condition.activation);
  assert.deepEqual(['submitted','opened','skipped'].map(k=>q.reduce((n,t)=>n+t[k],0)),[4216,1780,2152]);
  assert.equal(q.filter(t=>t.opened+t.skipped!==t.submitted).length,20);
});
test('attribution includes losses to simpler methods and actual counterexamples',()=>{
  assert.deepEqual(side('noSymbol','model'),[19,12,10,84]);
  assert.deepEqual(side('local','model'),[14,12,14,141]);
  assert.deepEqual(side('pooled','model'),[4,2,4,24]);
  assert.equal(g.distractor.scores.noSymbol.robust,34);
  assert.equal(g.fork.scores.noSymbol.robust,0);
  assert.equal(log(61,'model')[0].condition.reason,'ambiguous-target');
  assert.deepEqual(log(61,'noSymbol').map(t=>t.at),[4,23]);
  assert.equal(log(21,'model')[0].abstain,'no-witnessed-combination');
  assert.deepEqual(log(21,'local').map(t=>t.at),[11,22]);
  assert.equal(g.sparse.scores.pooled.full,0);
});
