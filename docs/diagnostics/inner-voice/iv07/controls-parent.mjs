// V6 component replay and its older request. No solver campaign or site.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {historical} from '../iv03/life-controls.mjs';

const [check,reference,projection]=await Promise.all([
  historical(),readFile(new URL('../iv03/life.json',import.meta.url)),
  readFile(new URL('../iv04/life-projection.json',import.meta.url))]);
const sic=JSON.parse(reference);
assert.deepEqual(check,sic.history);
assert.equal(sic.family,'sic_material_assembly');
assert.equal(check.component.commands,34);
assert.deepEqual(check.component.cases.map(c=>c.decision),['revalidate','suspend','suspend']);
for(const step of check.archive.path)assert.equal(step.owner,'native:typed_material_flow');
assert.deepEqual(sic.uses.map(x=>[x.from,x.to]),[[37,38],[45,46]]);
const {pauses}=JSON.parse(projection);
assert.equal(pauses.length,2);
for(const pause of pauses) {
  assert.ok(pause.startsWith('No action issued · Conclusion suspended'));
  assert.doesNotMatch(pause,/Observed|Used at/);
}
console.log('LIFE · separate V6 component and parent, silent outcomes for two suspended requests');
