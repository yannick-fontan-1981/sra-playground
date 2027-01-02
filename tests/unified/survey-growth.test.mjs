import {test} from 'node:test';
import assert from 'node:assert/strict';
import {read} from '../../scripts/unified/harness.mjs';
import {asset} from '../../scripts/unified/transmission/survey-growth.mjs';

const root='docs/unified/evidence/U911b-';
const {links,comparison,extra,inverse}=read(asset);
const matrix=read(root+'levels.json.gz');
const batch=read(root+'cases.json.gz');
const {evidence,effects,interaction,verified,adverse,specialization}=batch.report.combined;
const home=effects.SS18;
const run=k=>batch.items.find(q=>q.arm===k&&q.result.code==='SS18').result;
test('a different interpretation changes the last attempt and does not add credit',()=>{
  assert.equal(comparison.same,39);
  assert.equal(comparison.totals.complete,33);
  assert.equal(comparison.totals.reached,236);
  assert.equal(comparison.totals.steps,5822);
  assert.equal(extra.declarations.length,61);
  assert.equal(extra.proofs.length,22);
  assert.equal(inverse.filter(x=>!x.closed).length,7);
  assert.equal(inverse.find(x=>x.code==='SS18').at,8);
  assert.equal(matrix.table.length,270);
  assert.equal(links.length,47);
  assert(links.every(t=>!t.independent&&t.provided==='explicit'));
  assert.deepEqual(comparison.added.map(t=>t.label),['overlay/retain','sufficiency/reason']);
  for(const code in effects){
    assert.equal(interaction[code].levels,0);
    assert.equal(specialization[code].levels,0);
  }
  assert.deepEqual(links.map(t=>t.id),Array.from({length:47},(_,i)=>'L'+(302+i)));
});
test('demand, inferred roles and independent budget constraints are visible before acting',()=>{
  const old=run('previous').events[320],end=run('combined').events[320];
  assert.deepEqual(old.proof.attempts[0].demand.sites,[189,191]);
  assert.deepEqual(evidence.ends,[189,191,230]);
  assert.deepEqual(evidence.calls.at(-1).extra,[155]);
  assert.deepEqual(evidence.calls.at(-1).selected,['beneath','consequence','support','compare']);
  assert.equal(home.previous.first,321);
  assert.equal(home.certified.first,321);
  assert.equal(end.proof.cost.spent.search,0);
  assert.equal(end.proof.cost.branches,30);
  assert.equal(evidence.cut,'search-budget');
  for(const [k,n]of [['retained',16663],['direct',17862]]){
    const p=run(k).events[320].proof;
    assert.deepEqual(p.attempts[0].demand.sites,evidence.ends);
    assert.equal(p.cost.spent.search,n);
    assert.equal(p.attempts[0].cut,'surface-budget');
    assert.equal(home[k].n,320);
  }
});
test('the negative decision matches every charged projection, including on the other starts',()=>{
  assert.deepEqual(comparison.verified,verified);
  assert.equal(verified.length,22);
  assert.equal(verified.reduce((n,t)=>n+t.alternative,0),18004);
  assert.equal(verified.filter(t=>t.code!=='SS18').reduce((n,t)=>n+t.alternative,0),15888);
  assert.equal(verified.filter(t=>t.reason==='no-receiver').length,11);
  assert.equal(verified.filter(t=>t.reason==='no-assured-source').length,11);
  assert.equal(verified.filter(t=>!t.issued[0]).length,1);
  for(const [c,m]of Object.entries(effects)){
    const cuts=m.combined.calls.filter(t=>t.sufficient);
    assert.equal(cuts.length,verified.filter(v=>v.code===c).length);
    for(const k of ['parent','evidence','projected'])
      assert(!m[k].calls.some(t=>t.kind==='procedure'&&t.applied));
    for(const k of ['flat','reverse','direct','parent','evidence'])
      assert.equal(m[k].first,null);
  }
  assert.deepEqual(evidence.calls[1].selected,['survey']);
  assert.equal(evidence.calls[1].forecasts,868);
});
test('checking and also paying the old computation can cause a loss',()=>{
  assert.deepEqual(adverse.filter(t=>t.code!=='SS18').map(t=>[t.arm,t.baseline.at,
    t.baseline.won,t.alternative.won]),[['withheld',1,8,0],['projected',1,8,0]]);
  const r=effects.SS07;
  assert.equal(r.projected.calls[0].checked,true);
  assert.equal(r.projected.calls[0].forecasts,720);
  assert.equal(r.projected.n,0);
  assert.equal(r.combined.n,567);
  assert.equal(r.previous.first,null);
});
test('the mixed cost of saving conditional forecasts is counted separately from the final stop',()=>{
  const sum=(arm,k)=>Object.values(effects).filter(t=>t!==home).reduce((n,t)=>n+t[arm][k],0);
  assert.equal(sum('retained','edges')-sum('combined','edges'),26016);
  assert.equal(sum('combined','all')-sum('retained','all'),2217);
  assert.equal(sum('combined','tests')-sum('retained','tests'),130);
});
