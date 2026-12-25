import {test} from 'node:test';
import assert from 'node:assert/strict';
import {summarize} from '../../scripts/unified/conditional-results.mjs';

test('common openings separate a joint necessity from complementary alternatives and harm',()=>{
  const record=(wins,i)=>({code:'example',at:i+1,wins:[...wins].map(Number)});
  const a=summarize(['0001','0111','1110','0101','0011'].map(record));
  assert.equal(a.interaction,-1);
  assert.deepEqual(a.joint,['example/1']);
  assert.deepEqual(a.veto,['example/3']);
  assert.deepEqual(a.harm,['example/3']);
  assert.deepEqual(a.help,['example/1','example/2','example/4','example/5']);
});
