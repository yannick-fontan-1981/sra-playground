import test from 'node:test';
import assert from 'node:assert/strict';
import {reading,menu} from '../../scripts/unified/opening-families.mjs';
const origin={availableActionIds:[1,2,3,4],state:'NOT_FINISHED',
  level:1,levelsCompleted:0,frame:[[1,2],[2,1]]};
test('select the intervention menu only from the visible vocabulary and image',()=>{
  assert.deepEqual(menu(origin.frame,[2,4,7]).map(t=>t.cmd),[{action:2},{action:4}]);
  const keys=menu(origin.frame,[1,6]);
  assert(keys.length>1);
  assert.equal(new Set(keys.map(k=>JSON.stringify(k.cmd))).size,keys.length);
  assert.equal(new Set(keys.map(k=>k.name)).size,keys.length);
  assert(keys.slice(1).every(x=>x.cmd.action===6));
});
test('a changed menu and a balanced move have different public effects',()=>{
  const after=patch=>reading(origin,{...origin,...patch},false);
  assert.equal(after({}).change,'same');
  assert.equal(after({availableActionIds:[1]}).change,'menu');
  assert.equal(after({frame:[[1]]}).change,'resize');
  const balanced=after({frame:[[2,1],[2,1]]});
  assert.equal(balanced.change,'balanced');
  assert.equal(balanced.pixels,2);assert.equal(balanced.area,2);
  assert.equal(after({frame:[[1,1],[1,1]]}).change,'replaced');
  assert.equal(after({state:'GAME_OVER'}).change,'lost');
  assert.equal(reading(origin,origin,true).change,'credit');
});