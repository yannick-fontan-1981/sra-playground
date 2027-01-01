// Apply the very same live handoff as U750 after the constraint
// controller. The caller never supplies a task or an actor name to K.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {read,digest} from './harness.mjs';
import {runAdmissions} from './open-batches.mjs';
import {testTransfer} from './role-relay.mjs';
import {policies} from './constraint-trials.mjs';
import {asset as live} from './constraint-verdict.mjs';

export const pairs=Object.freeze({
  model:{actor:'model',allow:false},prior:{actor:'prior',allow:false}
});
export const arms=Object.keys(pairs);
export const settings={pairs,clock:'restart',authority:'latch-on-first-decline',
  pledge:'no-memory-on-handoff',prefix:'U771b'};

let references;
function reference(code,arm){
  references??=read(live).items;
  const item=references.find(t=>t.arm===arm&&t.origin.code===code);
  assert.equal(item.seal,digest(item.result));
  return item.result;
}
export function execute(arm,code){
  assert(Object.hasOwn(pairs,arm));
  return testTransfer(code,pairs[arm],{module:'constraint-inquiry',policies,reference});
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)
  await runAdmissions(import.meta.url,arms,execute,settings);
