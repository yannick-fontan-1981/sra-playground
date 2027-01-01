// Cross-check each live U784 prefix before attributing any credit to a
// second decision maker. No memory from the prefix is supplied to H.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {read,digest} from './harness.mjs';
import {runAdmissions} from './open-batches.mjs';
import {testTransfer} from './role-relay.mjs';
import {policies} from './crossing-realization-projects.mjs';
import {asset as live} from './crossing-realization-verdict.mjs';

export const pairs=Object.freeze({
  model:{actor:'model',allow:false},prior:{actor:'prior',allow:false}
});
export const arms=Object.keys(pairs);
export const settings={pairs,clock:'restart',authority:'latch-on-first-decline',
  pledge:'no-memory-on-handoff',prefix:'U784b'};

let references;
function reference(code,arm){
  references??=read(live).items.filter(t=>arms.includes(t.arm));
  const item=references.find(t=>t.arm===arm&&t.origin.code===code);
  assert.equal(item.seal,digest(item.result));
  return item.result;
}
export function execute(arm,code){
  assert(Object.hasOwn(pairs,arm));
  return testTransfer(code,pairs[arm],{module:'surface-inquiry',policies,reference});
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)
  await runAdmissions(import.meta.url,arms,execute,settings);
