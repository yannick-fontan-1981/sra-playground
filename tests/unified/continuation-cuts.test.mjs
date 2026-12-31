import assert from 'node:assert/strict';
import {test} from 'node:test';
import {controls} from '../../scripts/unified/continuation-cuts.mjs';
import {settings,geometry} from '../../scripts/unified/continuation-probe.mjs';

class Relative{
  constructor(){
    this.confirmed=new Map();
    this.laws={samples:new Map()};
    this.scene={tones:['left','right']};
  }
}
const fresh=()=>({inferences:{probes:[new Relative()]},modelAdvisor:{options:{actModel:true}}});
function example(){
  const a=fresh(),r=a.inferences.probes[0];
  r.confirmed.set('right',{from:[1,0],to:[2,0]});
  r.confirmed.set('left',{from:[-1,0],to:[0,0]});
  r.laws.samples.set('left',new Map([['first',1]]));
  return a;
}
const make=o=>controls(o,o.policy);
test('three residual cues vary independently while local comparisons stay intact',()=>{
  assert.equal(new Set(Object.values(geometry).map(t=>t.omit.join(','))).size,16);
  for(const [name,setup] of Object.entries(geometry)){
    const a=example(),c=make(setup);
    c.afterChoice(a);
    const r=c.enter(a,fresh);
    assert.equal(r.after.length,name.startsWith('geometry1')?2:0);
    assert.deepEqual(r.remaining.laws,r.previous.laws);
  }
});
test('no action, role value, identity or donor is accepted as a cut',()=>{
  for(const key of ['command','actor','role','game','donor','id','point','action'])
    assert.throws(()=>make({...settings.control,[key]:1}));
  assert.throws(()=>make({...settings.control,omit:['all']}));
});
test('memory exclusion reads only local discoveries and expires at one boundary',()=>{
  const c=make(settings.slowKeep2),a=example();
  assert.equal(c.enter(a,fresh),undefined);
  const before=c.afterChoice(a);
  assert.deepEqual(before.localRules.map(x=>x.actor),[1,0]);
  const result=c.enter(a,fresh);
  assert.deepEqual(result.before,before.localRules);
  assert.deepEqual(result.after,[before.localRules[1]]);
  assert.deepEqual(result.remaining.laws,result.previous.laws);
  assert.deepEqual(result.remaining.confirmed.entries,1);
  assert.equal(c.enter(a,fresh),undefined);
});
test('a comparison table is separate from an established rule and decision rights',()=>{
  for(const name of ['slowClear3','slowKeep0','blank','noRenewal','noAdvice']){
    const c=make(settings[name]),a=example();
    c.afterChoice(a);
    const v=c.enter(a,fresh);
    const p=a.inferences.probes[0];
    assert.equal(v.after.length,['slowKeep0','blank'].includes(name)?0:2);
    assert.equal(p.laws.samples.size,['slowClear3','blank'].includes(name)?0:1);
    assert.equal(a.modelAdvisor.options.actModel,name!=='noAdvice');
    assert.equal(!!a.modelAdvisor.options.observePeer,name==='noRenewal');
  }
});
