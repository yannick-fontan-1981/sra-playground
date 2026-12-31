// Apply the very same live handoff as U750 after the conditioned
// controller. The caller never supplies a task or an actor name to K.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {read,digest} from './harness.mjs';
import {runAdmissions} from './open-batches.mjs';
import {testTransfer} from './role-relay.mjs';
import {policies} from './recognition-trials.mjs';
import {asset as live} from './recognition-verdict.mjs';

export const pairs=Object.freeze({
  visibledenied:{actor:'visible',allow:false},visiblegranted:{actor:'visible',allow:true},
  priordenied:{actor:'model',allow:false},priorgranted:{actor:'model',allow:true}
});
export const arms=Object.keys(pairs);
export const settings={pairs,clock:'restart',authority:'latch-on-first-decline',
  pledge:'differential-visible-evidence',prefix:'U756b'};

let references;
function reference(code,arm){
  references??=read(live).items;
  const item=references.find(t=>t.arm===arm&&t.origin.code===code);
  assert.equal(item.seal,digest(item.result));
  return item.result;
}
export function execute(arm,code){
  assert(Object.hasOwn(pairs,arm));
  return testTransfer(code,pairs[arm],{module:'conditioned',policies,reference});
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)
  await runAdmissions(import.meta.url,arms,execute,settings);
