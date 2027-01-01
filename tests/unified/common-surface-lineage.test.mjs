import test from 'node:test';
import assert from 'node:assert/strict';
import {read} from '../../scripts/unified/harness.mjs';
import {asset} from '../../scripts/unified/surface-agreement.mjs';
import {study,record,localTest} from '../../scripts/unified/surface-lineage.mjs';

const v=await study(),data=read(asset),get=code=>data.items.find(t=>t.code===code).result;
test('the common geometry conserves all covered public forecasts and disagrees with some actual returns',()=>{
  assert.deepEqual(read(record),v);
  assert.equal(data.items.reduce((a,t)=>a+t.proofs.length,0),4330);
  assert.equal(Object.keys(data.receipt).length,164);
  assert.deepEqual(data.receipt['gsa/factors/processes.mjs'].parts,[[5,6],[8,83],[86,373]]);
  const t=v.total;
  assert.deepEqual([t.old,t.registered,t.same,t.masses,t.equalRisk],[3743,3743,3743,3743,3743]);
  assert.deepEqual([t.observed,t.compatible,t.terminal],[3669,3559,70]);
  assert.deepEqual([t.changes,t.prices,t.fixedRight,t.pooledRight,t.refill],[72,65,54,48,11]);
  assert.deepEqual(data.items.flatMap(t=>t.result.differences.map(x=>x.reason)),Array(4).fill('unanchored-action'));
});
test('a region can renew the same function twice and then fail to do it again',()=>{
  const x=get('SS07');
  assert.deepEqual(x.starts[0].marks,[3,3]);
  assert.deepEqual(x.starts[0].unknown,[1]);
  assert.deepEqual(x.starts[3].balance,[1,3,0]);
  assert.deepEqual(x.starts[7].marks,[null,null]);
  const ops=x.balances.filter(t=>t.at>=136&&t.at<=188);
  assert.deepEqual(ops.map(t=>t.after),[[1,2,1],[1,1,2],[0,1,3]]);
  const [a,b]=v.byGame.SS07.units;
  assert.deepEqual(a.tests,[['143','confirmed']]);
  assert.deepEqual([a.at,a.global.end,a.revised.end,b.at,b.revised.end],[136,143,155,155,188]);
  assert.equal(a.revised.status,'converted');
  assert.equal(b.revised.status,'converted');
});
test('no assignment of a fresh identity just to preserve continuity',()=>{
  assert.deepEqual(v.reactions,{confirmed:66,contradicted:38,mixed:6});
  assert.equal(v.edges,926);
  assert.deepEqual(v.variants.global,{converted:7,unmeasured:8,contradicted:3});
  assert.deepEqual(v.variants.revised,{converted:9,unmeasured:8,contradicted:1});
  assert.deepEqual(v.variants.strict,v.variants.revised);
  const lost=v.byGame.SS08.units.find(t=>t.at===247);
  assert.equal(lost.revised.status,'contradicted');
  assert.equal(lost.ignored.end,253);
  const p={crates:[1],bridges:[]},f={ways:[{state:p},{state:{...p,crates:[2]}}]};
  const yes={assess:()=>true};
  assert.equal(localTest(f,{actual:p},yes),'mixed');
  assert.equal(localTest(f,{terminal:true},yes),'unmeasured');
  assert.equal(localTest(f,{actual:p},{assess:()=>false}),'unmeasured');
});
