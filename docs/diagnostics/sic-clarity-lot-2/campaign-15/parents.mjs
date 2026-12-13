// Run the historical assertions on the producers that were signed. Imports,
// fixtures, runtime decisions and renderings still come from the candidate.
// In parallel require each current producer to match the synchronized main.
import assert from 'node:assert/strict';
import {readFileSync as read, writeFileSync as write, unlinkSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
const file='scripts/verify-sic-integration-retained.mjs', entry='scripts/verify-contact-parents.tmp.mjs';
const source=read(file,'utf8'), original="const bytes = name => readFileSync(path(name));";
assert.equal(source.split(original).length,2);
assert.equal(read('../baseline/'+file,'utf8'),source);
const wrapper=`const bytes = name => {
  const installed = readFileSync(path(name));
  if (!name.endsWith('.ts')) return installed;
  const baseline = readFileSync(path('../baseline/' + name));
  const historical = readFileSync(path('../historical/' + name));
  assert.equal(digest(installed),digest(baseline),name + ' producer since synchronization');
  console.error(JSON.stringify({name,historical:digest(historical),baseline:digest(baseline),candidate:digest(installed)}));
  return historical;
};`;
write(entry,source.replace(original,wrapper),{flag:'wx'});
try {
 const output=execFileSync(process.execPath,[entry],{encoding:'utf8',stdio:['ignore','pipe','inherit']});
 assert.deepEqual(JSON.parse(output),JSON.parse(read('/tmp/test/decisions.json')));
 console.log(output.trim());
} finally {unlinkSync(entry)}
