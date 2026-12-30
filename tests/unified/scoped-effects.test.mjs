import assert from 'node:assert/strict';
import test from 'node:test';
import {ScopedEffects,VisitBindings} from '../../src/gsa/factors/scoped-effects.mjs';
import {EffectScope} from '../../src/gsa/factors/effect-scope.mjs';
import {configuration} from '../../src/gsa/factors/agent.mjs';
import {permissions,visitCounts} from '../../src/gsa/factors/prepared-visits.mjs';
import {ComparisonsOverTime} from '../../src/gsa/factors/condition-witness.mjs';

const fields=['contact','ready'],fact={contact:true,ready:true};
test('up to the first conflict both versions keep exactly the same predictions',()=>{
  const old=new EffectScope(fields),next=new ScopedEffects(fields,['relation']);
  for(const i of [0,1,2,3]){
    const t={contact:!!(i&1),ready:!!(i&2)};
    next.witness(t,i===2,i,{relation:i%2});
    old.witness(t,i===2,i);
    for(const q of [{},{contact:false},t,fact])assert.deepEqual(next.forecast(q,{}),old.forecast(q));
  }
  assert.equal(next.counts.candidates,0);
});
test('a site can be exceptional without that answer becoming true for every similar instance',()=>{
  const scope=new ScopedEffects(fields,['object']);
  for(const id of ['x','y','z'])scope.witness(fact,id!=='z',id,{object:id});
  const read=object=>scope.forecast(fact,{object});
  assert.equal(read('z').value,false);
  assert.equal(read('u').value,true);
  assert.equal(read('x').value,true);
  assert.equal(scope.base.possible.length,0);
  assert.equal(scope.records.length,3);
  assert.equal(scope.forecast(fact,{}).value,undefined);
  assert.equal(scope.forecast({ready:false},{object:'z'}).value,undefined);
});
test('two names can describe the same past partition yet make distinct predictions about a new opportunity',()=>{
  const scope=new ScopedEffects(fields,['form','material','alias']);
  scope.witness(fact,true,1,{form:'solid',material:'glass',alias:1});
  scope.witness(fact,false,2,{form:'ring',material:'metal',alias:2});
  assert.equal(scope.forks.length,1);
  const other={form:'solid',material:'metal',alias:2};
  const q=scope.forecast(fact,other);
  assert.equal(q.disputed,true);
  assert.equal(q.value,undefined);
  assert.equal(q.yes,1);assert.equal(q.no,1);
  scope.witness(fact,false,3,other);
  assert.equal(scope.forecast(fact,other).value,false);
  assert.equal(scope.forecast(fact,{form:'ring',material:'glass',alias:1}).value,true);
});
test('an inseparable contradiction stays visible and is not cleared by a missing measurement',()=>{
  const scope=new ScopedEffects(fields,['subject','phase']);
  const same={subject:'x',phase:0};
  scope.witness(fact,true,1,same);scope.witness(fact,false,2,same);
  scope.witness(fact,undefined,3,{subject:'other',phase:1});
  assert.equal(scope.records.length,2);
  assert.equal(scope.forecast(fact,same).conflict,true);
  assert.equal(scope.forecast(fact,{subject:'new',phase:1}).conflict,true);
  assert.equal(scope.counts.unresolved,2);
});
test('bindings are episode local, whereas the visible form may recur',()=>{
  const a=new VisitBindings(),b=new VisitBindings(),q={site:7,reference:'ring'},place={code:'x'};
  const x=a.read(q,place),y=b.read(q,place);
  assert.notEqual(x.instance,y.instance);assert.notEqual(x.setting,y.setting);
  assert.equal(x.instance,a.read(q,place).instance);
  assert.equal(x.form,y.form);
});
test('a disagreement offers a discriminating trial only with permission, without manufacturing a learned yes',()=>{
  const history=new ComparisonsOverTime(),bindings=new VisitBindings();
  for(const holds of [false,true])history.observe(new Map([['a',{id:'a',site:0,holds,reference:'f',value:holds?'f':'g'}]]));
  const target={flat:false,p:[3,5],copies:1,code:'tc'},view={actor:{},m:{cells:[target]}};
  const scope=new ScopedEffects(['equal','single','switched','detached'],['instance','setting']);
  const now=bindings.read({site:1},target);
  const facts={equal:true,single:true,switched:true,detached:true};
  scope.witness(facts,true,1,{instance:'before',setting:'before'});
  scope.witness(facts,true,2,{instance:'again',setting:'again'});
  scope.witness(facts,false,3,now);
  const get=ask=>permissions(history,view,scope,visitCounts(),true,bindings,ask).get('3,5');
  assert.equal(get(false),undefined);
  const trial=get(true);
  assert.equal(trial.open,true);assert.equal(trial.learned,undefined);assert.equal(trial.revision.disputed,true);
});
test('the same comparison is available without revision and with a decisive-only control',()=>{
  assert.deepEqual(['combinedarrival','scopedarrival','questionedarrival','questionedvisits'].map(s=>{
    const c=configuration('factored'+s);
    return [c.hideArrival,c.reviseScope,c.askScope].map(Number).join('');
  }),['100','110','111','011']);
});
