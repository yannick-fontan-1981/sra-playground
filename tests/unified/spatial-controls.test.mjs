import test from 'node:test';
import assert from 'node:assert/strict';
import { study } from '../../scripts/unified/treatments.mjs';
import { preset,treatment } from '../../scripts/unified/restrict.mjs';
import { configuration } from '../../src/gsa/unified.mjs';
import { order } from '../../scripts/unified/space-effects.mjs';

test('all spatial withdrawals preserve the other settings, data treatment and matcher',()=>{
  const plan=study('discoveries');
  const core=configuration('matches');
  const chart=configuration('discoveries');
  assert.deepEqual(core,{...configuration('coupledtrace'),matches:'relational'});
  assert.deepEqual(chart,{...core,charts:{
    episodes:true,similarity:true,reverse:true,local:true,incremental:true,
    directional:true,stationary:true,across:true,discoveries:true,
  }});
  assert.equal(plan.cases.length,26);
  const controls=new Map([
    ['matches',null],['nolocality',{local:false}],['noreciprocal',{reverse:false}],
    ['passages',{across:undefined,discoveries:undefined}],
    ['across',{discoveries:undefined}],['relativeexit',{across:undefined}],['discoveries',{}],
    ['localwalk',{episodes:false,similarity:false}],
    ['witnesswalk',{similarity:false}],['inferredwalk',{episodes:false}],
    ['blindwalk',{directional:false,stationary:false}],
    ['noreversal',{stationary:false}],['nofacing',{directional:false}],
  ]);
  for(const [,view,k]of plan.cases){
    assert(['native','combined'].includes(view));
    const mode=k.replace(/^counted-/,'');
    assert.equal(treatment(mode),'reliable');
    const name=preset(mode);
    assert(controls.has(name),name);
    const delta=controls.get(name);
    const charts={...chart.charts,...delta};
    for(const key of Object.keys(charts))if(charts[key]===undefined)delete charts[key];
    assert.deepEqual(configuration(name),delta?{...core,charts}:core,name);
  }
  // Historical intervention keeps its historical meaning.
  assert.deepEqual(configuration('noapproach'),{...configuration('collective'),approach:false});
});
test('the prospective matrix changes only transport and relaxation',()=>{
  const core=configuration('discoveries');
  for(const [i,id]of order.entries()){
    const charts={...core.charts,...(i&1?{translations:true}:{}),...(i&2?{relax:true}:{})};
    const mode='nobanks-'+id;
    assert.equal(treatment(mode),'isolated');
    assert.deepEqual(configuration(preset(mode)),{...core,charts});
  }
});
