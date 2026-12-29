import test from 'node:test';
import assert from 'node:assert/strict';
import {argumentSet,effects,inspectSelection} from '../../scripts/unified/role-selection.mjs';

function row(code,won,steps=2){
  return {code,won,levels:2,finished:won===2,steps:Array(steps),view:'native',opening:'x',
    seed:1,cost:[1,1],hash:code+'-'+won};
}
test('a matched aggregate can contain both a lost and a recovered success',()=>{
  const before=[row('left',2),row('right',1)];
  const after=[row('right',2),row('left',1)];
  const d=effects(before,after);
  for(const k of ['added','dropped','gained','lost','better','worse'])assert.equal(d[k],1);
  assert.equal(d.identical,0);
  assert.equal(effects(before,before).identical,2);
  assert.throws(()=>effects(before,[...after,{...before[0]}]));
});
test('diagnostic cohorts cannot expand into a list of other cases',()=>{
  assert.throws(()=>argumentSet([]));
  assert.throws(()=>inspectSelection('.','any',['not-admitted'],'counts'),assert.AssertionError);
});
