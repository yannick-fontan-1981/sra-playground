import { join } from 'node:path';
import assert from 'node:assert/strict';
import { pivotCargoFinding } from '../../../../src/sic/pivot-cargo-return.ts';
import { gunzipSync } from 'node:zlib';
import { readFileSync } from 'node:fs';
const row=JSON.parse(gunzipSync(readFileSync(join(process.argv[2],'GABA-review.json.gz')))).rows[356];
assert.equal(row.sequence,357);
const f=row.choice.facts.forecast,g=f.grid;
const first=row.publicBefore.frame, second=structuredClone(row.publicAfter.frame);
const measure=()=>pivotCargoFinding(row.receipt,row.choice,first,second);
const baseline=measure();
assert.ok(baseline);
let refused=0;
for (const [k,group] of f.groups.entries()) {
  if (k===f.subject) continue;
  assert.deepEqual(group.before,group.after);
  for (const [col,rank] of group.after) {
    const y=g.origin[1]+g.pitch*rank+Math.floor(g.pitch/2);
    const x=g.origin[0]+g.pitch*col+Math.floor(g.pitch/2);
    assert.equal(second[y][x],g.core);
    assert.notEqual(second[y-1][x],g.core);
    second[y][x]=second[y-1][x];
    assert.equal(measure(),undefined);
    refused++;
    second[y][x]=g.core;
    assert.deepEqual(measure(),baseline);
  }
}
assert.equal(refused,10);
console.log('GABA A357', { refused, restored:refused });
