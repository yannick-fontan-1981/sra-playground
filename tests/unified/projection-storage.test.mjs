import test from 'node:test';
import assert from 'node:assert/strict';
import {propose,comparisons} from '../../scripts/unified/projection-storage.mjs';

test('changing the current reading does not change the previous binding',()=>{
  const scope=['actual','projected'];
  const learners=scope.map((binding,i)=>({binding,
    prepare(){return {mark:this.binding,proposals:[{options:[{relation:{translated:this.binding==='projected'}}]}]}},
    rank({mark}){
      assert.equal(this.binding,binding);
      return {choices:[{c:{d:i+1},predicted:[{d:mark==='actual'?3:4}]}],best:0};
    }}));
  const {proposed,projected}=propose(learners,scope);
  assert.equal(projected,1);
  assert.deepEqual(proposed.contact,[{d:1},{d:3}]);
  assert.deepEqual(proposed.nowGoal,[{d:1},{d:4}]);
  assert.deepEqual(proposed.pastGoal,[{d:2},{d:3}]);
  assert.deepEqual(proposed.simulation,[{d:2},{d:4}]);
  learners[0].prepare=function(){if(this.binding!==scope[0])throw Error('abort');return {proposals:[]}};
  assert.throws(()=>propose(learners,scope),/abort/);
  assert.equal(learners[0].binding,scope[0]);
});
test('positive interaction and successes requiring both are different counts',()=>{
  const won={win:true};
  const a=comparisons([{chosen:{simulation:won,contact:won},proposed:{}},
    {chosen:{simulation:won},proposed:{}},{chosen:{past:won},proposed:{}}],'');
  assert.equal(a.interaction,2);
  assert.equal(a.both,1);
  assert.equal(a.methods.simulation.gains,1);
  assert.equal(a.methods.past.losses,1);
  assert.equal(a.methods.now.offered,0);
});
