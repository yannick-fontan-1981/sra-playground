import test from 'node:test';
import assert from 'node:assert/strict';
import {studying} from '../../src/gsa/knowledge/common/deliberate-comparison.mjs';
import {contracts,drawTasks,sensor,check} from '../../scripts/unified/relational/comparison-domain.mjs';
import {entry,run,analyze} from '../../scripts/unified/relational/comparison-study.mjs';

const games=drawTasks('two-development-cohorts',2);
function one(g,options={}){
  const reader=studying(g.input,options),trail=[];
  for(;;){
    const t=reader.consider();
    trail.push(t);
    if(t.chosen===null)break;
    reader.take([sensor(g,g.readable[t.chosen])]);
  }
  const transfer=reader.apply(g.transfer);
  check(g,trail,transfer,options);
  return {transfer,trail};
}

test('the initial need and the forecast cannot encode the hidden consumer',()=>{
  for(const s of new Set(games.map(t=>t.setting))){
    const same=games.filter(t=>t.index===0&&t.setting===s);
    assert.equal(same.length,contracts.length);
    const first=same.map(g=>studying(g.input).consider());
    for(const v of first)assert.deepEqual(v,first[0]);
    assert.equal(first[0].rules.length,7);
  }
});
test('unavailable, premature and repeated responses are not examples',()=>{
  const g=games[0],c=studying(g.input);
  assert.throws(()=>c.take([3]));
  const t=c.consider();
  assert(t.enquiry?.proposed);
  assert.throws(()=>c.apply(g.transfer));
  assert.throws(()=>c.take([]));
  assert.throws(()=>c.consider());
  c.take([sensor(g,g.readable[t.chosen])]);
  assert.throws(()=>c.take([1]));
});
test('one contract keeps a renaming and one requires identity',()=>{
  const a=games.find(t=>t.setting==='varied'&&t.hidden==='literal');
  const b=games.find(t=>t.setting==='varied'&&t.hidden==='order');
  const x=one(a),y=one(b);
  assert.deepEqual(x.trail[0],y.trail[0]);
  assert.deepEqual(y.transfer.rules,['order']);
  assert(!x.transfer.rules.includes('order'));
  assert(y.transfer.checks.every(t=>t!=null));
  const u=one(b,{noRevision:true});
  assert.equal(u.transfer.rules.length,7);
  assert(u.transfer.checks.some(t=>t==null));
});
test('an irrelevant or untestable ambiguity cannot induce paid examination',()=>{
  for(const g of games.filter(t=>t.setting==='indifferent'||t.setting==='opaque')){
    const {trail,transfer}=one(g);
    assert.equal(trail.length,1);
    assert.equal(transfer.charge.spent.probes,0);
    if(g.setting==='indifferent')assert.equal(trail[0].pending,0);
    else assert.equal(trail[0].enquiry.reason,'no-current-decision-contrast');
  }
});
test('a disjoint examination is new and does not affect earlier acquisitions',()=>{
  const g=games[1],x=one(g),y=one({...g,transfer:g.transfer.toReversed()});
  assert.deepEqual(x.trail,y.trail);
  assert.deepEqual(x.transfer.checks,y.transfer.checks.toReversed());
});
test('ten arms, restricted processes, paid prefix and independent equality census',async()=>{
  const bundle=entry();assert.equal(bundle.manifest.listing.length,6);
  assert(!bundle.manifest.listing.some(([file])=>/domain|teaching|probes|sites|\.json/.test(file)));
  const t=await run(games,bundle);
  const r=analyze(games,t);
  assert.equal(r.differences.prefix,r.differences.sameCharge);
  assert(r.differences.changedFirst>0);
  assert(r.total.active.qualified[4]>r.total.immediate.qualified[4]);
  assert.equal(r.total.frozen.qualified[4],0);
  assert.equal(r.total.active.qualified[4],r.total.enumerated.qualified[4]);
});
